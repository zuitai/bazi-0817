// ============================================================
// 文件作用：合盘对比 mock（双人信息 + 雷达图维度 + AI 分析摘要）
// 使用方：  src/pages/Compat.tsx
// 对外暴露：compatDimensions、compatResult
// ============================================================

// 雷达图维度（满分 100）
export const compatDimensions = [
  { label: '性格契合', value: 82 },
  { label: '事业共鸣', value: 76 },
  { label: '感情稳定', value: 71 },
  { label: '财运协同', value: 68 },
  { label: '健康共振', value: 80 },
  { label: '家庭互动', value: 74 },
]

export const compatResult = {
  score: 75,
  level: '良好',
  summary: '双方日主甲乙木相生、印比互助；时柱辛未与壬子形成正财-偏财结构，财务上有协作空间。',
  evidence: [
    '甲方日主甲木、乙方日主乙木：木木比和，性格底层一致。',
    '甲方时柱辛未（正财）、乙方时柱壬子（偏印）：印生财、财生官杀循环完整。',
    '甲方大运第 4 步（33-42 岁）丙戌与乙方大运同期：节奏错位，宜沟通预期。',
  ],
  locked: true,
}
