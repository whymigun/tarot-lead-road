import type { Spread } from '../index'

export const celticCrossSpread: Spread = {
  id: 'celtic-cross',
  name: '凯尔特十字',
  description: '十张牌的经典牌阵，从现状、挑战到最终结果，全面展开一个问题。',
  cardCount: 10,
  scenario: '复杂大事、长期困扰，需要全盘视角；解读难度偏高',
  readingHint:
    '按十个位置逐一解读，讲清挑战与核心问题的关系，再结合希望与恐惧看趋势结果；最后给出全局性建议。',
  positions: [
    { id: 'present', title: '现状', meaning: '当前局面与核心状况' },
    { id: 'challenge', title: '挑战', meaning: '正在面对的阻力与课题' },
    { id: 'foundation', title: '根源', meaning: '潜意识的动因与事情根基' },
    { id: 'past', title: '过去', meaning: '刚刚过去的、仍在产生影响的因素' },
    { id: 'goal', title: '目标', meaning: '显意识的期待与可达成的目标' },
    { id: 'near_future', title: '近期未来', meaning: '接下来不久将出现的发展' },
    { id: 'self_attitude', title: '自我态度', meaning: '你在此事中的姿态与看法' },
    { id: 'environment', title: '外部环境', meaning: '他人与环境带来的影响' },
    { id: 'hopes_fears', title: '希望与恐惧', meaning: '内心深处的期待与担忧' },
    { id: 'outcome', title: '最终结果', meaning: '按当前轨迹发展的可能结局' },
  ],
}