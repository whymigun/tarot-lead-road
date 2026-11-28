import { fireEvent, render, screen } from '@testing-library/react'
import { createRegistry } from '../../config/registry'
import { createSettingsStore } from '../../modules/settings'
import { createFakeProvider } from '../../test/fakeProvider'
import { MemoryStorage } from '../../test/memoryStorage'
import { App } from '../App'

function makeRegistry(storage: MemoryStorage = new MemoryStorage()) {
  return createRegistry({
    storage,
    overrides: { llm: createFakeProvider([], { testResult: { ok: true } }) },
  })
}

function saveSettings(storage: MemoryStorage) {
  createSettingsStore(storage).save({
    baseURL: 'https://api.example.com/v1',
    apiKey: 'sk-test-123456',
    model: 'test-model',
  })
}

describe('App 配置门槛', () => {
  it('未配置时强制进入接入引导，无法进入首页', () => {
    render(<App registry={makeRegistry()} />)
    expect(screen.getByText('星语塔罗')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '保存并开始' })).toBeInTheDocument()
    expect(screen.queryByText('我的问题')).not.toBeInTheDocument()
  })

  it('配置校验失败时给出中文提示', () => {
    render(<App registry={makeRegistry()} />)
    fireEvent.click(screen.getByRole('button', { name: '保存并开始' }))
    expect(screen.getByText('请输入接口地址（Base URL）')).toBeInTheDocument()
    expect(screen.getByText('请输入 API Key')).toBeInTheDocument()
    expect(screen.getByText('请输入模型名')).toBeInTheDocument()
  })

  it('通过连接测试并保存后进入首页', async () => {
    render(<App registry={makeRegistry()} />)
    fireEvent.change(screen.getByLabelText('接口地址（Base URL）'), {
      target: { value: 'https://api.example.com/v1' },
    })
    fireEvent.change(screen.getByLabelText('API Key'), { target: { value: 'sk-test-123456' } })
    fireEvent.change(screen.getByLabelText('模型名称'), { target: { value: 'test-model' } })
    fireEvent.click(screen.getByRole('button', { name: '保存并开始' }))

    expect(await screen.findByText('我的问题')).toBeInTheDocument()
  })

  it('已配置时直接进入首页', () => {
    const storage = new MemoryStorage()
    saveSettings(storage)
    render(<App registry={makeRegistry(storage)} />)
    expect(screen.getByText('我的问题')).toBeInTheDocument()
  })
})