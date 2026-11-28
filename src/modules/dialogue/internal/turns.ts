import type { ChatMessage, LLMProvider } from '../../llm'
import { collectStream } from '../../llm'
import type { Session } from '../../session'
import type { ClosingResult } from '../index'
import { buildClarifyMessages, buildClosingMessages } from './prompts'
import { parseClarifyQuestions, parseClosingResult } from './parse'

const JSON_RETRY_SUFFIX = '上一次输出不是合法 JSON。请严格只输出 JSON，不要包含解释、前后缀或代码块。'

export function fallbackQuestions(session: Session): string[] {
  const topic =
    session.form.question.length > 40
      ? `${session.form.question.slice(0, 40)}…`
      : session.form.question
  return [
    `关于「${topic}」，你眼下最希望这次解读帮你解决的具体困扰是什么？`,
    '在这件事里，你目前最大的不确定或担心是什么？',
  ]
}

export function fallbackClosing(session: Session): ClosingResult {
  const q = session.form.question
  const people = session.form.people.map((p) => `${p.name}（${p.relation}）`)
  const type = session.form.type === '其他' ? session.form.typeCustom || '其他' : session.form.type
  return {
    title: q.length > 30 ? q.slice(0, 30) : q,
    summary: q.length > 60 ? `${q.slice(0, 60)}…` : q,
    confirm: { type, people, coreQuestion: q, keyPoints: [] },
  }
}

export async function generateClarifyQuestions(
  session: Session,
  llm: LLMProvider,
): Promise<string[]> {
  const messages = buildClarifyMessages(session)
  const first = await collectStream(llm.stream(messages))
  const parsed = parseClarifyQuestions(first)
  if (parsed) return parsed

  const retryMessages: ChatMessage[] = [
    ...messages,
    { role: 'assistant', content: first.slice(0, 2000) },
    { role: 'user', content: JSON_RETRY_SUFFIX },
  ]
  const second = await collectStream(llm.stream(retryMessages))
  return parseClarifyQuestions(second) ?? fallbackQuestions(session)
}

export async function generateClosing(
  session: Session,
  llm: LLMProvider,
): Promise<ClosingResult> {
  const messages = buildClosingMessages(session)
  const first = await collectStream(llm.stream(messages))
  const parsed = parseClosingResult(first)
  if (parsed) return parsed

  const retryMessages: ChatMessage[] = [
    ...messages,
    { role: 'assistant', content: first.slice(0, 2000) },
    { role: 'user', content: JSON_RETRY_SUFFIX },
  ]
  const second = await collectStream(llm.stream(retryMessages))
  return parseClosingResult(second) ?? fallbackClosing(session)
}