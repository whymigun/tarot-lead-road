export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles'

export interface Card {
  id: string
  nameZh: string
  nameEn: string
  arcana: 'major' | 'minor'
  suit?: Suit
  image: string
  uprightKeywords: string[]
  reversedKeywords: string[]
}

export interface DrawnCard {
  cardId: string
  reversed: boolean
}

export { CARDS, getAllCards, getCard } from './internal/cards'
export { drawCards, createCryptoRng, REVERSED_PROBABILITY } from './internal/draw'