# patches/ — 上游补丁集

> **现状（2026-12-28）**：**3 条**补丁（`patches/v0.26.1/` 为当前生效目录，`0002-session-export` 已随上游 #2311 退役，rebase 记录见 §0.0；旧目录保留可追溯——上游 `pi-web` 已 checkout 至 `v0.24.1` 时构建脚本按 `patches/<tag>/` 自动选取）；`0004-sync-daemon-settings-tab` 已于上轮退役：中枢服务对接统一由 `pi-desktop` 提供，本工程不再内嵌 sync-daemon）。`patches/v0.12.1/` 按 v0.12.1 生成；`v0.13.0`、`v0.14.2`、**`v0.15.0`** 为同内容副本；`v0.14.1` 上游 `DirectoryPicker.tsx` 有实质改动（#1462 backdrop 按下追踪）致 `0001-workspace-picker-roots` 上下文漂移，已在 `patches/v0.14.1/` 重出（**保留上游 #1462 修复语义**，在其上重放工作区根 Tab / 面包屑 / 权限归因逻辑），`0002-session-export` 为同内容副本；v0.15.0 补丁领域唯一交集是 session-export（上游 `1fbf6c6` 删除被 pi 1.5.0 迭代模板废弃的 `patchExportHtml()`），与本工程两条补丁的 `exportSession()` 守卫 / `webpackIgnore` 改动区域**不重叠**，故 `patches/v0.14.2/` 两条直接拷贝为 `patches/v0.15.0/`（逐字节相同），已在 pristine v0.15.0 上按序幂等应用验证（累计 dry-run 14/14 全绿，含 ark/android 集合）；旧目录保留可追溯 —— `0001-workspace-picker-roots.patch`（编号 `P203-1`）与 `0002-session-export-in-process-fallback.patch`（编号 `PFIX-1`）。
> 本文件 §1 起的历史结论（「本版本为空」）保留可追溯；补丁登记见 §0。


## 0. 已登记补丁 — `P014-1`

### P014-1 — pi-web 插件平台槽位（面板标签页 + 设置分区注册表化 + `/api/platform-plugins/**`）

| 项 | 内容 |
|---|---|
| 文件 | `patches/v0.25.0/0000-plugin-platform.patch`（UTF-8 / LF，**与 `pi-desktop` 的同名补丁逐字相同**） |
| 全局编号 | `P014-1` |
| 打补丁的上游 | `pi-web` tag **`v0.25.0`**（`167d493f`） |
| 为什么编号是 `0000-` | 本工程 v0.22.0 目录下已有 `0001`–`0008`；该补丁与它们**无交集**（只新增文件 + 7 处最小插入），但必须先落，故用 `0000` 前缀，避免与既有编号冲突、也不打乱既有补丁的文件名 |
| **触发条件** | 需求 `014-plugin-platform`：pi-web 无 UI 插件插槽（ADR 0008 收窄；CONTRIBUTING 拒收 UI slots beyond a web card）。插件平台需要面板标签页槽与**可动态注册**的设置分区 |
| **实施时机** | 构建期，与其它补丁同一阶段：`prepare-next` / `assemble-payload` 的补丁阶段按文件名排序幂等应用，构建后回退；`../pi-web` 在构建窗口外保持 pristine |
| **替代方案** | ① 复用 web cards（只换工具卡卡体，加不了面板与设置分区，否决）；② 运行时 DOM 注入（依赖上游 DOM、React 重渲染丢弃、升级静默失效，否决）；③ 每插件一条补丁（漂移面随插件数线性增长，否决） |
| **为什么路径是 `/api/platform-plugins/**`** | `/api/plugins/**` 已被 pi-web 自身占用（pi 包管理）。两套概念必须分路径 |
| **载荷门禁** | `assemble-payload` 的 `PI_WEB_PATCH_MARKERS` 含 `platform-plugins` —— 补丁「应用了但没进产物」会被拦下 |
| **回退方式** | 在同一阶段反向应用；本工程关停/回退脚本按登记清单处理 |
| **规格 / 设计** | 父工程 `specs/014-plugin-platform/`、`docs/014-插件机制.md` |

## 0.0 v0.26.1 rebase 记录（2026-12-28）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.26.1`**（`5e5d582f`）· `pi` tag **`v1.12.0`**（`145f6b3a1f`） |
| 生成方式 | 独立 detached worktree @ `v0.26.1`；`v0.25.0` 补丁逐条 `git apply --reject` → 冲突 hunk 手工重放 → 逐条 commit → `git diff HEAD~1 HEAD > patches/v0.26.1/<同名>.patch`；UTF-8 / LF |
| 上游变更（v0.25.0→v0.26.1） | 63 提交 / 250 文件：安卓应用与手机远程访问（beta，#2361）、升级 pi 1.12.0（#2337）、粘贴文件附件（#2314）、Markdown 预览引用（#2354）、系统提示词面板（#2279）、隐藏文件夹排最后（#2318）、移动端 Back 分层关闭（#2278）、会话导出改进程内（#2311）、CLI 启动不写安装目录（#2381）、终端跟随应用主题（#2375）等 UI/性能/安全修复 |
| 冲突与处置 | `SettingsPanel.tsx`（plugin-platform）与 `lib/directory-browser.ts`（workspace-picker-roots）上下文冲突：上游 #2278 改 Back 分层、#2318 改排序比较器（隐藏文件夹排最后）；手工重放保留上游语义与本工程工作区根 / 插件设置分区语义。**`0002-session-export` 丢弃**：上游 #2311 删除 CLI-spawn 路径、改为始终进程内 `exportFromFile`，已取代本工程「鸿蒙/安卓强制进程内导出」守卫补丁（用户确认） |
| 验证 | pristine v0.26.1 worktree 顺序 apply 全绿（3/3）；反序 reverse 后 `git status --porcelain` 为空 |

## 0.0 v0.25.0 rebase 记录（2026-12-25）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.25.0`**（`167d493f`）· `pi` tag **`v1.11.0`**（`968e93846b`，与上轮相同） |
| 生成方式 | 独立 detached worktree @ `v0.25.0`；`v0.24.1` 补丁逐条 `git apply --reject` → 冲突 hunk 手工重放 → 逐条 commit → `git diff HEAD~1 HEAD > patches/v0.25.0/<同名>.patch`；UTF-8 / LF |
| 上游变更（v0.24.1→v0.25.0） | 51 提交 / 206 文件：预览密钥双清单轮换且失败中止启动（`0f36ef55`）、Android Back 用 `CloseWatcher`（`#2229`）、打包启动器改进、i18n 懒加载及 UI/性能修复 |
| 冲突与处置 | `SettingsPanel.tsx`（plugin-platform）、`DirectoryPicker.tsx` / `lib/directory-browser.ts`（选择器补丁）上下文冲突；手工重放保留上游 `useBackToClose` 与 `compareFileNames` 语义，并保留本工程补丁语义；其余补丁带 offset 干净应用 |
| 验证 | pristine v0.25.0 worktree 顺序 apply 全绿（7/7 或 4/4）；反序 reverse 后 `git status --porcelain` 为空 |

