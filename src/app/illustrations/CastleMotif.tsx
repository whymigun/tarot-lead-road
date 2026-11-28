import type { IllustrationProps } from './shared'
import { Star4 } from './shared'

export function CastleFigure() {
  return (
    <g>
      {/* 云海 */}
      <path
        d="M18 198 C 18 186 32 180 46 184 C 50 170 70 166 82 176 C 92 164 112 166 118 178 C 134 170 152 176 154 190 C 170 188 186 194 184 206 C 158 218 40 220 18 206 Z"
        fill="#F7F5FD"
        stroke="var(--ill-line-soft)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* 中央主楼 */}
      <rect x="92" y="108" width="40" height="78" rx="2" fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth="1.5" />
      <path d="M88 110 L112 62 L136 110 Z" fill="var(--ill-pale-deep)" stroke="var(--ill-line)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M112 62 L112 48" stroke="var(--ill-line)" strokeWidth="1.2" />
      <path d="M112 48 L126 52 L112 57 Z" fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M106 140 L106 130 A 6 6 0 0 1 118 130 L118 140 Z" fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth="1" />
      <circle cx="103" cy="160" r="1.4" fill="var(--ill-line-soft)" />
      <circle cx="121" cy="160" r="1.4" fill="var(--ill-line-soft)" />
      {/* 左侧塔楼 */}
      <rect x="64" y="134" width="26" height="52" rx="2" fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth="1.4" />
      <path d="M60 136 L77 102 L94 136 Z" fill="var(--ill-pale-deep)" stroke="var(--ill-line)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M77 102 L77 90" stroke="var(--ill-line)" strokeWidth="1" />
      <path d="M77 90 L88 94 L77 98 Z" fill="var(--ill-pale-deep)" stroke="var(--ill-line)" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M72 148 L72 142 A 5 5 0 0 1 82 142 L82 148 Z" fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth="0.9" />
      {/* 右侧塔楼 */}
      <rect x="138" y="126" width="26" height="60" rx="2" fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth="1.4" />
      <path d="M134 128 L151 94 L168 128 Z" fill="var(--ill-pale-deep)" stroke="var(--ill-line)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M151 94 L151 82" stroke="var(--ill-line)" strokeWidth="1" />
      <path d="M151 82 L162 86 L151 90 Z" fill="var(--ill-pale-deep)" stroke="var(--ill-line)" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M146 142 L146 136 A 5 5 0 0 1 156 136 L156 142 Z" fill="none" stroke="var(--ill-line-soft)" strokeWidth="1" />
      {/* 星 */}
      <Star4 cx={36} cy={88} r={7} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.1} />
      <Star4 cx={186} cy={70} r={5.5} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.9} />
      <Star4 cx={198} cy={128} r={4} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1} />
    </g>
  )
}

export function CastleMotif({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 230"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <CastleFigure />
    </svg>
  )
}
