import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const readTheme = (file: string) => readFileSync(resolve(process.cwd(), 'src/app/theme', file), 'utf8')

const tokens = readTheme('tokens.css')
const globalCss = readTheme('global.css')

describe('晨星微光主题契约', () => {
  it('token 使用月光白底、紫金双强调与毛玻璃变量', () => {
    expect(tokens).toContain('#f5f4fa')
    expect(tokens).toContain('#6e5dc9')
    expect(tokens).toContain('#f2c87e')
    expect(tokens).toContain('rgba(255, 255, 255, 0.62)')
    expect(tokens).toContain('rgba(84, 72, 140, 0.1)')
    expect(tokens).toContain('--radius-sm: 8px')
    expect(tokens).toContain('--radius-control: 12px')
    expect(tokens).toContain('--radius-lg: 20px')
  })

  it('全局样式使用毛玻璃、羽化光斑与规范内动效', () => {
    expect(globalCss).toContain('backdrop-filter: blur(20px)')
    expect(globalCss).toContain('-webkit-backdrop-filter: blur(20px)')
    expect(globalCss).toContain('radial-gradient')
    expect(globalCss).toMatch(/@keyframes rise-in/)
    expect(globalCss).toMatch(/prefers-reduced-motion/)
    expect(globalCss).not.toMatch(/#0b0a1f|#1a1233|#d4af37/)
  })
})
