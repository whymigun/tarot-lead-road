import type { ClosingResult } from '../index'

export function extractJson(raw: string): unknown {
  const text = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim()
  try {
    return JSON.parse(text)
  } catch {
    // 继续尝试截取花括号区间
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

export function parseClarifyQuestions(raw: string): string[] | null {
  const obj = extractJson(raw)
  if (!obj || typeof obj !== 'object') return null
  const questions = (obj as { questions?: unknown }).questions
  if (!Array.isArray(questions)) return null
  const cleaned = questions
    .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
    .map((q) => q.trim())
    .slice(0, 2)
  return cleaned.length ? cleaned : null
}

export function parseClosingResult(raw: string): ClosingResult | null {
  const obj = extractJson(raw)
  if (!obj || typeof obj !== 'object') return null
  const o = obj as Record<string, unknown>
  const title = typeof o.title === 'string' ? o.title.trim().slice(0, 30) : ''
  const summary = typeof o.summary === 'string' ? o.summary.trim() : ''
  if (!title || !summary) return null
  const c = (o.confirm && typeof o.confirm === 'object' ? o.confirm : {}) as Record<string, unknown>
  return {
    title,
    summary,
    confirm: {
      type: typeof c.type === 'string' ? c.type : '',
      people: Array.isArray(c.people)
        ? c.people.filter((p): p is string => typeof p === 'string')
        : [],
      coreQuestion: typeof c.coreQuestion === 'string' ? c.coreQuestion : '',
      keyPoints: Array.isArray(c.keyPoints)
        ? c.keyPoints.filter((p): p is string => typeof p === 'string').slice(0, 5)
        : [],
    },
  }
}