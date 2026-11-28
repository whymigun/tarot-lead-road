import type { DrawnCard } from '../index'
import { CARDS } from './cards'

export const REVERSED_PROBABILITY = 0.3

export function createCryptoRng(): () => number {
  return () => {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    return buf[0] / 2 ** 32
  }
}

export function drawCards(count: number, rng: () => number = createCryptoRng()): DrawnCard[] {
  if (!Number.isInteger(count) || count < 1 || count > 78) {
    throw new RangeError('抽牌张数需在 1–78 之间')
  }
  const ids = CARDS.map((card) => card.id)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.slice(0, count).map((cardId) => ({ cardId, reversed: rng() < REVERSED_PROBABILITY }))
}