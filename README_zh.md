[English](./README.md) | 中文

---

# Pi Desktop · Electron on HarmonyOS 版（`pi-desktop-hos`）

> **定位：Electron on HarmonyOS Edition**（Electron on HarmonyOS 版）—— Pi Desktop 的两个鸿蒙版别之一；
> 另一个是 `pi-desktop-ark`（**HarmonyOS 版**，用 ArkWeb + 进程内 Node 运行时，不带 Electron）。
> 本版保留 Electron 运行时，因此保留整套桌面 API 面。
>
> 基于「Electron-on-鸿蒙」运行时（[harmonypc-electron](https://atomgit.com/jianguoxu/harmonypc-electron)，
> Electron **37.2.3** / Node **22.17.0** / ABI **v138**）的 [Pi](https://pi.dev) 桌面封装 ——
> 在鸿蒙设备的 Electron 主进程内承载 **Pi Web**（`pi-web` 的 Next 服务器，含 agent 与 `/api/*`），
> 渲染层同源加载该服务端提供的 Pi Web UI，界面 100% 复用上游，不 fork 前端。

**版本**：`0.26.1` / `versionCode` `2601`（本轮已升级版本号；构建与真机验证待执行。**上一轮 0.25.0 记录**：
**0.25.0 真机复验通过**：debug 签名 HAP 在 HUAWEI MateBook Pro `HAD-W32`（HarmonyOS 7.0.0）安装启动，版本徽标 `web 0.25.0 · pi 1.11.0`、DeepSeek API Key 保存与文本对话均通过）。0.17.0 轮的签名 HAP 已在真机验证（`3QC0226526001227`）：启动/进程/渲染/版本徽标 `web 0.17.0 · pi 1.5.2`、
DeepSeek Key、沙箱工作区、文本对话、图片附件链路、Git 扩展本地生命周期、进程内会话导出 —— 见
[docs/真机验证记录.md](docs/真机验证记录.md) 第 9 轮；0.15.0 与 0.13.0 轮亦记录于该文件。
· **上游基线**：`pi` **v1.12.0**（`Branch_v1.12.0`）+ `pi-web` **v0.26.1**（`Branch_v0.26.1`）
· **运行时**：Electron **37.2.3**（Node **22.17.0** / ABI **v138**；HarmonyOS 侧经 `harmonypc-electron` 运行时）
· **应用名 / 包名**：`Pi Desktop` / `top.fellow99.pi.PiDesktopHos`

完整工程规划与交付记录见 **[docs/工程规划.md](docs/工程规划.md)**；设备侧能力结论的**权威文档**是
**[docs/鸿蒙环境能力清单-v0.12.1.md](docs/鸿蒙环境能力清单-v0.12.1.md)**（本版轮次产出；
0.11.1 轮次的清单 **[docs/鸿蒙环境能力清单-v0.11.1.md](docs/鸿蒙环境能力清单-v0.11.1.md)**（含修订节
**REV-1** / **REV-2**）保留可比对）。

---

## 这是什么

`Pi` 是一个最小、可扩展的 agent harness：扩展、技能、提示模板、主题都可替换，官方提供
CLI / RPC / JSON / SDK 四种集成入口。`Pi Web` 是它的本地浏览器界面（Next.js 应用），
**一个 Node 进程同时提供 SPA 与 `/api/*`**，agent 在该进程内创建。

本工程把这一套封装进鸿蒙原生桌面壳（Electron-on-鸿蒙运行时），让它在鸿蒙 PC / 平板上
像一等公民桌面应用一样运行。它**不是**「包一层浏览器指向 localhost」的粗壳。

> **非官方声明**：本工程非 Pi / Pi Web 团队构建，与上游作者无隶属关系，未获其背书。
> `Pi` 与 `Pi Web` 均为 MIT 许可的上游开源项目，本工程仅是其桌面形态在 HarmonyOS 上的
> 第三方移植。

## 已交付的需求

需求按 `specs/NNN-<name>/` 组织，成对交付 `spec.md`（需求与验收）+ `plan.md`（方案），
复杂需求另附 `tasks.md` + `test-cases.md`。

| 需求 | 规格目录 | 交付内容 | 真机轮次 |
|---|---|---|---|
| `101-host` | [specs/101-host/](specs/101-host/) | Host 宿主：环境装配、进程内 Next 服务器、HTTP 轮询就绪判定、随机密码与凭据注入 | 轮次 1 |
| `011-version-0.11.1` | [specs/011-version-0.11.1/](specs/011-version-0.11.1/) | 版本收敛到 `0.11.1` / `1101`；清理中间物后全流水线重建与字节级可复现性；产出环境能力清单 | 轮次 2、2b |
| `011-version-0.12.1` | [specs/011-version-0.12.1/](specs/011-version-0.12.1/) | 版本收敛到 `0.12.1` / `1201`；上游升级到 `pi` v1.2.0 + `pi-web` v0.12.1，既有 2 条补丁复核后在 `patches/v0.12.1/` 重新生成；全流水线重建；环境能力清单复测 | 轮次 7 |
| `106-harmony-js-tools` | [specs/106-harmony-js-tools/](specs/106-harmony-js-tools/) | 用随包**纯 JS 扩展**同名顶替 `bash` / `find` / `grep`；**上游与补丁集零改动** | 轮次 3、3b、3c |
| `013-branding` | [specs/013-branding/](specs/013-branding/) | 界面品牌改 `Pi Desktop`、Logo/图标改用父工程物料、禁用新版本检测（上游零改动） | 轮次 4 |
| `203-plugin-workspace-picker` | [specs/203-plugin-workspace-picker/](specs/203-plugin-workspace-picker/) | 目录浏览的工作区根 Tab + 面包屑围栏；根清单由宿主能力桥供数；对应 pi-web 补丁 `0001` | 已实现（真机注记见规格） |
| `204-plugin-git` | [specs/204-plugin-git/](specs/204-plugin-git/) | 纯 JS **`harmony-git`** 扩展（isomorphic-git 1.44.2），注册 21 个 `git_*` 工具 + `git_credentials`；ark/android 姊妹工程从此单源同步；不依赖系统 git 二进制 | 🔧 已实现并随包；专项真机轮次尚未归档 |

> `specs/README.md` 的 **§十** 给出上表的文档状态与四件套清单。**状态注记（2026-10）**：`203`/`204`
> 两行描述的是今天已在库并随包的代码；其规格文头部的状态仍写「Proposed/待实施」，将在下一轮文档回写中对齐。

## 核心设计

```
┌─ 鸿蒙 HAP（pi-desktop-hos）──────────────────────────────────────────────┐
│  electron 模块（entry）：3 个原生 SO + libc++_shared.so + Ability 装配    │
│  web_engine 模块（HAR）：ArkTS 桥接层 + resfile 承载应用产物              │
│   ┌─ Electron 主进程（Node 22.17.0）─────────────────────────────────┐  │
│   │  main.js: 环境装配 → 解压 pi-dist → 进程内起 Next 服务器 → 建窗    │  │
│   │    ├─ Next 服务器 0.0.0.0:<随机端口>：SPA + /api/* + SSE          │  │
│   │    ├─ agent 会话（pi SDK，进程内）                                │  │
│   │    └─ 就绪后 loadURL(http://<局域网IP>:<port>/)                   │  │
│   └──────────────────────▲───────────────────────────────────────────┘  │
│                          │ 同源（无 CORS、无需 Host/Origin 头改写）       │
│   ┌──────────────────────┴───────────────────────────────────────────┐  │
│   │ 渲染进程：Electron BrowserWindow（Chromium）                       │  │
│   │   标准 Pi Web UI（fetch /api/* + SSE /api/agent/[id]/events）      │  │
│   └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

关键点：

- **服务端在主进程进程内**，不引入 Node 子进程 —— 同时规避「应用域子进程 JIT 被 seccomp 拦」
  「子进程 `exit`/`close` 事件不可观测」「每次 spawn 泄漏一个僵尸」三个平台问题。
- **渲染层同源加载**：零 CORS、零自定义协议、零 preload 桥、零 IPC 载体。
- **不需要 Host/Origin 头改写**：pi-web 的请求信任围栏放行任意 IP 字面量，同源请求天然
  通过 Origin 校验（这一点比同型工程 `dsh-desktop-hos` 少一整套补丁）。
- **命令执行与文件搜索由随包纯 JS 扩展同名顶替内建工具**（需求 102）：`bash` 走常驻
  `/system/bin/sh` + 随机哨兵行，结束判定**只看 stdout**、不等永不送达的进程事件；
  `find` / `grep` 走纯 JS 目录遍历，**零 `fd`/`rg`、零子进程**。对模型与 pi-web preset 完全透明。
- **v0.11.1 补丁集为 0 条必需，v0.12.1 追加 2 条、v0.13.0 起各版沿用**：已登记的 8 条候选全部由上游现成机制或壳扩展覆盖；
  当前 [`patches/v0.26.1/`](patches/v0.26.1/) 携带三条幂等可反向补丁（自 v0.17.0 起；中枢服务设置分区 `0004` 已退役，对接能力统一由 `pi-desktop` 提供；会话导回退 `0002` 已在 v0.26.1 退役，因上游 pi-web #2311 删除了 CLI-spawn 导出路径、导出始终进程内完成）—— `0000-plugin-platform`、
  `0001-workspace-picker-roots`（目录浏览的工作区根 Tab）与 `0003-system-back`（系统返回）。见
  [patches/README.md](patches/README.md)。
- **品牌化在上游产物副本上完成**（需求 103）：界面文案、Logo 与全部图标位改用父工程物料，
  并禁用首页的新版本检测；`pi` / `pi-web` / `harmonypc-electron` **零改动**。
- **上架合规的低成本项已前置**：不声明浏览器语义（`browsable` / `viewData`），
  所有外部网页统一走 ArkWeb 外链页。

## 插件机制（需求 014-plugin-platform）

与 `pi-desktop` 同套契约，本壳也承载**专属插件平台** —— 三层机制各归各位：

| 层 | 机制 | 归属 |
|---|---|---|
| **pi（agent 内核）** | TS 扩展（`ExtensionAPI`：工具/命令/事件/provider）、Skills、prompt 模板、主题、Pi Packages、MCP —— 从 `~/.pi/agent/` 与 `.pi/` 加载，项目信任门控 | 上游 |
| **pi-web（浏览器 UI）** | 进程内复用 pi 扩展系统（`ctx.mode="tui"`），另有唯一自有通道 web 卡片（ADR 0008）与三个嵌入方钩子：会话行右键菜单替换、会话保活注册表、关闭宽限期 | 上游 |
| **本壳** | 插件 = 带 `PiDesktop` manifest 标识的普通 npm/git 包：一个 Node 入口 + 可选自包含 UI 模块（沙箱 iframe）+ 声明式设置分区。槽位来自**一条上游补丁**（`patches/v0.26.1/0000-plugin-platform.patch`，`P014-1`）：右面板标签页、动态注册设置分区、同源 `/api/platform-plugins/*` + SSE | 本工作区 |

- **三层一句话**：pi = harness 扩展系统；pi-web = 进程内复用该扩展系统 + web cards + 嵌入方钩子；本壳 = `PiDesktop` manifest 路由、npm/git 包、构建期补丁开槽位（同源 `/api/platform-plugins/*` + SSE）。
- Electron 壳插件可跑在独立进程并由 IPC 网关硬强制权限；安装隔离于 `~/.pi-desktop/plugins-install/`，绝不污染 `~/.pi/agent`。
- **设计与契约**：[`../docs/014-插件机制.md`](../docs/014-插件机制.md) · [`../specs/014-plugin-platform/`](../specs/014-plugin-platform/)。

## 目录结构

本工程与同级工程**并行存放**（`pi-workspace` 是 submodule 容器仓库）：

```
pi-workspace/
├── pi/                                 # [submodule] 上游宿主 + SDK，固定 Branch_v1.12.0
├── pi-web/                             # [submodule] 上游 UI + 服务端，固定 Branch_v0.26.1
├── harmonypc-electron/                 # [submodule] Electron-on-鸿蒙运行时（shell + manifest）
├── harmonypc-electron-versions/        # （普通目录，gitignore）v37 归档 + 原生模块材料
├── assets/                             # 父工程品牌物料（logo-1024-with-bg.png / logo.png / logo.svg）
└── pi-desktop-hos/                     # [submodule] ← 本工程
```

本工程内部：

```
pi-desktop-hos/
├── AppScope/                    # 应用级配置（bundleName / 版本 / 图标 / label）
├── electron/                    # entry 模块（由 collect-runtime 投放；libs/ 不入库）
├── web_engine/                  # HAR 桥接层 + resfile 承载应用产物（由 collect-runtime 投放）
├── src-main/                    # Electron 主进程源码（main.js + tar-extract.js）
├── scripts/                     # 五阶段构建流水线 + host 侧门禁 + 品牌化 + 签名构建脚本
├── runtime-overlays/            # 「copy 后回盖」白名单（保护本工程定制不被覆盖）
├── patches/                     # 幂等上游补丁（v0.11.1 无；v0.12.1 两条，见该目录 README）
├── config/                      # 运行时预置模板（settings.json / mcp.json）
├── extensions/                  # 壳专用 pi 扩展（bash / find / grep 的纯 JS 实现）
├── skills/                      # 壳专用 pi 技能
├── specs/                       # 模块与版本需求规格（NNN-name/{spec,plan,tasks,test-cases}）
└── docs/                        # 工程规划、能力清单、真机验证记录等文档
```

**为什么 `electron/` 与 `web_engine/` 由脚本生成**：它们来自同级 `harmonypc-electron` 的
运行时外壳（ArkTS 代码 + 原生 SO + Chromium 资源）。hvigor 只构建**物理存在**于
`build-profile.json5` 模块列表里的目录，且 HAR 的 `file:` 依赖**不带 `.so` 与 `resfile`**，
所以运行时必须由 `collect-runtime.mjs` 物理拷贝进来。本工程只提交**配置 + overlay 定制**，
上游副本由脚本重新收集 —— 上游更新时重跑脚本即可，不会产生「我们改了上游文件但没人知道」的漂移。
（`resfile` 投放物当前**入库**，与上一版 README 的表述不一致，见风险 R17。）

## 构建

### 前置（一次性）

| 项 | 要求 |
|---|---|
| 工具链 | DevEco Studio 6.x + HarmonyOS SDK（API 17 起，targetSdk `6.1.1(24)`）+ hvigorw + ohpm |
| Node | ≥ 18（构建脚本）；host 侧门禁需要 **Node 22.17.0**（与 Electron 37 内置版本一致） |
| 同级工程 | `../pi`、`../pi-web`、`../harmonypc-electron`、`../harmonypc-electron-versions` |
| 运行时产物 | `harmonypc-electron-versions/v37.2.3-20260825.1-release.zip`（内为 `libelectron_138.tar.gz`） |
| 品牌物料（需求 103） | **父工程** `../assets/`：`logo-1024-with-bg.png`（1024²，不透明）、`logo.png`（200²，含 alpha）、`logo.svg`（矢量）；可用 `--assets` / `PI_ASSETS_DIR` 覆盖 |
| 图标生成工具 | **`ffmpeg`** 必须在 PATH（`scripts/brand-assets.mjs` 用它生成全部图标；缺失即构建失败） |
| 签名 | `signing.debug.local.json`（样例见 `signing.debug.local.json.sample`）；ACL 见下 |

### 五阶段流水线

```bash
# ① 收集运行时：v37 归档 → electron/ + web_engine/ + SO + Chromium 资源 + libc++_shared.so
#    含 prune（删除本应用不用的上游文件）、overlay（回盖本工程定制）
#    与阶段 0.5 品牌化（父工程 assets/ → AppScope 图标 + overlay 状态栏字形）
node scripts/collect-runtime.mjs

# ② 构建 pi-web 生产产物：npm ci → next build → 裁剪平台特定原生件 → 轮换预览密钥
node scripts/prepare-next.mjs --node <node22路径>

# ②′ host 侧门禁：用 Node 22.17.0 跑服务端冒烟（必须全绿才允许上真机）
node scripts/smoke-node22.mjs

# ③ 组装 pi-dist（pi-web 产物 + @earendil-works/* + pi-agent 资源）+ 步骤 2.5 品牌化
#    （pi-dist 副本内 `Pi Web` → `Pi Desktop`、web 图标/favicon 换物料、并做后置断言）
#    + tar.gz + SHA-256 marker
node scripts/collect-pi.mjs

# ④ 投放主进程与预置模板到 resfile
node scripts/collect-app.mjs

# ⑤ 构建 + 签名（详细参数见 scripts/build-hap.ps1 头部注释）
powershell -ExecutionPolicy Bypass -File scripts\build-debug.ps1     # debug 签名 HAP
powershell -ExecutionPolicy Bypass -File scripts\build-release.ps1   # release 签名 App Pack
```

> 品牌化只作用于**本工程自己的产物**（`AppScope/`、overlay 源、`pi-dist/` 副本），
> 上游 `../pi`、`../pi-web`、`../harmonypc-electron` **零改动**（`patches/` 仍为空）。
> 单独重刷品牌物料（改了 `../assets/` 之后）：`node scripts/brand-assets.mjs`；
> 物料缺失即**硬失败**，不静默降级。详见 `specs/013-branding/`、`docs/media-placeholder-icons.md`。

宿主侧回归测试（零设备运行，覆盖纯 JS 的搜索扩展）：`node scripts/test-harmony-tools.mjs`。

### 安装与启动

```bash
hdc uninstall top.fellow99.pi.PiDesktopHos
hdc app install -r electron/build/default/outputs/default/electron-default-signed.hap
hdc shell aa start -a EntryAbility -b top.fellow99.pi.PiDesktopHos
```

> ⚠️ **发布签名的包无法侧载**（会报 `signature verification failed due to not trusted app source`）。
> 真机回归请用 `-BuildMode release -SignMode debug`；release 签名的包只用于 AppGallery 提交。
> 部署前**必须确认屏幕已解锁**（锁屏会硬阻断 `aa start`）。

### 真机取证

```bash
hdc shell "hilog -x | grep pi-desktop"     # 应用日志（主进程与 ArkTS 层共用该 tag）
hdc shell aa dump -a                       # 观察 Ability 状态
hdc fport tcp:19229 tcp:9229               # CDP 调试（仅 debug 构建；生产必须移除 --inspect）
```

> ⚠️ `hdc` 偶发 `need connect-key`，且在 Git-Bash 下会改写设备侧 POSIX 路径参数
> （需 `MSYS_NO_PATHCONV=1`）；`fport` 映射的生命周期不稳定，建转发与消费应尽量在同一次调用内完成。

## 权限

**必须申请（ACL，受限权限，共 3 项）**：

- `ohos.permission.kernel.ALLOW_WRITABLE_CODE_MEMORY`（`system_basic` / since API 14 /
  `system_grant`）—— 启用 Electron/V8 的 JIT，引擎必需，不可删除。
- `ohos.permission.READ_PASTEBOARD`（`system_basic` / since API 11 / `user_grant`）—— 用户把
  剪贴板中的文本 / HTML / 图片粘贴到对话输入框时读取。
- `ohos.permission.READ_WRITE_DESKTOP_DIRECTORY`（`system_basic` / since API 11 / `user_grant`）——
  所选工作目录位于桌面目录时直接读写。

**开放权限**（共 21 项；写进 `requestPermissions` 即安装时授予，`user_grant` 项首次使用时另弹窗）：
`INTERNET`、`GET_NETWORK_INFO`、`KEEP_BACKGROUND_RUNNING`（electron 模块，配合
`backgroundModes: ["taskKeeping"]`）、`ACCESS_CERT_MANAGER`、`RUNNING_LOCK`、`PRINT`、
`PREPARE_APP_TERMINATE`、`ACCESS_BIOMETRIC`、`FILE_ACCESS_PERSIST`、`PRIVACY_WINDOW`、
`WINDOW_TOPMOST`、`INHERIT_PARENT_PERMISSION`、`kernel.IGNORE_LIBRARY_VALIDATION`、
`kernel.EXEMPT_ANONYMOUS_EXECUTABLE_MEMORY`、`GYROSCOPE`、`ACCELEROMETER`、`GET_FILE_ICON`、
`LOCK_WINDOW_CURSOR`、`READ_WRITE_DOWNLOAD_DIRECTORY`、`READ_WRITE_DOCUMENTS_DIRECTORY`、
`CUSTOM_SCREEN_CAPTURE`。

**本工程不需要**：二进制证书（AGC `certType: 4`，不随包分发自有 ELF）、
`ALLOW_EXTERNAL_NATIVE_CODE`、`kernel.LOAD_INDEPENDENT_LIBRARY`、
`ACCESS_USER_FULL_DISK` / `READ_WRITE_USER_FILE`、四个 `*PLUGIN*` 权限，以及
`CUSTOM_SANDBOX` / `RUN_ANY_CODE` / `SANDBOX_ACCESS_MANAGER` /
`GET_DEVICE_INDEPENDENT_BINARY_CERT` / `SET_DEVICE_INDEPENDENT_BINARY_CERT_STATUS`。

可直接照填 AGC 表单的申请文案、完整权限清单与提交纪律见
[docs/ACL申请清单.md](docs/ACL申请清单.md)；模块规格见
[specs/108-signing-identity/](specs/108-signing-identity/)；上架前置清单见
[docs/工程规划.md](docs/工程规划.md) §11.4、§11.5。

## 能力边界（设备侧已知限制）

> 下表是 [docs/鸿蒙环境能力清单-v0.11.1.md](docs/鸿蒙环境能力清单-v0.11.1.md) 的**结论摘要**；
> 该文件是设备侧能力的**唯一权威**（§A–§D 为需求 101 的实测原状，**REV-1 / REV-2** 为后续修订，
> 冲突处以修订节为准）。

| 能力 | 状态 | 原因 |
|---|---|---|
| 主 UI（Pi Desktop Web） | ✅ | 进程内服务器 + Chromium 渲染 |
| 会话持久化 / 续接 | ✅ | JSONL 落沙箱 `pi-agent/sessions/` |
| 文件读写 / 编辑 / 列目录 | ✅ | 纯 Node.js |
| 命令执行（`bash` 工具） | ✅ | 由 `extensions/harmony-exec.js` **同名顶替**：常驻非 PTY `/system/bin/sh`（mksh R59）+ 随机哨兵行，结束判定只看 stdout、**不等** `exit`/`close` |
| 文件查找 / 内容搜索（`find` / `grep` 工具） | ✅ | 由 `extensions/harmony-search.js` **同名顶替**：纯 JS 遍历，**零 `fd`/`rg`、零子进程**；`rg`/`fd` 仍不存在，但不再需要 |
| 终端面板 / PTY | ❌ | `node-pty` 随包只有 `darwin-arm64`/`win32-arm64` 预编译产物（**L2 已证**）；内核是否也拒绝**未证伪** |
| `git` 集成 / worktree | 🔧 | 设备仍无 `git` 二进制；需求 **204-plugin-git** 改为随包纯 JS **`harmony-git`** 扩展（isomorphic-git 1.44.2）：21 个 `git_*` 工具 + `git_credentials`，覆盖本地生命周期与 HTTP(S) clone/fetch/push（不支持 `rebase`/`blame`、SSH 远端、SHA-256 仓库、worktree）。代码已随 HAP 装配并通过主机侧测试，专项真机轮次尚未归档（[specs/204-plugin-git/](specs/204-plugin-git/)） |
| 插件联网安装 | ❌ | PL1「仅本地源」+ `PI_OFFLINE=1`；设备无 npm/git |
| MCP stdio 服务器 | ⚠️ | 阻塞根因（子进程结束事件不送达）已随 `bash` 顶替解除，通道级验证通过；**未接真实 MCP 服务器**（`config/mcp.json` 为空） |
| 子进程内跑 Node 脚本 | ❌ | `node -e` 无 stdout/stderr 且进程变僵尸；**终止原因未取得** |
| 用户目录（Desktop/Documents/Download）读写 | ❌ | OS 授权门；需在 *设置 → 应用 → 允许访问* 授权并**重启应用**，应用内审批不改变这一点 |
| 符号链接（`symlink`） | ❌ | 应用域与 shell 域**都**拒绝（`EACCES` / `Permission denied`） |
| 开机自启 / 后台常驻 | ❌ / ⚠️ | 只有只读接口、无公开 setter；2in1 下最小化不产生真实后台态 |
| 命令的文件围栏 | ⚠️ | `bash` 子进程以应用身份（uid `20020215`）运行，**绕过 pi 的文件审批流**；缓解手段仅为技能层约束 |

详见 [skills/harmony-runtime-capabilities/SKILL.md](skills/harmony-runtime-capabilities/SKILL.md)
（面向模型的运行期摘要）与 [docs/工程规划.md](docs/工程规划.md) §9.3（降级表）、§11（风险与开放问题）。

## 文档

| 文档 | 内容 |
|---|---|
| [docs/工程规划.md](docs/工程规划.md) | **工程规划（source of truth）**：做什么、怎么做、按什么顺序做、有哪些风险 |
| [docs/鸿蒙环境能力清单-v0.12.1.md](docs/鸿蒙环境能力清单-v0.12.1.md) | 设备侧能力结论的**权威文档**（能力 × 状态 × 根因层 L1–L4 + 证据；本版轮次产出）。0.11.1 轮次的清单 [docs/鸿蒙环境能力清单-v0.11.1.md](docs/鸿蒙环境能力清单-v0.11.1.md)（**REV-1/REV-2**）保留可比对 |
| [docs/真机验证记录.md](docs/真机验证记录.md) | 逐轮真机验证的环境、步骤、结论（轮次 0–4） |
| [docs/media-placeholder-icons.md](docs/media-placeholder-icons.md) | 图标物料与生成规则（需求 103） |
| [docs/ACL申请清单.md](docs/ACL申请清单.md) | ACL 申请手册：3 项受限权限的**可直接照填**申请文案、21 项开放权限清单与「不申请」清单 |
| [specs/README.md](specs/README.md) | 规格索引、文档规范与版本需求（101+）清单 |
| [specs/101-host/](specs/101-host/) | Host 宿主（环境装配 / 进程内服务器 / 就绪判定） |
| [specs/011-version-0.11.1/](specs/011-version-0.11.1/) | 版本收敛 0.11.1（spec / plan / tasks / test-cases） |
| [specs/106-harmony-js-tools/](specs/106-harmony-js-tools/) | 纯 JS 工具扩展：`bash` / `find` / `grep` 同名顶替 |
| [specs/013-branding/](specs/013-branding/) | 品牌化：文案 / Logo / 图标物料 / 禁用版本检测 |
| [specs/108-signing-identity/](specs/108-signing-identity/) | 签名与应用身份：bundleName / 显示名、签名材料仅内存注入、ACL 归属、`versionCode` |
| [runtime-overlays/README.md](runtime-overlays/README.md) | 运行时定制清单与 prune/overlay 机制（23 个文件） |
| [patches/README.md](patches/README.md) | 为什么本版本补丁集为空（8 条候选逐条源码核实） |
| [config/README.md](config/README.md) | 运行时预置配置的每个键为什么这样设 |
| [extensions/README.md](extensions/README.md) | 壳专用扩展机制、编写约定与同名顶替说明 |
| [skills/README.md](skills/README.md) | 壳专用技能格式与维护纪律 |

## 相关工程

- [harmonypc-electron](https://atomgit.com/jianguoxu/harmonypc-electron)（同级 `../harmonypc-electron`）—— Electron-on-鸿蒙运行时
- [pi](https://github.com/earendil-works/pi)（同级 `../pi`）—— 被封装宿主
- [pi-web](https://github.com/agegr/pi-web)（同级 `../pi-web`）—— 被复用 UI 与服务端

## 许可证

MIT
