import type { ChatMessage, LLMProvider } from '../llm'
import { collectStream } from '../llm'
import type { Session } from '../session'
import { getSpread } from '../spreads'
import { buildReadingMessages } from './internal/prompt'
import { parseReading } from './internal/parse'

export interface Reading {
  overview: string
  positions: {
    positionId: string
    cardId: string
    reversed: boolean
    interpretation: string
  }[]
  advice: string[]
  gentleNote: string
  degraded?: boolean
}

export { buildReadingMessages } from './internal/prompt'
export { parseReading } from './internal/parse'

export async function generateReading(session: Session, llm: LLMProvider): Promise<Reading> {
  const draw = session.draw
  const spread = getSpread(session.spreadId)
  if (!draw || !spread) {
    throw new Error('缺少抽牌结果或牌阵信息，无法生成解读')
  }

  const messages = buildReadingMessages(session)
  const hints = spread.positions.map((position) => ({ id: position.id, title: position.title }))
  const first = await collectStream(llm.stream(messages))
  let parsed = parseReading(first, hints)

  if (!parsed) {
    const retryMessages: ChatMessage[] = [
      ...messages,
      { role: 'assistant', content: first.slice(0, 2000) },
      {
        role: 'user',
        content:
          '只输出合法 JSON，格式：{"overview":"…","positions":[{"positionId":"…","interpretation":"…"}],"advice":["…"],"gentleNote":"…"}',
      },
    ]
    const second = await collectStream(llm.stream(retryMessages))
    parsed = parseReading(second, hints)
  }

  if (!parsed) {
    return {
      overview: first.trim() || '本次解读生成不完整，请重试。',
      positions: [],
      advice: [],
      gentleNote: '',
      degraded: true,
    }
  }

  return {
    overview: parsed.overview,
    positions: draw.cards.map((card) => ({
      positionId: card.positionId,
      cardId: card.cardId,
      reversed: card.reversed,
      interpretation: parsed.positions[card.positionId] ?? '（该位置的解读生成不完整）',
    })),
    advice: parsed.advice,
    gentleNote: parsed.gentleNote,
  }
}