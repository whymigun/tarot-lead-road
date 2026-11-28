import { createSSEParser } from '../index'

describe('createSSEParser', () => {
  it('解析 data 行中的 delta 内容', () => {
    const parser = createSSEParser()
    const out = parser.feed(
      'data: {"choices":[{"delta":{"content":"你"}}]}\n\ndata: {"choices":[{"delta":{"content":"好"}}]}\n\n',
    )
    expect(out).toEqual(['你', '好'])
  })

  it('处理跨 chunk 截断的行', () => {
    const parser = createSSEParser()
    const first = parser.feed('data: {"choices":[{"delta":{"con')
    expect(first).toEqual([])
    const second = parser.feed('tent":"完整"}}]}\n\n')
    expect(second).toEqual(['完整'])
  })

  it('识别 [DONE] 后停止', () => {
    const parser = createSSEParser()
    expect(parser.feed('data: {"choices":[{"delta":{"content":"A"}}]}\n')).toEqual(['A'])
    expect(parser.end()).toEqual([])
    expect(parser.feed('data: {"choices":[{"delta":{"content":"B"}}]}\ndata: [DONE]\n')).toEqual(['B'])
    expect(parser.feed('data: {"choices":[{"delta":{"content":"C"}}]}\n')).toEqual([])
  })

  it('忽略非 data 行与损坏 JSON', () => {
    const parser = createSSEParser()
    const out = parser.feed(': heartbeat\ndata: not-json\ndata: {"choices":[{"delta":{"content":"ok"}}]}\n')
    expect(out).toEqual(['ok'])
  })

  it('CRLF 行尾兼容', () => {
    const parser = createSSEParser()
    const out = parser.feed('data: {"choices":[{"delta":{"content":"X"}}]}\r\n\r\n')
    expect(out).toEqual(['X'])
  })

  it('end 处理缓冲区残留行', () => {
    const parser = createSSEParser()
    expect(parser.feed('data: {"choices":[{"delta":{"content":"尾"}}]}')).toEqual([])
    expect(parser.end()).toEqual(['尾'])
  })
})