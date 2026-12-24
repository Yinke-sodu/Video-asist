# VEA · 智能素材工作台（前端工程）

由单文件交互原型 `../index.html` 重构而来的模块化前端工程。**页面布局、视觉样式、组件状态、交互流程与原型保持一致**，仅把「一个 HTML 文件 + 全局函数 + innerHTML 重绘」拆成可维护的 Vue 3 工程。

## 1. 技术栈

| 选型 | 版本 | 说明 |
| --- | --- | --- |
| Vue | 3.5 | 原型是「函数返回 HTML 字符串」，SFC 迁移成本最低，且结构与原有区块一一对应 |
| TypeScript | 5.9 | 数据模型、props、事件全部有类型约束 |
| Vite | 7 | 开发/构建，无额外配置负担 |
| Pinia | 3 | 替代原型中的 20 个全局变量 |
| Vue Router | 4 | 替代 `tab=0/1/2` 数字切换 |
| Vitest | 3 | 目录规则、画廊、粗剪、设置校验、Agent 规则的单元测试 |
| 原生 CSS | — | **未引入 UI 框架**，样式从原型逐条迁移，避免视觉漂移 |

## 2. 快速开始

要求 Node.js ≥ 20（开发环境实测 Node 26 / npm 11）。

```bash
cd vea-web
npm install
npm run dev        # 开发，默认 http://localhost:5173
npm run build      # 类型检查 + 生产构建，输出 dist/
npm run preview    # 预览构建产物
npm run typecheck  # 仅类型检查
npm run test       # 单元测试（21 项）
```

路由使用 hash 模式：`/#/organize`、`/#/edit`、`/#/settings`。若后端已配置 history 回退，把 `src/router/index.ts` 中的 `createWebHashHistory` 换成 `createWebHistory` 即可，其余无需改动。

## 3. 目录结构

```
vea-web/
├─ index.html                     # 挂载点
├─ vite.config.ts                 # @ 别名、开发端口
├─ src/
│  ├─ main.ts                     # 应用入口，样式按层加载
│  ├─ App.vue                     # AppShell + 全局 Toast
│  ├─ layouts/AppShell.vue        # rail + header + main 三块骨架
│  ├─ pages/                      # 页面（只做组合，不含业务逻辑）
│  │  ├─ OrganizePage.vue
│  │  ├─ EditPage.vue
│  │  └─ SettingsPage.vue
│  ├─ components/
│  │  ├─ layout/                  # SideRail / AppHeader / WorkspacePicker / HelpButton + 两个弹窗
│  │  ├─ ui/                      # 通用组件：按钮、图标、弹窗、Toast、面板、滑块、缩略图…
│  │  ├─ player/                  # CoverPreview（封面图）
│  │  ├─ organize/                # 整理页：侧栏、树、画廊、详情、弹窗
│  │  ├─ edit/                    # 剪辑页：素材列表、会话、粗剪预览、候选
│  │  └─ settings/                # 设置页：表单与三个分区
│  ├─ stores/                     # Pinia：app / library / organizer / selection / editor / settings
│  ├─ services/                   # 纯函数业务逻辑（含 __tests__ 单测）
│  ├─ repositories/               # 数据仓库（videoRepository + mock/）
│  ├─ assets/media/               # 本地示例视频（*.mp4），命名见 §7
│  ├─ constants/                  # 维度、导航、默认值
│  ├─ types/index.ts              # 全部数据模型
│  ├─ utils/                      # 格式化、数组
│  └─ styles/                     # tokens / base / components / layout
```

## 4. 样式分层
| 文件 | 内容 | 说明 |
| --- | --- | --- |
| `styles/tokens.css` | 设计变量 | 原型中的 `--b / --line / --dim` |
| `styles/base.css` | 重置、字体、表单控件、骨架容器、排版 | 含 `#app{display:contents}`，抵消 Vue 挂载点包裹 |
| `styles/components.css` | 按钮变体、卡片、画廊、面板、封面图、会话、弹窗、Toast | 与原型同名 class |
| `styles/layout.css` | 原型第二段 `<style>` 的布局覆盖 | **必须最后加载**，否则三栏布局与导航形态会回退 |

