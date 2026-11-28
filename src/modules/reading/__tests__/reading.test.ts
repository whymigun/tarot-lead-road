import { createFakeProvider } from '../../../test/fakeProvider'
import type { QuestionForm, Session } from '../../session'
import { buildReadingMessages, generateReading, parseReading } from '../index'

const form: QuestionForm = {
  type: '事业',
  people: [],
  relationship: '',
  question: '是否应该接受新的工作机会？',
}

const celticPositions = [
  ['present', '现状'],
  ['challenge', '挑战'],
  ['foundation', '根源'],
  ['past', '过去'],
  ['goal', '目标'],
  ['near_future', '近期未来'],
  ['self_attitude', '自我态度'],
  ['environment', '外部环境'],
  ['hopes_fears', '希望与恐惧'],
  ['outcome', '最终结果'],
] as const

const celticCardIds = [
  'major-00',
  'major-01',
  'wands-03',
  'cups-10',
  'swords-05',
  'pentacles-02',
  'major-21',
  'cups-02',
  'wands-08',
  'major-10',
]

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

function makeCelticSession(): Session {
  return {
    ...makeSession(),
    spreadId: 'celtic-cross',
    draw: {
      cards: celticPositions.map(([positionId], index) => ({
        cardId: celticCardIds[index],
        positionId,
        reversed: index % 3 === 1,
      })),
    },
  }
}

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

  it('向模型暴露每个位置可用的 positionId', () => {
    const messages = buildReadingMessages(makeSession())
    const content = messages[messages.length - 1].content
    expect(content).toContain('past')
    expect(content).toContain('present')
    expect(content).toContain('future')
  })

  it('凯尔特十字：暴露全部十个 positionId 与位置标题', () => {
    const messages = buildReadingMessages(makeCelticSession())
    const content = messages[messages.length - 1].content
    for (const [id, title] of celticPositions) {
      expect(content).toContain(id)
      expect(content).toContain(title)
    }
    expect(content.match(/positionId：/g)).toHaveLength(10)
  })

  it('按牌阵注入各自的解读要点', () => {
    const threeCardContent = buildReadingMessages(makeSession())[1].content
    expect(threeCardContent).toContain('【解读要点】')
    expect(threeCardContent).toContain('时间线')

    const celticContent = buildReadingMessages(makeCelticSession())[1].content
    expect(celticContent).toContain('按十个位置逐一解读')
  })
})

describe('parseReading', () => {
  const hints = [
    { id: 'past', title: '过去' },
    { id: 'present', title: '现在' },
    { id: 'future', title: '未来' },
  ]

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

  it('将中文位置标题归一化为 positionId', () => {
    const parsed = parseReading(
      JSON.stringify({
        overview: 'o',
        positions: [
          { positionId: '过去', interpretation: 'A' },
          { positionId: '现在', interpretation: 'B' },
          { positionId: '未来', interpretation: 'C' },
        ],
      }),
      hints,
    )!
    expect(parsed.positions).toMatchObject({ past: 'A', present: 'B', future: 'C' })
  })

  it('接受对象映射形式的 positions', () => {
    const parsed = parseReading(
      JSON.stringify({ overview: 'o', positions: { past: 'A', 现在: 'B', 未来: 'C' } }),
      hints,
    )!
    expect(parsed.positions).toMatchObject({ past: 'A', present: 'B', future: 'C' })
  })

  it('接受 position/text 等常见字段别名与序号键', () => {
    const parsed = parseReading(
      JSON.stringify({
        overview: 'o',
        positions: [
          { position: '1', text: 'A' },
          { position: '2', content: 'B' },
          { position: '3', meaning: 'C' },
        ],
      }),
      hints,
    )!
    expect(parsed.positions).toMatchObject({ past: 'A', present: 'B', future: 'C' })
  })

  it('无键名的字符串数组按位置顺序对应', () => {
    const parsed = parseReading(
      JSON.stringify({ overview: 'o', positions: ['A', 'B', 'C'] }),
      hints,
    )!
    expect(parsed.positions).toMatchObject({ past: 'A', present: 'B', future: 'C' })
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

  it('模型用中文位置名作键时仍能落位', async () => {
    const byTitle = JSON.stringify({
      overview: 'o',
      positions: [
        { positionId: '过去', interpretation: '过去的解读' },
        { positionId: '现在', interpretation: '现在的解读' },
        { positionId: '未来', interpretation: '未来的解读' },
      ],
      advice: [],
      gentleNote: '',
    })
    const reading = await generateReading(makeSession(), createFakeProvider([byTitle]))
    expect(reading.positions.map((p) => p.interpretation)).toEqual([
      '过去的解读',
      '现在的解读',
      '未来的解读',
    ])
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

  it('凯尔特十字：模型用中文位置名作键时十张牌全部落位', async () => {
    const positions = celticPositions.map(([, title], index) => ({
      positionId: title,
      interpretation: `第${index + 1}位解读`,
    }))
    const output = JSON.stringify({ overview: 'o', positions, advice: [], gentleNote: '' })
    const reading = await generateReading(makeCelticSession(), createFakeProvider([output]))

    expect(reading.degraded).toBeUndefined()
    expect(reading.positions.map((p) => p.positionId)).toEqual(
      celticPositions.map(([id]) => id),
    )
    expect(reading.positions.map((p) => p.interpretation)).toEqual(
      celticPositions.map((_, index) => `第${index + 1}位解读`),
    )
  })

  it('凯尔特十字：无键字符串数组按牌阵顺序落位', async () => {
    const output = JSON.stringify({
      overview: 'o',
      positions: celticPositions.map((_, index) => `序位${index + 1}`),
      advice: [],
      gentleNote: '',
    })
    const reading = await generateReading(makeCelticSession(), createFakeProvider([output]))

    expect(reading.degraded).toBeUndefined()
    expect(reading.positions.map((p) => p.interpretation)).toEqual(
      celticPositions.map((_, index) => `序位${index + 1}`),
    )
  })
})