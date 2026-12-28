// 图标资源：与原型同源的 Lucide SVG（仅保留实际使用的 24 个，已移除 17 个未使用图标）。
// 每个条目只保留 class 与内部路径，外层 <svg> 属性由 AppIcon 统一输出，确保与原型渲染结果一致。

export interface IconDefinition {
  className: string
  inner: string
}

export const ICONS: Record<string, IconDefinition> = {
  Folder: {
    className: "lucide lucide-folder",
    inner: "<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"></path>",
  },
  FolderOpen: {
    className: "lucide lucide-folder-open",
    inner: "<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"></path>",
  },
  FolderClosed: {
    className: "lucide lucide-folder-closed",
    inner: "<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"></path><path d=\"M2 10h20\"></path>",
  },
  FolderCog: {
    className: "lucide lucide-folder-cog",
    inner: "<path d=\"M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.98a2 2 0 0 1 1.69.9l.66 1.2A2 2 0 0 0 12 6h8a2 2 0 0 1 2 2v3.3\"></path><path d=\"m14.305 19.53.923-.382\"></path><path d=\"m15.228 16.852-.923-.383\"></path><path d=\"m16.852 15.228-.383-.923\"></path><path d=\"m16.852 20.772-.383.924\"></path><path d=\"m19.148 15.228.383-.923\"></path><path d=\"m19.53 21.696-.382-.924\"></path><path d=\"m20.772 16.852.924-.383\"></path><path d=\"m20.772 19.148.924.383\"></path><circle cx=\"18\" cy=\"18\" r=\"3\"></circle>",
  },
  FileVideoCamera: {
    className: "lucide lucide-file-video-camera",
    inner: "<path d=\"M4 12V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2\"></path><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"></path><path d=\"m10 17.843 3.033-1.755a.64.64 0 0 1 .967.56v4.704a.65.65 0 0 1-.967.56L10 20.157\"></path><rect width=\"7\" height=\"6\" x=\"3\" y=\"16\" rx=\"1\"></rect>",
  },
  FolderTree: {
    className: "lucide lucide-folder-tree",
    inner: "<path d=\"M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"></path><path d=\"M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"></path><path d=\"M3 5a2 2 0 0 0 2 2h3\"></path><path d=\"M3 3v13a2 2 0 0 0 2 2h3\"></path>",
  },
  FolderKanban: {
    className: "lucide lucide-folder-kanban",
    inner: "<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2\"></path><path d=\"M8 10v4\"></path><path d=\"M12 10v2\"></path><path d=\"M16 10v6\"></path>",
  },
  Scissors: {
    className: "lucide lucide-scissors",
    inner: "<circle cx=\"6\" cy=\"6\" r=\"3\"></circle><path d=\"M8.12 8.12 12 12\"></path><path d=\"M20 4 8.12 15.88\"></path><circle cx=\"6\" cy=\"18\" r=\"3\"></circle><path d=\"M14.8 14.8 20 20\"></path>",
  },
  Settings2: {
    className: "lucide lucide-settings-2",
    inner: "<path d=\"M14 17H5\"></path><path d=\"M19 7h-9\"></path><circle cx=\"17\" cy=\"17\" r=\"3\"></circle><circle cx=\"7\" cy=\"7\" r=\"3\"></circle>",
  },
  SlidersHorizontal: {
    className: "lucide lucide-sliders-horizontal",
    inner: "<path d=\"M10 5H3\"></path><path d=\"M12 19H3\"></path><path d=\"M14 3v4\"></path><path d=\"M16 17v4\"></path><path d=\"M21 12h-9\"></path><path d=\"M21 19h-5\"></path><path d=\"M21 5h-7\"></path><path d=\"M8 10v4\"></path><path d=\"M8 12H3\"></path>",
  },
  Sparkles: {
    className: "lucide lucide-sparkles lucide-stars",
    inner: "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"></path><path d=\"M20 2v4\"></path><path d=\"M22 4h-4\"></path><circle cx=\"4\" cy=\"20\" r=\"2\"></circle>",
  },
  Grid2X2: {
    className: "lucide lucide-grid-2x2 lucide-grid-2-x-2",
    inner: "<path d=\"M12 3v18\"></path><path d=\"M3 12h18\"></path><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"></rect>",
  },
  List: {
    className: "lucide lucide-list",
    inner: "<path d=\"M3 5h.01\"></path><path d=\"M3 12h.01\"></path><path d=\"M3 19h.01\"></path><path d=\"M8 5h13\"></path><path d=\"M8 12h13\"></path><path d=\"M8 19h13\"></path>",
  },
  LayoutGrid: {
    className: "lucide lucide-layout-grid",
    inner: "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect>",
  },
  Search: {
    className: "lucide lucide-search",
    inner: "<path d=\"m21 21-4.34-4.34\"></path><circle cx=\"11\" cy=\"11\" r=\"8\"></circle>",
  },
  ArrowDownNarrowWide: {
    className: "lucide lucide-arrow-down-narrow-wide",
    inner: "<path d=\"m3 16 4 4 4-4\"></path><path d=\"M7 20V4\"></path><path d=\"M11 4h4\"></path><path d=\"M11 8h7\"></path><path d=\"M11 12h10\"></path>",
  },
  ChevronRight: {
    className: "lucide lucide-chevron-right",
    inner: "<path d=\"m9 18 6-6-6-6\"></path>",
  },
  ChevronDown: {
    className: "lucide lucide-chevron-down",
    inner: "<path d=\"m6 9 6 6 6-6\"></path>",
  },
  Check: {
    className: "lucide lucide-check",
    inner: "<path d=\"M20 6 9 17l-5-5\"></path>",
  },
  Play: {
    className: "lucide lucide-play",
    inner: "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"></path>",
  },
  Pause: {
    className: "lucide lucide-pause",
    inner: "<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"></rect><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"></rect>",
  },
  Minus: {
    className: "lucide lucide-minus",
    inner: "<path d=\"M5 12h14\"></path>",
  },
  Plus: {
    className: "lucide lucide-plus",
    inner: "<path d=\"M5 12h14\"></path><path d=\"M12 5v14\"></path>",
  },
  ArrowUp: {
    className: "lucide lucide-arrow-up",
    inner: "<path d=\"m5 12 7-7 7 7\"></path><path d=\"M12 19V5\"></path>",
  },
  X: {
    className: "lucide lucide-x",
    inner: "<path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path>",
  },
  HardDrive: {
    className: "lucide lucide-hard-drive",
    inner: "<path d=\"M10 16h.01\"></path><path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"></path><path d=\"M21.946 12.013H2.054\"></path><path d=\"M6 16h.01\"></path>",
  },
  Bot: {
    className: "lucide lucide-bot",
    inner: "<path d=\"M12 8V4H8\"></path><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"></rect><path d=\"M2 14h2\"></path><path d=\"M20 14h2\"></path><path d=\"M15 13v2\"></path><path d=\"M9 13v2\"></path>",
  },
  Send: {
    className: "lucide lucide-send",
    inner: "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"></path><path d=\"M20.7 3.3 9.34 14.66\"></path>",
  },
  RefreshCw: {
    className: "lucide lucide-refresh-cw",
    inner: "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"></path><path d=\"M21 3v5h-5\"></path><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"></path><path d=\"M8 16H3v5\"></path>",
  },
  Monitor: {
    className: "lucide lucide-monitor",
    inner: "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"></rect><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"></line><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"></line>",
  },
  CircleHelp: {
    className: "lucide lucide-circle-question-mark lucide-help-circle lucide-circle-help",
    inner: "<circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"></path><path d=\"M12 17h.01\"></path>",
  },
  Upload: {
    className: "lucide lucide-upload",
    inner: "<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path><path d=\"m17 8-5-5-5 5\"></path><path d=\"M12 3v12\"></path>",
  },
  Maximize: {
    className: "lucide lucide-maximize",
    inner: "<path d=\"M8 3H5a2 2 0 0 0-2 2v3\"></path><path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"></path><path d=\"M3 16v3a2 2 0 0 0 2 2h3\"></path><path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"></path>",
  },
  Trash2: {
    className: "lucide lucide-trash-2",
    inner: "<path d=\"M3 6h18\"></path><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"></path><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"></path><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"></line><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"></line>",
  },
  SquareBottomDashedScissors: {
    className: "lucide lucide-square-bottom-dashed-scissors",
    inner: "<path d=\"M14 21h1\"></path><path d=\"m17 17-2.18-2.18\"></path><path d=\"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2\"></path><path d=\"M9 21h1\"></path><path d=\"M9.56 14.44 17 7\"></path><path d=\"M9.56 9.56 12 12\"></path><circle cx=\"8.5\" cy=\"15.5\" r=\"1.5\"></circle><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"></circle>",
  },
}
