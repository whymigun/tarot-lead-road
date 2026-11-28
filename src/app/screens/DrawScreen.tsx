import { useState } from 'react'
import { drawCards } from '../../modules/deck'
import type { Session } from '../../modules/session'
import { getSpread } from '../../modules/spreads'
import { CardFace } from '../components/CardFace'
import { useServices } from '../services'

export interface DrawScreenProps {
  session: Session
  onChanged: (session: Session) => void
}

export function DrawScreen({ session, onChanged }: DrawScreenProps) {
  const { sessions } = useServices()
  const spread = getSpread(session.spreadId)
  const [deck, setDeck] = useState(() => drawCards(78))
  const [picked, setPicked] = useState<number[]>([])
  const [error, setError] = useState('')

  if (!spread) {
    return (
      <div className="screen">
        <p className="error-text">牌阵信息缺失，无法抽牌。</p>
      </div>
    )
  }

  const needed = spread.cardCount
  const complete = picked.length === needed

  function togglePick(index: number) {
    setPicked((list) => {
      if (list.includes(index)) return list.filter((item) => item !== index)
      if (list.length >= needed) return list
      return [...list, index]
    })
  }

  function reshuffle() {
    setDeck(drawCards(78))
    setPicked([])
    setError('')
  }

  function confirmDraw() {
    if (!complete || !spread) return
    setError('')
    try {
      const cards = picked.map((deckIndex, order) => ({
        cardId: deck[deckIndex].cardId,
        reversed: deck[deckIndex].reversed,
        positionId: spread.positions[order].id,
      }))
      onChanged(sessions.update(session.id, { draw: { cards }, phase: 'reading' }))
    } catch (e) {
      setError(e instanceof Error ? e.message : '落位失败，请重试')
    }
  }

  return (
    <div className="screen">
      <h2>抽取塔罗牌</h2>
      <p className="muted">
        静下心来，凭直觉依次点击 {needed} 张牌背。点击顺序决定牌位，选完可再点一次取消。
      </p>

      <div className="row" style={{ marginBottom: 12 }}>
        {spread.positions.map((position, index) => (
          <span className="chip" key={position.id}>
            {index + 1}. {position.title}
          </span>
        ))}
      </div>

      <div className="card-grid" role="group" aria-label="牌背列表">
        {deck.map((_, index) => {
          const order = picked.indexOf(index)
          const isPicked = order !== -1
          return (
            <button
              key={index}
              type="button"
              className={`card-back${isPicked ? ' picked' : ''}`}
              aria-label={`第 ${index + 1} 张牌${isPicked ? `，已选为第 ${order + 1} 张` : ''}`}
              aria-pressed={isPicked}
              onClick={() => togglePick(index)}
            >
              {isPicked ? order + 1 : '✦'}
            </button>
          )
        })}
      </div>

      <h3>
        已选 {picked.length} / {needed} 张
      </h3>
      <div className="draw-strip">
        {picked.map((deckIndex, order) => {
          const drawn = deck[deckIndex]
          return (
            <CardFace
              key={`${deckIndex}-${order}`}
              cardId={drawn.cardId}
              reversed={drawn.reversed}
              positionLabel={`${order + 1}. ${spread.positions[order].title}`}
            />
          )
        })}
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="row">
        <button className="primary" onClick={confirmDraw} disabled={!complete}>
          确认落位
        </button>
        <button onClick={reshuffle}>重新洗牌</button>
      </div>
    </div>
  )
}