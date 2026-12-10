#!/usr/bin/env node
/**
 * collect-app.mjs — ④ 把主进程与预置模板投放到 HAP 载荷目录（设计文档 §8.1 阶段 ④）
 *
 * 投放点：<project>/web_engine/src/main/resources/resfile/resources/app/
 *   main.js / tar-extract.js / package.json   ← src-main/
 *     （清单是手写的：主进程新增相对 require 时必须同步本清单 —— 见第 1 步的完整性门禁）
 *   pi-dist.tar.gz / pi-dist.version          ← 工程根（③ 的产物）
 *   resources/pi-agent/                       ← config/（settings.json / mcp.json 模板，
 *                                               也是主进程首次启动时的解压投放源）
 *
 * 前置：必须先跑 scripts/collect-runtime.mjs（目标目录由它创建）。
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const appDestDir = join(projectRoot, 'web_engine', 'src', 'main', 'resources', 'resfile', 'resources', 'app');
const srcMain = join(projectRoot, 'src-main');
const LOG = '[collect-app]';

function banner(text) {
  console.log(`\n${LOG} ==== ${text} ====`);
}

function fail(message) {
  console.error(`\n${LOG} ✗ ${message}`);
  process.exit(1);
}

function warn(message) {
  console.warn(`${LOG} ⚠ ${message}`);
}

function* walkFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walkFiles(full);
    else if (entry.isFile()) yield full;
  }
}

function measure(dir) {
  let files = 0;
  let bytes = 0;
  for (const file of walkFiles(dir)) {
    files += 1;
    try { bytes += statSync(file).size; } catch { /* ignore */ }
  }
  return { files, bytes };
}

// ── 0. 目标目录断言（由 collect-runtime.mjs 创建）──────────────────────
banner('0. 目标目录断言');
if (!existsSync(appDestDir)) {
  fail(
    `投放目标目录不存在：${appDestDir}\n` +
    '    → 该目录由 scripts/collect-runtime.mjs 创建（它会投放 electron/ 与 web_engine/ 骨架）。\n' +
    '    → 请先运行：node scripts/collect-runtime.mjs',
  );
}
console.log(`${LOG} 目标目录：${appDestDir}`);

// ── 1. 主进程文件 ─────────────────────────────────────────────────────
banner('1. 投放主进程（src-main/）');
if (!existsSync(srcMain)) fail(`src-main/ 不存在：${srcMain}`);
const mainFiles = ['main.js', 'tar-extract.js', 'package.json', 'plugin-host-service.js'];
for (const name of mainFiles) {
  const src = join(srcMain, name);
  if (!existsSync(src)) fail(`缺少主进程文件：${src}`);
  cpSync(src, join(appDestDir, name), { force: true });
  const size = statSync(src).size;
  console.log(`${LOG} ✔ ${name} → ${name}（${(size / 1024).toFixed(1)} KB）`);
}

