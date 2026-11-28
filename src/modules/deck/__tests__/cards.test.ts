import { getAllCards, getCard } from '../index'

describe('deck 数据完整性', () => {
  const cards = getAllCards()

  it('共 78 张且 id 唯一', () => {
    expect(cards).toHaveLength(78)
    expect(new Set(cards.map((c) => c.id)).size).toBe(78)
  })

  it('22 张大阿卡纳与 56 张小阿卡纳', () => {
    expect(cards.filter((c) => c.arcana === 'major')).toHaveLength(22)
    expect(cards.filter((c) => c.arcana === 'minor')).toHaveLength(56)
  })

  it('每张牌字段齐全，关键词非空', () => {
    for (const card of cards) {
      expect(card.nameZh.length).toBeGreaterThan(0)
      expect(card.nameEn.length).toBeGreaterThan(0)
      expect(card.image).toBe(`/cards/${card.id}.jpg`)
      expect(card.uprightKeywords.length).toBeGreaterThanOrEqual(3)
      expect(card.reversedKeywords.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('四个花色各 14 张', () => {
    for (const suit of ['wands', 'cups', 'swords', 'pentacles'] as const) {
      expect(cards.filter((c) => c.suit === suit)).toHaveLength(14)
    }
  })

  it('getCard 能按 id 查询', () => {
    expect(getCard('major-00')?.nameZh).toBe('愚者')
    expect(getCard('pentacles-14')?.nameZh).toBe('星币国王')
    expect(getCard('nope')).toBeUndefined()
  })
})