样式规则由脚本从原型 CSS 逐条抽取，未改写任何数值；四个文件的加载顺序在 `main.ts` 中固定。组件不再写重复样式，全部复用同名 class。

## 5. 组件说明

### 5.1 布局

| 组件 | 职责 | 关键输入 / 输出 |
| --- | --- | --- |
| `AppShell` | rail + header + main 骨架 | 仅放 `RouterView` |
| `SideRail` / `SideNavItem` | 左侧品牌与三个导航项 | `item`；点击跳转路由 |
| `AppHeader` | 工作目录、当前页标题、帮助入口（右侧对齐） | 标题取自 `route.meta.title` |
| `WorkspacePicker` / `WorkspaceDialog` | 工作目录入口与选择弹窗 | 读取 `library` |
| `HelpButton` / `HelpDialog` | 需求说明入口与弹窗 | 文案与原型一致 |

### 5.2 通用组件

| 组件 | 职责 | Props / 事件 |
| --- | --- | --- |
| `AppButton` | 替代原型 `btn()` 工厂 | `icon` `label` `title` `disabled`；默认插槽承载富文本；点击用 `@click` |
| `AppIcon` | Lucide SVG 图标，输出结构与原型一致 | `name` |
| `AppDialog` | 原生 `<dialog>` + `showModal` | `open` `title`；`update:open` |
| `AppToast` | 底部轻提示，2.7s 消失 | 读 `app` store |
| `AppPanel` / `InfoField` / `EmptyState` | 分区容器（分割线样式）、键值行、空态 | 插槽 / `label` `value` |
| `MediaThumb` | 封面缩略图（thumb / mini / cover 三形态） | `src` `variant` `time` |
| `RangeSlider` | 滑块 | `modelValue` `max` `label` `min` `step` |

### 5.3 业务组件

| 组件 | 职责 |
| --- | --- |
| `OrganizeSidebar` | 左栏容器：智能目录 + 文件目录 + 整理范围 |
| `LevelConfigDialog` / `LevelRow` | 层级配置弹窗：1–3 层、换序、增删、示例路径、应用（由 `OrganizeSidebar` 挂载，入口为「智能目录」标题栏） |
| `SmartDirectoryTree` / `TreeNode` | 递归目录树，点击进入/收起 |
| `FileDirectoryList` | 真实目录列表（含每目录数量） |
| `OrganizeScopeSummary` | 整理范围摘要 |
| `BrowserToolbar` | 视图切换 / 排序 / 搜索 / 同步入口 |
| `FileBreadcrumb` | 面包屑 |
| `FileBrowser` | 中栏容器：分组 + 文件网格/列表 + 空态 |
| `FolderGroup` / `FileCard` | 文件夹卡（封面拼贴）/ 文件卡（封面+时长+体积） |
| `FileDetailPanel` | 右栏容器：预览、勾选、进入剪辑 |
| `FilePreview` | 详情封面图（静态） |
| `BasicInfoPanel` / `SmartTagPanel` | 基础信息 / 智能分类 |
| `SyncToNasDialog` | 同步预览：复制 / 重组、空间估算、路径清单、二次确认 |
| `MaterialListPanel` / `MaterialRow` | 会话素材列表（已选优先） |
| `AgentChatPanel` / `ChatMessageList` / `ChatMessage` / `ChatComposer` | 会话：引导语、气泡、输入、快捷指令、自动滚底 |
| `RoughCutPanel` / `CandidateList` / `CandidateRow` | 粗剪预览与候选：定位、上移、移除 |
| `SettingsForm` / `ModelSection` / `SimilaritySection` / `McpToolSection` | 设置表单与三个分区、校验、保存/放弃 |

## 6. 状态管理

| Store | 负责 | 对应原型变量 |
| --- | --- | --- |
| `app` | Toast 文案与定时器 | `#toast` + `toastTimer` |
| `library` | 工作目录、素材、真实目录 | `workspace`、`files`、`dirs` |
| `organizer` | 浏览模式、层级、当前位置、搜索、排序、视图、选中文件 | `axis`、`levels`、`trail`、`q`、`reverse`、`list`、`sel`、`group` |
| `selection` | 跨页勾选集合（数组保序） | `chosen` |
| `editor` | 会话消息、候选片段、播放头 | `messages`、`clips`、`pos` |
| `settings` | 设置配置（内存） | `config` |