## 0.0 v0.24.1 rebase 记录（2026-12-24）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.24.1`**（annotated tag，commit `216256170b09d537383fa568cd27c1303ed8bfb4`，`Release v0.24.1`）· `pi` tag **`v1.11.0`**（`968e93846beaa5c881d32ed95dd8b7be072e323f`，`Release v1.11.0`） |
| 生成方式 | 独立 detached worktree（**绝对路径** `pi-desktop-hos/.tmp/wt-0241`，`git -C ../pi-web worktree add --detach <abs> v0.24.1`；先确认 HEAD=`21625617` 且工作树干净）；4 条 `patches/v0.23.0/` 补丁按文件名排序依次 `git apply --reject --whitespace=nowarn` → 全部干净应用（零 `.rej`，仅上下文行号偏移）→ 逐条 `git add -A` → `git -c user.name=fellow99 -c user.email=fellow99@163.com commit` → `git diff HEAD^ HEAD > patches/v0.24.1/<同名>.patch`；全目录 **UTF-8 / LF** |
| 上游变更（v0.23.0→v0.24.1） | 197 文件，+9446/−1079：`pi` 升级 **v1.11.0**；通知开关（浏览器通知 / 回合完成 / 需输入，#2171）；顶栏面板在外部按压或 Esc 时关闭（#2205）；工具卡片 diff / 图片随其余输出默认折叠（`8a119efe`）；子 agent 环境隔离加固（#2175 子 agent shell 命令环境消毒、#2176 worktree 隔离守卫子目录与只读会话） |
| 冲突与处置 | 本壳 4 条**全部干净应用、零手工重放**（与 `pi-desktop` 同轮 v0.24.1 rebase 先例一致）：上游本轮未重写本补丁所有权区域（`components/DirectoryPicker.tsx` / `lib/directory-browser.ts` / `app/api/cwd/**` / `app/api/sessions/[id]/export/route.ts` / `lib/i18n/messages/**`）；`components/AppShell.tsx` 上游改动面大，但 `0000` 的 plugin import / `0003` 的 `pi-back` 监听 hunk 上下文完整、按偏移落地；`0000` 新建的 11 个文件（6 个 `/api/platform-plugins/**` 路由 + `PluginTab.tsx` / `PluginSettingsSection.tsx` / `lib/plugin-registry.ts` / `lib/plugin-host-bridge.ts`）零漂移 |
| 验证 | ① pristine v0.24.1 worktree（`.tmp/wt-verify-0241`）按文件名排序依次 `git apply --check` + `git apply` 全绿（4/4，后序依赖前序）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ 树一致性：v0.24.1 补丁按序应用后 `write-tree` 与生成提交树（`23ccd3b9`）逐字节一致；收尾两个 worktree 均 `worktree remove --force` 清理 |

## 0.0 v0.23.0 rebase 记录（2026-12-22）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.23.0`**（`3e8d655b`，`Release v0.23.0`） |
| 生成方式 | 独立 detached worktree `../.tmp/wt-023`；逐条 `git apply`（`0001`/`0003` 先 `--reject` 再手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.23.0/<同名>.patch`；全目录 **UTF-8 / LF** |
| 冲突与处置 | `0000-plugin-platform`：直接采用 `pi-desktop/patches/v0.23.0/0001-plugin-platform.patch`（两工程语义逐字相同；在 worktree 上干净应用后重生成的补丁与其**逐字节一致**）。`0001-workspace-picker-roots`：1 处拒绝 —— 上游 v0.23.0 把 `lib/directory-browser.ts#getBrowseStartDirectory` 的 `homedir()` 换成 `runtimeHome()`（跨模块包装避开 Next 文件追踪 glob，#2083），手工合并为 `getWorkspaceRoots().find((root) => root.id === "sandbox")?.path || runtimeHome()`，注释同口径改写；其余 hunk 按偏移干净应用。`0002-session-export`：干净应用（上游本轮未触及 `export/route.ts` 守卫区域）。`0003-system-back`：1 处拒绝 —— 上游 v0.23.0 把 `openSettingsSection` 的依赖数组 `[]` 改为 `[isMobile]`（GetStarted / 侧栏重构连带），hunk 上下文漂移，按偏移在 `openSettingsSection` 之后、`handleSidebarToggle` 之前手工重放（`+` 行与旧补丁逐字相同） |
| 验证 | ① pristine v0.23.0 worktree 按文件名排序依次 `git apply --check` + `git apply` 全绿（4/4）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ 语义对比（v0.22.2+补丁 worktree vs v0.23.0+补丁 worktree）：`app/api/cwd/browse/route.ts`、`app/api/cwd/workspace-permission/route.ts`、`app/api/sessions/[id]/export/route.ts` **逐字节相同**，`lib/directory-browser.ts` 差异仅为上游 homedir→runtimeHome 重构（含我方合并行），i18n 五包差异全为上游客观新增键（我方 `sidebar.customPath` 等编辑两侧一致），`AppShell.tsx` 的 `pi-back` 块未被上游触及 |

## 0.0 v0.22.2 rebase 记录（2026-12-12）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.22.2`**（`a2d252698c34400704c9bc3bb624ee6025475ed2`，annotated tag，`Release v0.22.2`）· `pi` tag **`v1.10.0`**（`23b38e60d`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-0222 v0.22.2`；逐条 `git apply` → `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.22.2/<同名>.patch`；全目录 **UTF-8 / LF** |
| 冲突与处置 | **1 条需重放**（`0000-plugin-platform`）：上游 v0.22.2 首屏面板懒加载重构了 `AppShell.tsx` / `SettingsPanel.tsx` 的 import 区，两处 import 插入手工重放，语义逐字不变；`0001`–`0003` 干净应用（上游本轮未触及 cwd/browse、session export、system-back 的补丁所有权区域） |
| 验证 | ① pristine v0.22.2 worktree 按文件名排序依次 `git apply --check` + `git apply` 全绿（4/4）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

