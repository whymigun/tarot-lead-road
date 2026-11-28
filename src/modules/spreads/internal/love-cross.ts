import type { Spread } from '../index'

export const loveCrossSpread: Spread = {
  id: 'love-cross',
  name: '五牌爱情十字',
  description: '双方想法 · 现状 · 阻碍 · 走向，感情问题的十字牌阵。',
  cardCount: 5,
  scenario: '感情关系专项：双方想法、现状、阻碍与走向',
  readingHint:
    '先分别解读你与对方的想法，再看现状与阻碍，最后给出关系走向；语气温柔，不制造焦虑。',
  positions: [
    { id: 'your-thoughts', title: '你的想法', meaning: '你内心的真实想法与期待' },
    { id: 'their-thoughts', title: '对方想法', meaning: '对方真实的态度与想法' },
    { id: 'status', title: '现状', meaning: '关系当下的状态' },
    { id: 'obstacle', title: '阻碍', meaning: '关系中的主要阻碍' },
    { id: 'direction', title: '走向', meaning: '关系可能的走向' },
  ],
}