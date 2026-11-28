export interface IllustrationProps {
  className?: string
}

export function Star4({
  cx,
  cy,
  r,
  fill,
  stroke,
  strokeWidth = 1.2,
}: {
  cx: number
  cy: number
  r: number
  fill: string
  stroke?: string
  strokeWidth?: number
}) {
  const k = Number((r * 0.16).toFixed(2))
  const d = [
    `M ${cx} ${cy - r}`,
    `C ${cx + k} ${cy - r * 0.4} ${cx + r * 0.4} ${cy - k} ${cx + r} ${cy}`,
    `C ${cx + r * 0.4} ${cy + k} ${cx + k} ${cy + r * 0.4} ${cx} ${cy + r}`,
    `C ${cx - k} ${cy + r * 0.4} ${cx - r * 0.4} ${cy + k} ${cx - r} ${cy}`,
    `C ${cx - r * 0.4} ${cy - k} ${cx - k} ${cy - r * 0.4} ${cx} ${cy - r}`,
    'Z',
  ].join(' ')

  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? strokeWidth : undefined}
      strokeLinejoin="round"
    />
  )
}
