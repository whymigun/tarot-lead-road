import type { IllustrationProps } from './shared'
import { Star4 } from './shared'

export function ConstellationFigure() {
  return (
    <g>
      <g
        stroke="var(--ill-line)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="0 8"
        opacity="0.5"
        fill="none"
      >
        <path d="M66 69 L50 54" />
        <path d="M141 78 L159 69" />
        <path d="M71 136 L54 157" />
      </g>
      <Star4 cx={100} cy={100} r={46} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.6} />
      <Star4 cx={100} cy={100} r={17} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={1} />
      <Star4 cx={38} cy={44} r={14} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.4} />
      <Star4 cx={168} cy={64} r={10} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.3} />
      <Star4 cx={46} cy={166} r={12} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.3} />
      <circle cx="38" cy="44" r="2.2" fill="var(--ill-gold-deep)" />
      <circle cx="168" cy="64" r="1.8" fill="var(--ill-gold-deep)" />
    </g>
  )
}

export function ConstellationMotif({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <ConstellationFigure />
    </svg>
  )
}
