import type { Spread } from '../index'

export const horseshoeSpread: Spread = {
  id: 'horseshoe',
  name: '马蹄牌阵',
  description: '七张牌顺着时间与事态推进，看事情一步步的变化。',
  cardCount: 7,
  scenario: '事件发展推演：看事情一步步的变化、机会与风险',
  readingHint:
    '沿时间线从过去推进到现在，揭示隐藏因素与阻碍，再结合外部影响给出建议与结果；强调趋势而非定论。',
  positions: [
    { id: 'past', title: '过去', meaning: '事情的起点与既往影响' },
    { id: 'present', title: '现在', meaning: '当下的状态' },
    { id: 'hidden', title: '隐藏因素', meaning: '尚未显现但起作用的力量' },
    { id: 'obstacle', title: '阻碍', meaning: '前进路上的主要障碍' },
    { id: 'environment', title: '外部影响', meaning: '他人与环境的作用' },
    { id: 'advice', title: '建议', meaning: '顺势而为的行动方向' },
    { id: 'outcome', title: '结果', meaning: '按当前轨迹的可能结果' },
  ],
}