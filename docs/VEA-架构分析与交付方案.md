# VEA · 智能素材工作台 —— 现有代码分析与前端架构交付方案

> 阶段：第一阶段（只分析，不改代码）
> 分析对象：[index.html](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html)
> 文件规模：45,617 字符 / 单文件 / 无构建、无依赖、无网络请求
> 本文档不改变现有 UI 与交互，仅描述现状并给出工程化方案。

---

## 0. 结论摘要

| 维度 | 现状 | 结论 |
| --- | --- | --- |
| 代码组织 | 1 个 HTML 文件，内含 CSS（2 段）、41 个图标 SVG 字符串、38 个全局函数/常量、20 个全局可变状态 | 属于「可运行的高保真交互稿」，不是可交付工程 |
| 渲染方式 | 全量 `innerHTML` 重建 + 内联 `onclick` 字符串 | 所有交互都绕过组件边界，无局部更新语义 |
| 数据 | 24 条内存 mock，`f[]` 位置数组承载 6 类属性 | 数据模型与业务语义耦合，无法接入真实接口 |
| 视觉 | 完成度较高，设计 token 未抽取（仅 3 个 CSS 变量） | 需「逐字迁移 + 截图回归」保证 0 视觉变化 |
| 功能缺口 | 无真实视频导入、无播放器、无时间轴/入出点、无导出 | 这些能力**当前不存在**，不得在拆分方案中凭空补全 |

核心判断：现有原型的**信息架构、页面分区、交互路径已经成型**，可以直接作为拆分依据；真正需要重写的是「渲染机制、状态管理、数据模型、事件绑定」四件事，而不是 UI。

---

## 1. 现有代码结构分析

### 1.1 文件物理结构

单文件，自上而下 6 段：

| 段 | 位置 | 内容 | 说明 |
| --- | --- | --- | --- |
| 文档头 | L1 | `<!doctype>`、`<meta charset>`、`viewport`、`title` | 无 `<head>`/`<body>` 显式结构，缺 `color-scheme`、favicon |
| 样式 A | [L3-L7](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L3-L7) | 基础样式：变量、按钮体系、三栏 grid、卡片、播放器、dialog、toast | 全局选择器驱动，无 BEM、无作用域 |
| 样式 B | [L8-L19](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L8-L19) | 覆盖样式：左侧竖排 rail 导航、`body` grid、header/main 重排 | **迭代遗留**，覆盖掉 A 中的横向导航布局 |
| DOM 骨架 | [L16](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L16) | 6 个空容器：`.rail > nav`、`header`、`main`、`dialog`、`#toast` | 全部由 JS 填充，HTML 层无内容 |
| 脚本 | [L17-L128](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L17-L128) | 图标表 / 工具函数 / 数据生成 / 状态 / 视图函数 / 事件入口 | 全部挂在全局作用域 |
| 许可证 | L129-L174 | Lucide ISC + Feather MIT 注释 | 放在 `</script>` 之后的 HTML 尾注 |

### 1.2 页面层级（渲染后的 DOM）

```
body (grid: 88px | 1fr / 58px | 1fr)
├─ div.rail              → strong "VEA" + nav（3 个竖排 tab）
├─ header                → 工作目录按钮 / 分隔符 / 当前页标题 / 说明文字 / 需求说明按钮
├─ main (grid: 左 aside | 中 article | 右 section)
│   ├─ tab 0 智能整理
│   │   ├─ aside    智能目录树 + 文件目录 + 整理范围
│   │   ├─ article  工具栏（视图/排序/搜索/同步）+ #gallery（面包屑/文件夹组/文件组）
│   │   └─ section#detail 预览播放器 + 基础信息 + 智能分类 + 进入剪辑
│   ├─ tab 1 视频剪辑
│   │   ├─ aside    素材列表（可勾选）
│   │   ├─ article  工具栏 + 聊天区 + 输入区
│   │   └─ section  粗剪预览 + 候选列表
│   └─ tab 2 设置
│       └─ section.settings 横跨三列，单列 .form 居中（模型 / 相似度 / MCP 工具）
├─ dialog                单一通用弹窗容器（被 5 种内容复用）
└─ div#toast             role=status
```

层级只有 3 层（rail/header/main + 三栏），没有路由层级、没有二级页面、没有嵌套视图。`tab` 是唯一视图开关。

### 1.3 CSS 组织方式

- **无设计 token 集中管理**：仅 `--b:#368bff`、`--line:#333338`、`--dim:#aaaab3` 三个变量，其余 40+ 个色值（`#202023`、`#29292d`、`#287ff3`、`#76afff`…）散落在规则里。
- **按元素/语义混用选择器**：既有元素选择器（`button`、`header`、`nav`、`aside`、`hr`、`input`），也有短类名（`.on`、`.soft`、`.wide`、`.grow`、`.pad`、`.bar`、`.panel`），还有 `aside button`、`.player + .row input`、`.list .folder:before` 这类结构依赖选择器。
- **两段覆盖**：A 段定义横向导航（`nav{margin:auto;height:100%}`），B 段（L8-L19）用 `nav{flex-direction:column…}` 整体覆盖，A 段相关规则成为死代码。
- **状态类**：`.on`（选中项）、`.active`（当前 tab）、`.selected`（选中卡片/描边）、`.selectedText`（候选高亮）、`.primary/.soft/.danger`（按钮变体）、`.ok`、`.mark`、`.dim`。
- **布局手段**：`grid-template-columns: clamp(208px,18vw,300px) minmax(0,1fr) clamp(285px,24vw,440px)`，卡片用 `auto-fill + minmax(clamp(...))`，属响应式但 `min-width:1120px` 硬下限。
- 未使用的类：`.tag`（42 个类中唯一完全无引用的）。

### 1.4 JavaScript 组成

按职责可切成 6 组，共计 38 个顶层符号：

| 分组 | 符号 | 职责 |
| --- | --- | --- |
| 图标资源 | `icons`（41 个 key，17 个未使用） | Lucide SVG 字符串字典 |
| DOM/字符串工具 | `$`、`I`、`esc`、`btn`、`field`、`bg`、`time` | 用字符串拼 HTML 的「微型模板引擎」 |
| 假数据/资源生成 | `cover()`、`files`、`scenes/axes/dirs/shots/subjects` | Canvas 逐像素绘制 24 张示意封面 + 构造 24 条视频记录 |
| 全局状态 | `tab, axis, group, sel, list, q, reverse, chosen, clips, messages, pos, timer, toastTimer, mode, workspace, config, levels, trail, draft, D` | 20 个可变量，全部扁平、可随意写入 |
| 派生/查询 | `rule()`、`names()`、`pathFor()`、`inFolder()`、`tree()` | 目录规则的推导逻辑 |
| 视图函数 | `render()`、`organize()`、`gallery()`、`detail()`、`edit()`、`settings()`、`player()`、`pick()`、`setup()`、`sync()`、`help()` | 返回 HTML 字符串或写入容器 |
| 行为函数 | `visit()`、`change()`、`visitSmart()`、`selectFile()`、`toggle()`、`stop()`、`seek()`、`play()`、`move()`、`send()`、`save()`、`swapLevel()`、`toast()`、`modal()` | 改状态 + 调 `render()` + 直接操作 DOM |

