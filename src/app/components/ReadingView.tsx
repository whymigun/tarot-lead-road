import { getCard } from '../../modules/deck'
import type { Session } from '../../modules/session'
import { getSpread } from '../../modules/spreads'
import { CardFace } from './CardFace'
import { Typewriter } from './Typewriter'

export interface ReadingViewProps {
  session: Session
  animate?: boolean
}

export function ReadingView({ session, animate = false }: ReadingViewProps) {
  const reading = session.reading
  if (!reading) return null
  const spread = getSpread(session.spreadId)

  return (
    <section>
      {reading.degraded && (
        <p className="error-text">本次解读的格式不完整，以下内容为模型的原始输出，建议重试一次。</p>
      )}

      {session.draw && spread && (
        <div className="draw-strip">
          {session.draw.cards.map((drawn) => {
            const position = spread.positions.find((p) => p.id === drawn.positionId)
            return (
              <CardFace
                key={drawn.positionId}
                cardId={drawn.cardId}
                reversed={drawn.reversed}
                positionLabel={position?.title}
              />
            )
          })}
        </div>
      )}

      <h3>总体解读</h3>
      <p style={{ lineHeight: 1.9 }}>
        <Typewriter text={reading.overview} instant={!animate} />
      </p>

      {reading.positions.length > 0 && (
        <>
          <h3>逐位牌义</h3>
          {reading.positions.map((positionReading) => {
            const card = getCard(positionReading.cardId)
            const position = spread?.positions.find((p) => p.id === positionReading.positionId)
            return (
              <div className="card-panel" key={positionReading.positionId} style={{ marginBottom: 12 }}>
                <strong>
                  {position?.title ?? positionReading.positionId} · {card?.nameZh ?? positionReading.cardId}（
                  {positionReading.reversed ? '逆位' : '正位'}）
                </strong>
                <p style={{ marginBottom: 0, lineHeight: 1.8 }}>
                  <Typewriter text={positionReading.interpretation} instant={!animate} />
                </p>
              </div>
            )
          })}
        </>
      )}

      {reading.advice.length > 0 && (
        <>
          <h3>建议</h3>
          <ul style={{ lineHeight: 1.9 }}>
            {reading.advice.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </>
      )}

      {reading.gentleNote && (
        <p className="muted" style={{ borderTop: '1px solid var(--line)', paddingTop: 12, lineHeight: 1.8 }}>
          <Typewriter text={reading.gentleNote} instant={!animate} />
        </p>
      )}
    </section>
  )
}