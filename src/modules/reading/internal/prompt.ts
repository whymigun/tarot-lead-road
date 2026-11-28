import type { ChatMessage } from '../../llm'
import type { Session } from '../../session'
import { getSpread } from '../../spreads'
import { getCard } from '../../deck'

const READING_SYSTEM_PROMPT = `你是「星语」的塔罗解读顾问，风格温柔、清晰、务实。
原则：
- 把塔罗作为叙事与自我反思的媒介，不宿命论、不制造恐惧；
- 建议具体、可执行，避免空泛；
- 不做医疗、法律、投资等专业承诺；
- 严格依据给定的牌义关键词解读，不编造牌义。`

export function buildReadingMessages(session: Session): ChatMessage[] {
  const spread = getSpread(session.spreadId)
  const cards = session.draw?.cards ?? []
  const { form } = session

  const type = form.type === '其他' ? form.typeCustom || '其他' : form.type
  const people = form.people.length
    ? form.people.map((p) => `${p.name}（${p.relation}）`).join('、')
    : '未填写'

  const transcript =
    session.messages
      .slice(-20)
      .map((m) => `${m.role === 'ai' ? '顾问' : '用户'}：${m.content}`)
      .join('\n') || '（暂无）'

  const drawLines = cards
    .map((drawn, index) => {
      const position = spread?.positions.find((p) => p.id === drawn.positionId)
      const card = getCard(drawn.cardId)
      const keywords = card
        ? (drawn.reversed ? card.reversedKeywords : card.uprightKeywords).join('、')
        : ''
      return `${index + 1}. 位置「${position?.title ?? drawn.positionId}」（positionId：${drawn.positionId}；${position?.meaning ?? ''}）
   牌：《${card?.nameZh ?? drawn.cardId}》 ${drawn.reversed ? '逆位' : '正位'}；牌义关键词：${keywords}`
    })
    .join('\n')

  return [
    { role: 'system', content: READING_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `请为下面这次塔罗咨询撰写解读。

【问题类型】${type}
【涉及人物】${people}
【人物关系】${form.relationship || '未填写'}
【具体问题】${form.question}

【对话纪要】
${transcript}

【牌阵】${spread?.name ?? session.spreadId}（共 ${spread?.cardCount ?? cards.length} 位）
${spread?.readingHint ? `【解读要点】${spread.readingHint}\n` : ''}【抽牌结果】
${drawLines}

【写作要求】
- overview：对整体牌面的综合判断，100–200 字；
- positions：为每一个位置写 80–150 字解读；positionId 必须使用上面每个位置标注的 positionId 值，并严格按位置顺序输出；
- advice：3–5 条具体可执行的行动建议；
- gentleNote：一句非宿命论的温柔提醒；
- 牌义必须与给定关键词一致，不编造；
- 严格只输出 JSON，不要输出其他文字：
{"overview":"…","positions":[{"positionId":"…","interpretation":"…"}],"advice":["…"],"gentleNote":"…"}`,
    },
  ]
}