**渲染范式**：`render()`（[L54-L61](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L54-L61)）一次性重写 `nav`、`header`、`main` 的 `innerHTML`，再补一次 `gallery()`（因为 gallery 需要容器已存在）。这是「字符串模板 + 全量重绘」，没有 diff、没有组件生命周期、没有事件解绑。

### 1.5 组件/模块的现实形态

原型中**唯一的复用单元是函数返回的 HTML 字符串**，实际具备组件语义的有：

| 复用单元 | 形态 | 复用情况 |
| --- | --- | --- |
| `btn(icon, text, action, cls, title)` | 按钮工厂 | 全站 ~50 处，是事实上的 `AppButton` |
| `player(f, len)` | 播放器块 | 整理页详情、剪辑页预览 2 处 |
| `field(label, value)` | 键值行 | 详情 4 处 + 智能分类 4 处 + 同步弹窗 2 处 |
| `modal(title, body)` | 弹窗壳 | 5 处（工作目录、层级、同步 2 态、帮助） |
| `toast(msg)` | 轻提示 | 6 处 |
| 文件卡片（gallery 内联模板） | 卡片 | 出现 2 次（文件夹、文件），**未提取** |
| 候选行（edit 内联模板） | 列表行 | 出现 1 次，内联 |

重复代码主要集中在这几处：
1. 文件卡片模板在 `gallery()` 中写了两次（文件夹卡 / 文件卡）。
2. 「选中该文件」逻辑在 `selectFile`、`toggle+selectFile`、`sel=${id};render();seek()` 三处以不同写法重复。
3. 「取当前文件」`files[...]` 与 `clips.includes(sel)?sel:clips[0]` 两种兜底写法并存。
4. 目录路径拼接在 `pathFor`、`visit`、`tree`、面包屑、同步弹窗中各写一遍。
5. 按钮的 `onclick` 里直接写多语句（`clips.splice(3,1);render()`、`tab=1;render()`），行为逻辑溢出到模板字符串。

### 1.6 交互逻辑全量清单（触发条件 → 处理 → 状态）

| # | 交互 | 触发 | 处理入口 | 状态变化 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| 1 | 切换主导航 | 点击 nav | `tab=i;render()` | `tab` | `stop()` 重置播放、全量重绘 |
| 2 | 选择工作目录 | 点击 header 目录 | `pick()` | — | 打开 dialog |
| 3 | 确认使用「秋日旅行」 | 弹窗主按钮 | `D.close()` | — | 无实际切换（唯一选项） |
| 4 | 打开层级设置 | 点「设置层级 · N 层」 | `setup(true)` | `draft=levels` | dialog |
| 5 | 修改第 N 层维度 | select `onchange` | `draft[i]=+value;setup()` | `draft` | 弹窗重绘 |
| 6 | 上移层级 | 行内 ArrowUp | `swapLevel(d)` | `draft` | 弹窗重绘 |
| 7 | 移除层级 | 行内 X | `draft.splice(d,1);setup()` | `draft` | 弹窗重绘 |
| 8 | 添加一层 | 「添加一层」 | `draft.push(findIndex…);setup()` | `draft` | 弹窗重绘 |
| 9 | 应用层级 | 「应用层级」 | `levels=draft;axis=levels[0];visit([])` | `levels/axis/trail` | 关闭弹窗 + 重绘 |
| 10 | 进入智能目录节点 | 树节点按钮 | `visit([...])` | `trail/group/q/sel` | 重绘 |
| 11 | 返回上级 | 面包屑 / 激活节点 | `visit(trail.slice(0,n))` | 同上 | 重绘 |
| 12 | 回到全部视频 | 「全部视频」 | `visitSmart()` | `axis=levels[0]` | 重绘 |
| 13 | 切到文件目录 | 文件目录项 | `change(5[,j])` | `axis=5/trail` | 重绘 |
| 14 | 网格/列表切换 | 工具栏按钮 | `list=!list;render()` | `list` | 全量重绘 |
| 15 | 正序/倒序 | 工具栏按钮 | `reverse=!reverse;render()` | `reverse` | 全量重绘 |
| 16 | 搜索文件名 | input 输入 | `q=this.value;gallery()` | `q` | **只重绘 gallery**（保留输入焦点） |
| 17 | 选中文件 | 点击卡片 | `selectFile(i)` | `sel` | 局部更新 gallery + 右栏 |
| 18 | 选作素材/取消 | 详情按钮 | `toggle(i)` + `selectFile(i)` | `chosen` | 局部 |
| 19 | 进入视频剪辑 | 详情主按钮 | `chosen.add(sel);tab=1;render()` | `chosen/tab` | 重绘 |
| 20 | 模拟播放/暂停 | 播放按钮 | `play(len)` | `timer/pos` | `setInterval` 每秒 `seek` |
| 21 | 拖动进度 | range `oninput` | `seek(n)` | `pos` | 直接改 `.player` 背景、`.candidate` class |
| 22 | 打开同步弹窗 | 「同步到 NAS」 | `sync(0)` | `mode=0` | dialog |
| 23 | 复制/重组切换 | 弹窗内两按钮 | `sync(0)` / `sync(1)` | `mode` | 弹窗内容整体替换 |
| 24 | 重组二次确认 | input 输入 | 内联判断 | `#execute.disabled` | — |
| 25 | 模拟确认 | 弹窗主按钮 | `D.close();toast(...)` | — | 不写盘 |
| 26 | 剪辑页勾选素材 | 左栏行 | 内联 `toggle + 改 h3 文本` | `chosen` | **直接改 DOM 文本**，不重绘 |
| 27 | 新会话 | 工具栏 Plus | `messages=[];clips=[];render()` | `messages/clips` | 重绘 |
| 28 | 发送剪辑需求 | 发送按钮 / Enter | `send()` | `clips/messages/sel` | 重绘 |
| 29 | 仅保留无语音 | 快捷按钮 | `send(true)` | 同上 | 重绘 |
| 30 | 定位候选 | 点候选标题 | `sel=id;render();seek(j*5)` | `sel` | 重绘 + 直改 DOM |
| 31 | 候选上移 | 行内 ArrowUp | `move(j)` | `clips/sel` | 重绘 |
| 32 | 移除候选 | 行内 X | `clips.splice(j,1);render()` | `clips` | 重绘 |
| 33 | 调最低相似度 | range `oninput` | 内联改 `#value` 文本 | 无（未写 `config`） | — |
| 34 | 保存设置 | 「保存设置」 | `save()` | `config` | toast |
| 35 | 放弃更改 | 「放弃更改」 | `render()` | — | 重绘（配置本身没变） |
| 36 | 需求说明 | header 帮助 | `help()` | — | dialog |

