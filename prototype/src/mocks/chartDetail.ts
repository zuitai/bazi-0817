// ============================================================
// 文件作用：盘面 mock（四柱 / 五行 / 大运 / 流年 / 喜用神 / 规则快照）
// 使用方：  src/pages/chart/ChartDetail.tsx 与子页
// 对外暴露：mockChart（一份示意盘面，公历 1990-06-15 14:30 北京 男）
// 注：盘面骨架由 mock 固定一份示意数据；真实工程由 bazi-core 实算
// ============================================================

import type { BaziChart } from '../types/chart'

// 天干五行速查（甲乙木 / 丙丁火 / 戊己土 / 庚辛金 / 壬癸水）
function stemWuxing(stem: string): string {
  const s = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const w = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水']
  return w[s.indexOf(stem)] ?? ''
// 地支五行速查（寅卯木 / 巳午火 / 辰戌丑未土 / 申酉金 / 亥子水）
}
function branchWuxing(branch: string): string {
  const b = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const w = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水']
  return w[b.indexOf(branch)] ?? ''
}

// 一份示意盘面，规则快照完整
export const mockChart: BaziChart = {
  id: 'demo-001',
  ownerName: '示例用户',
  birthDate: '1990-06-15',
  birthTime: '未时 13:00-15:00',
  gender: 'male',
  yearPillar: { stem: '庚', branch: '午', stemWuxing: stemWuxing('庚'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: '正官' },
  monthPillar: { stem: '壬', branch: '午', stemWuxing: stemWuxing('壬'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: '偏印' },
  dayPillar: { stem: '甲', branch: '午', stemWuxing: stemWuxing('甲'), branchWuxing: branchWuxing('午'), hidden: ['丁', '己'], tenGod: '日主' },
  hourPillar: { stem: '辛', branch: '未', stemWuxing: stemWuxing('辛'), branchWuxing: branchWuxing('未'), hidden: ['己', '丁', '乙'], tenGod: '正财' },
  fiveElements: { wood: 2, fire: 5, earth: 3, metal: 2, water: 1 },
  dayMaster: '甲',
  dayMasterStrength: 'weak',
  xiYongShen: {
    school: 'fuyi',
    favorable: ['水', '木'],
    unfavorable: ['火', '土'],
    method: '扶抑法：日主偏弱，喜印比（水、木）帮身；忌官杀（火、土）克泄。',
  },
  daYun: [
    { decade: 1, startAge: 3, endAge: 12, stem: '癸', branch: '未', summary: '启蒙成长' },
    { decade: 2, startAge: 13, endAge: 22, stem: '甲', branch: '申', summary: '学业起步' },
    { decade: 3, startAge: 23, endAge: 32, stem: '乙', branch: '酉', summary: '事业初立' },
    { decade: 4, startAge: 33, endAge: 42, stem: '丙', branch: '戌', summary: '拓展能力' },
    { decade: 5, startAge: 43, endAge: 52, stem: '丁', branch: '亥', summary: '验证方向' },
    { decade: 6, startAge: 53, endAge: 62, stem: '戊', branch: '子', summary: '稳定复利' },
    { decade: 7, startAge: 63, endAge: 72, stem: '己', branch: '丑', summary: '调整转向' },
    { decade: 8, startAge: 73, endAge: 82, stem: '庚', branch: '寅', summary: '收束成果' },
  ],
  liuNian: [
    { year: 2024, stem: '甲', branch: '辰', summary: '整理' },
    { year: 2025, stem: '乙', branch: '巳', summary: '积累' },
    { year: 2026, stem: '丙', branch: '午', summary: '拓展' },
    { year: 2027, stem: '丁', branch: '未', summary: '提炼' },
    { year: 2028, stem: '戊', branch: '申', summary: '内容' },
    { year: 2029, stem: '己', branch: '酉', summary: '准备' },
  ],
  rules: {
    ziShi: 'yezishi',
    nianJie: 'lichun',
    yueJie: 'jieqi',
    trueSolarTime: true,
  },
}

// 第二份盘面（用于合盘 / 历史列表）
export const mockChartSecond: BaziChart = {
  ...mockChart,
  id: 'demo-002',
  ownerName: '示例伙伴',
  birthDate: '1992-09-08',
  birthTime: '卯时 05:00-07:00',
  gender: 'female',
  dayPillar: { stem: '乙', branch: '卯', stemWuxing: '木', branchWuxing: '木', hidden: ['乙'], tenGod: '日主' },
  dayMaster: '乙',
  xiYongShen: {
    school: 'tiaohou',
    favorable: ['水', '金'],
    unfavorable: ['火'],
    method: '调候法：生于秋季，金旺水相，喜金水润局；忌火克金。',
  },
}
