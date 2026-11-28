export type LLMErrorKind =
  | 'auth'
  | 'rate_limit'
  | 'network'
  | 'cors'
  | 'timeout'
  | 'bad_response'
  | 'aborted'

export class LLMError extends Error {
  constructor(
    public readonly kind: LLMErrorKind,
    public readonly userMessage: string,
    options?: { cause?: unknown },
  ) {
    super(userMessage, options)
    this.name = 'LLMError'
  }
}

export function errorFromStatus(status: number): LLMError {
  if (status === 401 || status === 403) {
    return new LLMError('auth', 'API Key 无效或无权限（401/403），请到设置中检查')
  }
  if (status === 429) {
    return new LLMError('rate_limit', '接口限流（429），请稍后重试')
  }
  return new LLMError('bad_response', `接口返回异常状态码 ${status}`)
}

export function errorFromUnknown(e: unknown): LLMError {
  if (e instanceof LLMError) return e
  // DOMException 可能来自其他 realm，不能依赖 instanceof Error
  const name = typeof e === 'object' && e !== null ? (e as { name?: unknown }).name : undefined
  if (name === 'AbortError') {
    return new LLMError('aborted', '生成已停止')
  }
  if (e instanceof TypeError) {
    return new LLMError('cors', '无法连接接口：请检查网络，或该服务不支持浏览器直连（CORS）')
  }
  return new LLMError('network', '网络异常，请稍后重试', { cause: e })
}