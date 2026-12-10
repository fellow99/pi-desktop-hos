/**
 * 插件宿主接线（module 014-plugin-platform / Electron-on-HarmonyOS 端）。
 *
 * 与 `pi-desktop` 同构：宿主跑在 Electron 主进程，pi-web 的 Next 服务也在同进程（候选 A），
 * 因此 `/api/platform-plugins/**` 直接取全局注册表里的宿主对象，进程内直调。
 *
 * 平台差异（真机结论，勿「优化」掉）：
 *   - `homedir()` 在 HarmonyOS 应用域不可写 → 配置根跟随 HOME（`main.js` 已把 HOME 指向 userData）；
 *   - `utilityProcess.fork` 可用（Electron 37），isolated 插件因此可行；插件子进程同样是 node 身份。
 */

'use strict';

const electron = require('electron');
const { Notification, clipboard, dialog, shell, utilityProcess } = electron;
const os = require('node:os');

const REGISTRY_SYMBOL = Symbol.for('@fellow99/pi-desktop/plugin-host/v1');

let host = null;
let starting = null;

/**
 * 宿主实现的位置，先命中先用：
 *   ① `./plugin-host/index.js` —— `collect-app` 把 `pi-desktop/packages/plugin-host/dist` 投进载荷（打包态走这条）；
 *   ② `@fellow99/pi-desktop-plugin-host` —— 开发态 `node_modules` 里的钉版依赖。
 * 都缺席时抛可读错误，由 `startPluginHost` 记日志（插件平台不可用，主窗口与会话照常）。
 */
function loadHostPackage() {
  const errors = [];
  for (const candidate of [require('node:path').join(__dirname, 'plugin-host', 'index.js'), '@fellow99/pi-desktop-plugin-host']) {
    try {
      return require(candidate);
    } catch (err) {
      errors.push(`${candidate}: ${describeError(err)}`);
    }
  }
  throw new Error(`未找到插件宿主包（${errors.join('；')}）`);
}

function isolatedSpawn(scriptPath) {
  return utilityProcess.fork(scriptPath, [], { stdio: 'pipe' });
}

const nativeBridge = {
  async showOpenDialog(options) {
    const properties = options && options.directory ? ['openDirectory'] : ['openFile'];
    if (options && options.multiple) properties.push('multiSelections');
    const result = await dialog.showOpenDialog({ properties });
    return { canceled: result.canceled, paths: result.filePaths };
  },
  notify(title, body) {
    if (!Notification.isSupported()) return;
    new Notification({ title, body }).show();
  },
  writeClipboard(text) {
    clipboard.writeText(text);
  },
  openExternal(url) {
    Promise.resolve(shell.openExternal(url)).catch((err) => {
      logWarn(`打开外部链接失败：${describeError(err)}`);
    });
  },
  async openPath(path) {
    const error = await shell.openPath(path);
    if (error) throw new Error(error);
  },
};

function logInfo(message) {
  console.log(`[pi-desktop] ${message}`);
}

function logWarn(message) {
  console.warn(`[pi-desktop] WARN ${message}`);
}

function describeError(err) {
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  return String(err);
}

/**
 * 启动插件宿主（幂等）。失败只记日志：插件平台不可用不得影响套件与会话功能。
 * @param {{ piWebBaseUrl: string, agentDir: string, filesDir: string }} options
 */
async function startPluginHost(options) {
  if (starting) return starting;
  starting = (async () => {
    try {
      const { createPluginHost } = loadHostPackage();
      const created = createPluginHost({
        platform: 'desktop',
        // HOME 已指向 userData（应用域可写），`~/.pi-desktop` 因此落在可写沙箱内。
        home: os.homedir(),
        filesDir: options.filesDir,
        agentDir: options.agentDir,
        piWebBaseUrl: options.piWebBaseUrl,
        supportsIsolated: true,
        native: nativeBridge,
        isolatedSpawn,
        onWarn: (message) => logWarn(`[plugin-host] ${message}`),
      });
      await created.start();
      host = created;
      globalThis[REGISTRY_SYMBOL] = { version: 1, host: created };
      const plugins = await created.list().catch(() => []);
      logInfo(`[plugin-host] 插件宿主已就绪：${plugins.length} 个插件`);
    } catch (err) {
      logWarn(`[plugin-host] 宿主启动失败（不阻塞主流程）：${describeError(err)}`);
    } finally {
      starting = null;
    }
  })();
  return starting;
}

/** 停止宿主（退出链调用；幂等，无残留插件子进程）。 */
async function stopPluginHost() {
  const current = host;
  if (!current) return;
  host = null;
  try {
    globalThis[REGISTRY_SYMBOL] = undefined;
  } catch (err) {
    logWarn(`[plugin-host] 清理全局注册表失败：${describeError(err)}`);
  }
  try {
    await current.stop();
    logInfo('[plugin-host] 插件宿主已停止');
  } catch (err) {
    logWarn(`[plugin-host] 停止宿主失败（继续退出）：${describeError(err)}`);
  }
}

function isPluginHostActive() {
  return host !== null;
}

module.exports = { startPluginHost, stopPluginHost, isPluginHostActive };
