import type { Spread } from '../index'

export const choiceSpread: Spread = {
  id: 'choice',
  name: '二选一牌阵',
  description: '对比两个选项的状况与结果。',
  cardCount: 5,
  scenario: '两难抉择：两份工作、要不要告白、去或留等',
  readingHint:
    '先解读现状，再分两侧对比选项 A 与选项 B 的状况和结果；最后给出对比性建议，用「更倾向」「需要留意」表述，不替用户做决定。',
  positions: [
    { id: 'current', title: '现状', meaning: '问题当前的处境与背景' },
    { id: 'option-a', title: '选项 A 状况', meaning: '选择 A 面临的局面' },
    { id: 'option-a-result', title: '选项 A 结果', meaning: '选择 A 可能的走向' },
    { id: 'option-b', title: '选项 B 状况', meaning: '选择 B 面临的局面' },
    { id: 'option-b-result', title: '选项 B 结果', meaning: '选择 B 可能的走向' },
  ],
}