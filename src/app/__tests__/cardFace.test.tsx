import { fireEvent, render, screen } from '@testing-library/react'
import { CardFace } from '../components/CardFace'

describe('CardFace', () => {
  it('展示牌名、正逆位与位置标签', () => {
    render(<CardFace cardId="major-00" reversed={false} positionLabel="过去" />)
    expect(screen.getByAltText('愚者（正位）')).toBeInTheDocument()
    expect(screen.getByText('愚者（正位）')).toBeInTheDocument()
    expect(screen.getByText('过去')).toBeInTheDocument()
  })

  it('逆位时旋转牌面并标注逆位', () => {
    render(<CardFace cardId="major-00" reversed />)
    const img = screen.getByAltText('愚者（逆位）')
    expect(img.closest('.card-face')).toHaveClass('reversed')
    expect(screen.getByText('愚者（逆位）')).toBeInTheDocument()
  })

  it('图片加载失败时回退为符号占位', () => {
    render(<CardFace cardId="major-00" reversed={false} />)
    fireEvent.error(screen.getByAltText('愚者（正位）'))
    expect(screen.getByRole('img', { name: '愚者（正位）' })).toBeInTheDocument()
  })
})