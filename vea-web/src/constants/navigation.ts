export interface NavItem {
  path: string
  label: string
  icon: string
}

/** 左侧主导航：文案、图标、路由与原型三个 tab 一一对应 */
export const NAV_ITEMS: NavItem[] = [
  { path: '/organize', label: '智能整理', icon: 'FolderKanban' },
  { path: '/edit', label: '视频剪辑', icon: 'Scissors' },
  { path: '/settings', label: '设置', icon: 'Settings2' },
]
