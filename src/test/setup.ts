import '@testing-library/jest-dom/vitest'

const noop = () => {}

// 测试环境默认视为 reduced-motion：AI 文本即时全显，避免假定时器干扰屏幕级测试。
window.matchMedia = ((query: string) => ({
  matches: query.includes('prefers-reduced-motion'),
  media: query,
  onchange: null,
  addListener: noop,
  removeListener: noop,
  addEventListener: noop,
  removeEventListener: noop,
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia