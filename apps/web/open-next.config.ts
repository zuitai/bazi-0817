// ============================================================
// 文件作用：OpenNext for Cloudflare 适配器配置（将 Next.js 应用适配为
//           可在 Cloudflare 上运行的 Worker，生成 .open-next 产物）
// 使用方：  opennextjs-cloudflare build / preview / deploy 命令
// 对外暴露：OpenNext 配置对象
// ============================================================
export default {
  default: {
    override: {
      wrapper: "cloudflare-node",
      converter: "edge",
      proxyExternalRequest: "fetch",
      // 暂不启用增量缓存/标签缓存/队列（需 R2 桶后启用，见 wrangler.jsonc 注释）
      incrementalCache: "dummy",
      tagCache: "dummy",
      queue: "dummy",
    },
  },
  edgeExternals: ["node:crypto"],
  middleware: {
    external: true,
    override: {
      wrapper: "cloudflare-edge",
      converter: "edge",
      proxyExternalRequest: "fetch",
      incrementalCache: "dummy",
      tagCache: "dummy",
      queue: "dummy",
    },
  },
} satisfies Record<string, unknown>;
