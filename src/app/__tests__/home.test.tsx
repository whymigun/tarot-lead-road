import { fireEvent, render, screen, within } from '@testing-library/react'
import { createRegistry } from '../../config/registry'
import { createSettingsStore } from '../../modules/settings'
import { createFakeProvider } from '../../test/fakeProvider'
import { MemoryStorage } from '../../test/memoryStorage'
import { App } from '../App'

const CLARIFY_RESPONSE = '{"questions":["你目前最在意的是什么？"]}'

function setup() {
  const storage = new MemoryStorage()
  createSettingsStore(storage).save({
    baseURL: 'https://api.example.com/v1',
    apiKey: 'sk-test-123456',
    model: 'test-model',
  })
  const registry = createRegistry({
    storage,
    overrides: { llm: createFakeProvider([CLARIFY_RESPONSE]) },
  })
  render(<App registry={registry} />)
  return { storage, registry }
}

describe('首页与新建流程', () => {
  it('新建问题 → 澄清 → 返回首页可见会话 → 删除', async () => {
    const { registry } = setup()

    fireEvent.click(screen.getByRole('button', { name: '新建问题' }))
    expect(await screen.findByText('选择牌阵')).toBeInTheDocument()
    expect(screen.getAllByText(/适用场景：/)).toHaveLength(registry.spreads.length)
    const scenario = screen.getByText('日运、快速提示、简单的是非参考')
    expect(scenario).toHaveClass('spread-scenario')
    expect(scenario.closest('.spread-item')).not.toBeNull()

    fireEvent.click(screen.getAllByRole('button', { name: '选择' })[0])
    expect(await screen.findByText('描述你的问题')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('问题类型'))
    fireEvent.click(screen.getByRole('option', { name: '事业' }))
    fireEvent.change(screen.getByLabelText('具体问题'), {
      target: { value: '我应该接受新的工作机会吗？' },
    })
    fireEvent.click(screen.getByRole('button', { name: '开始澄清' }))

    expect(await screen.findByText('你目前最在意的是什么？')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '首页' }))
    expect(await screen.findByText('我的问题')).toBeInTheDocument()
    expect(screen.getByText('澄清中的问题')).toBeInTheDocument()

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: '删除' }))
    expect(confirmSpy).toHaveBeenCalled()
    expect(await screen.findByText(/还没有问题/)).toBeInTheDocument()
    confirmSpy.mockRestore()
  })

  it('问题类型为自绘下拉，包含占位提示、全部类型且可选中', async () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: '新建问题' }))
    fireEvent.click((await screen.findAllByRole('button', { name: '选择' }))[0])

    const trigger = await screen.findByLabelText('问题类型')
    expect(trigger).toHaveTextContent('请选择')
    fireEvent.click(trigger)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      '感情',
      '事业',
      '学业',
      '人际',
      '财运',
      '其他',
    ])

    fireEvent.click(screen.getByRole('option', { name: '事业' }))
    expect(trigger).toHaveTextContent('事业')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('每个牌阵都能进入表单并使用同一深色下拉', async () => {
    const { registry } = setup()
    fireEvent.click(screen.getByRole('button', { name: '新建问题' }))
    expect(await screen.findByText('选择牌阵')).toBeInTheDocument()

    for (const spread of registry.spreads) {
      const item = screen.getByText(spread.name).closest('.spread-item')
      expect(item).not.toBeNull()
      fireEvent.click(within(item as HTMLElement).getByRole('button', { name: '选择' }))

      expect(await screen.findByText('描述你的问题')).toBeInTheDocument()
      expect(screen.getByText(`当前牌阵：${spread.name}`)).toBeInTheDocument()

      const trigger = screen.getByLabelText('问题类型')
      expect(trigger).toHaveTextContent('请选择')
      fireEvent.click(trigger)
      expect(screen.getAllByRole('option')).toHaveLength(6)
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: '返回' }))
      expect(await screen.findByText('选择牌阵')).toBeInTheDocument()
    }
  })

  it('问题太短时阻止提交并提示', async () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: '新建问题' }))
    fireEvent.click((await screen.findAllByRole('button', { name: '选择' }))[0])
    fireEvent.click(await screen.findByLabelText('问题类型'))
    fireEvent.click(screen.getByRole('option', { name: '感情' }))
    fireEvent.change(screen.getByLabelText('具体问题'), { target: { value: '太短了' } })
    fireEvent.click(screen.getByRole('button', { name: '开始澄清' }))
    expect(await screen.findByText(/至少 10 个字/)).toBeInTheDocument()
  })
})