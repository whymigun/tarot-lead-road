import type { Spread } from '../index'

const months = Array.from({ length: 12 }, (_, index) => ({
  id: `month-${String(index + 1).padStart(2, '0')}`,
  title: `${index + 1} 月`,
  meaning: '该月的整体状态与主题',
}))

export const yearlySpread: Spread = {
  id: 'yearly',
  name: '一年运势牌阵',
  description: '十二张牌对应十二个月，看整年逐月的大致状态。',
  cardCount: 12,
  scenario: '整年逐月的大致状态；适合年初展望或生日年运',
  readingHint:
    '按月份顺序逐月解读，点出每个月的主题与需要留意的时段；不做精确事件预测，聚焦趋势与节奏。',
  positions: months,
}