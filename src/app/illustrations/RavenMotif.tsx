import type { IllustrationProps } from './shared'
import { Star4 } from './shared'

export function RavenFigure() {
  return (
    <g>
      {/* 新月 */}
      <path
        d="M101.9 64 A 60 60 0 1 0 151.5 154.8 A 52 52 0 1 1 101.9 64 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* 尾羽 */}
      <path
        d="M112 128 C 128 138 144 156 158 176 C 142 174 126 164 110 148 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* 身体 */}
      <path
        d="M94 128 C 86 106 92 86 108 80 C 124 74 138 86 140 102 C 142 116 130 128 112 130 C 104 131 98 130 94 128 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* 翅膀 */}
      <path
        d="M102 96 C 112 90 126 94 132 104 C 124 118 110 122 100 114 Z"
        fill="var(--ill-fill-strong)"
        stroke="var(--ill-line)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* 头部 */}
      <circle cx="128" cy="84" r="11" fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth="1.5" />
      {/* 喙与眼 */}
      <path d="M137 80 L154 86 L137 91 Z" fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth="0.9" strokeLinejoin="round" />
      <circle cx="130" cy="81" r="1.7" fill="var(--ill-gold-deep)" />
      {/* 双足 */}
      <path
        d="M108 129 L106 146 M106 146 L100 151 M106 146 L112 150 M118 130 L122 147 M122 147 L116 152 M122 147 L128 151"
        fill="none"
        stroke="var(--ill-line)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* 伴星 */}
      <Star4 cx={66} cy={58} r={8} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.9} />
      <Star4 cx={176} cy={54} r={5} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1} />
    </g>
  )
}

export function RavenMotif({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 230"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <RavenFigure />
    </svg>
  )
}
