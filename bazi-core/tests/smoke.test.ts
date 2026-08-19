// ============================================================
// 文件作用：bazi-core 最小 smoke 测试——验证库入口可被正常导入
// 使用方：  Vitest 测试运行器
// 对外暴露：无
// ============================================================
import { describe, it, expect } from "vitest";
import { LIB_VERSION } from "../src/index.js";

describe("库入口 smoke 测试", () => {
  it("应能导入库入口并读取版本号", () => {
    expect(typeof LIB_VERSION).toBe("string");
    expect(LIB_VERSION.length).toBeGreaterThan(0);
  });
});
