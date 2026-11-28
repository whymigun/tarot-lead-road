import { createFakeProvider } from '../../../test/fakeProvider'
import type { QuestionForm, Session } from '../../session'
import { buildReadingMessages, generateReading, parseReading } from '../index'

const form: QuestionForm = {
  type: '事业',
  people: [],
  relationship: '',
  question: '是否应该接受新的工作机会？',
}

function makeSession(): Session {
  return {
    id: 's1',
    createdAt: 1,
    updatedAt: 1,
    status: 'in_progress',
    phase: 'reading',
    spreadId: 'three-card',
    form,
    messages: [{ id: 'm1', role: 'user', kind: 'answer', content: '我更在意成长空间', at: 1 }],
    clarifyRounds: 2,
    draw: {
      cards: [
        { cardId: 'major-00', positionId: 'past', reversed: true },
        { cardId: 'wands-03', positionId: 'present', reversed: false },
        { cardId: 'cups-10', positionId: 'future', reversed: false },
      ],
    },
  }
}

const validReading = JSON.stringify({
  overview: '整体牌面显示…',
  positions: [
    { positionId: 'past', interpretation: '过去的鲁莽带来教训' },
    { positionId: 'present', interpretation: '现在适合规划远景' },
    { positionId: 'future', interpretation: '未来会有情感上的圆满' },
  ],
  advice: ['先列出成长清单', '和对方确认边界'],
  gentleNote: '选择权始终在你手中。',
})

describe('buildReadingMessages', () => {
  it('包含表单、对话、牌阵位置与牌义关键词', () => {
    const messages = buildReadingMessages(makeSession())
    const content = messages[messages.length - 1].content
    expect(content).toContain('是否应该接受新的工作机会')
    expect(content).toContain('我更在意成长空间')
    expect(content).toContain('过去')
    expect(content).toContain('愚者')
    expect(content).toContain('逆位')
    expect(content).toContain('鲁莽')
    expect(content).toContain('权杖三')
    expect(content).toContain('拓展')
    expect(content).toContain('positionId')
  })
})

describe('parseReading', () => {
  it('解析合法 JSON', () => {
    const parsed = parseReading(validReading)!
    expect(parsed.overview).toBe('整体牌面显示…')
    expect(parsed.positions['past']).toBe('过去的鲁莽带来教训')
    expect(parsed.advice).toHaveLength(2)
  })

  it('支持代码围栏与前后文', () => {
    expect(parseReading('解读如下：```json\n' + validReading + '\n```')).not.toBeNull()
  })

  it('缺少 overview 或 positions 时返回 null', () => {
    expect(parseReading('{"positions":[{"positionId":"past","interpretation":"x"}]}')).toBeNull()
    expect(parseReading('{"overview":"x","positions":[]}')).toBeNull()
  })

  it('过滤非字符串建议', () => {
    const parsed = parseReading(
      JSON.stringify({ overview: 'o', positions: [{ positionId: 'p', interpretation: 'i' }], advice: ['a', 1, ''] }),
    )!
    expect(parsed.advice).toEqual(['a'])
  })
})

describe('generateReading', () => {
  it('将 LLM 输出与抽牌结果合并', async () => {
    const provider = createFakeProvider([validReading])
    const reading = await generateReading(makeSession(), provider)
    expect(reading.positions).toHaveLength(3)
    expect(reading.positions[0]).toMatchObject({
      positionId: 'past',
      cardId: 'major-00',
      reversed: true,
    })
    expect(reading.positions[2].interpretation).toContain('圆满')
    expect(reading.degraded).toBeUndefined()
  })

  it('某个位置缺失时填充占位文案', async () => {
    const partial = JSON.stringify({
      overview: 'o',
      positions: [{ positionId: 'past', interpretation: 'x' }],
      advice: [],
      gentleNote: '',
    })
    const provider = createFakeProvider([partial])
    const reading = await generateReading(makeSession(), provider)
    expect(reading.positions[1].interpretation).toContain('不完整')
  })

  it('首次非法时重试一次', async () => {
    let calls = 0
    const provider = createFakeProvider(['不是 JSON', validReading], { onStream: () => calls++ })
    const reading = await generateReading(makeSession(), provider)
    expect(calls).toBe(2)
    expect(reading.positions).toHaveLength(3)
  })

  it('两次失败时降级为纯文本', async () => {
    const provider = createFakeProvider(['纯文本解读内容', '还是纯文本'])
    const reading = await generateReading(makeSession(), provider)
    expect(reading.degraded).toBe(true)
    expect(reading.overview).toBe('纯文本解读内容')
    expect(reading.positions).toEqual([])
  })

  it('缺少抽牌结果时抛错', async () => {
    const session = makeSession()
    delete session.draw
    await expect(generateReading(session, createFakeProvider([validReading]))).rejects.toThrow(
      '缺少抽牌结果',
    )
  })
})