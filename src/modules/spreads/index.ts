export interface SpreadPosition {
  id: string
  title: string
  meaning: string
}

export interface Spread {
  id: string
  name: string
  description: string
  cardCount: number
  positions: SpreadPosition[]
}

export { threeCardSpread } from './internal/three-card'
export { celticCrossSpread } from './internal/celtic-cross'

import { threeCardSpread } from './internal/three-card'
import { celticCrossSpread } from './internal/celtic-cross'

export function listSpreads(): Spread[] {
  return [threeCardSpread, celticCrossSpread]
}

export function getSpread(id: string): Spread | undefined {
  return listSpreads().find((spread) => spread.id === id)
}