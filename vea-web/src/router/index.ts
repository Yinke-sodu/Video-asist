import { createRouter, createWebHashHistory } from 'vue-router'

/** 三个页面与原型三个 tab 一一对应；hash 模式免服务端 rewrite（改 history 只需替换此处） */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/organize' },
    {
      path: '/organize',
      name: 'organize',
      component: () => import('@/pages/OrganizePage.vue'),
      meta: { title: '智能整理' },
    },
    {
      path: '/edit',
      name: 'edit',
      component: () => import('@/pages/EditPage.vue'),
      meta: { title: '视频剪辑' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/pages/SettingsPage.vue'),
      meta: { title: '设置' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/organize' },
  ],
})

export default router
