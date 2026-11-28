import { render, screen } from '@testing-library/react'
import { App } from '../App'

describe('App', () => {
  it('渲染品牌标题', () => {
    render(<App />)
    expect(screen.getByText('星语塔罗')).toBeInTheDocument()
  })
})