## 0.0 v0.22.0 rebase 记录（2026-12-10）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.22.0`**（`50ce24a34544d593df951b905930d95175e9096c`，annotated tag `843212309219f3bb670360a3a3d1f38f22ff3de9`，`Release v0.22.0`）· `pi` tag **`v1.9.0`**（`1a6ac0bd5f435e21e35f1f9314ac24765664820d`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-022 v0.22.0`；逐条 `git apply` → `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.22.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.21.0→v0.22.0） | 181 文件（含扩展页脚/页眉、`stop_subagent`、`@` 菜单显式路径、终端多开、samplingParams 编辑等；`isHomeRelative` 自 `lib/directory-browser.ts` 抽出并在 `app/api/cwd/validate/route.ts` 导入） |
| 冲突与处置 | 本仓 4 条**全部无冲突**（按序累加实测）：上游本轮未触及 `app/api/cwd/browse/route.ts`、`components/DirectoryPicker.tsx`、`lib/directory-browser.ts`（我方 `0001` 所有权文件）；`components/AppShell.tsx` +32/−8 但 `pi-back` hunk 上下文完整；i18n 四包新增键与本补丁键无重叠 → 按新基线重生成（hunk 行号顺移，**语义逐字不变**） |
| 验证 | ① pristine v0.22.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（4/4；后序补丁依赖前序已应用）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ i18n 键集校验：`Object.keys(enMessages)` ⊆ `en` / `zh-CN` / `zh-TW` / `ko` 各语言包键集 |

## 0.0b v0.21.0 rebase 记录（2026-12-06）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.21.0`**（`0b010e2df52dfedc249a9b573190c46cd7048efb`，annotated tag `e483da43b795eed115a893e000662cf791de14c3`，`Release v0.21.0`）· `pi` tag **`v1.8.0`**（`867444aa64f64a5dd69efe74a620530fa5fd37ea`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-021 v0.21.0`；逐条 `git apply --reject`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.21.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.20.0→v0.21.0） | 373 文件，+28978/−13403 |
| 冲突与处置 | 本仓 **1 条**（`0001`）上下文漂移；四端合计 6/16 条需手工重放 |
| 验证 | ① pristine v0.21.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（3/3；后序补丁依赖前序已应用）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ i18n 键集校验：`Object.keys(enMessages)` ⊆ `en` / `zh-CN` / `zh-TW` / `ko` 各语言包键集 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-workspace-picker-roots` | **上下文漂移，手工重放**：上游 0.21.0 重写了 `components/DirectoryPicker.tsx` 的加载竞态（新增 `browseRef`/`editRef`；`motion-open-*` 类；`#dc2626` → `var(--danger)`），导致本补丁 3 个 hunk 拒绝。处置：以三方合并（base=v0.20.0 原文件 / ours=本补丁结果 / theirs=v0.21.0）重放 —— **采纳上游全部修饰性改动**，保留本补丁的「主目录 Tab + 面包屑 + 权限归因 + 无路径输入」语义；`lib/i18n/messages/en.ts` 插入点上下文漂移，`sidebar.customPath` 值在 `en` / `zh-CN` / `zh-TW` 同步改写、`ko` 一并更新为英文占位（本补丁不新增键，无需补 ko 键）。`app/api/cwd/browse/route.ts`、`app/api/cwd/workspace-permission/route.ts`（本补丁新建）、`lib/directory-browser.ts` 上游零改动 |
| `0002-session-export-in-process-fallback` | 无冲突，重生成（`app/api/sessions/[id]/export/route.ts` 上游本轮零改动） |
| `0003-system-back` | 无冲突，重生成。上游把 `components/AppShell.tsx` 大幅重构（+279/−282，toolbar-feed + `useSyncExternalStore`），但 `settingsSection` / `sidebarOpen` / `handleOpenSettings` / `handleSidebarToggle` 均在，本补丁 `pi-back` 监听 hunk 上下文完整 |

