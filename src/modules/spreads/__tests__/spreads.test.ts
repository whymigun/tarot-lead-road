import { getSpread, listSpreads } from '../index'

const EXPECTED_IDS = [
  'single',
  'three-card',
  'three-card-issue',
  'three-card-action',
  'three-card-relation',
  'choice',
  'five-cross',
  'love-cross',
  'hexagram',
  'horseshoe',
  'venus',
  'celtic-cross',
  'yearly',
]

describe('spreads', () => {
  it('提供全部启用的牌阵且顺序固定', () => {
    expect(listSpreads().map((s) => s.id)).toEqual(EXPECTED_IDS)
  })

  it('每个牌阵张数等于位置数、位置 id 唯一、适用场景与解读要点非空', () => {
    for (const spread of listSpreads()) {
      expect(spread.cardCount).toBe(spread.positions.length)
      expect(new Set(spread.positions.map((p) => p.id)).size).toBe(spread.positions.length)
      expect(spread.scenario?.trim()).toBeTruthy()
      expect(spread.readingHint?.trim()).toBeTruthy()
    }
  })

  it('单牌阵有 1 个位置', () => {
    const spread = getSpread('single')!
    expect(spread.cardCount).toBe(1)
    expect(spread.positions).toHaveLength(1)
  })

  it('三牌阵与三种变体各有 3 个位置', () => {
    for (const id of ['three-card', 'three-card-issue', 'three-card-action', 'three-card-relation']) {
      const spread = getSpread(id)!
      expect(spread.cardCount).toBe(3)
      expect(spread.positions).toHaveLength(3)
    }
  })

  it('二选一牌阵按现状 → A → B 顺序对比', () => {
    const spread = getSpread('choice')!
    expect(spread.cardCount).toBe(5)
    expect(spread.positions.map((p) => p.title)).toEqual([
      '现状',
      '选项 A 状况',
      '选项 A 结果',
      '选项 B 状况',
      '选项 B 结果',
    ])
  })

  it('凯尔特十字有 10 个唯一位置且顺序固定', () => {
    const spread = getSpread('celtic-cross')!
    expect(spread.cardCount).toBe(10)
    expect(spread.positions).toHaveLength(10)
    expect(new Set(spread.positions.map((p) => p.id)).size).toBe(10)
    expect(spread.positions[0].id).toBe('present')
    expect(spread.positions[9].id).toBe('outcome')
  })

  it('一年运势按 1–12 月顺序排列', () => {
    const spread = getSpread('yearly')!
    expect(spread.cardCount).toBe(12)
    expect(spread.positions.map((p) => p.title)).toEqual(
      Array.from({ length: 12 }, (_, index) => `${index + 1} 月`),
    )
    expect(spread.positions[0].id).toBe('month-01')
    expect(spread.positions[11].id).toBe('month-12')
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