---

## 2. 应用功能模块清单

严格按代码实际存在的能力划分（不含设想）：

### 2.1 页面布局与导航
- 左侧常驻 rail：品牌 `VEA` + 三 tab（智能整理 / 视频剪辑 / 设置），带 active 左侧高亮条。
- 顶部 header：工作目录入口、路径分隔符、当前页标题、固定说明文案（`交互设计稿 · 示例数据`）、需求说明入口。
- 主区三栏/单栏自适应：整理页与剪辑页三栏，设置页单列。

### 2.2 工作目录（导入的替代形态）
- 仅支持从「已完成索引且有权限」的知识库目录中选择，弹窗内展示 1 个可选（索引完成）+ 1 个不可选（索引中 68%）。
- **不存在**本地上传、拖拽导入、文件夹扫描、导入进度等能力 → 生产方案的「视频文件导入」需单独确认真实入口（见 §9）。

### 2.3 智能目录（多层级虚拟分类）
- 五个分类维度：场景 / 拍摄日期 / 景别 / 画面主体 / 语音情况。
- 1–3 层可配、可换序、可增删；层级只改变「逻辑目录」，不移动原片。
- 左侧树按层级嵌套展开，节点显示子项计数；点击进入即写入 `trail` 并联动面包屑、画廊、详情。

### 2.4 文件目录（真实目录视图）
- 展示真实一级目录（DJI / SONY / iPhone，代码中数量写死为 8）。
- 与智能目录互斥（`axis=5` 表示文件目录模式），切换时重置 `trail`。

### 2.5 视频文件列表（画廊）
- 当前层分组的文件夹卡（最多 2 张封面拼贴 + 计数）+ 文件卡（封面、时长角标、文件名、体积）。
- 视图切换（网格/列表）、正倒序、当前视图内文件名搜索、无结果空态。

### 2.6 视频预览（模拟）
- 封面图 + 播放/暂停 + 进度滑块 + 时钟（`mm:ss`）+ 「示意帧 · 仅模拟播放进度」提示。
- 剪辑页预览的时间轴长度 = 候选数量 × 5 秒；进度推进时按 5 秒切片反查候选并高亮。
- **无 `<video>`、无真实解码、无音轨、无逐帧** → 生产需替换为真实播放器（待确认）。

### 2.7 素材选择
- 详情页「选作素材 / 已选」切换；剪辑页左栏全量列表勾选，勾选数实时显示。
- 选中集合 `chosen` 跨页共享，是唯一跨页业务状态。

### 2.8 Agent 会话与粗剪
- 消息区（Agent 起始引导 + 用户/Agent 气泡）、输入区（Enter 发送 / Shift+Enter 换行）、快捷指令「仅保留无语音」、新会话重置。
- 规则为**纯前端演示**：每条取前 5 秒；识别文案中的「有语音/无语音」做筛选；无匹配时给出提示。
- 候选列表支持定位、上移、移除、移除后重排。

### 2.9 同步到 NAS（唯一的"写入"路径，且全为模拟）
- 两种模式：复制到新目录（`_智能整理`）/ 重组并移动原片。
- 展示范围摘要、目标目录、预计新增空间（按体积求和换算 GB）、逐项路径变更清单（`details` 折叠）。
- 重组模式有风险文案 + 输入「重组」才能启用确认按钮；确认仅 toast，不写盘。

### 2.10 设置
- 会话模型（3 选项）、模型名称/ID、最低相似度滑块（0.10–1.00）、MCP 工具（达芬奇 / 剪映）启用开关 + 服务地址。
- 校验：自定义模型必须填名称；启用工具必须填 `http(s)://` 地址。
- 明确「仅本页暂存 · 刷新后重置」。

### 2.11 全局反馈
- `toast`：底部居中、2.7 秒自动消失、`role=status`。
- `modal`：原生 `<dialog>` + `showModal()`，单一容器复用 5 种内容。
- 空态：`未找到文件，请修改搜索词`、`发送剪辑需求后生成预览`。

### 2.12 演示数据与资源（fixtures 层）
- `cover()`：Canvas 逐像素绘制 4 类场景（海岸/雪山/城市夜景/林间），叠加随机噪声，输出 JPEG dataURL。
- `files`：24 条记录，字段为 `{i, name, size, dur, src, f[6]}`。

> **明确不存在的功能**：真实上传/导入、真实播放、时间轴轨道与入出点裁剪、转场/参数配置、导出到本地或第三方、工程文件、撤销重做、多选批量、任务队列、权限管理。这些必须在拆分方案中标注为「待定/未实现」，不能当作既有能力写入组件设计。

---

## 3. 页面与组件拆分方案

### 3.1 拆分原则

1. **先切页面，再切容器，最后切原子**：页面只负责组合，容器持有局部状态，原子组件无状态。
2. **一对一映射现有 DOM 区块**，不新增视觉层级，不改文案。
3. **每个交互入口都必须落到组件事件**（`@click`/`v-model`），禁止字符串里写语句。
4. **共享状态上提**：`chosen`（跨页）、`config`（跨页读）、`levels/trail`（跨整理页与同步弹窗）。
5. **服务层隔离 mock**：所有 `files`/`cover()`/索引状态都进 `mock/`，组件只依赖类型与接口。

### 3.2 页面级

| 页面 | 路由 | 承载内容 |
| --- | --- | --- |
| `OrganizePage` 智能整理 | `/organize` | 智能目录树、文件目录、画廊、详情、同步弹窗 |
| `EditPage` 视频剪辑 | `/edit` | 素材列表、Agent 会话、粗剪预览与候选 |
| `SettingsPage` 设置 | `/settings` | 设置表单 |
| `AppShell` | — | rail + header + `<router-view>` + 全局 dialog/toast |

### 3.3 业务组件（Organize）