数据流：

```
页面 → 业务组件 → 读 store（computed）/ emit 事件 → store action
                              ↓
                        services 纯函数
                              ↓
                    repositories（当前为 mock）
```

约束：组件内不操作 DOM、不拼接 HTML 字符串、不直接引用 `repositories/mock`；业务规则（层级、分组、5 秒切片、URL 校验）全部在 `services/` 且均有单测。

## 7. 接口对接说明

所有素材数据只经过 `src/repositories/videoRepository.ts`，替换该文件即可切换真实接口，上层 store / 组件无需改动。

| 能力 | 当前实现 | 预留位置 | 建议接口 |
| --- | --- | --- | --- |
| 素材列表 | `MOCK_FILES`（24 条） | `videoRepository.listFiles()` | `GET /workspaces/{id}/files` → `VideoFile[]` |
| 真实目录 | `MOCK_DIRECTORIES` | `videoRepository.listDirectories()` | `GET /workspaces/{id}/directories` → `string[]` |
| 工作目录 | `library.workspace` 常量 | `stores/library.ts` | `GET /workspaces` + 切换 |
| 索引状态 | 静态文案「已完成索引」 | `OrganizeScopeSummary` / `WorkspaceDialog` | `indexState: 'done' | 'indexing'` |
| 智能分类 | `attributes` 字段 | `types/index.ts` 的 `VideoFile.attributes` | 由后端直接返回 5 个维度值 |
| 粗剪生成 | 规则模拟（前 5 秒 + 语音筛选） | `services/agent.ts` 的 `buildAgentReply` | `POST /agent/rough-cut` → `{ clips, reply }` |
| 同步预览 | 纯前端计算 | `services/syncPreview.ts` | `POST /sync/preview` → `SyncPreview` |
| 同步执行 | 仅 Toast | `SyncToNasDialog` 的 `confirm()` | `POST /sync/execute` |
| 模型列表 | `MODEL_OPTIONS` 常量 | `settings` store | `GET /models` |
| 设置保存 | 内存 + Toast | `stores/settings.ts` 的 `commit` | `PATCH /settings` |
| 视频封面 | 静态封面图 | `components/player/CoverPreview.vue` | 把 `src` 换成 `thumbnailUrl` 即可；如后续要真实播放，在此位置替换为 `<video>` |

切换到异步接口时，只需在 `stores/library.ts` 中把 `files` 改为 `ref<VideoFile[]>([])` 并新增 `async load()`（在 `AppShell` 挂载时调用），其余代码不变；`VideoFile` 字段已按接口语义命名（`dir`、`attributes`、`sizeMB`、`durationSec` 等）。

### 7.1 本地示例视频

文件卡缩略图支持真实视频（悬停播放、离开复位、首帧作封面），素材放在：

```
src/assets/media/<素材名>.mp4     例：src/assets/media/DJI_1024.mp4
```

- 命名规则：素材名去掉扩展名。`DJI_1024.MP4` ↔ `DJI_1024.mp4`；找不到精确同名文件时，按素材序号轮流复用目录里现有的示例视频（当前为 `sample-01.mp4`、`sample-02.mp4`，各约 12 秒）。
- **缺哪个文件都不会报错**：没有可用视频时，那张卡回退到 Canvas 示意封面。
- 路径索引由 `repositories/mock/media.ts` 的 `import.meta.glob` 自动生成，不需要手工登记；换后端后把它替换成接口返回的播放地址即可（`VideoFile.videoUrl`）。
- 时长角标会优先使用视频真实时长，没有视频时用 mock 值。

## 8. 与原型的一致性验证

