import { MemoryStorage } from '../../../test/memoryStorage'
import type { QuestionForm } from '../index'
import {
  MAX_SESSION_BYTES,
  SESSIONS_KEY,
  SessionError,
  createSessionStore,
  canTransitionPhase,
} from '../index'

const form: QuestionForm = {
  type: '感情',
  people: [{ name: '小林', relation: '伴侣' }],
  relationship: '相恋三年，近期异地',
  question: '我们的关系接下来会如何发展？',
}

function setup() {
  let time = 1000
  let seq = 0
  const storage = new MemoryStorage()
  const store = createSessionStore(storage, {
    now: () => ++time,
    idGen: () => `s-${++seq}`,
  })
  return { storage, store }
}

describe('createSessionStore', () => {
  it('创建会话时进入澄清阶段并持久化', () => {
    const { store } = setup()
    const session = store.create(form, 'three-card')
    expect(session).toMatchObject({
      id: 's-1',
      status: 'in_progress',
      phase: 'clarifying',
      spreadId: 'three-card',
      clarifyRounds: 0,
      messages: [],
    })
    expect(store.get('s-1')).toEqual(session)
  })

  it('list 返回摘要并按更新时间降序', () => {
    const { store } = setup()
    store.create(form, 'three-card')
    store.create(form, 'celtic-cross')
    const list = store.list()
    expect(list).toHaveLength(2)
    expect(list[0].id).toBe('s-2')
    expect('messages' in list[0]).toBe(false)
  })

  it('update 合并补丁并刷新 updatedAt', () => {
    const { store } = setup()
    const created = store.create(form, 'three-card')
    const updated = store.update(created.id, { phase: 'following', title: '测试标题' })
    expect(updated.phase).toBe('following')
    expect(updated.title).toBe('测试标题')
    expect(updated.updatedAt).toBeGreaterThan(created.updatedAt)
  })

  it('拒绝非法阶段迁移', () => {
    const { store } = setup()
    const created = store.create(form, 'three-card')
    expect(() => store.update(created.id, { phase: 'drawing' })).toThrow(SessionError)
    try {
      store.update(created.id, { phase: 'drawing' })
    } catch (e) {
      expect((e as SessionError).kind).toBe('invalid_transition')
    }
  })

  it('完整阶段链路可行', () => {
    const chain = ['clarifying', 'following', 'closing', 'drawing', 'reading', 'postreading'] as const
    for (let i = 0; i < chain.length - 1; i++) {
      expect(canTransitionPhase(chain[i], chain[i + 1])).toBe(true)
    }
    expect(canTransitionPhase('clarifying', 'drawing')).toBe(false)
    expect(canTransitionPhase('postreading', 'clarifying')).toBe(false)
  })

  it('更新不存在的会话抛 not_found', () => {
    const { store } = setup()
    try {
      store.update('missing', { title: 'x' })
      throw new Error('should not reach')
    } catch (e) {
      expect((e as SessionError).kind).toBe('not_found')
    }
  })

  it('超出体积上限时拒绝保存', () => {
    const { store } = setup()
    const created = store.create(form, 'three-card')
    const huge = 'x'.repeat(MAX_SESSION_BYTES + 10)
    try {
      store.update(created.id, { summary: huge })
      throw new Error('should not reach')
    } catch (e) {
      expect((e as SessionError).kind).toBe('too_large')
    }
  })

  it('remove 删除会话', () => {
    const { store } = setup()
    const created = store.create(form, 'three-card')
    store.remove(created.id)
    expect(store.get(created.id)).toBeNull()
    expect(store.list()).toHaveLength(0)
  })

  it('损坏的存储返回空列表且可继续写入', () => {
    const storage = new MemoryStorage()
    storage.setItem(SESSIONS_KEY, '{oops')
    const store = createSessionStore(storage)
    expect(store.list()).toEqual([])
    store.create(form, 'three-card')
    expect(store.list()).toHaveLength(1)
  })

  it('隔离结构不合法的条目，保留合法条目', () => {
    const { store, storage } = setup()
    const created = store.create(form, 'three-card')
    const raw = JSON.parse(storage.getItem(SESSIONS_KEY)!)
    raw['bad-entry'] = { id: 'bad-entry', nonsense: true }
    storage.setItem(SESSIONS_KEY, JSON.stringify(raw))
    expect(store.list()).toHaveLength(1)
    expect(store.get('bad-entry')).toBeNull()
    expect(store.get(created.id)).not.toBeNull()
  })

  it('存储配额异常转换为 quota 错误', () => {
    const storage = new MemoryStorage()
    storage.setItem = () => {
      const err = new Error('quota')
      err.name = 'QuotaExceededError'
      throw err
    }
    const store = createSessionStore(storage)
    try {
      store.create(form, 'three-card')
      throw new Error('should not reach')
    } catch (e) {
      expect((e as SessionError).kind).toBe('quota')
    }
  })

  it('读取不受写入配额影响', () => {
    const storage = new MemoryStorage()
    const seed = createSessionStore(storage)
    seed.create(form, 'three-card')
    const failing = new MemoryStorage()
    for (const key of ['x']) failing.setItem(key, '')
    failing.getItem = (key: string) => (key === SESSIONS_KEY ? storage.getItem(SESSIONS_KEY) : null)
    failing.setItem = () => {
      const err = new Error('quota')
      err.name = 'QuotaExceededError'
      throw err
    }
    const store = createSessionStore(failing)
    expect(store.list()).toHaveLength(1)
  })
})