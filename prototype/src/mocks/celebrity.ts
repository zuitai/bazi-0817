// ============================================================
// 文件作用：名人命盘 mock（公开名人示意）
// 使用方：  src/pages/celebrity/CelebrityList.tsx / CelebrityDetail.tsx
// 对外暴露：celebrities
// 注：原型示意用出生日期与盘面结构；真实工程需由史料核对后由 bazi-core 实算
// ============================================================

import type { Celebrity } from '../types/chart'

export const celebrities: Celebrity[] = [
  {
    slug: 'mao-zedong',
    name: '毛泽东',
    birthDate: '1893-12-26',
    bio: '中国革命家、政治家、思想家、军事家；生于湖南湘潭。',
    sourceNote: '据史料推定',
    chart: {
      id: 'c-001',
      ownerName: '毛泽东',
      birthDate: '1893-12-26',
      birthTime: '辰时 07:00-09:00',
      gender: 'male',
      yearPillar: { stem: '癸', branch: '巳', hidden: ['丙', '庚', '戊'], tenGod: '正印' },
      monthPillar: { stem: '甲子', branch: '', hidden: [], tenGod: '' } as any, // 简化
      dayPillar: { stem: '丁', branch: '酉', hidden: ['辛'], tenGod: '日主' },
      hourPillar: { stem: '壬', branch: '子', hidden: ['癸'], tenGod: '正官' },
      fiveElements: { wood: 1, fire: 3, earth: 2, metal: 2, water: 3 },
      dayMaster: '丁',
      dayMasterStrength: 'balanced',
      xiYongShen: {
        school: 'zonghe',
        favorable: ['木', '水'],
        unfavorable: ['土'],
        method: '综合派：日主中和，喜木疏土、水润局。',
      },
      daYun: [],
      liuNian: [],
      rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false },
    },
  },
  {
    slug: 'curie',
    name: '居里夫人',
    birthDate: '1867-11-07',
    bio: '波兰裔法国籍物理学家、化学家；放射性研究先驱，两次诺贝尔奖得主。',
    sourceNote: '据史料推定',
    chart: {
      id: 'c-002',
      ownerName: '居里夫人',
      birthDate: '1867-11-07',
      birthTime: '午时 11:00-13:00',
      gender: 'female',
      yearPillar: { stem: '丁', branch: '卯', hidden: ['乙'], tenGod: '正印' },
      monthPillar: { stem: '辛', branch: '亥', hidden: ['壬', '甲'], tenGod: '偏印' },
      dayPillar: { stem: '己', branch: '酉', hidden: ['辛'], tenGod: '日主' },
      hourPillar: { stem: '壬', branch: '午', hidden: ['丁', '己'], tenGod: '正财' },
      fiveElements: { wood: 2, fire: 3, earth: 2, metal: 2, water: 2 },
      dayMaster: '己',
      dayMasterStrength: 'balanced',
      xiYongShen: {
        school: 'fuyi',
        favorable: ['火', '土'],
        unfavorable: ['水', '木'],
        method: '扶抑法：日主中和偏弱，喜火土帮身。',
      },
      daYun: [],
      liuNian: [],
      rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false },
    },
  },
  {
    slug: 'aang-sang',
    name: '安重根',
    birthDate: '1879-09-02',
    bio: '朝鲜独立运动家；击毙伊藤博文。',
    sourceNote: '据史料推定',
    chart: {
      id: 'c-003',
      ownerName: '安重根',
      birthDate: '1879-09-02',
      birthTime: '巳时 09:00-11:00',
      gender: 'male',
      yearPillar: { stem: '己', branch: '卯', hidden: ['乙'], tenGod: '正印' },
      monthPillar: { stem: '癸', branch: '酉', hidden: ['辛'], tenGod: '正官' },
      dayPillar: { stem: '庚', branch: '子', hidden: ['癸'], tenGod: '日主' },
      hourPillar: { stem: '甲', branch: '申', hidden: ['壬', '戊'], tenGod: '偏财' },
      fiveElements: { wood: 2, fire: 1, earth: 2, metal: 3, water: 2 },
      dayMaster: '庚',
      dayMasterStrength: 'strong',
      xiYongShen: {
        school: 'fuyi',
        favorable: ['木', '水'],
        unfavorable: ['土'],
        method: '扶抑法：日主偏强，喜木水疏泄；忌土生金。',
      },
      daYun: [],
      liuNian: [],
      rules: { ziShi: 'yezishi', nianJie: 'lichun', yueJie: 'jieqi', trueSolarTime: false },
    },
  },
]
