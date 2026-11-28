import type { Spread } from '../index'

export const threeCardSpread: Spread = {
  id: 'three-card',
  name: '三牌阵',
  description: '过去 · 现在 · 未来，适合聚焦单一问题的走向梳理。',
  cardCount: 3,
  positions: [
    { id: 'past', title: '过去', meaning: '影响当前局面的既往因素与背景' },
    { id: 'present', title: '现在', meaning: '当下面临的核心状况与能量' },
    { id: 'future', title: '未来', meaning: '事情可能的发展方向与趋势' },
  ],
}