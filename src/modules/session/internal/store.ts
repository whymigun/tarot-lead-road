import type { QuestionForm, Session, SessionStore, SessionSummary } from '../index'
import { SessionError } from './errors'
import { ALL_PHASES, canTransitionPhase } from './machine'

export const SESSIONS_KEY = 'traot.v1.sessions'
export const MAX_SESSION_BYTES = 200_000

interface SessionStoreDeps {
  now?: () => number
  idGen?: () => string
}

function isValidSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false
  const s = value as Record<string, unknown>
  return (
    typeof s.id === 'string' &&
    typeof s.createdAt === 'number' &&
    typeof s.updatedAt === 'number' &&
    (s.status === 'in_progress' || s.status === 'completed') &&
    typeof s.phase === 'string' &&
    (ALL_PHASES as string[]).includes(s.phase) &&
    typeof s.spreadId === 'string' &&
    !!s.form &&
    typeof s.form === 'object' &&
    Array.isArray(s.messages) &&
    typeof s.clarifyRounds === 'number'
  )
}

function toSummary(session: Session): SessionSummary {
  return {
    id: session.id,
    title: session.title,
    status: session.status,
    phase: session.phase,
    spreadId: session.spreadId,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  }
}

export function createSessionStore(storage: Storage, deps: SessionStoreDeps = {}): SessionStore {
  const now = deps.now ?? Date.now
  const idGen = deps.idGen ?? (() => crypto.randomUUID())

  function readAll(): Record<string, Session> {
    try {
      const raw = storage.getItem(SESSIONS_KEY)
      if (!raw) return {}
      const parsed = JSON.parse(raw) as unknown
      if (!parsed || typeof parsed !== 'object') return {}
      const out: Record<string, Session> = {}
      for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (isValidSession(value)) out[id] = value
      }
      return out
    } catch {
      return {}
    }
  }

  function writeAll(all: Record<string, Session>): void {
    try {
      storage.setItem(SESSIONS_KEY, JSON.stringify(all))
    } catch (e) {
      if (e instanceof Error && e.name === 'QuotaExceededError') {
        throw new SessionError('quota', '本地存储空间不足，请删除一些旧问题后重试')
      }
      throw e
    }
  }

  return {
    list() {
      return Object.values(readAll())
        .map(toSummary)
        .sort((a, b) => b.updatedAt - a.updatedAt)
    },

    get(id) {
      return readAll()[id] ?? null
    },

    create(form: QuestionForm, spreadId: string) {
      const timestamp = now()
      const session: Session = {
        id: idGen(),
        createdAt: timestamp,
        updatedAt: timestamp,
        status: 'in_progress',
        phase: 'clarifying',
        spreadId,
        form,
        messages: [],
        clarifyRounds: 0,
      }
      const all = readAll()
      all[session.id] = session
      writeAll(all)
      return session
    },

    update(id, patch) {
      const all = readAll()
      const current = all[id]
      if (!current) throw new SessionError('not_found', '会话不存在或已被删除')

      if (patch.phase && !canTransitionPhase(current.phase, patch.phase)) {
        throw new SessionError(
          'invalid_transition',
          `不允许从 ${current.phase} 切换到 ${patch.phase}`,
        )
      }

      const merged: Session = { ...current, ...patch, updatedAt: now() }
      if (JSON.stringify(merged).length > MAX_SESSION_BYTES) {
        throw new SessionError('too_large', '本次咨询内容过长，无法继续保存')
      }
      all[id] = merged
      writeAll(all)
      return merged
    },

    remove(id) {
      const all = readAll()
      delete all[id]
      writeAll(all)
    },
  }
}