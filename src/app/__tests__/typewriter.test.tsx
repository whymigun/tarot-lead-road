import { act, fireEvent, render } from '@testing-library/react'
import { Typewriter } from '../components/Typewriter'

const originalMatchMedia = window.matchMedia

function disableReducedMotion() {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

afterEach(() => {
  window.matchMedia = originalMatchMedia
  vi.useRealTimers()
})

describe('Typewriter', () => {
  it('减少动效时直接展示全文', () => {
    const { container } = render(<Typewriter text="你好，星语" />)
    expect(container.textContent).toBe('你好，星语')
  })

  it('逐字显现，完成后移除光标', () => {
    disableReducedMotion()
    vi.useFakeTimers()
    const { container } = render(<Typewriter text="星语" speedMs={30} />)

    expect(container.textContent).toBe('▍')
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(container.textContent).toBe('星▍')
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(container.textContent).toBe('星语')
  })

  it('点击可跳过动画直接显示全文', () => {
    disableReducedMotion()
    vi.useFakeTimers()
    const { container } = render(<Typewriter text="星光不问赶路人" />)
    fireEvent.click(container.firstElementChild as Element)
    expect(container.textContent).toBe('星光不问赶路人')
  })

  it('内容增长时续播而非重置', () => {
    disableReducedMotion()
    vi.useFakeTimers()
    const { container, rerender } = render(<Typewriter text="星" speedMs={30} />)
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(container.textContent).toBe('星')

    rerender(<Typewriter text="星语" speedMs={30} />)
    act(() => {
      vi.advanceTimersByTime(30)
    })
    expect(container.textContent).toBe('星语')
  })
})