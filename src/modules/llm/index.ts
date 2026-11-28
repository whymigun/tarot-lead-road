import type { LLMSettings } from '../settings'
import type { LLMError } from './internal/errors'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface TestResult {
  ok: boolean
  error?: LLMError
}

export interface LLMProvider {
  stream(messages: ChatMessage[], opts?: { signal?: AbortSignal }): AsyncIterable<string>
  testConnection(settings: LLMSettings): Promise<TestResult>
}

export async function collectStream(stream: AsyncIterable<string>): Promise<string> {
  let text = ''
  for await (const chunk of stream) text += chunk
  return text
}

export { LLMError, errorFromStatus, errorFromUnknown } from './internal/errors'
export type { LLMErrorKind } from './internal/errors'
export { createSSEParser } from './internal/sse'
export { createOpenAICompatibleProvider } from './internal/openai-compatible'