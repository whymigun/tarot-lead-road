import type { Reading } from '../reading'

export type QuestionType = '感情' | '事业' | '学业' | '人际' | '财运' | '其他'

export interface QuestionPerson {
  name: string
  relation: string
}

export interface QuestionForm {
  type: QuestionType
  typeCustom?: string
  people: QuestionPerson[]
  relationship: string
  question: string
}

export type MessageKind = 'clarify' | 'answer' | 'followup' | 'closing' | 'postreading'

export interface Message {
  id: string
  role: 'ai' | 'user'
  kind: MessageKind
  content: string
  at: number
}

export type SessionPhase =
  | 'clarifying'
  | 'following'
  | 'closing'
  | 'drawing'
  | 'reading'
  | 'postreading'

export type SessionStatus = 'in_progress' | 'completed'

export interface DrawnPosition {
  cardId: string
  positionId: string
  reversed: boolean
}

export interface Session {
  id: string
  createdAt: number
  updatedAt: number
  status: SessionStatus
  phase: SessionPhase
  spreadId: string
  form: QuestionForm
  title?: string
  summary?: string
  messages: Message[]
  clarifyRounds: number
  draw?: { cards: DrawnPosition[] }
  reading?: Reading
}

export interface SessionSummary {
  id: string
  title?: string
  status: SessionStatus
  phase: SessionPhase
  spreadId: string
  createdAt: number
  updatedAt: number
}

export interface SessionStore {
  list(): SessionSummary[]
  get(id: string): Session | null
  create(form: QuestionForm, spreadId: string): Session
  update(id: string, patch: Partial<Session>): Session
  remove(id: string): void
}

export { SessionError } from './internal/errors'
export type { SessionErrorKind } from './internal/errors'
export { PHASE_TRANSITIONS, ALL_PHASES, canTransitionPhase } from './internal/machine'
export { MAX_SESSION_BYTES, SESSIONS_KEY, createSessionStore } from './internal/store'