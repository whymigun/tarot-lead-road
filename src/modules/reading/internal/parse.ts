export interface ParsedReading {
  overview: string
  positions: Record<string, string>
  advice: string[]
  gentleNote: string
}

function extractJson(raw: string): unknown {
  const text = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim()
  try {
    return JSON.parse(text)
  } catch {
    // 尝试截取花括号区间
  }
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1))
    } catch {
      return null
    }
  }
  return null
}

export function parseReading(raw: string): ParsedReading | null {
  const obj = extractJson(raw)
  if (!obj || typeof obj !== 'object') return null
  const o = obj as Record<string, unknown>

  const overview = typeof o.overview === 'string' ? o.overview.trim() : ''
  if (!overview) return null

  const positions: Record<string, string> = {}
  if (Array.isArray(o.positions)) {
    for (const item of o.positions) {
      if (!item || typeof item !== 'object') continue
      const entry = item as Record<string, unknown>
      if (typeof entry.positionId === 'string' && typeof entry.interpretation === 'string') {
        const interpretation = entry.interpretation.trim()
        if (interpretation) positions[entry.positionId] = interpretation
      }
    }
  }
  if (Object.keys(positions).length === 0) return null

  const advice = Array.isArray(o.advice)
    ? o.advice.filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
    : []
  const gentleNote = typeof o.gentleNote === 'string' ? o.gentleNote.trim() : ''

  return { overview, positions, advice, gentleNote }
}