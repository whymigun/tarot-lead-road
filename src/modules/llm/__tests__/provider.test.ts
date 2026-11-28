import { vi } from 'vitest'
import type { LLMSettings } from '../../settings'
import { collectStream, createOpenAICompatibleProvider } from '../index'
import { jsonResponse, sseResponse } from '../../../test/sse'

const settings: LLMSettings = {
  baseURL: 'https://api.example.com/v1',
  apiKey: 'sk-test',
  model: 'test-model',
  updatedAt: 0,
}

function providerWith(fetchImpl: typeof fetch, extra: Record<string, number> = {}) {
  return createOpenAICompatibleProvider({ getSettings: () => settings, fetchImpl, ...extra })
}

describe('createOpenAICompatibleProvider.stream', () => {
  it('解析 SSE 流并按块产出文本', async () => {
    const fetchImpl = vi.fn(async () =>
      sseResponse([
        'data: {"choices":[{"delta":{"content":"你"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"好"}}]}\n\ndata: [DONE]\n\n',
      ]),
    ) as unknown as typeof fetch
    const text = await collectStream(providerWith(fetchImpl).stream([{ role: 'user', content: 'hi' }]))
    expect(text).toBe('你好')
  })

  it('非流式 JSON 响应时一次性返回全文', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ choices: [{ message: { content: '完整回答' } }] }),
    ) as unknown as typeof fetch
    const text = await collectStream(providerWith(fetchImpl).stream([]))
    expect(text).toBe('完整回答')
  })

  it('请求体包含模型、流式开关与鉴权头', async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ choices: [{ message: { content: 'x' } }] }),
    ) as unknown as typeof fetch
    await collectStream(providerWith(fetchImpl).stream([{ role: 'user', content: 'hi' }]))
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(url).toBe('https://api.example.com/v1/chat/completions')
    expect(init.headers.Authorization).toBe('Bearer sk-test')
    expect(JSON.parse(init.body)).toMatchObject({ model: 'test-model', stream: true })
  })

  it('401 映射为 auth 错误', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: 'unauthorized' }, 401)) as unknown as typeof fetch
    await expect(collectStream(providerWith(fetchImpl).stream([]))).rejects.toMatchObject({ kind: 'auth' })
  })

  it('429 映射为 rate_limit 错误', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ error: 'too many' }, 429)) as unknown as typeof fetch
    await expect(collectStream(providerWith(fetchImpl).stream([]))).rejects.toMatchObject({
      kind: 'rate_limit',
    })
  })

  it('网络 TypeError 映射为 cors 提示', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    }) as unknown as typeof fetch
    await expect(collectStream(providerWith(fetchImpl).stream([]))).rejects.toMatchObject({ kind: 'cors' })
  })

  it('中止请求映射为 aborted 错误', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new DOMException('Aborted', 'AbortError')
    }) as unknown as typeof fetch
    await expect(collectStream(providerWith(fetchImpl).stream([]))).rejects.toMatchObject({
      kind: 'aborted',
    })
  })

  it('未配置时抛出配置缺失错误', async () => {
    const provider = createOpenAICompatibleProvider({ getSettings: () => null })
    await expect(collectStream(provider.stream([]))).rejects.toMatchObject({ kind: 'auth' })
  })

  it('首字节超时映射为 timeout 错误', async () => {
    const hangingBody = {
      getReader: () => ({
        read: () => new Promise<never>(() => undefined),
        cancel: async () => undefined,
        releaseLock: () => undefined,
      }),
    }
    const fakeRes = {
      ok: true,
      headers: { get: () => 'text/event-stream' },
      body: hangingBody,
    } as unknown as Response
    const fetchImpl = vi.fn(async () => fakeRes) as unknown as typeof fetch
    const provider = providerWith(fetchImpl, { firstByteTimeoutMs: 10 })
    await expect(collectStream(provider.stream([]))).rejects.toMatchObject({ kind: 'timeout' })
  })
})

describe('createOpenAICompatibleProvider.testConnection', () => {
  it('成功时返回 ok', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ choices: [] })) as unknown as typeof fetch
    await expect(providerWith(fetchImpl).testConnection(settings)).resolves.toEqual({ ok: true })
  })

  it('401 时返回错误对象', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}, 401)) as unknown as typeof fetch
    const result = await providerWith(fetchImpl).testConnection(settings)
    expect(result.ok).toBe(false)
    expect(result.error?.kind).toBe('auth')
  })

  it('网络失败时返回 cors 错误', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    }) as unknown as typeof fetch
    const result = await providerWith(fetchImpl).testConnection(settings)
    expect(result.ok).toBe(false)
    expect(result.error?.kind).toBe('cors')
  })
})