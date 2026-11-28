import { createRegistry } from '../registry'
import { MemoryStorage } from '../../test/memoryStorage'

describe('createRegistry', () => {
  it('仅暴露配置中启用的牌阵', () => {
    const registry = createRegistry({ storage: new MemoryStorage() })
    expect(registry.spreads.map((spread) => spread.id)).toEqual([
      'single',
      'three-card',
      'three-card-issue',
      'three-card-action',
      'three-card-relation',
      'choice',
      'five-cross',
      'love-cross',
      'hexagram',
      'horseshoe',
      'venus',
      'celtic-cross',
      'yearly',
    ])
  })

  it('提供完整服务与功能开关', () => {
    const registry = createRegistry({ storage: new MemoryStorage() })
    expect(typeof registry.settings.load).toBe('function')
    expect(typeof registry.sessions.list).toBe('function')
    expect(typeof registry.llm.stream).toBe('function')
    expect(registry.features.history).toBe(true)
  })
})