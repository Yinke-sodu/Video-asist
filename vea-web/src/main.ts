import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 样式加载顺序必须为 tokens → base → components → layout，保证层叠结果与原型一致
import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/components.css'
import '@/styles/layout.css'

import App from './App.vue'
import router from './router'
import '@/web-components/SortableLevelList'

createApp(App).use(createPinia()).use(router).mount('#app')