| 组件 | 职责 | 输入 | 输出 |
| --- | --- | --- | --- |
| `OrganizeSidebar` | 左栏容器，组合三段 | `levels, trail, axis, workspace` | `visit / change / openLevelConfig` |
| `LevelConfigTrigger` | 「设置层级 · N 层」按钮 + 当前层级摘要 | `levels` | `open` |
| `SmartDirectoryTree` | 递归层级树，含计数与展开态 | `levels, files, trail` | `select(path)` |
| `FileDirectoryList` | 真实目录列表与计数 | `dirs, activeDir` | `select(dir)` |
| `OrganizeScopeSummary` | 「24 个视频 · 已完成索引 / 分类完成」 | `count, indexState` | — |
| `FileBrowser` | 中栏容器 | `rows, view, sort, query` | `search / toggleView / toggleSort / openSync` |
| `BrowserToolbar` | 视图切换、排序、搜索、同步入口 | 同上 | 事件 |
| `FileBreadcrumb` | 面包屑（根 + 逐级） | `root, trail` | `navigate(index)` |
| `FolderGroup` | 文件夹卡（封面拼贴 + 计数） | `folder` | `open` |
| `FileGrid` / `FileList` | 两种排布的列表容器 | `files, selectedId` | `select(id)` |
| `FileCard` | 文件卡（封面/时长/名称/体积） | `file, selected` | `select` |
| `FileDetailPanel` | 右栏容器 | `file, isChosen` | `toggleChosen / goEdit` |
| `BasicInfoPanel` | 拍摄日期/大小/分辨率/帧率/原始目录 | `file` | — |
| `SmartTagPanel` | 5 个分类维度键值 | `file, axes` | — |
| `SyncToNasDialog` | 同步确认弹窗（双模式 + 路径清单 + 二次确认） | `mode, rows, levels` | `changeMode / confirm` |

### 3.4 业务组件（Edit）

| 组件 | 职责 | 输入 | 输出 |
| --- | --- | --- | --- |
| `MaterialListPanel` | 左栏可勾选素材列表（已选优先排序） | `files, chosen` | `toggle / goOrganize` |
| `MaterialRow` | 单行（复选框 + 缩略图 + 名称 + 时长） | `file, checked` | `toggle` |
| `AgentChatPanel` | 中栏容器 | `messages, hasClips` | `send / reset` |
| `ChatMessageList` | 引导消息 + 气泡列表 + 空态示例 | `messages` | — |
| `ChatMessage` | 单气泡（`role: 'user' | 'agent'`） | `message` | — |
| `ChatComposer` | 输入框 + Enter 发送 + 快捷指令 | `disabled` | `send(text) / sendNoVoice()` |
| `RoughCutPanel` | 右栏容器 | `clips, activeClipId, duration` | `seek / reorder / remove / locate` |
| `CandidateList` | 候选列表容器（序号/时间区间） | `clips` | 事件 |
| `CandidateRow` | 单候选（缩略图、区间、上移、移除） | `clip, index, active` | `moveUp / remove / locate` |

### 3.5 业务组件（Settings）

| 组件 | 职责 | 输入 | 输出 |
| --- | --- | --- | --- |
| `SettingsForm` | 表单容器 + 校验 + 保存/放弃 | `config` | `save(next) / reset` |
| `ModelSection` | 模型下拉 + 模型 ID | `model, modelId` | `update` |
| `SimilaritySection` | 相似度滑块 + 双端说明 | `value` | `update` |
| `McpToolSection` | 单个工具（开关 + 地址），复用两次 | `name, enabled, endpoint` | `update` |

### 3.6 通用组件（与业务无关）

| 组件 | 替代现有 | 说明 |
| --- | --- | --- |
| `AppButton` | `btn()` | props：`icon, text, variant(primary/soft/danger/ghost), size, block, disabled, title`；不接收 HTML 字符串行为 |
| `AppIcon` | `icons` 字典 + `I()` | 改为 `lucide-vue-next` 按需引入，裁掉 17 个未使用图标 |
| `AppDialog` | `modal()` + `<dialog>` | `v-model:open`、`title`、默认插槽 + footer 插槽，保留原生 `showModal` 与 backdrop |
| `AppToast` | `toast()` | 全局单例队列，2.7s，`role=status` |
| `AppPanel` | `.panel` | 带标题/内边距的卡片容器 |
| `InfoField` | `field()` | label + value 的 `.split` 行 |
| `MediaThumb` | `bg()`/`.thumb`/`.mini` | 统一封面比例与角标（`size: thumb | mini | cover`） |
| `RangeSlider` | 原生 range | 统一 `input[type=range]` 样式与无障碍标签 |
| `EmptyState` | `.empty` | 文案插槽 |
| `CheckboxRow` | 剪辑页左栏行 | 复选框 + 可点击整行 |

### 3.7 布局组件

`AppShell`、`SideRail`（品牌 + 导航）、`SideNavItem`、`AppHeader`（`WorkspacePicker` + `PageTitle` + `HelpButton`）。

### 3.8 弹窗清单（保留现有 5 个，不新增）

| 弹窗 | 归属 | 复用组件 |
| --- | --- | --- |
| 选择工作目录 | Organize | `AppDialog` + `WorkspaceOption` |
| 智能目录层级 | Organize | `AppDialog` + `LevelRow` + `LevelPreview` |
| 同步到 NAS（复制/重组） | Organize | `AppDialog` + `SyncModeSwitch` + `PathChangeList` |
| 需求说明 | 全局 | `AppDialog` + `HelpSection` |

---

## 4. 推荐的前端技术架构

### 4.1 选型（推荐）

| 层 | 选型 | 理由 |
| --- | --- | --- |
| 框架 | **Vue 3.5 + `<script setup>` + TypeScript** | 现有代码是「函数返回 HTML 字符串」，Vue 模板迁移成本最低；单文件组件与现有「区块 + 类名」结构一一对应；团队内工具类产品主流选择 |
| 构建 | Vite 6 | 零配置 TS、按需图标、CSS 变量直出 |
| 路由 | Vue Router 4（`/organize`、`/edit`、`/settings`） | 替代 `tab=0/1/2` 魔法数字，支持深链与浏览器回退（**新增能力，需确认是否允许改变 URL 行为**） |
| 状态 | Pinia | 4 个 store 即可覆盖现有 20 个全局变量，支持 devtools 时间旅行 |
| 样式 | 原生 CSS + CSS 变量设计 token + 组件 `scoped` | **不改视觉**的前提下，把现有规则逐条搬进 token + 组件样式；不引 UI 框架（避免视觉漂移） |
| 图标 | `lucide-vue-next` | 与现有 SVG 同源（Lucide），可 tree-shaking，自动裁掉未使用项 |
| 请求 | `fetch` 封装 + 服务层接口（`services/`），开发期用 mock 适配器 | 当前零网络请求，需为真实接口预留边界 |
| 测试 | Vitest（单测：目录规则/筛选/校验）+ Playwright（视觉回归、关键流程） | 保护「不改 UI」这条硬约束 |
| 规范 | ESLint + Prettier + Stylelint + `vue-tsc` | 阻断内联事件与 `any` 扩散 |

备选：若团队已有 React 体系，组件表可等价映射（`SFC` → `tsx`、Pinia → Zustand、`v-model` → 受控 props），目录树不变。**此处需你确认团队主栈后再定稿。**

