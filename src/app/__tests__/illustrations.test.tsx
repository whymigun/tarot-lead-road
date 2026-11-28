import { render } from '@testing-library/react'
import type { ComponentType } from 'react'
import type { IllustrationProps } from '../illustrations'
import {
  CastleMotif,
  ConstellationMotif,
  HeroScene,
  RavenMotif,
  WitchMotif,
} from '../illustrations'

const cases: Array<[string, ComponentType<IllustrationProps>, string]> = [
  ['女巫', WitchMotif, '0 0 220 240'],
  ['城堡', CastleMotif, '0 0 220 230'],
  ['乌鸦', RavenMotif, '0 0 220 230'],
  ['星星', ConstellationMotif, '0 0 200 200'],
  ['氛围全景', HeroScene, '0 0 1200 520'],
]

describe('统一画风插画', () => {
  it.each(cases)('%s 是装饰性 SVG（viewBox %s）', (_name, Component, viewBox) => {
    const { container } = render(<Component className="probe" />)
    const svg = container.querySelector('svg.probe')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('viewBox', viewBox)
    expect(svg).toHaveAttribute('role', 'presentation')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('氛围全景使用 slice 裁切以适配任意头图比例', () => {
    const { container } = render(<HeroScene />)
    expect(container.querySelector('svg')).toHaveAttribute('preserveAspectRatio', 'xMidYMid slice')
  })
})
