export interface SSEParser {
  feed(chunk: string): string[]
  end(): string[]
}

export function createSSEParser(): SSEParser {
  let buffer = ''
  let done = false

  function parseLine(line: string, out: string[]): void {
    if (done) return
    const trimmed = line.replace(/\r$/, '')
    if (!trimmed.startsWith('data:')) return
    const payload = trimmed.slice(5).trim()
    if (!payload) return
    if (payload === '[DONE]') {
      done = true
      return
    }
    try {
      const json = JSON.parse(payload) as {
        choices?: { delta?: { content?: string } }[]
      }
      const content = json.choices?.[0]?.delta?.content
      if (typeof content === 'string' && content.length > 0) out.push(content)
    } catch {
      // 忽略无法解析的行（注释、心跳等）
    }
  }

  return {
    feed(chunk) {
      if (done) return []
      buffer += chunk
      const out: string[] = []
      let idx = buffer.indexOf('\n')
      while (idx >= 0) {
        parseLine(buffer.slice(0, idx), out)
        buffer = buffer.slice(idx + 1)
        idx = buffer.indexOf('\n')
      }
      return out
    },
    end() {
      if (done) return []
      const out: string[] = []
      if (buffer.length > 0) parseLine(buffer, out)
      buffer = ''
      return out
    },
  }
}