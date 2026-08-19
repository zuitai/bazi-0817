# VENDOR.md —— tyme4ts 锁定版本 vendor 说明

> 依据：docs/决策/2026-08-16-排盘历法库选型tyme4ts.md 与 docs/决策/2026-08-16-tyme4ts版本锁定与104断言迁移路径方案.md
> 原则（架构铁律）：bazi-core 唯一第三方依赖是 tyme4ts，锁定版本并 vendor 进源码，便于审计与复现。

## 锁定版本

- 版本：**1.5.2（latest，2026-06-12 发布）**
- npm 包：tyme4ts@1.5.2
- 官方仓库：https://github.com/6tail/tyme4ts （作者 6tail，MIT 许可）

## 目录结构

```
vendor/
├── tyme4ts/        # npm 发布包解压内容（含 package.json + dist/ 编译产物 + 类型声明），
│                   # 由 bazi-core/package.json 以 file:vendor/tyme4ts 依赖直引，可被直接构建/运行
└── tyme4ts-src/    # GitHub tag v1.5.2 的完整 TS 源码（lib/ 源文件 + test/ 测试），
                    # 仅作源码审计与复现核对，不参与本包构建
```

## 校验信息（SHA-256）

| 来源 | 归档 | SHA-256 |
|---|---|---|
| npm 发布包 | tyme4ts-1.5.2.tgz（已清理） | 205E46A7181E8EAE7B18E59A709919A370DADE5502A3B6C4EDEC0C9D35BB6ADF |
| GitHub 源码 | tyme4ts-src.tar.gz（tag v1.5.2，已清理） | 034DC290AFCB89658BE0EDFB2D8F511FEE0171DC962BF1B859DE2B01FEFA2674 |

> 校验方式示例：`Get-FileHash tyme4ts-1.5.2.tgz -Algorithm SHA256`

## 获取方式（更新流程）

1. 查询最新版本：`npm view tyme4ts version`（或 GitHub Releases 页）。
2. 下载发布包：`npm pack tyme4ts@<新版本>`，解压替换 `vendor/tyme4ts/`。
3. 下载源码：`https://codeload.github.com/6tail/tyme4ts/tar.gz/refs/tags/v<新版本>`，解压替换 `vendor/tyme4ts-src/`。
4. 更新本文件的版本号与 SHA-256，并在 docs/变更/ 记录（同步更新 docs/index.md）。
5. 跑通 bazi-core 全部测试（含 104 断言基线）确认结果不变后再合入。

## 为什么 vendor

- 架构铁律：bazi-core 为保证可审计、可复现，禁止依赖随意的上游演进；锁定版本源码入库后，
  即使上游删除/变更，本仓库仍能精确复现同一历法行为。
- 104 断言回归基线（旧项目）依赖确定版本的历法行为，vendor 保证基线稳定。
