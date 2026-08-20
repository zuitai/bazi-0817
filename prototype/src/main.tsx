// ============================================================
// 文件作用：React 应用入口，挂载根组件 + 启用 React Router
// 使用方：  index.html 通过 <script type="module"> 加载
// 对外暴露：启动 React 18 createRoot
// ============================================================

import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)
