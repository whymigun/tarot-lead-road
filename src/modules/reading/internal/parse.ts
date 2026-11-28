export interface ParsedReading {
  overview: string
  positions: Record<string, string>
  advice: string[]
  gentleNote: string
}

export interface PositionHint {
  id: string
  title: string
}

const KEY_FIELDS = ['positionId', 'position', 'id', 'title', 'name'] as const
const TEXT_FIELDS = ['interpretation', 'text', 'content', 'meaning', 'description'] as const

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

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function readEntry(raw: unknown): { key: string | null; text: string } | null {
  if (typeof raw === 'string') {
    const text = raw.trim()
    return text ? { key: null, text } : null
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const entry = raw as Record<string, unknown>

  let key: string | null = null
  for (const field of KEY_FIELDS) {
    const value = asText(entry[field])
    if (value) {
      key = value
      break
    }
  }

  let text = ''
  for (const field of TEXT_FIELDS) {
    const value = asText(entry[field])
    if (value) {
      text = value
      break
    }
  }

  return text ? { key, text } : null
}

function resolveKey(rawKey: string | null, index: number, hints: PositionHint[]): string | null {
  if (!rawKey) return hints[index]?.id ?? null
  const key = rawKey.trim()
  const lower = key.toLowerCase()

  const byId = hints.find((hint) => hint.id.toLowerCase() === lower)
  if (byId) return byId.id

  const byTitle = hints.find((hint) => hint.title === key)
  if (byTitle) return byTitle.id

  const order = key.match(/^\D*(\d+)\D*$/)
  if (order) {
    const position = Number(order[1])
    if (position >= 1 && position <= hints.length) return hints[position - 1].id
  }

  return key
}

function collectPositions(source: unknown, hints: PositionHint[]): Record<string, string> {
  const positions: Record<string, string> = {}
  if (Array.isArray(source)) {
    source.forEach((item, index) => {
      const entry = readEntry(item)
      if (!entry) return
      const key = resolveKey(entry.key, index, hints)
      if (key) positions[key] = entry.text
    })
  } else if (source && typeof source === 'object') {
    Object.entries(source as Record<string, unknown>).forEach(([mapKey, value], index) => {
      const entry = readEntry(value)
      if (!entry) return
      const key = resolveKey(entry.key ?? mapKey, index, hints)
      if (key) positions[key] = entry.text
    })
  }
  return positions
}

export function parseReading(raw: string, hints: PositionHint[] = []): ParsedReading | null {
  const obj = extractJson(raw)
  if (!obj || typeof obj !== 'object') return null
  const o = obj as Record<string, unknown>

  const overview = typeof o.overview === 'string' ? o.overview.trim() : ''
  if (!overview) return null

  const positions = collectPositions(o.positions, hints)
  if (Object.keys(positions).length === 0) return null

  const advice = Array.isArray(o.advice)
    ? o.advice.filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
    : []
  const gentleNote = typeof o.gentleNote === 'string' ? o.gentleNote.trim() : ''

  return { overview, positions, advice, gentleNote }
}