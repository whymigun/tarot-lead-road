import type { Spread } from '../index'

export const singleCardSpread: Spread = {
  id: 'single',
  name: '单牌阵',
  description: '抽一张牌，快速抓住事情的核心能量。',
  cardCount: 1,
  scenario: '日运、快速提示、简单的是非参考',
  readingHint: '围绕唯一的位置展开：先点明核心能量，再结合问题给出简洁提示；不必面面俱到，避免展开成长篇。',
  positions: [{ id: 'core', title: '核心提示', meaning: '这件事的核心能量与提示' }],
}