### 4.2 分层

```
视图层 (pages + business components)
   ↓ 只读 store / emit 事件
状态层 (Pinia stores)         ← 唯一可写状态的地方
   ↓ 调用
服务层 (services)             ← 目录规则、筛选、同步预览、Agent、设置校验
   ↓
数据源 (mock / http adapter)  ← 现在全是 mock，未来换 HTTP 不动上层
```

关键约束：
- 组件内**不出现** `document.querySelector`、不直接改 `innerHTML`、不写 `onclick` 字符串。
- 目录/筛选等纯逻辑必须是**纯函数**（`utils/directory.ts`），可单测。
- 所有业务规则（5 秒切片、语音筛选、URL 校验、上限 3 层）集中在 `services/` 或 `utils/`，不散落在模板。

---

## 5. 项目文件目录树

```
vea-web/
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ .eslintrc.cjs / .prettierrc / .stylelintrc
├─ e2e/                                  # Playwright 视觉回归与流程用例
│   ├─ organize.spec.ts
│   ├─ edit.spec.ts
│   └─ __screenshots__/
├─ public/
│   └─ favicon.svg
└─ src/
    ├─ main.ts
    ├─ App.vue                           # 挂 AppShell + RouterView + 全局 Toast
    ├─ router/
    │   └─ index.ts                      # /organize /edit /settings（默认 /organize）
    ├─ styles/
    │   ├─ tokens.css                    # 颜色/间距/圆角/字号（现有 40+ 硬编码色值收敛）
    │   ├─ base.css                      # reset、body、滚动条、focus
    │   ├─ typography.css                # h2/h3/p/small/label
    │   └─ component-overrides.css       # 仅保留仍生效的 .grid/.panel/.chat 等公共块
    ├─ layouts/
    │   └─ AppShell.vue
    ├─ components/
    │   ├─ layout/
    │   │   ├─ SideRail.vue
    │   │   ├─ SideNavItem.vue
    │   │   ├─ AppHeader.vue
    │   │   ├─ WorkspacePicker.vue
    │   │   └─ HelpButton.vue
    │   ├─ ui/                           # 通用组件（无业务）
    │   │   ├─ AppButton.vue
    │   │   ├─ AppIcon.vue
    │   │   ├─ AppDialog.vue
    │   │   ├─ AppToast.vue
    │   │   ├─ AppPanel.vue
    │   │   ├─ InfoField.vue
    │   │   ├─ MediaThumb.vue
    │   │   ├─ RangeSlider.vue
    │   │   ├─ EmptyState.vue
    │   │   └─ CheckboxRow.vue
    │   ├─ organize/
    │   │   ├─ OrganizeSidebar.vue
    │   │   ├─ LevelConfigTrigger.vue
    │   │   ├─ SmartDirectoryTree.vue
    │   │   ├─ TreeNode.vue              # 递归节点
    │   │   ├─ FileDirectoryList.vue
    │   │   ├─ OrganizeScopeSummary.vue
    │   │   ├─ FileBrowser.vue
    │   │   ├─ BrowserToolbar.vue
    │   │   ├─ FileBreadcrumb.vue
    │   │   ├─ FolderGroup.vue
    │   │   ├─ FileGrid.vue
    │   │   ├─ FileList.vue
    │   │   ├─ FileCard.vue
    │   │   ├─ FileDetailPanel.vue
    │   │   ├─ BasicInfoPanel.vue
    │   │   ├─ SmartTagPanel.vue
    │   │   └─ dialogs/
    │   │       ├─ WorkspaceDialog.vue
    │   │       ├─ LevelConfigDialog.vue
    │   │       ├─ LevelRow.vue
    │   │       └─ SyncToNasDialog.vue
    │   ├─ edit/
    │   │   ├─ MaterialListPanel.vue
    │   │   ├─ MaterialRow.vue
    │   │   ├─ AgentChatPanel.vue
    │   │   ├─ ChatMessageList.vue
    │   │   ├─ ChatMessage.vue
    │   │   ├─ ChatComposer.vue
    │   │   ├─ RoughCutPanel.vue
    │   │   ├─ CandidateList.vue
    │   │   └─ CandidateRow.vue
    │   ├─ settings/
    │   │   ├─ SettingsForm.vue
    │   │   ├─ ModelSection.vue
    │   │   ├─ SimilaritySection.vue
    │   │   └─ McpToolSection.vue
    │   └─ player/
    │       ├─ MockPlayer.vue            # 现在的封面+滑块，接口对齐未来真实播放器
    │       └─ PlayerControls.vue
    ├─ pages/
    │   ├─ OrganizePage.vue
    │   ├─ EditPage.vue
    │   └─ SettingsPage.vue
    ├─ stores/
    │   ├─ app.ts                        # 当前 tab/页面标题、toast 队列、活动弹窗
    │   ├─ organizer.ts                  # workspace/levels/trail/axis/view/sort/query/selectedFileId
    │   ├─ selection.ts                  # chosen: Set<fileId>（跨页）
    │   ├─ editor.ts                     # messages/clips/activeClipId/playback
    │   └─ settings.ts                   # config
    ├─ services/
    │   ├─ directory.ts                  # rule/names/pathFor/inFolder（纯函数）
    │   ├─ gallery.ts                    # 分组/搜索/排序（纯函数）
    │   ├─ roughCut.ts                   # 5 秒切片、语音筛选、候选增删移
    │   ├─ syncPreview.ts                 # 目标目录、体积估算、路径变更清单
    │   ├─ settingsValidate.ts           # 模型/URL 校验
    │   └─ agent.ts                      # 发送意图 → 候选（现在为规则模拟）
    ├─ repositories/
    │   ├─ types.ts                      # VideoFile/Workspace/Axis/Clip/ChatMessage/AppConfig
    │   ├─ mock/                         # 24 条 fixture + cover() 生成器
    │   │   ├─ files.ts
    │   │   └─ cover.ts
    │   └─ videoRepository.ts            # 统一读接口，后续替换为 http 实现
    ├─ composables/
    │   ├─ usePlayback.ts                # timer/pos 生命周期（替代 stop/seek/play 全局函数）
    │   ├─ useToast.ts
    │   └─ useDialog.ts
    ├─ utils/
    │   ├─ format.ts                     # time()/fileSize()/percent()
    │   ├─ escape.ts                     # 移除（Vue 自动转义），仅保留必要处
    │   └─ array.ts                      # moveItem/uniqBy
    ├─ constants/
    │   ├─ axes.ts                       # 5 个分类维度
    │   ├─ navigation.ts                 # 三 tab 的 label/icon/route
    │   └─ defaults.ts                   # 初始 config、CLIP_SECONDS=5、MAX_LEVELS=3
    └─ types/
        └─ index.ts
```

