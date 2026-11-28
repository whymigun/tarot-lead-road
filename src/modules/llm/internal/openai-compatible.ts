import type { ChatMessage, LLMProvider, TestResult } from '../index'
import type { LLMSettings } from '../../settings'
import { LLMError, errorFromStatus, errorFromUnknown } from './errors'
import { createSSEParser } from './sse'

export interface OpenAIProviderDeps {
  getSettings(): LLMSettings | null
  fetchImpl?: typeof fetch
  firstByteTimeoutMs?: number
  idleTimeoutMs?: number
  testTimeoutMs?: number
}

async function readWithTimeout(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  ms: number,
  onTimeout: () => void,
): Promise<Uint8Array | null> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      onTimeout()
      void reader.cancel().catch(() => undefined)
      reject(new LLMError('timeout', '接口响应超时，请检查网络或稍后重试'))
    }, ms)
  })
  try {
    const result = await Promise.race([reader.read(), timeout])
    return result.done ? null : result.value
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export function createOpenAICompatibleProvider(deps: OpenAIProviderDeps): LLMProvider {
  const fetchFn = deps.fetchImpl ?? fetch
  const firstByteTimeout = deps.firstByteTimeoutMs ?? 60_000
  const idleTimeout = deps.idleTimeoutMs ?? 30_000
  const testTimeout = deps.testTimeoutMs ?? 30_000

  async function* stream(
    messages: ChatMessage[],
    opts?: { signal?: AbortSignal },
  ): AsyncGenerator<string> {
    const settings = deps.getSettings()
    if (!settings) {
      throw new LLMError('auth', '尚未完成 LLM 配置，请先在设置中填写接口信息')
    }

    let res: Response
    try {
      res = await fetchFn(`${settings.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({ model: settings.model, messages, stream: true }),
        signal: opts?.signal,
      })
    } catch (e) {
      throw errorFromUnknown(e)
    }

    if (!res.ok) throw errorFromStatus(res.status)
    const contentType = res.headers.get('content-type') ?? ''

    if (!contentType.includes('text/event-stream')) {
      let data: { choices?: { message?: { content?: string } }[] }
      try {
        data = (await res.json()) as typeof data
      } catch {
        throw new LLMError('bad_response', '接口返回内容无法解析')
      }
      const content = data.choices?.[0]?.message?.content
      if (typeof content !== 'string' || !content) {
        throw new LLMError('bad_response', '接口返回内容为空')
      }
      yield content
      return
    }

    if (!res.body) throw new LLMError('bad_response', '接口未返回可读流')
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    const parser = createSSEParser()

    try {
      let first = true
      for (;;) {
        const timeout = first ? firstByteTimeout : idleTimeout
        const chunk = await readWithTimeout(reader, timeout, () => undefined)
        if (chunk === null) break
        first = false
        for (const text of parser.feed(decoder.decode(chunk, { stream: true }))) yield text
      }
      for (const text of parser.end()) yield text
    } catch (e) {
      throw e instanceof LLMError ? e : errorFromUnknown(e)
    } finally {
      try {
        reader.releaseLock()
      } catch {
        // 流已被取消时忽略
      }
    }
  }

  async function testConnection(settings: LLMSettings): Promise<TestResult> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), testTimeout)
    try {
      const res = await fetchFn(`${settings.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [{ role: 'user', content: 'ping' }],
          max_tokens: 1,
          stream: false,
        }),
        signal: controller.signal,
      })
      if (!res.ok) return { ok: false, error: errorFromStatus(res.status) }
      await res.json().catch(() => undefined)
      return { ok: true }
    } catch (e) {
      if (controller.signal.aborted) {
        return { ok: false, error: new LLMError('timeout', '连接超时，请检查网络或接口地址') }
      }
      return { ok: false, error: errorFromUnknown(e) }
    } finally {
      clearTimeout(timer)
    }
  }

  return { stream, testConnection }
}