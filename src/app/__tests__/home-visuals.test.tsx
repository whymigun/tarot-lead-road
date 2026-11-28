import { render, screen } from '@testing-library/react'
import { createRegistry } from '../../config/registry'
import { createSettingsStore } from '../../modules/settings'
import { MemoryStorage } from '../../test/memoryStorage'
import { App } from '../App'

function setup() {
  const storage = new MemoryStorage()
  createSettingsStore(storage).save({
    baseURL: 'https://api.example.com/v1',
    apiKey: 'sk-test-123456',
    model: 'test-model',
  })
  const registry = createRegistry({ storage })
  render(<App registry={registry} />)
  return { registry }
}

describe('主页星夜插画', () => {
  it('头图与四类装饰插画齐备，原有文案保持可读', async () => {
    setup()

    expect(await screen.findByText('我的问题')).toBeInTheDocument()
    expect(screen.getByText('今夜，星光为你引路')).toBeInTheDocument()
    expect(screen.getByText('一场与你自己的温柔对话')).toBeInTheDocument()

    expect(document.querySelector('.home-hero svg.home-hero-art')).not.toBeNull()
    expect(document.querySelector('.home-heading svg.home-heading-star')).not.toBeNull()
    expect(document.querySelector('svg.home-raven')).not.toBeNull()
    expect(document.querySelector('.empty-state svg.empty-state-witch')).not.toBeNull()
    expect(document.querySelector('.home-horizon svg.home-horizon-castle')).not.toBeNull()

    expect(
      screen.getByText('还没有问题。选一个牌阵，开始第一次塔罗咨询吧。'),
    ).toBeInTheDocument()
  })
})
