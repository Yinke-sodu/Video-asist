import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag === 'sortable-level-list',
        },
      },
    }),
  ],
  resolve: {
    alias: {
      // pathname 会对中文目录做百分号编码，这里解码还原真实路径
      '@': decodeURIComponent(new URL('./src', import.meta.url).pathname),
    },
  },
  server: {
    // 同时监听 IPv4 与 IPv6：macOS 下浏览器访问 http://localhost 会先解析到 ::1，
    // 只绑 127.0.0.1 时会出现「服务不可用 / 连接被拒绝」。
    host: '::',
    port: 5173,
    strictPort: true,
  },
})
