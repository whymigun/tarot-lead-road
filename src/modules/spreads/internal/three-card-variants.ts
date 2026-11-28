import type { Spread } from '../index'

export const issueObstacleAdviceSpread: Spread = {
  id: 'three-card-issue',
  name: '三牌阵 · 问题阻碍建议',
  description: '问题 · 阻碍 · 建议，专治卡点。',
  cardCount: 3,
  scenario: '遇到卡点、想知道问题在哪并该怎么做的情形',
  readingHint: '先厘清问题的本质，再分析核心阻碍，最后给出针对性的行动建议；建议要与阻碍一一对应。',
  positions: [
    { id: 'issue', title: '问题', meaning: '问题的本质与当前处境' },
    { id: 'obstacle', title: '阻碍', meaning: '挡住进展的关键因素' },
    { id: 'advice', title: '建议', meaning: '可执行的突破方向' },
  ],
}

export const statusActionResultSpread: Spread = {
  id: 'three-card-action',
  name: '三牌阵 · 现状行动结果',
  description: '现状 · 行动 · 结果，评估一个决定的走向。',
  cardCount: 3,
  scenario: '准备做决定或推进计划时，评估行动与可能结果',
  readingHint: '从现状出发，重点评估行动能否带来期望结果；指出关键动作与需要留意的风险。',
  positions: [
    { id: 'status', title: '现状', meaning: '当前局面与可用资源' },
    { id: 'action', title: '行动', meaning: '建议采取的关键行动' },
    { id: 'result', title: '结果', meaning: '行动带来的可能结果' },
  ],
}

export const youOtherDirectionSpread: Spread = {
  id: 'three-card-relation',
  name: '三牌阵 · 你对方走向',
  description: '你 · 对方 · 关系走向，看一段关系的动态。',
  cardCount: 3,
  scenario: '看一段关系（感情、人际、合作）中双方状态与走向',
  readingHint: '分别解读你与对方的状态，再判断关系走向；保持中立，不替任何一方下结论。',
  positions: [
    { id: 'you', title: '你', meaning: '你在这段关系中的状态与期待' },
    { id: 'other', title: '对方', meaning: '对方在关系中的状态与态度' },
    { id: 'direction', title: '关系走向', meaning: '关系可能的发展方向' },
  ],
}