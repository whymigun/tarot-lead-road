import { createFakeProvider } from '../../../test/fakeProvider'
import type { QuestionForm, Session } from '../../session'
import {
  buildFollowupMessages,
  buildPostReadingMessages,
  fallbackClosing,
  formatQuestions,
  generateClarifyQuestions,
  generateClosing,
  parseClarifyQuestions,
  parseClosingResult,
} from '../index'

const form: QuestionForm = {
  type: '感情',
  people: [{ name: '小林', relation: '伴侣' }],
  relationship: '异地恋',
  question: '我们的关系接下来会如何发展？',
}

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 's1',
    createdAt: 1,
    updatedAt: 1,
    status: 'in_progress',
    phase: 'clarifying',
    spreadId: 'three-card',
    form,
    messages: [],
    clarifyRounds: 0,
    ...overrides,
  }
}

describe('parseClarifyQuestions', () => {
  it('解析标准 JSON', () => {
    expect(parseClarifyQuestions('{"questions":["问题一","问题二"]}')).toEqual(['问题一', '问题二'])
  })

  it('剥离代码围栏', () => {
    expect(parseClarifyQuestions('```json\n{"questions":["问题"]}\n```')).toEqual(['问题'])
  })

  it('从解释性文字中截取 JSON', () => {
    expect(parseClarifyQuestions('好的，以下是我的问题：{"questions":["A"]} 请回答。')).toEqual(['A'])
  })

  it('最多保留两条并过滤空串', () => {
    expect(parseClarifyQuestions('{"questions":["A","","B","C"]}')).toEqual(['A', 'B'])
  })

  it('非法输入返回 null', () => {
    expect(parseClarifyQuestions('not json')).toBeNull()
    expect(parseClarifyQuestions('{"qa":[]}')).toBeNull()
    expect(parseClarifyQuestions('{"questions":[""]}')).toBeNull()
  })
})

describe('parseClosingResult', () => {
  const valid = JSON.stringify({
    title: '关系的走向',
    summary: '想了解异地恋的下一步',
    confirm: {
      type: '感情',
      people: ['小林（伴侣）'],
      coreQuestion: '关系如何发展',
      keyPoints: ['异地三个月', '沟通减少'],
    },
  })

  it('解析完整结果', () => {
    const result = parseClosingResult(valid)!
    expect(result.title).toBe('关系的走向')
    expect(result.confirm.keyPoints).toHaveLength(2)
  })

  it('标题截断为 30 字', () => {
    const long = JSON.stringify({ title: '很'.repeat(50), summary: '摘要' })
    expect(parseClosingResult(long)!.title).toHaveLength(30)
  })

  it('缺少必填字段返回 null', () => {
    expect(parseClosingResult('{"summary":"x"}')).toBeNull()
    expect(parseClosingResult('{"title":"x"}')).toBeNull()
  })

  it('confirm 缺失时给出空结构', () => {
    const result = parseClosingResult('{"title":"t","summary":"s"}')!
    expect(result.confirm).toEqual({ type: '', people: [], coreQuestion: '', keyPoints: [] })
  })
})

describe('generateClarifyQuestions', () => {
  it('首次输出合法时直接采用', async () => {
    const provider = createFakeProvider(['{"questions":["最近沟通频率如何？"]}'])
    const questions = await generateClarifyQuestions(makeSession(), provider)
    expect(questions).toEqual(['最近沟通频率如何？'])
  })

  it('首次非法时重试一次', async () => {
    let calls = 0
    const provider = createFakeProvider(['随意输出', '{"questions":["重试问题"]}'], {
      onStream: () => calls++,
    })
    const questions = await generateClarifyQuestions(makeSession(), provider)
    expect(calls).toBe(2)
    expect(questions).toEqual(['重试问题'])
  })

  it('两次都失败时使用兜底问题', async () => {
    const provider = createFakeProvider(['坏输出', '还是坏输出'])
    const questions = await generateClarifyQuestions(makeSession(), provider)
    expect(questions).toHaveLength(2)
    expect(questions[0]).toContain('我们的关系接下来会如何发展')
  })
})

describe('generateClosing', () => {
  it('解析 LLM 输出', async () => {
    const provider = createFakeProvider([
      JSON.stringify({ title: '异地恋走向', summary: '想了解下一步', confirm: { type: '感情', people: [], coreQuestion: 'q', keyPoints: [] } }),
    ])
    const result = await generateClosing(makeSession(), provider)
    expect(result.title).toBe('异地恋走向')
  })

  it('两次失败后退回表单生成结果', async () => {
    const provider = createFakeProvider(['bad', 'bad again'])
    const result = await generateClosing(makeSession(), provider)
    expect(result.title).toBe('我们的关系接下来会如何发展？'.slice(0, 30))
    expect(result.confirm.type).toBe('感情')
    expect(result.confirm.people).toEqual(['小林（伴侣）'])
  })

  it('fallbackClosing 直接基于表单', () => {
    const result = fallbackClosing(makeSession())
    expect(result.summary).toContain('我们的关系接下来会如何发展')
  })
})

describe('对话上下文组装', () => {
  it('追问消息包含表单信息与最新提问', () => {
    const session = makeSession({
      messages: [{ id: 'm1', role: 'ai', kind: 'clarify', content: '之前的澄清问题', at: 1 }],
    })
    const messages = buildFollowupMessages(session, '我还想补充一点')
    const content = messages[messages.length - 1].content
    expect(content).toContain('我们的关系接下来会如何发展')
    expect(content).toContain('之前的澄清问题')
    expect(content).toContain('我还想补充一点')
  })

  it('解读后追问包含解读上下文', () => {
    const session = makeSession({
      status: 'completed',
      phase: 'postreading',
      reading: {
        overview: '这是一段总览',
        positions: [],
        advice: ['建议一'],
        gentleNote: '提醒',
      },
    })
    const messages = buildPostReadingMessages(session, '那我该怎么做？')
    const content = messages[messages.length - 1].content
    expect(content).toContain('这是一段总览')
    expect(content).toContain('建议一')
    expect(content).toContain('不要重新抽牌')
  })
})

describe('formatQuestions', () => {
  it('单个问题不编号', () => {
    expect(formatQuestions(['只有一个'])).toBe('只有一个')
  })

  it('多个问题编号展示', () => {
    expect(formatQuestions(['甲', '乙'])).toBe('1. 甲\n2. 乙')
  })
})