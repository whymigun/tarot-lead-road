import { drawCards, REVERSED_PROBABILITY } from '../index'
import { mulberry32 } from '../../../test/rng'

describe('drawCards', () => {
  it('按数量抽牌且不重复', () => {
    const drawn = drawCards(10, mulberry32(42))
    expect(drawn).toHaveLength(10)
    expect(new Set(drawn.map((d) => d.cardId)).size).toBe(10)
  })

  it('相同种子结果确定', () => {
    const a = drawCards(3, mulberry32(7))
    const b = drawCards(3, mulberry32(7))
    expect(a).toEqual(b)
  })

  it('逆位比例接近 30%', () => {
    const rng = mulberry32(99)
    let total = 0
    let reversed = 0
    for (let i = 0; i < 300; i++) {
      for (const card of drawCards(78, rng)) {
        total++
        if (card.reversed) reversed++
      }
    }
    const ratio = reversed / total
    expect(ratio).toBeGreaterThan(REVERSED_PROBABILITY - 0.05)
    expect(ratio).toBeLessThan(REVERSED_PROBABILITY + 0.05)
  })

  it('非法张数抛错', () => {
    expect(() => drawCards(0)).toThrow(RangeError)
    expect(() => drawCards(79)).toThrow(RangeError)
    expect(() => drawCards(1.5)).toThrow(RangeError)
  })
})