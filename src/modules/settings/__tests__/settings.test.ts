import { MemoryStorage } from '../../../test/memoryStorage'
import {
  SETTINGS_KEY,
  createSettingsStore,
  maskKey,
  normalizeBaseURL,
  validateSettings,
} from '../index'

describe('normalizeBaseURL', () => {
  it('去除尾部斜杠并补全 /v1', () => {
    expect(normalizeBaseURL('https://api.example.com/')).toBe('https://api.example.com/v1')
  })

  it('已带版本段时不再追加', () => {
    expect(normalizeBaseURL('https://api.example.com/v1')).toBe('https://api.example.com/v1')
    expect(normalizeBaseURL('https://api.example.com/api/v3/')).toBe('https://api.example.com/api/v3')
  })
})

describe('validateSettings', () => {
  it('三项齐全时通过', () => {
    expect(
      validateSettings({ baseURL: 'https://api.example.com', apiKey: 'sk-1', model: 'm1' }),
    ).toEqual({ ok: true })
  })

  it('缺失字段时逐项报错', () => {
    const result = validateSettings({ baseURL: '', apiKey: '', model: '' })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.map((e) => e.field)).toEqual(['baseURL', 'apiKey', 'model'])
    }
  })

  it('非 http(s) 协议报错', () => {
    const result = validateSettings({ baseURL: 'ftp://x.com', apiKey: 'k', model: 'm' })
    expect(result.ok).toBe(false)
  })
})

describe('maskKey', () => {
  it('短 Key 全部遮蔽', () => {
    expect(maskKey('short')).toBe('••••')
  })

  it('长 Key 保留首三末四', () => {
    expect(maskKey('sk-abcdefgh1234')).toBe('sk-••••1234')
  })
})

describe('createSettingsStore', () => {
  it('保存后可按原样读回', () => {
    const storage = new MemoryStorage()
    const store = createSettingsStore(storage, () => 1000)
    store.save({ baseURL: 'https://api.example.com/', apiKey: 'sk-123', model: 'gpt-x' })
    const loaded = store.load()
    expect(loaded).toEqual({
      baseURL: 'https://api.example.com/v1',
      apiKey: 'sk-123',
      model: 'gpt-x',
      updatedAt: 1000,
    })
  })

  it('未保存时返回 null', () => {
    expect(createSettingsStore(new MemoryStorage()).load()).toBeNull()
  })

  it('数据损坏时返回 null 而不抛错', () => {
    const storage = new MemoryStorage()
    storage.setItem(SETTINGS_KEY, '{broken json')
    expect(createSettingsStore(storage).load()).toBeNull()
  })

  it('结构不完整时返回 null', () => {
    const storage = new MemoryStorage()
    storage.setItem(SETTINGS_KEY, JSON.stringify({ baseURL: 'https://x.com' }))
    expect(createSettingsStore(storage).load()).toBeNull()
  })

  it('clear 后读取为 null', () => {
    const storage = new MemoryStorage()
    const store = createSettingsStore(storage)
    store.save({ baseURL: 'https://x.com', apiKey: 'k', model: 'm' })
    store.clear()
    expect(store.load()).toBeNull()
  })
})