import { fireEvent, render, screen } from '@testing-library/react'
import { createRegistry } from '../../config/registry'
import type { Reading } from '../../modules/reading'
import { createSessionStore } from '../../modules/session'
import type { SessionStore } from '../../modules/session'
import { createSettingsStore } from '../../modules/settings'
import { createFakeProvider } from '../../test/fakeProvider'
import { MemoryStorage } from '../../test/memoryStorage'
import { App } from '../App'

const reading: Reading = {
  overview: '这是一段已保存的解读。',
  positions: [
    { positionId: 'past', cardId: 'major-00', reversed: false, interpretation: '过去的解读。' },
    { positionId: 'present', cardId: 'wands-03', reversed: true, interpretation: '现在的解读。' },
    { positionId: 'future', cardId: 'cups-10', reversed: false, interpretation: '未来的解读。' },
  ],
  advice: ['建议一步'],
  gentleNote: '温柔提醒。',
}

function prepare() {
  const storage = new MemoryStorage()
  createSettingsStore(storage).save({
    baseURL: 'https://api.example.com/v1',
    apiKey: 'sk-test-123456',
    model: 'test-model',
  })
  const sessions: SessionStore = createSessionStore(storage, {
    now: () => 1000,
    idGen: () => 'done-session',
  })
  let session = sessions.create(
    {
      type: '感情',
      people: [{ name: '小林', relation: '伴侣' }],
      relationship: '交往两年',
      question: '我们的关系接下来会怎样发展？',
    },
    'three-card',
  )
  session = sessions.update(session.id, { phase: 'following' })
  session = sessions.update(session.id, { phase: 'closing' })
  session = sessions.update(session.id, { phase: 'drawing' })
  session = sessions.update(session.id, { phase: 'reading' })
  sessions.update(session.id, {
    title: '关系的走向',
    summary: '想了解关系的下一步。',
    status: 'completed',
    messages: [
      { id: 'm1', role: 'ai', kind: 'clarify', content: '你最在意关系里的什么？', at: 1000 },
      { id: 'm2', role: 'user', kind: 'answer', content: '沟通的坦诚。', at: 1001 },
    ],
    draw: {
      cards: [
        { cardId: 'major-00', positionId: 'past', reversed: false },
        { cardId: 'wands-03', positionId: 'present', reversed: true },
        { cardId: 'cups-10', positionId: 'future', reversed: false },
      ],
    },
    reading,
  })

  const registry = createRegistry({
    storage,
    overrides: { llm: createFakeProvider([]) },
  })
  render(<App registry={registry} />)
  return { registry, sessionId: session.id }
}

describe('历史回看与设置', () => {
  it('回看已完成的问题并继续追问', async () => {
    const { registry } = prepare()

    expect(await screen.findByText('我的问题')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '回看' }))

    expect(await screen.findByText('关系的走向')).toBeInTheDocument()
    expect(screen.getByText('你最在意关系里的什么？')).toBeInTheDocument()
    expect(screen.getByText('这是一段已保存的解读。')).toBeInTheDocument()
    expect(screen.getByText('过去的解读。')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '继续追问' }))
    expect(await screen.findByText('查看本次解读')).toBeInTheDocument()
    expect(registry.sessions.get('done-session')?.phase).toBe('postreading')
  })

  it('清除配置后回到接入引导', async () => {
    prepare()
    fireEvent.click(screen.getByRole('button', { name: '设置' }))
    expect(await screen.findByText('设置', { selector: 'h2' })).toBeInTheDocument()

    vi.spyOn(window, 'confirm').mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: '清除本机配置' }))

    expect(await screen.findByRole('button', { name: '保存并开始' })).toBeInTheDocument()
  })
})