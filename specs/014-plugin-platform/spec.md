# 014 — 插件机制（plugin-platform）· pi-desktop-hos 落点（Electron on HarmonyOS）

> **需求编号:** 014-plugin-platform · **端:** Electron 37.2.3 on HarmonyOS（HAP）
> **权威规格:** 父工程 [`../../../specs/014-plugin-platform/spec.md`](../../../specs/014-plugin-platform/spec.md)
> **Status:** Implemented（代码同构）；构建 ⬜

## 1. 本端职责

本端是 Electron 运行时，接线与 `pi-desktop` **同构**：

| 面 | 本端落点 |
|---|---|
| 宿主 | `src-main/main.js` 起 `createPluginHost({ platform: "desktop", supportsIsolated: true })`（配置根为 `homedir()/.pi-desktop`） |
| 发布 | 同一 `Symbol.for("@fellow99/pi-desktop/plugin-host/v1")` 全局注册表 |
| 启动/退出 | pi-web 就绪后启动；退出链先 `stop()` |
| 独立进程 | `utilityProcess.fork()`（Electron 37 具备）；不可用时退 `fork(process.execPath, { ELECTRON_RUN_AS_NODE: "1" })` |
| 原生能力 | dialog / Notification / shell / clipboard（同桌面） |
| UI | 同一份 pi-web 补丁（`patches/<tag>/0001-plugin-platform.patch`，构建期应用） |

## 2. 本端特有约束

- **FR-014-H01** 与 `pi-desktop` 共享同一份宿主包（npm 依赖钉版），MUST NOT 各自维护分支。
- **FR-014-H02** 载荷（`pi-dist`）与插件宿主同处 Electron 主进程，宿主包随 `package.json` 依赖进入打包。
- **FR-014-H03** 文件系统权限受 HarmonyOS 沙箱约束：`homedir()` 下可写，`dialog` 能力按系统弹窗行为实现。

## 3. 验证状态

| 项 | 状态 |
|---|---|
| 代码接线 | ✅（与 desktop 同构） |
| HAP 构建 | ⬜ 需重装载荷（`collect-pi` / `collect-runtime`）后执行 |
| 真机功能 | ⬜ 待安排 |
