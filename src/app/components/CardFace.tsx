import { useState } from 'react'
import { getCard } from '../../modules/deck'

export interface CardFaceProps {
  cardId: string
  reversed: boolean
  positionLabel?: string
}

export function CardFace({ cardId, reversed, positionLabel }: CardFaceProps) {
  const card = getCard(cardId)
  const [imageBroken, setImageBroken] = useState(false)
  const orientation = reversed ? '逆位' : '正位'
  const name = card?.nameZh ?? '未知牌'

  return (
    <div className="card-slot">
      <div className={`card-face${reversed ? ' reversed' : ''}`}>
        {card && !imageBroken ? (
          <img
            src={card.image}
            alt={`${name}（${orientation}）`}
            onError={() => setImageBroken(true)}
          />
        ) : (
          <div className="card-placeholder" role="img" aria-label={`${name}（${orientation}）`}>
            <span aria-hidden="true">✦</span>
            <span>{name}</span>
          </div>
        )}
      </div>
      <span className="card-name">
        {name}（{orientation}）
      </span>
      {positionLabel && <div className="position-label">{positionLabel}</div>}
    </div>
  )
}