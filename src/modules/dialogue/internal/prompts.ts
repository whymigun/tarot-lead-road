import type { ChatMessage } from '../../llm'
import type { Session } from '../../session'

export const SYSTEM_PROMPT = `你是「星语」，一位温柔陪伴型的中文塔罗咨询顾问。
原则：
- 用温和、清晰的中文回应，先理解再给建议；
- 把塔罗作为叙事与自我反思的媒介，不宿命论、不制造恐惧；
- 建议要具体、可执行，避免空泛的鸡汤；
- 不做医疗、法律、投资等专业承诺；
- 引用牌义时以给定的牌义关键词为准，不编造牌义。`

export function formBlock(session: Session): string {
  const { form } = session
  const people = form.people.length
    ? form.people.map((p) => `${p.name}（${p.relation}）`).join('、')
    : '未填写'
  const type = form.type === '其他' ? form.typeCustom || '其他' : form.type
  return [
    `【问题类型】${type}`,
    `【涉及人物】${people}`,
    `【人物关系】${form.relationship || '未填写'}`,
    `【具体问题】${form.question}`,
  ].join('\n')
}

export function transcript(session: Session, maxMessages = 30): string {
  const messages = session.messages.slice(-maxMessages)
  if (!messages.length) return '（暂无）'
  return messages.map((m) => `${m.role === 'ai' ? '顾问' : '用户'}：${m.content}`).join('\n')
}

export function formatQuestions(questions: string[]): string {
  if (questions.length === 1) return questions[0]
  return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
}

export function buildClarifyMessages(session: Session): ChatMessage[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `${formBlock(session)}

【已有对话】
${transcript(session)}

【当前任务】
这是第 ${session.clarifyRounds + 1} 轮澄清（最多 3 轮）。请判断上述信息是否足够理解用户的诉求与处境：
- 若仍有关键信息缺口，提出 1 到 2 个最能帮助澄清的问题；
- 问题要口语化、一次只聚焦一个点，避免连续盘问。
严格只输出 JSON，不要输出任何其他文字：{"questions":["问题1","问题2"]}`,
    },
  ]
}

export function buildFollowupMessages(session: Session, userText: string): ChatMessage[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `${formBlock(session)}

【此前的问答】
${transcript(session)}

【用户最新的补充或追问】${userText}

请结合以上全部上下文，温柔而具体地回应用户。直接输出回答正文，不要输出 JSON。`,
    },
  ]
}

export function buildPostReadingMessages(session: Session, userText: string): ChatMessage[] {
  const reading = session.reading
  const readingBlock = reading
    ? `【总览】${reading.overview}\n【建议】${reading.advice.join('；')}`
    : '（暂无解读）'
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `${formBlock(session)}

【本次解读】
${readingBlock}

【此前的问答】
${transcript(session, 20)}

【用户就本次解读的追问】${userText}

用户是在询问已经完成的这次解读，请结合牌义与解读内容回答，不要重新抽牌或推翻牌面。直接输出回答正文。`,
    },
  ]
}

export function buildClosingMessages(session: Session): ChatMessage[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `${formBlock(session)}

【对话记录】
${transcript(session)}

【任务】
问题澄清已完成。请整理这次咨询：
1. title：为这次咨询拟定不超过 30 字的简短标题；
2. summary：用一句话总结用户的核心诉求；
3. confirm：结构化确认信息，包含 type（问题类型）、people（涉及人物数组，含称呼与关系）、coreQuestion（核心问题）、keyPoints（从对话中澄清出的关键点数组，最多 5 条）。
严格只输出 JSON：{"title":"…","summary":"…","confirm":{"type":"…","people":["…"],"coreQuestion":"…","keyPoints":["…"]}}`,
    },
  ]
}