import { useState } from 'react'
import type { FormEvent } from 'react'
import type { QuestionPerson, QuestionType } from '../../modules/session'
import { useServices } from '../services'

const QUESTION_TYPES: QuestionType[] = ['感情', '事业', '学业', '人际', '财运', '其他']

export interface QuestionFormScreenProps {
  spreadId: string
  spreadName: string
  onBack: () => void
  onCreated: (sessionId: string) => void
}

export function QuestionFormScreen({ spreadId, spreadName, onBack, onCreated }: QuestionFormScreenProps) {
  const { sessions } = useServices()
  const [type, setType] = useState<QuestionType | ''>('')
  const [typeCustom, setTypeCustom] = useState('')
  const [people, setPeople] = useState<QuestionPerson[]>([])
  const [relationship, setRelationship] = useState('')
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')

  function updatePerson(index: number, patch: Partial<QuestionPerson>) {
    setPeople((list) => list.map((p, i) => (i === index ? { ...p, ...patch } : p)))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    if (!type) {
      setError('请选择问题类型')
      return
    }
    if (type === '其他' && !typeCustom.trim()) {
      setError('请补充自定义的问题类型')
      return
    }
    for (const person of people) {
      if (!person.name.trim() || !person.relation.trim()) {
        setError('请补全人物称呼与关系，或删除未填完整的人物')
        return
      }
    }
    const trimmedQuestion = question.trim()
    if (trimmedQuestion.length < 10) {
      setError('请把具体问题写得更详细一些（至少 10 个字）')
      return
    }
    if (trimmedQuestion.length > 500) {
      setError('具体问题请控制在 500 字以内')
      return
    }

    const session = sessions.create(
      {
        type,
        typeCustom: type === '其他' ? typeCustom.trim() : undefined,
        people: people.map((p) => ({ name: p.name.trim(), relation: p.relation.trim() })),
        relationship: relationship.trim(),
        question: trimmedQuestion,
      },
      spreadId,
    )
    onCreated(session.id)
  }

  return (
    <div className="screen">
      <h2>描述你的问题</h2>
      <p className="muted">当前牌阵：{spreadName}</p>

      <form className="card-panel" onSubmit={handleSubmit} aria-label="问题录入">
        <div className="field">
          <label htmlFor="question-type">问题类型</label>
          <select
            id="question-type"
            value={type}
            onChange={(e) => setType(e.target.value as QuestionType | '')}
          >
            <option value="">请选择</option>
            {QUESTION_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {type === '其他' && (
          <div className="field">
            <label htmlFor="question-type-custom">自定义类型</label>
            <input
              id="question-type-custom"
              value={typeCustom}
              onChange={(e) => setTypeCustom(e.target.value)}
              placeholder="例如：自我成长"
            />
          </div>
        )}

        <div className="field">
          <label>涉及人物（可选，最多 2 位）</label>
          {people.map((person, index) => (
            <div className="row" key={index} style={{ marginBottom: 8 }}>
              <input
                aria-label={`人物 ${index + 1} 称呼`}
                value={person.name}
                onChange={(e) => updatePerson(index, { name: e.target.value })}
                placeholder="称呼，如：小林"
                style={{ flex: 1 }}
              />
              <input
                aria-label={`人物 ${index + 1} 关系`}
                value={person.relation}
                onChange={(e) => updatePerson(index, { relation: e.target.value })}
                placeholder="关系，如：伴侣"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="link-btn"
                onClick={() => setPeople((list) => list.filter((_, i) => i !== index))}
              >
                删除
              </button>
            </div>
          ))}
          {people.length < 2 && (
            <button
              type="button"
              onClick={() => setPeople((list) => [...list, { name: '', relation: '' }])}
            >
              添加人物
            </button>
          )}
        </div>

        <div className="field">
          <label htmlFor="question-relationship">人物之间的关系</label>
          <input
            id="question-relationship"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            placeholder="例如：交往两年，最近在讨论未来"
          />
        </div>

        <div className="field">
          <label htmlFor="question-detail">具体问题</label>
          <textarea
            id="question-detail"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="你希望这次解读帮你理清什么？（10–500 字）"
            rows={5}
          />
          <p className="muted" style={{ fontSize: 12 }}>
            {question.trim().length} / 500
          </p>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="row">
          <button className="primary" type="submit">
            开始澄清
          </button>
          <button type="button" onClick={onBack}>
            返回
          </button>
        </div>
      </form>
    </div>
  )
}