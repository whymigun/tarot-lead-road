import type { Spread } from '../index'

export const threeCardSpread: Spread = {
  id: 'three-card',
  name: '三牌阵',
  description: '最常用的圣三角：过去 · 现在 · 未来，聚焦单一问题的走向梳理。',
  cardCount: 3,
  scenario: '大部分普通问题，新手首选；梳理单一事情的发展脉络',
  readingHint: '按「过去 → 现在 → 未来」的时间线讲清事情的演变，再落到可行动的下一步。',
  positions: [
    { id: 'past', title: '过去', meaning: '影响当前局面的既往因素与背景' },
    { id: 'present', title: '现在', meaning: '当下面临的核心状况与能量' },
    { id: 'future', title: '未来', meaning: '事情可能的发展方向与趋势' },
  ],
}