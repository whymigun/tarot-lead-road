import type { Spread } from '../index'

export const fiveCrossSpread: Spread = {
  id: 'five-cross',
  name: '五牌十字阵',
  description: '中心 + 上下左右，比三张看得更深。',
  cardCount: 5,
  scenario: '比三张牌看得更深，感情与卡点问题很常用',
  readingHint:
    '以中心牌为核心，结合上下左右分别解释潜在机会、根源、过去的影响与后续发展，形成完整的因果图景。',
  positions: [
    { id: 'center', title: '核心', meaning: '问题的核心能量' },
    { id: 'opportunity', title: '潜在机会', meaning: '局中可借力的机会' },
    { id: 'root', title: '根源', meaning: '问题的深层成因' },
    { id: 'past', title: '过去', meaning: '过去带来的影响' },
    { id: 'next', title: '接下来发展', meaning: '接下来可能出现的发展' },
  ],
}