> 迁移顺序上可先落地 `pages + stores + services`，再逐步把字符串模板替换为子组件；目录树按目标形态一次性建好，避免二次搬迁。

---

## 6. 核心数据流与组件关系

### 6.1 数据模型（建议）

```ts
type AxisKey = 'scene' | 'date' | 'shotSize' | 'subject' | 'voice' | 'dir'

interface VideoFile {
  id: string                 // 现有 i
  name: string
  sizeMB: number
  durationSec: number
  coverUrl: string           // 现有 src
  attributes: Record<AxisKey, string>   // 现有 f[0..5] 具名化
  resolution?: string        // 现有为硬编码展示值 → 待确认来源
  frameRate?: number
  workspaceId: string
}

interface DirectoryRule { layers: AxisKey[]; mode: 'smart' | 'disk' }

interface Clip { id: string; fileId: string; startSec: number; endSec: number }  // 现有隐含 5 秒

interface ChatMessage { id: string; role: 'user' | 'agent'; text: string }

interface AppConfig {
  model: string; modelId?: string; minSimilarity: number
  tools: { key: 'davinci' | 'capcut'; enabled: boolean; endpoint: string }[]
}
```

要点：`f[]` → `attributes`（具名），`dir` 从分类数组里拆出来（现状 `f[5]` 与 `axes` 索引体系混用是最大的模型缺陷），`Clip` 显式携带 `start/end`（现在靠 `index*5` 反推）。

### 6.2 状态归属

| 状态 | 现在 | 建议归属 | 理由 |
| --- | --- | --- | --- |
| `tab` | 全局 | `app` store + router | 需深链/回退 |
| `workspace` | 全局 | `organizer` store | 影响目录、同步、文案 |
| `levels / draft` | 全局 | `organizer`（`draft` 放 `LevelConfigDialog` 本地） | `draft` 是纯弹窗临时态 |
| `trail / axis` | 全局 | `organizer` | 导航位置，需跨组件读取 |
| `group` | 全局（派生） | **删除**，用 computed `trail.join(' / ')` | 手工派生已存在不一致风险 |
| `list / reverse / q` | 全局 | `organizer` | 工具栏与画廊共享 |
| `sel` | 全局（三义） | 拆成 `organizer.selectedFileId` + `editor.activeClipId` | 一个变量服务三个页面是主要 bug 源 |
| `chosen` | 全局 Set | `selection` store（`Set<string>`，跨页） | 唯一真正的跨页业务状态 |
| `clips` | 全局 | `editor` store | — |
| `messages` | 全局 | `editor` store，元素带 `role` | 现在靠 index 奇偶判角色 |
| `pos / timer` | 全局 | `usePlayback` composable（组件内） | 生命周期随组件，避免泄漏 |
| `config` | 全局 | `settings` store（+ 持久化策略待确认） | — |
| `mode`（同步） | 全局 | `SyncToNasDialog` 本地 | 弹窗关闭即失效 |
| `D`（dialog 引用） | 全局 | `AppDialog` 内部 + `useDialog` | — |
| 各 `files` / `cover` | 模块常量 | `repositories/mock` | 数据不得直连组件 |

### 6.3 组件依赖方向

```
AppShell
├─ SideRail ─────────────── app.currentRoute
├─ AppHeader ────────────── organizer.workspace / app.pageTitle
└─ RouterView
   ├─ OrganizePage
   │   ├─ OrganizeSidebar ── organizer.levels/trail/axis/dirs
   │   │   ├─ LevelConfigTrigger ─► LevelConfigDialog（本地 draft）
   │   │   ├─ SmartDirectoryTree ─► TreeNode（递归，emit select(path)）
   │   │   ├─ FileDirectoryList
   │   │   └─ OrganizeScopeSummary
   │   ├─ FileBrowser ────── organizer.query/view/sort（computed rows）
   │   │   ├─ BrowserToolbar ─► SyncToNasDialog（本地 mode）
   │   │   ├─ FileBreadcrumb
   │   │   ├─ FolderGroup ──► open(path)
   │   │   └─ FileGrid/FileList ─► FileCard ─► select(id)
   │   └─ FileDetailPanel ── organizer.selectedFile + selection.has(id)
   │       ├─ BasicInfoPanel / SmartTagPanel / MockPlayer
   │       └─ emit toggleChosen → selection / goEdit → router.push('/edit')
   ├─ EditPage
   │   ├─ MaterialListPanel ── selection.chosen（已选优先排序）
   │   ├─ AgentChatPanel ─── editor.messages
   │   │   ├─ ChatMessageList ─► ChatMessage（role 显式）
   │   │   └─ ChatComposer ─► editor.send(text)
   │   └─ RoughCutPanel ──── editor.clips/activeClipId + usePlayback
   │       └─ CandidateList ─► CandidateRow（定位/上移/移除）
   └─ SettingsPage
       └─ SettingsForm ───── settings.config（本地表单副本 → 校验 → 提交 store）
```

**依赖规则**（建议写入 ESLint 约束）：
1. `pages` 可依赖 `components/*`、`stores`、`services`；反向禁止。
2. `components/ui` 不得 import `stores` 或 `services`（纯展示）。
3. `components/organize|edit|settings` 可读 `stores`，但只通过 `emit` 向上反馈，不直接写别域 store。
4. `services` 不得依赖 `components`/`stores`（保持纯函数）。
5. 任何组件不得直接 import `repositories/mock`。

### 6.4 关键数据流

1. **目录浏览**：`TreeNode click → organizer.setTrail(path)` → `computed key = rule+trail` → `gallery` 纯函数按 `attributes[key]` 分组/过滤 → `FileBrowser` 渲染 → `FileDetailPanel` 依赖 `selectedFileId`（需在 `trail` 变化时按首项回落，对应现有 `visit()` 里 `files.find(inFolder)`，但必须加空值保护）。
2. **跨页选材**：`FileDetailPanel 选作素材 → selection.toggle(id)` → `EditorPage 左栏排序（已选优先）` → `AgentChatPanel send → services/roughCut 生成 clips → editor.clips`。
3. **播放同步**：`usePlayback(pos)` → `RoughCutPanel` 用 `clipIndexAt(pos)` 计算高亮候选 → `CandidateRow active`。现状是 `seek()` 反向写 DOM class，改为纯计算。
4. **同步预览**：`SyncToNasDialog` 挂载时从 `organizer` 快照（目录行集合，不受 `q` 影响）+ `levels` 计算 `pathChanges` 与 `estimatedGB`，为纯函数 → 只读展示。
5. **设置**：表单编辑本地副本 → `services/settingsValidate`（模型名必填、启用工具需 `http(s)://`）→ 通过才 `settings.commit()` → toast。

