// ============================================================
// 文件作用：管理端配置管理 mock（模型/订阅/排盘默认规则/提示词模板 多 Tab + 五语言中文映射）
// 使用方：  src/pages/admin/AdminConfig.tsx、src/pages/admin/AdminContent.tsx
// 对外暴露：adminConfig、langLabelZh
// ============================================================

// 五语言键 → 中文展示名（管理端铁律"界面不出现英文标签"的单一真源：
// 提示词模板 Tab 与内容管理多语言 Tab 均从这里取，避免两处各写一份）
export const langLabelZh: Record<string, string> = {
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
  en: '英语',
  ja: '日语',
  ko: '韩语',
}

export const adminConfig = {
  model: [
    { key: 'deepseek-chat', label: 'DeepSeek Chat（主）', enabled: true, weight: 70 },
    { key: 'openai-gpt-4o-mini', label: 'OpenAI GPT-4o mini（备）', enabled: true, weight: 25 },
    { key: 'deepseek-reasoner', label: 'DeepSeek Reasoner（特殊）', enabled: false, weight: 5 },
  ],
  subscription: {
    // 定价口径（2026-08-21 拍板）：月 ¥39 / 年 ¥328，与用户端 pricing 严格一致
    monthlyCents: 3900,
    yearlyCents: 32800,
    currency: 'CNY',
    trialDays: 0,
    paywallNotice: 'AI 内容全部需付费解锁；非会员可见试读摘要。',
  },
  chartDefaults: {
    ziShi: 'yezishi',
    nianJie: 'lichun',
    yueJie: 'jieqi',
    xiYongShenSchool: 'fuyi',
    trueSolarTime: true,
  },
  promptTemplates: {
    'zh-Hans': '请基于以下盘面 JSON 输出性格/事业/财运/感情/健康五章解读，每章附「依据卡片」指回具体干支事实。',
    'zh-Hant': '請基於以下盤面 JSON 輸出性格/事業/財運/感情/健康五章解讀，每章附「依據卡片」指回具體干支事實。',
    en: 'Based on the following Bazi chart JSON, output five sections (Personality/Career/Wealth/Relationship/Health), each with evidence cards referring to specific stems and branches.',
    ja: '次の八字チャート JSON を基に、人格/事業/財運/感情/健康の五章を解釈し、各章に干支事実への「根拠カード」を付けてください。',
    ko: '다음 사주 차트 JSON 을 기반으로 성격/사업/재운/감정/건강 다섯 장을 해석하고, 각 장에 간지 사실에 대한 「근거 카드」 를 첨부하세요.',
  },
}