- **样式**：脚本从原型 `<style>` 抽取全部 104 条规则，未改数值；与原稿逐项比对 17 个关键计算样式（body 背景/字号、header 高度/外边距、nav 按钮尺寸、aside 宽度/内边距、article 宽度、卡片宽度/圆角/描边、缩略图比例、播放器比例、标题字号），**全部一致**。
- **交互**：三个页面、四个弹窗、重组二次确认、设置校验与放弃更改、会话发送、候选定位/上移/移除均已实测通过，控制台无报错。
- **单元测试**：21 项覆盖目录规则、画廊分组/搜索/排序、粗剪切片、设置校验、Agent 规则。

## 9. 已知差异（均为刻意修正，视觉与流程不变）

1. **路由**：`tab` 数字 → hash 路由。URL 会变化、刷新停留在当前页；原型刷新回到整理页。若必须保持原行为，去掉 Router 改为本地状态即可（需确认）。
2. **`#app{display:contents}`**：Vue 需要一个挂载点，该规则让挂载点不参与布局，使 `rail/header/main` 继续作为 `body` 的 grid 子项（否则三栏塌陷）。
3. **输入内容不再丢失**：原型每次重绘都会重建聊天输入框，导致已输入文字消失；现输入框内容由组件持有。
4. **消息角色显式化**：原型用数组下标奇偶判断「我 / Agent」，现由 `role` 字段决定，视觉完全一致。
5. **图标精简**：41 → 24 个（仅移除未使用图标）。目录树与文件夹卡的 `title` 由原型误拼进去的 `<small>` 标记文本改为纯名称。
6. **播放器 → 封面图**：按需求移除模拟播放（播放按钮、进度条、时间刻度、示意帧说明），两处预览统一为静态封面图组件 `CoverPreview`，同时删除不再使用的 `usePlayback`。
7. **数据模型**：`files[].f[]` 位置数组改为具名 `attributes` + 独立 `dir`；`分辨率/帧率` 由写死展示值提升为字段（仍为 mock 值）。
8. **左栏顺序**：按需求把「全部视频」上移到左栏最顶端（原型中位于层级摘要之后），其余区块顺序不变。
9. **顶部栏文案**：按需求删除「交互设计稿 · 示例数据」副标题，改为弹性占位把「需求说明」保持右对齐（原型由该副标题的自动外边距撑开）。
10. **智能目录标题行**：按 Figma `sidebar-item`（node 38-772）对齐尺寸与排版——42px 高、内边距 `10px 12px`、块间距 12、文字 `14px/20` 色 `#9096A2`、实心箭头 `8×14` 与文字间距 2；**底色按需求改为透明**（设计稿为 `#22252B` 卡片底）；右侧设置图标（`SlidersHorizontal`）打开层级配置弹窗。同时按需求删除「设置层级 · N 层」按钮与层级摘要，区块常驻显示（切换文件目录不折叠），点击树节点自动回到智能目录浏览。
11. **左右栏等宽**：按需求把右栏（文件预览与详情）宽度改为与左栏一致，两栏共用 token `--side-col`（原型右栏为更宽的 `clamp(285px,24vw,440px)`）。

## 10. 待确认项

1. 后端接口契约（字段命名、分页、索引状态、错误码）。
2. 是否需要真实视频播放，播放器形态（原生 `<video>` / 第三方库）。
3. 「时间轴 / 入出点裁剪」是否属于本期范围——原型中**不存在**该能力，当前只保留 5 秒候选（按需求已移除粗剪预览的进度条与时间刻度）。
4. 「文件导出」的目标与协议（写 NAS / 达芬奇工程 / 剪映 MCP）；同步目前仅模拟确认。
5. 设置是否需要持久化（当前明确为内存暂存，刷新重置）。
6. 路由模式（hash 或 history）与是否允许 URL 变化。
7. 是否需要窄屏适配（原型 `min-width:1120px`）。
8. 片段时长是否可配置（当前固定 5 秒，见 `constants/defaults.ts` 的 `CLIP_SECONDS`）。
9. 是否为可访问性补充键盘操作（当前未新增，仅保留原有 `aria-*`）。

## 11. 原型文件

仓库根目录的 `index.html` 为原始交互稿，**未做任何修改**，可作为视觉与行为的对照基线。