---

## 7. 当前代码需要重构的问题

按严重度排列，均可在源码定位。

### P0 — 会导致功能错误或安全问题

**7.1 全量 `innerHTML` 重绘导致输入内容与焦点丢失**（[L54-L61](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L54-L61)、[L112-L117](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L112-L117)）
剪辑页输入框内容不在任何状态里。用户输入需求后，只要点击候选、上移或移除片段，`render()` 重建 `<textarea>` 为空，随后 `send()` 读到的 `$('textarea').value` 也是空 → 表现为「输入的文字消失」。同理，设置页若在输入模型 ID 时触发任何 `render()`（如「放弃更改」后误点），输入丢失。

**7.2 事件逻辑写在模板字符串里**（`btn()` 定义于 [L19](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L19)）
约 50 处 `onclick="tab=1;render()"`、`onclick="clips.splice(3,1);render()"` 这类把业务语句塞进 HTML 属性。后果：不可单测、无法静态分析、CSP 必须 `unsafe-inline`、误改一个字符整站失效。`btn()` 还把 `action`/`title`/`text` 直接拼进属性而未转义，数据一旦可控即产生属性注入。

**7.3 转义不一致，存在 XSS 面**（`esc` 于 [L18](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L18)）
`esc()` 仅处理 `& < "`，未处理 `'`；且只用于搜索词、消息、部分配置值。文件名 `f.name`、目录名 `k`、`f.f[...]` 在 `gallery()`/`detail()`/`tree()` 中**原样插入 HTML**（[L113-L117](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L113-L117)、[L97-L104](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L97-L104)）。接入真实文件名后是真实漏洞，不只是理论风险。

**7.4 数据模型用位置数组承载语义**（`files` 于 [L48](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L48)）
`f:[场景, 日期, 景别, 主体, 语音, 目录]` 与 `axes` 前 5 项按索引对齐，第 6 位是「原始目录」却共用同一数组。任何维度顺序调整、增删（`change()`、`setup()` 都在动态改顺序）都会让取值错位。同时分辨率/帧率是 `detail()` 里的写死字符串（[L106](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L106)），不属于数据。

**7.5 单变量 `sel` 承担三种语义**
`sel` 同时表示「整理页选中文件」「剪辑页当前片段」「详情页展示对象」，并在 `visit()` 中被强制改写（`sel=files.find(inFolder).i`）。`files.find()` 在空目录时返回 `undefined`，直接读 `.i` 会抛错。

### P1 — 结构性问题，影响扩展

**7.6 `axis=5` 魔数代表「文件目录」**，与 0–4 的维度索引混在同一变量；`names()` 只看 `levels`，因此在文件目录模式下打开「同步到 NAS」，弹窗标题仍显示智能层级，与实际范围不一致（[L108-L111](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L108-L111)）。

**7.7 派生状态手工同步**：`group = trail.join(' / ')` 在 `visit()` 中手动赋值，又被用于高亮判断 `group===d`。任何绕过 `visit()` 的 `trail` 修改都会让两者不一致。

**7.8 5 秒切片规则硬编码 5 处**：`edit()` 的 `len=clips.length*5`、`seek()` 的 `Math.floor(n/5)`、`send()` 的 `clips.length*5`、候选标签的 `time(j*5)`/`time(j*5+5)`。没有 `startSec/endSec` 概念，无法支持真实裁剪。

**7.9 消息角色用数组下标奇偶推断**（[L115](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L115)）
`messages.map((m,i)=>'<div class="msg '+(i%2?'':'me')+'">'`，即「偶数=我、奇数=Agent」。`send()` 一次 push 两条（用户 + 回复）恰好维持奇偶；一旦出现「只回一条」「错误提示单独一条」「系统消息」，气泡左右位置全错。

**7.10 播放器直接操纵 DOM 与重复 id**
`seek()` 用 `$('.player')`、`$('.player + .row input')`、`#clock` 定位（[L103](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L103)），`play()` 用 `$('.play')`。`player()` 内的 `id="clock"` 是固定 id，同页出现两个播放器即冲突；`stop()` 只清 timer，不重置时钟文本。

**7.11 设置页从 DOM 回读值**（[L126](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L126)）
`sim: +$('#value').textContent` —— 相似度取自标签文本而非 `input.value`；滑块 `oninput` 只改文本不改 `config`，因此「未点保存即离开」无提示。`config.id` 初始不存在，`esc(config[address])` 依赖空串兜底。URL 校验正则 `^https?:\/\/[^/\s]+` 只校验到 host，`http://x` 也能通过。

**7.12 空态与边界未收敛**
`clips` 清空后 `edit()` 里 `files[clips[0]]` 为 `undefined`（靠三元表达式偶然兜住），`len=0`；`move(j)` 无索引校验；`seek(n)` 允许 `pos > len`。

