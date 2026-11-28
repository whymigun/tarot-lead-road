import type { ChatMessage, LLMProvider, TestResult } from '../modules/llm'

export function createFakeProvider(
  responses: string[],
  opts: {
    testResult?: TestResult
    chunkSize?: number
    onStream?: (messages: ChatMessage[]) => void
  } = {},
): LLMProvider {
  let index = 0
  return {
    async *stream(messages: ChatMessage[]) {
      const full = responses[Math.min(index, Math.max(responses.length - 1, 0))] ?? ''
      index++
      opts.onStream?.(messages)
      const size = opts.chunkSize ?? Math.max(full.length, 1)
      for (let i = 0; i < full.length; i += size) yield full.slice(i, i + size)
    },
    async testConnection(): Promise<TestResult> {
      return opts.testResult ?? { ok: true }
    },
  }
}