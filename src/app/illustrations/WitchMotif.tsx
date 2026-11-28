import type { IllustrationProps } from './shared'
import { Star4 } from './shared'

export function WitchFigure() {
  return (
    <g>
      {/* 山丘 */}
      <path
        d="M14 212 C 46 188 96 182 126 188 C 162 195 194 202 208 212 C 180 228 120 233 74 229 C 40 226 22 222 14 212 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line-soft)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* 远处的星 */}
      <Star4 cx={182} cy={78} r={8} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.9} />
      <Star4 cx={52} cy={64} r={5} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1.1} />
      <Star4 cx={196} cy={128} r={4} fill="var(--ill-pale)" stroke="var(--ill-line)" strokeWidth={1} />
      {/* 披风后摆 */}
      <path
        d="M98 128 C 84 140 68 148 54 144 C 62 156 78 160 94 152 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* 斗篷 */}
      <path
        d="M97 122 C 89 152 83 182 79 204 C 101 212 139 210 157 202 C 151 174 147 146 142 120 C 128 113 108 113 97 122 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M85 196 C 106 202 136 201 152 195" fill="none" stroke="var(--ill-line-soft)" strokeWidth="1.3" />
      {/* 头部与发丝 */}
      <circle cx="112" cy="107" r="10" fill="#FBF8FF" stroke="var(--ill-line)" strokeWidth="1.4" />
      <path
        d="M102 102 C 97 114 101 126 111 129 C 104 120 106 110 112 101 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line-soft)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* 尖帽与金星 */}
      <path
        d="M92 98 C 98 78 107 60 117 46 C 121 60 124 78 129 97 Z"
        fill="var(--ill-pale-deep)"
        stroke="var(--ill-line)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M81 99 C 93 92 131 92 143 99 C 131 107 93 107 81 99 Z"
        fill="var(--ill-pale)"
        stroke="var(--ill-line)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Star4 cx={117} cy={42} r={6.5} fill="var(--ill-gold)" stroke="var(--ill-gold-deep)" strokeWidth={0.9} />
      {/* 持帚的手臂 */}
      <path d="M124 126 C 134 128 143 131 149 134" fill="none" stroke="var(--ill-line)" strokeWidth="2" strokeLinecap="round" />
      {/* 扫帚 */}
      <path d="M146 122 L167 203" stroke="#C9A96E" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M167 203 C 176 197 186 201 189 211 C 181 220 166 218 160 210 Z"
        fill="var(--ill-gold)"
        stroke="var(--ill-gold-deep)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M170 205 L166 214 M176 203 L172 216 M182 203 L179 215"
        stroke="var(--ill-gold-deep)"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  )
}

export function WitchMotif({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 240"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <WitchFigure />
    </svg>
  )
}
