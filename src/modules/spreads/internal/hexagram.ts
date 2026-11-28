import type { Spread } from '../index'

export const hexagramSpread: Spread = {
  id: 'hexagram',
  name: '六芒星牌阵',
  description: '双方心态 + 时间脉络 + 建议与结局，一对一关系专用。',
  cardCount: 7,
  scenario: '一对一关系：感情、合作都能用，看双方与走向',
  readingHint:
    '先解读双方心态，再沿「过去 → 现在 → 未来」梳理关系脉络，最后给出建议与结局；适用于感情与合作关系。',
  positions: [
    { id: 'you', title: '你的心态', meaning: '你在关系中的状态' },
    { id: 'other', title: '对方心态', meaning: '对方在关系中的状态' },
    { id: 'past', title: '过去', meaning: '关系的过往基础' },
    { id: 'present', title: '现在', meaning: '关系当下的状况' },
    { id: 'future', title: '未来', meaning: '关系的自然走向' },
    { id: 'advice', title: '建议', meaning: '经营关系的行动建议' },
    { id: 'outcome', title: '结局', meaning: '按当前轨迹的可能结局' },
  ],
}