## 0.0c v0.20.0 rebase 记录（2026-12-01）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.20.0`**（`ef517d7c86c6f2fbc66a901d6ff2f2215f905116`，annotated tag `06b0012e916a188485d5193dc69e2323ca182223`，`Release v0.20.0`）· `pi` tag **`v1.7.0`**（`fb0fe823539f6d04850f6e34748c01f01f212e1f`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-020 v0.20.0`；逐条 `git apply` → `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.20.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.19.0→v0.20.0） | 71 文件，+4089/−988，11 提交 |
| 冲突与处置 | **零冲突**（本仓 3 条；四端合计 16 条）—— 在 pristine v0.20.0 上按文件名排序**依次** `git apply --check` 全绿；仅按新基线重生成 |
| 验证 | ① pristine v0.20.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（3/3；后序补丁依赖前序已应用，不可单条孤立校验）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-workspace-picker-roots` | 无冲突，按 v0.20.0 重生成（`index` 哈希随上游更新）。`components/DirectoryPicker.tsx`、`app/api/cwd/browse/route.ts`、`app/api/cwd/workspace-permission/route.ts`、`lib/directory-browser.ts` 在 v0.19.0→v0.20.0 **零改动**；`lib/i18n/messages/*.ts` 上游新增 `files.*` / `sidebar.uploadFolder` 等键，与本补丁键**无重叠** |
| `0002-session-export-in-process-fallback` | 无冲突，`app/api/sessions/[id]/export/route.ts` 上游本轮零改动（blob `21a7fd33` 与 v0.19.0 相同）；hunk header 由上一轮沿用的 `@@ -80,7` 校正为本轮真实的 `@@ -69,7`，**仅行号偏差，补丁内容逐字不变** |
| `0003-system-back` | 无冲突，仅 hunk 行号随上游更新（`@ -507` → `@ -511`）。上游给 `components/AppShell.tsx` **新增** `handleFileEntryMoved` / `handleFileEntryDeleted` 两个回调并作为 props 传给 `FileExplorer`，未触碰 `popstate` / 面板开合逻辑，本补丁语义不变 |

## 0.0d v0.19.0 rebase 记录（2026-11-27）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.19.0`**（`7b77aa1a01a74597280dd5bbc9221195411bddf4`，annotated tag `e5192a7557f73dadea42a76aab785f65597f2197`，`Release v0.19.0`）· `pi` tag **`v1.6.1`**（`ef4a1cfcca62b77ad3558337ff3e1c7f6beeadfe`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-019 v0.19.0`；逐条 `git apply`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.19.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.18.0→v0.19.0） | 284 文件，+8976/−2383，44 提交 |
| 冲突与处置 | 见下「本轮变更」 |
| 验证 | ① pristine v0.19.0 上按文件名排序逐条 `git apply --check` + `git apply` 全绿（3/3）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-workspace-picker-roots` | **1 处上下文冲突**：上游 #1757/#1762 系重构把 `components/DirectoryPicker.tsx` 的 `loadDirectories` / `createDirectory` 改用 `readJsonOrThrow`，并把两处 `cause instanceof Error ? … : String(cause)` 改为 `errorMessage(cause)`，导致本补丁的导入 hunk 与两处错误处理 hunk 上下文漂移。处置：`git apply --exclude=components/DirectoryPicker.tsx` 应用其余 6 个文件后，在 v0.19.0 上重放该文件（上游 5 处改动**逐一采纳**：`readJsonOrThrow` 导入 + `errorMessage` 导入 + `createDirectory` 改用 `readJsonOrThrow` + 两处 `errorMessage(cause)`）；`loadDirectories` 仍保留本补丁的 `BrowseFailure`（需读回 `code`/`permType`/`roots`，`readJsonOrThrow` 抛出后取不到响应体，故不采纳）。补丁 63369 B → 63335 B |
| `0002-session-export-in-process-fallback` | 无冲突（上游 `app/api/sessions/[id]/export/route.ts` 改动只在 `Content-Disposition` 抽函数处，不在本补丁 hunk 上下文区间），逐字节沿用 |
| `0003-system-back` | 无冲突（上游 `components/AppShell.tsx` +45/−22，不在本补丁上下文区间），逐字节沿用 |

## 0.0e v0.18.0 rebase 记录（2026-11-22）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.18.0`**（`2daa0d131eae6c2fd8c2a80872eee01ea3c7a0a1`，annotated tag `38bb6805`，`Release v0.18.0`）· `pi` tag **`v1.6.0`**（`faac585884ae2c013a6b1400f3e9e77f10b34bac`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-018 v0.18.0`；逐条 `git apply`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.18.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 行尾口径修正 | v0.17.0 目录下 19 条补丁中 15 条为 **CRLF**（`pi-desktop/0001` 与四条 `sync-daemon`/`system-back` 系为 LF）。在 LF 工作树（WSL/Linux）上 `git apply` 对 CRLF 补丁必然失败，只有 Git-for-Windows（`core.autocrlf=true`）能容错。本轮起**统一 LF**，与「UTF-8 / LF」纪律一致，并已在 LF 环境下逐条验证可应用 |
| 上游变更（v0.17.0→v0.18.0） | 127 文件，+4874/−946，34 提交 |
| 冲突与处置 | 见下「本轮变更」 |
| 验证 | ① pristine v0.18.0 上按文件名排序逐条 `git apply --check` + `git apply` 全绿；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空（受影响文件 SHA-256 逐条还原） |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-workspace-picker-roots` | 无冲突（上游 `DirectoryPicker.tsx` / `lib/directory-browser.ts` 在 v0.18.0 未变），按上下文重新生成 |
| `0002-session-export-in-process-fallback` | **删除冗余 hunk**：上游 #1695 已自行给该动态 import 加上 `/* webpackIgnore: true */`（与本补丁原第二 hunk 同一处、同一写法），故本轮只保留首 hunk（`if (cliPath && existsSync(process.execPath))` 运行时守卫），补丁由 1798 B 缩至约 965 B |
| `0003-system-back` | 无冲突（`components/AppShell.tsx` 有上游改动但不在本补丁上下文区间），重新生成 |

## 0. 已登记补丁

### P203-1 — 四主目录「选择工作区目录」对话框

| 项 | 内容 |
|---|---|
| 文件（v0.11.1 生成，保留可追溯） | `patches/v0.11.1/0001-workspace-picker-roots.patch` |
| 全局编号 | `P203-1`（只增不改、不复用） |
| 被 patch 的上游（v0.11.1 生成） | `pi-web` tag `v0.11.1`（`e783721`） |
| 文件（v0.19.0 再生成，**当前生效**） | `patches/v0.19.0/0001-workspace-picker-roots.patch`（63335 B；UTF-8 / LF） |
| 被 patch 的上游（v0.12.1 再生成） | `pi-web` tag **`v0.12.1`**（`f83b1a5`）—— 由 v0.11.1 版补丁按 v0.12.1 上下文再生成（独立 detached worktree：`git worktree add --detach <tmp> v0.12.1` → `git apply` 旧补丁 → `git diff --cached > patches/v0.12.1/…` → `git reset --hard`），**语义未变**（四主目录工作区选择器）；相对 v0.11.1 版**只有三套 `lib/i18n/messages/*.ts` 的 blob 哈希与 hunk 行号差异** —— 上游在 v0.12.1 给这三套 locale 各加 5 行（`git diff --numstat v0.11.1 v0.12.1` = 各 `+26/-12`），表现为 hunk 头 `@@ -279,7 +279,7 @@` → `@@ -284,7 +284,7 @@`；其余 4 个文件逐字节相同 |
| 触及文件（7） | `lib/directory-browser.ts`（只增 + `getBrowseStartDirectory` 缺省起点）、`app/api/cwd/browse/route.ts`、`app/api/cwd/workspace-permission/route.ts`（新增）、`components/DirectoryPicker.tsx`、`lib/i18n/messages/{zh-CN,en,zh-TW}.ts`（入口文案「自定义路径…」→「选择工作区目录…」） |
| **触发条件** | pi-web **没有** UI 插槽 / 客户端面插件机制：pi 扩展的 `ctx.ui` 只有 `select`/`confirm`/`input`/`editor` 四种对话框，`custom()` 在 RPC 模式返回 `undefined`（`pi/packages/coding-agent/docs/rpc-extension-ui.md`）。因此「四个主目录 Tab」这一对话框改造**无法**用插件机制实现，也没有任何上游现成机制可替代（对比：PL1 安装闸门有 `PI_OFFLINE` 等三点可选）。 |
| **实施时机** | 需求 `203-plugin-workspace-picker` 开发期一次性生成；由 `scripts/prepare-next.mjs` 阶段 **1b** 在每次 `next build` 前**幂等应用**（`--reverse --check` 命中即跳过）。 |
| **替代方案** | ① 纯插件方案：退化为 `ctx.ui.select` 列表，放弃四 Tab 与面包屑围栏（不满足验收标准 AC-1/AC-4，已否决）；② 只改 pi-web 工作树不打补丁：违反「上游工作树零改动」纪律、上游升级即丢失（已否决）；③ 自建独立 UI 页面/路由：改动面最大且重造目录浏览（已否决）。 |
| 往返校验 | 构建期强制执行「应用 → 反向 → 断言 SHA-256 还原」（FR-203-022），并断言 `lib/directory-browser.ts` 含 `WORKSPACE_ROOTS_ENV`。构建成功后由阶段 6 **自动回退**，pi-web 结束时 pristine（FR-203-023）。另由 `scripts/test-workspace-picker.mjs` 的 44 断言在零设备条件下复验。 |
| 生成方式 | 独立 detached worktree（`git worktree add --detach <tmp> v0.11.1`）上修改并 `git diff` 导出；不含 `package-lock.json`、不含二进制。 |
| 回退方式 | `git -C ../pi-web apply --reverse patches/v0.18.0/0001-workspace-picker-roots.patch`（v0.11.1 目录版：`patches/v0.11.1/0001-workspace-picker-roots.patch`） |
| 规格 | `specs/203-plugin-workspace-picker/`、`docs/203-插件-选择工作区目录.md` |

### PFIX-1 — 会话导出在「无独立运行时二进制」的设备上回退到进程内导出

| 项 | 内容 |
|---|---|
| 文件（v0.11.1 生成，保留可追溯） | `patches/v0.11.1/0002-session-export-in-process-fallback.patch` |
| 全局编号 | `PFIX-1`（只增不改、不复用；缺陷修复补丁，不挂编号需求） |
| 被 patch 的上游（v0.11.1 生成） | `pi-web` tag `v0.11.1`（`e783721`） |
| 文件（v0.18.0 再生成，**当前生效**） | `patches/v0.18.0/0002-session-export-in-process-fallback.patch`（965 B；sha256 `d5b1b48a3fef5b5bd2fc6ad78e7f9d169016d7a74f82108b4d32b5fc460c55f8`；LF） |
| 被 patch 的上游（v0.12.1 再生成） | `pi-web` tag **`v0.12.1`**（`f83b1a5`）—— 由 v0.11.1 版补丁按 v0.12.1 上下文再生成（独立 detached worktree：`git worktree add --detach <tmp> v0.12.1` → `git apply` 旧补丁 → `git diff --cached > patches/v0.12.1/…` → `git reset --hard`），**语义未变**（会话导出进程内回退）；`app/api/sessions/[id]/export/route.ts` 在 v0.11.1→v0.12.1 之间无上游改动（`git diff --numstat v0.11.1 v0.12.1` 无输出），故与 v0.11.1 版**逐字节相同**（`diff` 无输出） |
| 触及文件（1） | `app/api/sessions/[id]/export/route.ts`（**v0.12.1 再生成后**为 `:222` 的 spawn 前置条件加 `existsSync(process.execPath)`；`patches/v0.11.1/` 版为 `:219` —— 上游 `+5 行偏移`，见 `logs/20261015-1/T03-patches.txt`） |
| **触发条件** | 真机点「完整历史」→ `/api/sessions/<id>/export` 走 `exportSession()` 的 **spawn CLI** 分支：`execFileAsync(process.execPath, [cliPath, "--export", …])`。设备上 `process.execPath` = `/data/app/electron.org/electron_1.0/bin/electron/electron` —— **该路径不存在**（实测 `fs.existsSync` 为 false），且鸿蒙侧本就没有可用的独立 node/electron 可执行文件，于是 `spawn … ENOENT` → 路由 500，导出页只显示一行 JSON 错误。修前必须先修掉「点『完整历史』闪退」（`PFIX-1` 的上游症状链见 `logs/20261015-crash/`）。 |
| **实施时机** | 2026-10-15 缺陷修复一并生成；由 `scripts/prepare-next.mjs` 阶段 **1b** 幂等应用（排序在 `0001` 之后，两者触及文件不相交、上下文区间不重叠）。 |
| **替代方案** | ① 让设备侧能 spawn：需鸿蒙可用的 node/electron 可执行文件，环境不具备（`docs/鸿蒙环境能力清单-v0.11.1.md` 已登记 spawn/PTY 不可用），且不在本工程可改范围（已否决）；② 把 `dist/cli.js` 从 pi-dist 载荷中删掉以让 `getPiCliPath()` 返回 null：会牵连其它依赖 CLI 的路径，且是「靠删文件改变分支」的隐式耦合（已否决）；③ 在壳侧伪造 `process.execPath`：无法改变「设备上确实没有该二进制」的事实（已否决）。 |
| 往返校验 | 构建期强制执行「应用 → 反向 → 断言 SHA-256 还原」。构建成功后由阶段 6 **自动回退**，pi-web 结束时 pristine。 |
| 生成方式 | 独立 detached worktree（`git worktree add --detach <tmp> v0.11.1`）上修改并 `git diff` 导出；另在该 worktree 内验证「pristine 可应用」「先 0001 再 0002 不冲突」「两条往返后残留 0」。 |
| 回退方式 | `git -C ../pi-web apply --reverse patches/v0.18.0/0002-session-export-in-process-fallback.patch`（v0.11.1 目录版：`patches/v0.11.1/0002-session-export-in-process-fallback.patch`） |
| 规格 | `logs/20261015-crash/`（崩溃取证与修复记录） |

---

## 1. 历史结论（v1.1 / v1.2 / v0.11.1 冻结时点）

**当时本目录没有任何补丁文件。** 那是工程规划 §7 得出的**结论**，不是尚未开始。
补丁按上下游版本分目录（`patches/<tag>/`），上游升级时**新建目录**、旧目录保留可追溯。
本工程的上游基线是：

| 上游 | 基线 | 本工程消费方式 |
|---|---|---|
| `pi` | tag `v1.1.0`（`Branch_v1.1.0`） | 源码引用：`npm install` 产出 `@earendil-works/*` 依赖树 |
| `pi-web` | tag `v0.11.1`（`Branch_v0.11.1`） | 源码引用：`npm ci` + `next build` → 收集 `.next` 产物 |

因此本版本的目录名应为 `patches/v0.11.1/`（按被 patch 的那一侧的上游 tag 命名）。它现在
是空的，所以**不建目录** —— 空目录在 git 里不存在，建了也会被丢弃，徒增误导。第一条
补丁出现时再建，并在本文件里登记。

## 为什么 0 条就够

每一条「可能需要补丁」的问题，在实测/源码核实后都被上游现成机制覆盖了：

| 潜在补丁 | 为什么不需要 |
|---|---|
| Node 版本门禁（上游声明 `>=22.19.0`，运行时是 Node 22.17.0） | 该门禁位于 `pi-web/bin/node-version.js`，只作用于 `bin/pi-web.js` 这个入口。本工程**不经该入口**（采用主进程进程内嵌入 Next 服务器，见工程规划 §4.2），门禁根本不触发。pi 侧对 Node 新特性普遍用运行时守卫（例：zstd 是 `typeof zlib.zstdCompressSync !== "function"` 判空后才用）。 |
| 插件/包安装闸门 | PL1「仅本地源」由三个上游现成机制覆盖：公开注入点 `DefaultPackageManager.resolve(onMissing)`、总闸 `PI_OFFLINE`（`installMissing()` 首行短路）、本地路径源走 `resolveLocalExtensionSource()` 完全不碰 npm/git。见 §5.1、§5.2。 |
| `node:sqlite` 不可用 | pi 的 SQLite 后端在 `packages/durable`，本工程不消费；pi-web 的会话存储是 JSONL 文件。 |
| zstd / 其它新 Node API | 上游有运行守卫（同上）。 |
| 原生模块（PTY / sharp / koffi） | 本工程**不随包分发任何原生 `.node`**；终端面板降级（§9.2、§9.3）。 |
| 网络绑定 / Host-Origin 头改写 | pi-web 的 `lib/request-security.ts#isApiRequestHostAllowed()` 在 `isIP(hostname)` 为真时直接放行，局域网 IP 字面量天然通过 Host 白名单；同源请求的 `Origin` 与 `Host` 也一致。**因此本工程比参考工程 `dsh-desktop-hos` 少一整套补丁。** |
| symlink / hardlink / chmod 回退 | pi 与 pi-web 的写入路径未依赖它们。**⬜ 若真机实测命中，再按下面的规则补一条回退补丁**，并同步文档 §7 与 §11.2 的开放问题。 |

`pi` 与 `pi-web` 均以 tag + 分支固定，本工程所有「上游机制」结论都在 `docs/工程规划.md`
里**带文件路径**记录。上游升级时逐条复核那些路径，而不是盲目重跑构建。

## 新增补丁时必须遵守的规则

沿用参考工程 `dsh-desktop-hos` 与 `oc-desktop-hos` 的补丁纪律（工程规划 §2.4c、§7）：

1. **幂等**：应用前先 `git apply --reverse --check <patch>`，成功即视为已应用 → 跳过。
2. **冲突即终止**：绝不 `--3way` 强行合并，绝不覆盖上游 checkout 里的用户改动。
3. **不带镜像噪声**：`package-lock.json` 等由 `npm install` 重新生成，不进补丁。
4. **按上游 tag 组织**：`patches/<tag>/`；上游升级时新建目录，旧目录保留可追溯。
5. **不得落在既有补丁的连续上下文区间**（`git apply` 默认前后各 3 行）—— 新补丁一律
   追加到列表末尾，追加前对**每一个**既有补丁跑一遍 `--reverse --check`。
6. **可往返**：正向应用 → 反向应用后受影响文件的 SHA-256 必须完全还原。
7. **只在独立的 detached worktree 里生成与校验**，不在工作树上直接 diff。
8. **登记三要素**：每条补丁必须写明「触发条件 / 实施时机 / 替代方案」，并占用全局
   唯一编号（编号只增不改、不复用）。

## 构建脚本如何消费本目录（已实现，2026-10-14）

`scripts/prepare-next.mjs` 的阶段 **1b**（「上游补丁」）在 `next build` **之前**消费本目录：

```
for (patch of patches/<tag>/*.patch)          # 按文件名排序，确定性
    ├ git apply --reverse --check 命中 → 已应用，skip（幂等，no-op）
    ├ 否则 git apply --check 命中
    │    ├ 记录受影响文件 SHA-256（补丁新增的文件记为 null）
    │    ├ git apply            → 断言「可往返」
    │    ├ git apply --reverse
    │    ├ 断言 SHA-256 与记录值逐条相等（FR-203-022）→ 不等即硬失败
    │    └ git apply（正式生效）+ 断言 directory-browser.ts 含 WORKSPACE_ROOTS_ENV
    └ 两者都失败 → 硬失败中止（**绝不** --3way）
```

补丁目录名 = 被 patch 的那一侧的上游 tag（当前 `patches/v0.11.1/`）。上游升级时**新建目录**、
旧目录保留可追溯，并把 `prepare-next.mjs` 的 `PI_WEB_PATCH_TAG` 与本节同步。

## 与工程规划的对应

- 补丁集登记与理由：`docs/工程规划.md` §7
- 补丁纪律（上下文区间、往返校验、detached worktree 生成）：§2.4c、§7
- 上游基线锚定与升级复核责任：§11.3
- 本条补丁的触发条件与替代方案：本文件 §0（`P203-1`）

---

## v0.11.1 基线复核（2026-10-12，需求 011-version-0.11.1）

上游基线与上一轮**完全相同**（`pi` `v1.1.0` = `abe508e1b`，`Branch_v1.1.0`；`pi-web`
`v0.11.1^{commit}` = `e78372193b`，`Branch_v0.11.1`；两者工作树干净）。本节是**复核留痕**，
不是重复论证：逐条重读上游源码，记录文件与代码构造，以便上游升级时逐条对照。

**复核结论：本版本补丁集仍为 0 条，`patches/v0.11.1/` 目录不建。**

| # | 候选 | 结论 | 复核依据（上游文件 : 位置） |
|---|---|---|---|
| 1 | Node 版本门禁 | 不需要补丁 | `pi-web/bin/node-version.js:3`（`MIN_NODE_VERSION = "22.19.0"`）；唯一导入点 `pi-web/bin/pi-web.js:5`，`:7-10` 不满足即 `process.exit(1)`。全仓无第二处 Node 版本门禁；`engines` 只写在各 `package.json` 且无 `engine-strict`。本工程入口 `src-main/main.js` 直接 require `next/dist/server/lib/start-server.js`，**从不经 `bin/pi-web.js`**。 |
| 2 | 插件/包安装闸门 | 不需要补丁 | `pi/packages/coding-agent/src/core/package-manager.ts:115`（`resolve(onMissing?)` 公开注入点）、`:920`（实现）、`:54-58`（`isOfflineModeEnabled()`）、`:1302-1303`（`installMissing()` **首行**短路）、`:1360`（`resolveLocalExtensionSource()`，只 `existsSync`/`statSync`，不碰 npm/git）；另有 5 处 offline 短路（`:1123/:1218/:1516/:1567/:2021`）。本工程 `src-main/main.js` 默认置 `PI_OFFLINE='1'`。 |
| 3 | `node:sqlite` 不可用 | 不需要补丁 | 硬顶层 import 只在 `pi/packages/durable/src/storage/sqlite/node.ts:3-4`，消费方全在 `packages/coding-agent/src/experimental/`；`pi-durable` **不在** coding-agent 依赖里，`pi-web/node_modules/@earendil-works/` 下也无该包 → 代码路径不可达。pi-web 会话持久化是 JSONL（`pi-web/lib/session-reader.ts:362`）。 |
| 4 | zstd / 其它新 Node API | 不需要补丁 | 守卫 `pi/packages/ai/src/api/openai-codex-responses.ts:212,220`（`process.getBuiltinModule?.("node:zlib")` + `typeof zlib.zstdCompressSync !== "function"` 直接返回 `null`，仅影响 Codex SSE 压缩）。其它新 API 均在 ≤22.17：`fs.globSync`（`package-manager.ts:295`，22.14+）、`util.styleText`（`theme.ts:345`）。pi-web 自身零使用。 |
| 5 | 原生模块（PTY / sharp / koffi） | 不需要补丁 | pi-web 仅 `node-pty`（`pi-web/package.json:59`）；唯一使用是 `lib/terminal-manager.ts:80-95` 函数体内 `require("node-pty")` 的 try/catch（失败即终端面板降级），`:3` 是 `import type` 不触发加载。`sharp` 只是 next 的可选依赖，且 `next.config.ts` 用 `images.unoptimized` 绕过。pi 侧无 node-pty/sharp/koffi。 |
| 6 | 网络绑定 / Host·Origin 头改写 | 不需要补丁 | `pi-web/lib/request-security.ts:97` `if (isLoopbackHostname(hostname) || isIP(hostname)) return true;`；`Host: 192.168.x.y:port` 经 `:92-94` → `:10-22` 归一为纯 hostname 后 `isIP` 放行。同源判定 `:133-141` 用 `canonicalOrigin(origin) === getRequestOrigin(request)`，由 `protocol + host` 构造 → 同源天然相等。**本轮真机复核**：`[ready]` 探测与 CDP 内的 API 调用（Host = `127.0.0.1:<port>`）全部 200，未做任何头改写。 |
| 7 | symlink / hardlink / chmod 回退 | 不需要补丁（残余观察项） | 创建型调用在 pi/pi-web 源码内 **0 处**（`symlinkSync`/`linkSync` 只出现在测试文件）。`chmod` 真实命中 4 处且均**未捕获**：`package-manager.ts:234`、`tools-manager.ts:322`（被 `PI_OFFLINE` 禁用）、`pi-web/lib/global-settings-file.ts:70`、`lib/provider-credential-store.ts:20,62`、`lib/mcp-config-file.ts:324`。真机为 Linux 内核 + POSIX fs；应用域实测行为见 `docs/鸿蒙环境能力清单-v0.11.1.md`。若真返回 `EPERM`，各 API 层会捕获，不崩服务。 |
| 8 | **`pi` 的 `bash` 工具等待子进程结束**（新增候选） | **需要处置，但本轮不产出补丁** | `pi/packages/coding-agent/src/core/tools/bash.ts:114-121`（spawn）→ `:148` `await waitForChildProcess(child)`；决胜逻辑 `utils/child-process.ts:49-135` —— 三条路径**全部以事件为前置**（`close` / `exit` + 双 `end` / `exit` 后 100 ms 空闲），**无轮询、无绝对截止时间**；`bash.ts:132-137` 的 `timeout` 只 `killProcessTree`，而 `timedOut` 判定在 await **之后** → 等待无上界。真机实测（`docs/真机验证记录.md` 轮次 1 发现 11）：stdout 正常返回、`exit`/`close` 事件数组**始终为空**、子进程 1.5 s 起变 `Z`。 |

### 候选 8 为什么不在本轮补

1. **既有决策优先**：`docs/工程规划.md` R14 的首选路线是「**壳扩展替换/包装 `bash` 工具**」
   （零上游补丁），最小上游补丁只是**次选**，且标记为**待决策**。
2. **本需求范围**：011-version-0.11.1 是版本收敛 + 验证，`specs/011-version-0.11.1/spec.md` §2 已把
   「修 `bash` 工具」显式列为 Out of scope；本轮只**登记**该缺口（能力清单报告 + R14），
   不夹带行为改动。
3. **最小补丁形状已探明**（供决策后使用）：在 `waitForChildProcess()` 内加 100–200 ms
   `setInterval` 读 `/proc/<pid>/stat`，`state === 'Z'` 时用第 52 字段作为退出码 `finalize`，
   `ENOENT`（已被回收）同样 `finalize`；必须在 `cleanup()` 里清掉定时器，并保留硬截止兜底。
   ⚠ **不要**改走「轮询 `child.exitCode`」——Node 在同一内部退出回调里先写 `exitCode` 再 emit
   `'exit'`，而真机上该回调从未跑（事件数组为空），`exitCode` 会永远是 `null`。

### 复核方式与局限

- 方式：`git -C ../pi` / `../pi-web` **只读**（`git status --porcelain` 为空），逐条 `grep` + 读源码。
- 局限（**未核实**，不得当作已证）：① `child.exitCode` 的语义只在「Node 内部实现约定 + 真机
  事件数组为空」上推断，未做源码级核实；② `spawnSync` 在真机是否同样卡住未实测（僵尸长期
  不回收说明宿主侧回收机制不可用，而它依赖同一套 libuv 回调）；③ 上游 `>=22.19.0` 门槛的具体
  技术动因未查（CHANGELOG 未给原因），本轮只按 API 清单逐族排查，**不是**穷尽性 API 审计。
- 补偿面核对：`runtime-overlays/`（23 个文件）与 `extensions/harmony-runtime.js` 均**不覆盖**
  `pi` / `pi-web` 的任何文件，因此候选 1–8 **都没有**「已经由 overlay 变相补掉」的情况。
  `config/` 是候选 2 的落地补偿（`settings.json` 不含 `packages` + `PI_OFFLINE=1`）。

---

## v0.12.1 基线复核（2026-10-15，需求 011-version-0.12.1）

上游基线**升级**：`pi` `v1.1.0` → **`v1.2.0`**（`Branch_v1.2.0`，commit `06a466935536f8c9bcacb2d5efc0fc021be1bdff`；`git -C ../pi tag --points-at HEAD` = `v1.2.0`）；`pi-web` `v0.11.1` → **`v0.12.1`**（`Branch_v0.12.1`，剥离 commit `f83b1a502f8e434555a7153fe08e1c135dd65ca9`，与分支 HEAD 相同）。两者工作树干净（`git status --porcelain` 为空）。**本轮复核对上游只读**，逐条重读源码/文件，结论按「文件 : 位置」留痕。

**复核结论：**

1. `P203-1`、`PFIX-1` **仍然必需**，当前生效件已随上游升级重出为 `patches/v0.18.0/` 下同名文件（§0 已登记；v0.12.1 目录保留可追溯），并跑通验收三断言（`git apply --check` 通过 / 语义守卫命中 / 应用→反向→逐文件 SHA-256 还原；原始输出见 `logs/20261015-1/T03-patches.txt`）。§1「本版本为空、不建目录」的结论自 v0.11.1 起已被推翻，本轮沿用。
2. 候选 1–8 逐条复核后**仍不新增补丁**（见下表）；候选 8 的结论由「待决策」更新为「**不需要补丁**」（根因已由壳扩展同名顶替 `bash` 关闭）。
3. 本轮**未发现新的必须补丁项**（检查范围与局限见表后说明）。

### 1. 两条既有补丁：为什么仍然必需

| 编号 | 结论 | 复核依据 |
|---|---|---|
| `P203-1` | **必需**，已再生成 | ① pi-web 仍**没有**可承载「四主目录 Tab + 只向下浏览围栏」对话框的接缝：上游扩展 UI 面仍是 `pi/packages/coding-agent/src/core/extensions/types.ts:151`（`select`）/`:154`（`confirm`）/`:157`（`input`）/`:240`（`editor`）/`:213-214`（`custom`），而 `:328` 明确注明 `custom` 是**终端组件**（「Current run mode. Use "tui" to guard terminal-only UI such as custom components.」）—— 没有任何 Web UI 插槽（完整论证见 §0 触发条件行）。② 被 patch 文件相对 v0.11.1 的上游改动面：`git -C ../pi-web diff --numstat v0.11.1 v0.12.1 -- components/DirectoryPicker.tsx lib/directory-browser.ts app/api/cwd/browse/route.ts lib/i18n/messages/{en,zh-CN,zh-TW}.ts` **只**输出三套 `lib/i18n/messages/*.ts`（各 `+26/-12`）；新增文件 `app/api/cwd/workspace-permission/route.ts` 在 v0.12.1 上游不存在（`git ls-tree -r --name-only v0.12.1` 无命中）。③ 改动面与语义因此不变，唯一变化是 i18n 三文件的 **+5 行上下文偏移**（hunk 头 `@@ -279,7` → `@@ -284,7`，见 §0 登记）。 |
| `PFIX-1` | **必需**，已再生成 | 触发条件是**本工程运行时形态**（主进程进程内宿主 + 设备上无独立 node/electron 可执行文件 → `process.execPath` 不存在 → spawn 分支必须跳过），上游升级不会改变它；`app/api/sessions/[id]/export/route.ts` 在 v0.11.1→v0.12.1 之间**无上游改动**（同一条 `diff --numstat` 无输出），故再生成的补丁与 v0.11.1 版**逐字节相同**。设备侧复测结论见 `docs/鸿蒙环境能力清单-v0.12.1.md`（⬜ 本版 T10 产出；本节不复述旧结论）。 |

### 2. 候选 1–8 对**新基线**的复核（结论不变：不需要补丁）

| # | 候选 | 结论 | 本轮复核依据（`pi` v1.2.0 / `pi-web` v0.12.1） |
|---|---|---|---|
| 1 | Node 版本门禁 | 不需要补丁 | `pi-web/bin/node-version.js:3` `MIN_NODE_VERSION = "22.19.0"` 仍在；唯一导入点 `pi-web/bin/pi-web.js:5`；`pi-web/package.json:15` 只有 `engines.node >= 22.19.0`（无 `engine-strict`）。本工程入口 `src-main/main.js` 不经 `bin/pi-web.js`，门禁不触发。 |
| 2 | 插件/包安装闸门 | 不需要补丁 | `pi/packages/coding-agent/src/core/package-manager.ts:121`（`resolve(onMissing?)` 接口）/`:926`（实现）/`:60`（`isOfflineModeEnabled()`）/`:1309`（`installMissing()` 闭包**首行**短路 `return false`）/`:1366`（`resolveLocalExtensionSource()`）；另有 offline 短路 `:1129/:1224/:1522/:1573/:2027`；`PI_OFFLINE` 读取点 `:61`。本工程 `src-main/main.js` 置 `PI_OFFLINE=1`。 |
| 3 | `node:sqlite` 不可用 | 不需要补丁 | 硬顶层 import 仍只在 `pi/packages/durable/src/storage/sqlite/node.ts:3-4`（`migrations.ts:8` 只是注释）；`pi/packages/coding-agent/package.json` **无** durable 依赖；`pi-web/node_modules/@earendil-works/` 下只有 `chord`/`pi-agent-core`/`pi-ai`/`pi-codemode`/`pi-coding-agent`/`pi-mcp`/`pi-telemetry`/`pi-tui` → 代码路径不可达。 |
| 4 | zstd / 其它新 Node API | 不需要补丁 | 守卫仍在 `pi/packages/ai/src/api/openai-codex-responses.ts:220` `if (!zlib || typeof zlib.zstdCompressSync !== "function")`（`zlib` 经 `process.getBuiltinModule?.` 取，缺失即返回 `null`）；pi-web 自身零使用。 |
| 5 | 原生模块（PTY / sharp / koffi） | 不需要补丁 | `pi-web/package.json:62` `node-pty: 1.2.0-beta.15`；唯一使用是 `pi-web/lib/terminal-manager.ts:3`（`import type`，不触发加载）+ `:80/:84` 函数体内 `require("node-pty")` 的 try/catch（失败即终端面板降级）；`pi-web/next.config.ts:30` `images: { unoptimized: true }` 仍绕过 sharp。 |
| 6 | 网络绑定 / Host·Origin 头改写 | 不需要补丁 | `pi-web/lib/request-security.ts:97` `if (isLoopbackHostname(hostname) || isIP(hostname)) return true;`；同源判定仍在 `:138-139`（`canonicalOrigin(origin) === requestOrigin`，origin 由 `protocol + host` 构造）→ 局域网 IP 字面量与同源请求天然通过，无需头改写。 |
| 7 | symlink / hardlink / chmod 回退 | 不需要补丁（残余观察项） | 创建型调用仍为 **0 处**（`symlinkSync`/`linkSync` 只出现在 `pi-web/lib/*.test.mjs`）；`chmodSync` 仍为 4 处：`pi-web/lib/global-settings-file.ts:70`、`lib/mcp-config-file.ts:324`、`lib/provider-credential-store.ts:20,62`；真机行为见能力清单（沙箱 `hmfs` 的 `chmod` 如实生效）。 |
| 8 | `pi` 的 `bash` 工具等待子进程结束 | **不需要补丁**（结论由「待决策」更新） | 上游该处**仍以事件为前置**：`pi/packages/coding-agent/src/core/tools/bash.ts:148` `await waitForChildProcess(child)` → `utils/child-process.ts:49`（决策路径仍是 `stdout`/`stderr` 的 `end` + `exit`/`close` 事件；v1.2.0 的 docblock 改为「`exit` 后等管道空闲、宽限计时器随每个 chunk 重新武装，参考 earendil-works/pi#5303」，**仍无轮询、无绝对截止时间**）。本工程**不再需要**该补丁：R14 已由**壳扩展同名顶替 `bash`**（`extensions/harmony-exec.js`，需求 `106-harmony-js-tools`）关闭，真机轮次 3 / 3b / 6 复验通过（`docs/工程规划.md` §1.2 表、§11.1）。⚠️ 若将来改回上游 `bash` 工具，该缺口仍在。 |

### 3. 复核方式与局限

- 方式：`git -C ../pi`（`Branch_v1.2.0`）与 `git -C ../pi-web`（`Branch_v0.12.1`）**只读**（`git status --porcelain` 为空），逐条 `grep` + 读源码；补丁再生成与三断言在**独立 detached worktree** 上完成（`logs/20261015-1/T03-patches.txt`），收尾已 `worktree remove --force`，`pi-web` 保持 pristine。
- 局限（**未核实**，不得当作已证）：① 本轮**只复核了上表逐条列出的文件 : 位置**，不是全量代码审计；② `child.exitCode` 的语义仍只在「Node 内部实现约定 + 真机事件数组为空」上推断，未做源码级核实；③ `spawnSync` 在真机是否同样卡住未实测；④ 上游 `engines >= 22.19.0` 的具体技术动因仍未查（CHANGELOG 未给原因）；⑤ `PFIX-1` 的触发条件（设备侧 spawn / `process.execPath`）在**本版新产物**上的复测结论 ⬜ 待 `docs/鸿蒙环境能力清单-v0.12.1.md`（本轮 T10）。
- 补偿面核对：沿用上一节的结论 —— `runtime-overlays/` 与 `extensions/harmony-runtime.js` **不覆盖** `pi`/`pi-web` 的任何文件，故候选 1–8 都没有「已被 overlay 变相补掉」的情况；本轮**未**重新逐文件比对 ⬜。