// 完整性门禁：main.js 里的每一个相对 require('./x.js') 都必须在投放目录里存在。
// 为什么需要它：mainFiles 是手写清单，主进程新增相对 require 而清单没跟上时，
// 构建照样成功、HAP 装到设备才 MODULE_NOT_FOUND（0.18.0 轮真机前发现过一次）。
{
  const mainSource = readFileSync(join(srcMain, 'main.js'), 'utf8');
  const relatives = new Set();
  for (const m of mainSource.matchAll(/require\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
    relatives.add(m[1].replace(/^\.\//, ''));
  }
  const missing = [...relatives].filter((rel) => !existsSync(join(appDestDir, rel)));
  if (missing.length > 0) {
    fail(`main.js 的相对 require 在投放目录中缺失：${missing.join(', ')}\n    → 请把它们加进 mainFiles（本文件第 1 步）`);
  }
  console.log(`${LOG} ✔ 主进程相对 require 完整性：${relatives.size} 个引用全部在位`);

  /*
   * 插件宿主实现包（014-plugin-platform）：与 ark/android 同一份 npm 包，取自
   * `../pi-desktop/packages/plugin-host/dist`。缺包**不阻断**投放（主进程的 require 是延迟的，
   * `loadHostPackage` 找不到只让插件平台不可用），但必须留可见提示 —— 否则「静默降级」会被
   * 当成「已实现」。
   */
  const hostPkg = join(projectRoot, '..', 'pi-desktop', 'packages', 'plugin-host');
  const hostDist = join(hostPkg, 'dist');
  if (existsSync(hostDist)) {
    cpSync(hostDist, join(appDestDir, 'plugin-host'), { recursive: true, force: true });
    cpSync(join(hostPkg, 'package.json'), join(appDestDir, 'plugin-host', 'package.json'), { force: true });
    console.log(`${LOG} ✔ plugin-host/ ← pi-desktop/packages/plugin-host/dist`);
  } else {
    console.log(`${LOG} ⚠ plugin-host 未构建（${hostDist} 缺失）⇒ 插件平台在本载荷中不可用；先跑 pi-desktop/packages/plugin-host: npm run build`);
  }
}

// 版本一致性门禁：`src-main/package.json` 的 version 必须等于 `AppScope/app.json5` 的 versionName。
// 为什么需要它：`src-main/package.json` 是手写清单里唯一带版本号的文件，它进的是**HAP 内嵌的
// 主进程 manifest**（`resources/resfile/resources/app/package.json`），`app.getVersion()` 读的就是它。
// 0.19.0 轮就漏改了它：`AppScope/app.json5` 与 `pack.info` 都是 0.19.0，而 HAP 内嵌 manifest 仍是
// 0.18.0 —— 构建全绿、装到设备才自报旧版本。这里把它变成硬失败。
{
  const readVersion = (rel) => {
    try {
      return JSON.parse(readFileSync(join(projectRoot, rel), 'utf8')).version ?? null;
    } catch {
      return null;
    }
  };
  const json5VersionName = () => {
    const text = readFileSync(join(projectRoot, 'AppScope', 'app.json5'), 'utf8');
    const m = text.match(/"versionName"\s*:\s*"([^"]+)"/);
    return m ? m[1] : null;
  };
  const mainVersion = readVersion(join('src-main', 'package.json'));
  const appVersionName = json5VersionName();
  if (!mainVersion || !appVersionName) {
    fail(`读不到版本号：src-main/package.json=${mainVersion}｜AppScope/app.json5 versionName=${appVersionName}`);
  }
  if (mainVersion !== appVersionName) {
    fail(
      `主进程 manifest 版本与 AppScope/app.json5 不一致：src-main/package.json=${mainVersion}，` +
        `AppScope/app.json5 versionName=${appVersionName}\n` +
        '    → HAP 内嵌的 resources/resfile/resources/app/package.json 会被 app.getVersion() 读到，必须同步',
    );
  }
  console.log(`${LOG} ✔ 主进程 manifest 版本 = AppScope versionName = ${mainVersion}`);
}

// ── 2. 产物归档 + SHA-256 marker ──────────────────────────────────────
banner('2. 投放 pi-dist.tar.gz + pi-dist.version');
for (const name of ['pi-dist.tar.gz', 'pi-dist.version']) {
  const src = join(projectRoot, name);
  if (!existsSync(src)) {
    fail(`缺少产物：${src}\n    → 请先运行：node scripts/collect-pi.mjs`);
  }
  cpSync(src, join(appDestDir, name), { force: true });
  const size = statSync(src).size;
  console.log(`${LOG} ✔ ${name} → ${name}（${(size / 1024 / 1024).toFixed(1)} MB）`);
}

// ── 3. 预置模板（config/）─────────────────────────────────────────────
banner('3. 投放预置模板（config/ → resources/pi-agent/）');
const configSrc = join(projectRoot, 'config');
const agentResourceDest = join(appDestDir, 'resources', 'pi-agent');
if (!existsSync(configSrc)) {
  warn(`config/ 不存在，跳过预置模板投放：${configSrc}`);
} else {
  mkdirSync(agentResourceDest, { recursive: true });
  cpSync(configSrc, agentResourceDest, { recursive: true, force: true, dereference: true });
  const { files, bytes } = measure(agentResourceDest);
  console.log(`${LOG} ✔ config/ → resources/pi-agent/（${files} 个文件，${(bytes / 1024).toFixed(1)} KB）`);
  for (const name of ['settings.json', 'mcp.json']) {
    if (!existsSync(join(agentResourceDest, name))) {
      warn(`预置模板里缺少 ${name}：${join(agentResourceDest, name)}（主进程首次启动时会自行写默认值）`);
    }
  }
}

// ── 4. 汇总 ───────────────────────────────────────────────────────────
banner('4. 汇总');
const total = measure(appDestDir);
console.log(`${LOG} 投放目录内容：${total.files} 个文件，${(total.bytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`${LOG} app 目录 = ${appDestDir}`);
console.log(`\n${LOG} 完成。下一步：powershell -ExecutionPolicy Bypass -File scripts\\build-debug.ps1`);
