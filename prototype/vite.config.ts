// ============================================================
// 文件作用：Vite 构建配置
// 使用方：  Vite CLI（npm run dev / npm run build / npm run preview）
// 对外暴露：默认 Vite + React 插件配置
// ============================================================

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// 使用绝对路径别名 @ → src，避免深层相对路径
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
  },
})
