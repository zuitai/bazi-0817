// ============================================================
// 文件作用：bazi-core 的 Vitest 测试配置
// 使用方：  Vitest 测试运行器（npm test）
// 对外暴露：配置对象
// ============================================================
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
