export interface ConfirmCard {
  type: string
  people: string[]
  coreQuestion: string
  keyPoints: string[]
}

export interface ClosingResult {
  title: string
  summary: string
  confirm: ConfirmCard
}

export { SYSTEM_PROMPT, formatQuestions } from './internal/prompts'
export {
  buildClarifyMessages,
  buildFollowupMessages,
  buildPostReadingMessages,
  buildClosingMessages,
} from './internal/prompts'
export { parseClarifyQuestions, parseClosingResult } from './internal/parse'
export { generateClarifyQuestions, generateClosing, fallbackQuestions, fallbackClosing } from './internal/turns'