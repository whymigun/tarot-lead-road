import { useId } from 'react'
import type { IllustrationProps } from './shared'
import { Star4 } from './shared'
import { CastleFigure } from './CastleMotif'
import { ConstellationFigure } from './ConstellationMotif'
import { RavenFigure } from './RavenMotif'

function FlyingWitch() {
  return (
    <g>
      {/* 披风后摆 */}
      <path
        d="M8 -18 C 26 -24 42 -14 50 2 C 38 6 20 4 8 -8 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* 扫帚 */}
      <path d="M-92 30 L54 -8" stroke="#C9A96E" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M-92 30 C -104 26 -112 34 -110 44 C -104 52 -94 50 -88 42 Z"
        fill="var(--ill-gold)"
        stroke="var(--ill-gold-deep)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M-100 33 L-106 43 M-95 40 L-100 47"
        stroke="var(--ill-gold-deep)"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* 身体 */}
      <path
        d="M-16 12 C -26 -2 -22 -20 -8 -28 C 2 -33 12 -28 16 -16 C 20 -4 12 8 0 13 C -8 16 -12 15 -16 12 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* 头部与发丝 */}
      <circle cx="-4" cy="-34" r="9" fill="#FBF8FF" stroke="var(--ill-line)" strokeWidth="1.3" />
      <path
        d="M-12 -30 C -16 -20 -13 -12 -6 -9 C -12 -16 -10 -24 -5 -31 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line-soft)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* 尖帽与金星 */}
      <path
        d="M-18 -38 C -12 -50 -4 -60 6 -66 C 6 -56 8 -46 12 -38 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M-24 -39 C -14 -45 6 -45 16 -38 C 6 -32 -14 -32 -24 -39 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <Star4 cx={6} cy={-70} r={5} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.8} />
      {/* 腿与靴 */}
      <path d="M-2 12 L4 22 L10 20" fill="none" stroke="var(--ill-line)" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

export function HeroScene({ className }: IllustrationProps) {
  const glowId = useId().replace(/:/g, '')

  return (
    <svg
      className={className}
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2C87E" stopOpacity="0.35" />
          <stop offset="55%" stopColor="#F2C87E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#F2C87E" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 地平线上的晨光 */}
      <ellipse cx="300" cy="420" rx="330" ry="150" fill={`url(#${glowId})`} />

      {/* 远处云层 */}
      <path
        d="M-40 468 C 80 438 220 432 320 452 C 430 426 570 430 660 454 C 780 430 920 436 1010 458 C 1100 444 1180 452 1240 470 L 1240 560 L -40 560 Z"
        fill="#F3EFFC"
        opacity="0.75"
      />
      <path
        d="M-40 500 C 120 478 260 482 380 498 C 500 480 700 484 820 500 C 940 486 1100 490 1240 504 L 1240 560 L -40 560 Z"
        fill="#ECE6F9"
        opacity="0.9"
      />

      {/* 女巫 · 飞向晨光 */}
      <g transform="translate(300 214) rotate(-6)">
        <FlyingWitch />
      </g>

      {/* 星座 */}
      <g transform="translate(906 18) scale(0.72)">
        <ConstellationFigure />
      </g>

      {/* 云端城堡 */}
      <g transform="translate(852 118)">
        <CastleFigure />
      </g>

      {/* 乌鸦与新月 */}
      <g transform="translate(760 340) scale(0.8)">
        <RavenFigure />
      </g>

      {/* 零星点缀 */}
      <Star4 cx={470} cy={120} r={5} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1} />
      <Star4 cx={560} cy={330} r={4} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1} />
      <Star4 cx={700} cy={190} r={4.5} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.8} />
    </svg>
  )
}