**7.13 性能：首屏同步阻塞**
`cover()`（[L21-L47](file:///Users/tianzheng/Documents/前端/公司（拉取git）/VEA-交互设计/index.html#L21-L47)）对 24 张 720×420 画布做逐像素噪声（`getImageData` + 逐像素循环，约 30 万像素/张 × 24），再 `toDataURL`。全部在主线程同步执行，且 dataURL 常驻内存。生产环境必须换成真实缩略图 URL + 懒加载。

**7.14 可访问性缺口**：树节点、卡片、候选行均无键盘操作与 `aria-expanded`/`aria-selected`；tab 切换不移动焦点、无标题播报；`#toast` 有 `role=status` 但无 `aria-live` 明确级别；`btn()` 在 `text` 为空时 `aria-label` 依赖 `title`，部分按钮（如面包屑中间项）标签为空。

### P2 — 整洁度与可维护性

**7.15 CSS 两段覆盖**：基础段（L3-L7）中 `nav{margin:auto;height:100%;gap:12px}`、`header{height:54px;margin:6px 6px 4px}`、`main{height:calc(100dvh - 70px);margin:0 6px}` 均被 L8-L19 覆盖，属死代码，易误导后续维护者。

**7.16 无设计 token**：40+ 色值、间距、圆角硬编码；改主题需全文件搜索替换。

**7.17 图标冗余**：41 个图标中 17 个未使用（`Clapperboard, Search, ArrowLeft, PanelRight, Video, AudioLines, Calendar, Mountain, Focus, User, ScanLine, Info, WandSparkles, Film, Settings, Layers, TriangleAlert`），且以字符串内联，无法按需加载。

**7.18 无路由**：`tab` 为数字，刷新回到默认页，无法分享具体视图，浏览器后退无效。

**7.19 命名空间风险**：`$`、`I`、`D`、`field`、`$('aside h3')` 等：极短全局名 + 结构选择器，与任何第三方脚本冲突即崩溃。

**7.20 硬编码常量散落**：`24`（视频数，出现 4 处）、`8`（每个目录数量）、`3840 × 2160`、`25 fps`、`秋日旅行`（出现 5 处）、`68%`、`0.55`、`http://localhost:9050/mcp`、`[1,5,9,13]`（初始选中）。

**7.21 HTML 结构不完整**：无 `<head>`/`<body>` 闭合；许可证注释置于 `</script>` 之后的文档尾部。

**7.22 死代码**：`.tag` 类无引用；同步模式变量 `mode` 被赋值 10 次但只在 `sync()` 内部使用。

---

## 8. 建议的开发实施顺序

> 原则：**先建骨架与约束，再迁视觉，最后换数据**。每一步都能拿现有原型做对照，保证视觉与交互零漂移。

**Step 0 · 基线冻结**
用 Playwright 对现有 `index.html` 的 3 个页面 × 关键状态（默认态、选中文件、层级弹窗、同步复制/重组、剪辑有/无候选、设置默认/报错）截图，作为后续所有改动的视觉对照基线。同时导出交互清单（本文 §1.6）作为验收用例表。

**Step 1 · 工程骨架与规范**
Vite + Vue3 + TS + Router + Pinia 初始化；`styles/` 落 token 与 base（逐条搬运现有 CSS，**不改值**）；ESLint 规则先落地三条硬约束：禁止 `v-html`（除白名单）、禁止组件内 `document.*`、禁止 UI 组件 import store。

**Step 2 · 结构组件与 AppShell**
`AppShell / SideRail / AppHeader / AppButton / AppIcon / AppDialog / AppToast / AppPanel / InfoField`。此步完成后应能跑通「三 tab 空壳切换 + 弹窗 + toast」，视觉与原型一致。

**Step 3 · 数据层与纯函数**
`repositories/types.ts` + `mock/files.ts`（`cover()` 迁入 mock）+ `services/directory|gallery`，并为目录规则、分组、搜索、排序写 Vitest 单测（用现有 24 条 mock 做断言，保证与原型行为一致）。

**Step 4 · 智能整理页**
按 `OrganizeSidebar → FileBrowser → FileDetailPanel → 三个弹窗` 顺序迁移。每迁一个区块跑一次截图对比。重点验证：层级切换、树展开、面包屑、空格搜索、文件目录模式、同步弹窗两种模式与二次确认。

**Step 5 · 剪辑页**
`MockPlayer` 先以「封面 + 滑块」实现，接口预留 `currentTime/duration/seek/play`，为未来真实播放器留位。迁移素材列表（勾选排序）、会话（消息带 `role`）、候选（定位/上移/移除）、`usePlayback`。**此步必须修掉 P0-7.1（输入不丢失）与 P1-7.9（角色不靠下标）**。

**Step 6 · 设置页**
表单本地副本 → `services/settingsValidate` → 提交 store。补 URL 校验细化（host + 协议 + 端口）与「未保存离开」提示（若视觉允许，需确认是否新增提示，否则仅保持现状）。

**Step 7 · 安全与可访问性收口**
移除自定义 `esc`（Vue 自动转义）；统一 `aria`（树的 `aria-expanded`、卡片 `aria-selected`、toast `aria-live`）；补键盘操作（Tab/Enter/方向键）；`prefers-reduced-motion` 若有动画。**此处可能引入原型没有的键盘路径，属增强，需你确认是否接受。**

**Step 8 · 真实接口接入（待接口确认后）**
`videoRepository` 切 HTTP 实现，替换 mock；补齐 `resolution/frameRate/voice` 等真实字段；缩略图改 URL + 懒加载；播放器替换为真实 `<video>`。此步依赖 §9 的待确认项。

**Step 9 · 回归与交付**
Playwright 全量视觉回归（对齐 Step 0 基线）+ 关键流程 E2E + 组件 README（仅在有需要时）。输出「与原型差异清单」，逐条标注是否为有意变更。

---

## 9. 待确认清单（不臆造）

| # | 问题 | 影响 |
| --- | --- | --- |
| 1 | 团队主栈是 Vue 3 还是 React？是否允许引入框架（原型为零依赖单文件）？ | 决定 §4/§5 全部落地形态 |
| 2 | 是否允许引入 URL 路由（改变刷新/分享/后退行为）？ | `tab` → router 的迁移方式 |
| 3 | 「视频文件导入」的真实入口是什么：知识库索引目录（现状）／本地上传／NAS 扫描？ | 是否需要 `UploadDialog`、进度与失败态（现均不存在） |
| 4 | 视频元数据（分辨率、帧率、时长、语音、日期）由哪个接口提供？现有 `3840 × 2160`、`25 fps` 是写死展示值 | 决定 `VideoFile` 字段与详情页数据源 |
| 5 | 是否需要真实视频播放？播放器形态（原生 `<video>` / 第三方库）？ | `MockPlayer` 的替换成本 |
| 6 | 「时间轴」是否属于本期范围？现无轨道、无入出点、无波形，仅「进度条 + 5 秒候选项」 | 若需要，这是**新功能**而非重构，需单独立项 |
| 7 | 剪辑粒度是否固定 5 秒？是否允许用户调整片段长度？ | `CLIP_SECONDS` 是否可配置 |
| 8 | 「导出」的目标与形态：写 NAS（现状为模拟）／生成达芬奇工程／推送剪映？MCP 协议规范？ | 决定 `syncService` 与工具适配层 |
| 9 | 设置是否需要持久化（localStorage / 服务端）？现状明确「仅本页暂存」 | `settings` store 的持久化策略 |
| 10 | 多工作目录是否可切换？「索引中」目录的可用时机与轮询策略？ | 工作目录弹窗的状态机 |
| 11 | 权限模型（只读 / 可写 / 可重组）是否需要区分？重组前校验项有哪些？ | 同步弹窗的确认强度 |
| 12 | 是否需要窄屏/移动端？（现 `min-width:1120px`） | 响应式是否进入本期 |
| 13 | 是否接受为可访问性补充键盘路径（原型无）？ | Step 7 范围 |
| 14 | 是否需要多语言（现全中文硬编码）？ | 文案抽取时机 |

---

## 附：重构红线条目（必须遵守）

1. 现有 3 个页面、三栏布局、rail 导航、header 结构不得改变。
2. 所有文案（含「示意帧 · 仅模拟播放进度」「交互设计稿 · 示例数据」）原样保留。
3. 所有交互路径（§1.6 的 36 条）必须一一对应保留，不得合并、不得删除。
4. 不新增原型中不存在的业务能力（上传、真实播放、导出、时间轴编辑）—— 除非 §9 得到明确答复。
5. 颜色、间距、圆角、字号以现有 CSS 为唯一事实来源，迁移时不"顺手优化"。
