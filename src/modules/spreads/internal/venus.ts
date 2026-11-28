import type { Spread } from '../index'

export const venusSpread: Spread = {
  id: 'venus',
  name: '维纳斯之爱',
  description: '感情专用：双方心态、关系基础、矛盾与吸引力。',
  cardCount: 6,
  scenario: '亲密关系专项：双方心态、关系基础、矛盾、吸引力与未来走向',
  readingHint:
    '先分别解读双方心态，再评估关系基础与吸引力，点明主要矛盾，最后给出走向与经营建议；保持中立温柔。',
  positions: [
    { id: 'your-heart', title: '你的心态', meaning: '你对这段感情的真实感受' },
    { id: 'their-heart', title: '对方心态', meaning: '对方对这段感情的真实感受' },
    { id: 'foundation', title: '关系基础', meaning: '关系建立的基础与现状' },
    { id: 'conflict', title: '主要矛盾', meaning: '关系中反复出现的矛盾点' },
    { id: 'attraction', title: '吸引力与联结', meaning: '双方的吸引力与情感联结' },
    { id: 'outcome', title: '未来走向', meaning: '关系可能的发展方向' },
  ],
}