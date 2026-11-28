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
  scenario?: string
  readingHint?: string
}

export { singleCardSpread } from './internal/single'
export { threeCardSpread } from './internal/three-card'
export {
  issueObstacleAdviceSpread,
  statusActionResultSpread,
  youOtherDirectionSpread,
} from './internal/three-card-variants'
export { choiceSpread } from './internal/choice'
export { fiveCrossSpread } from './internal/five-cross'
export { loveCrossSpread } from './internal/love-cross'
export { hexagramSpread } from './internal/hexagram'
export { horseshoeSpread } from './internal/horseshoe'
export { venusSpread } from './internal/venus'
export { celticCrossSpread } from './internal/celtic-cross'
export { yearlySpread } from './internal/yearly'

import { singleCardSpread } from './internal/single'
import { threeCardSpread } from './internal/three-card'
import {
  issueObstacleAdviceSpread,
  statusActionResultSpread,
  youOtherDirectionSpread,
} from './internal/three-card-variants'
import { choiceSpread } from './internal/choice'
import { fiveCrossSpread } from './internal/five-cross'
import { loveCrossSpread } from './internal/love-cross'
import { hexagramSpread } from './internal/hexagram'
import { horseshoeSpread } from './internal/horseshoe'
import { venusSpread } from './internal/venus'
import { celticCrossSpread } from './internal/celtic-cross'
import { yearlySpread } from './internal/yearly'

export function listSpreads(): Spread[] {
  return [
    singleCardSpread,
    threeCardSpread,
    issueObstacleAdviceSpread,
    statusActionResultSpread,
    youOtherDirectionSpread,
    choiceSpread,
    fiveCrossSpread,
    loveCrossSpread,
    hexagramSpread,
    horseshoeSpread,
    venusSpread,
    celticCrossSpread,
    yearlySpread,
  ]
}

export function getSpread(id: string): Spread | undefined {
  return listSpreads().find((spread) => spread.id === id)
}