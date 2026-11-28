import { getSpread, listSpreads } from '../index'

describe('spreads', () => {
  it('提供两个牌阵', () => {
    expect(listSpreads().map((s) => s.id)).toEqual(['three-card', 'celtic-cross'])
  })

  it('三牌阵有 3 个唯一位置', () => {
    const spread = getSpread('three-card')!
    expect(spread.cardCount).toBe(3)
    expect(spread.positions).toHaveLength(3)
    expect(new Set(spread.positions.map((p) => p.id)).size).toBe(3)
  })

  it('凯尔特十字有 10 个唯一位置且顺序固定', () => {
    const spread = getSpread('celtic-cross')!
    expect(spread.cardCount).toBe(10)
    expect(spread.positions).toHaveLength(10)
    expect(new Set(spread.positions.map((p) => p.id)).size).toBe(10)
    expect(spread.positions[0].id).toBe('present')
    expect(spread.positions[9].id).toBe('outcome')
  })

  it('每个位置的标题与含义非空', () => {
    for (const spread of listSpreads()) {
      for (const position of spread.positions) {
        expect(position.title.length).toBeGreaterThan(0)
        expect(position.meaning.length).toBeGreaterThan(0)
      }
    }
  })

  it('未知 id 返回 undefined', () => {
    expect(getSpread('unknown')).toBeUndefined()
  })
})