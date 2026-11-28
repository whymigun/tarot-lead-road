import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRegistry } from '../../config/registry'
import type { SessionStore } from '../../modules/session'
import { createFakeProvider } from '../../test/fakeProvider'
import { MemoryStorage } from '../../test/memoryStorage'
import { SessionScreen } from '../screens/SessionScreen'
import { ServicesProvider } from '../services'

const CLARIFY_1 = '{"questions":["你目前最大的顾虑是什么？"]}'
const CLARIFY_2 = '{"questions":["如果一切顺利，你希望三个月后是什么样子？"]}'
const CLOSING = JSON.stringify({
  title: '工作机会的抉择',
  summary: '用户正在权衡新的工作机会。',
  confirm: {
    type: '事业',
    people: [],
    coreQuestion: '是否接受新的工作机会？',
    keyPoints: ['更看重成长空间'],
  },
})
const READING = JSON.stringify({
  overview: '牌面显示你正处在转折点。',
  positions: [
    { positionId: 'past', interpretation: '过去的犹豫仍在影响你。' },
    { positionId: 'present', interpretation: '现在需要评估风险。' },
    { positionId: 'future', interpretation: '未来会迎来新的机会。' },
  ],
  advice: ['列出你最看重的三件事'],
  gentleNote: '无论选择如何，你都有能力应对。',
})
const FOLLOWUP = '愿你在选择中看到自己的力量。'

function setup() {
  const storage = new MemoryStorage()
  const provider = createFakeProvider([CLARIFY_1, CLARIFY_2, CLOSING, READING, FOLLOWUP])
  const registry = createRegistry({ storage, overrides: { llm: provider } })
  const sessions: SessionStore = registry.sessions
  const session = sessions.create(
    {
      type: '事业',
      people: [],
      relationship: '',
      question: '是否应该接受新的工作机会？',
    },
    'three-card',
  )
  render(
    <ServicesProvider registry={registry}>
      <SessionScreen sessionId={session.id} onHome={() => {}} />
    </ServicesProvider>,
  )
  return { registry, session }
}

describe('咨询完整流程', () => {
  it('澄清 → 结束提问 → 抽牌 → 解读 → 持续追问', async () => {
    const { registry, session } = setup()

    expect(await screen.findByText('你目前最大的顾虑是什么？')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('输入内容'), {
      target: { value: '我担心成长空间不够' },
    })
    fireEvent.click(screen.getByRole('button', { name: '发送' }))
    expect(
      await screen.findByText('如果一切顺利，你希望三个月后是什么样子？'),
    ).toBeInTheDocument()

    const endClarify = screen.getByRole('button', { name: '直接结束澄清' })
    await waitFor(() => expect(endClarify).toBeEnabled())
    fireEvent.click(endClarify)
    expect(await screen.findByRole('button', { name: '结束提问' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '结束提问' }))
    expect(await screen.findByText('确认本次咨询')).toBeInTheDocument()
    expect(screen.getByLabelText('简短标题（最多 30 字）')).toHaveValue('工作机会的抉择')

    fireEvent.click(screen.getByRole('button', { name: '确认并抽牌' }))
    expect(await screen.findByText('抽取塔罗牌')).toBeInTheDocument()

    const backs = screen.getAllByRole('button', { name: /^第 \d+ 张牌$/ })
    fireEvent.click(backs[0])
    fireEvent.click(backs[1])
    fireEvent.click(backs[2])
    fireEvent.click(screen.getByRole('button', { name: '确认落位' }))

    expect(await screen.findByText('总体解读')).toBeInTheDocument()
    expect(screen.getByText('过去的犹豫仍在影响你。')).toBeInTheDocument()
    expect(screen.getByText('未来会迎来新的机会。')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '继续追问' }))
    expect(await screen.findByText('查看本次解读')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('输入内容'), {
      target: { value: '那我应该怎么准备面试？' },
    })
    fireEvent.click(screen.getByRole('button', { name: '发送' }))
    await waitFor(() => {
      expect(screen.getAllByText(FOLLOWUP).length).toBeGreaterThan(0)
    })

    const saved = registry.sessions.get(session.id)
    expect(saved).not.toBeNull()
    expect(saved?.status).toBe('completed')
    expect(saved?.phase).toBe('postreading')
    expect(saved?.title).toBe('工作机会的抉择')
    expect(saved?.reading?.overview).toContain('转折点')
    expect(saved?.reading?.positions).toHaveLength(3)
    expect(saved?.messages.some((m) => m.role === 'ai' && m.content === FOLLOWUP)).toBe(true)
  })
})