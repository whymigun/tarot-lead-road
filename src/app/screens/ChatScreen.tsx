import { useEffect, useRef, useState } from 'react'
import type { ClosingResult } from '../../modules/dialogue'
import {
  buildFollowupMessages,
  buildPostReadingMessages,
  formatQuestions,
  generateClarifyQuestions,
  generateClosing,
} from '../../modules/dialogue'
import type { Message, Session } from '../../modules/session'
import { getSpread } from '../../modules/spreads'
import { ReadingView } from '../components/ReadingView'
import { Typewriter } from '../components/Typewriter'
import { useServices } from '../services'
import { createId } from '../utils/id'

const MAX_ROUNDS = 3

type Busy = 'clarify' | 'closing' | null

function errorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'userMessage' in e) {
    const message = (e as { userMessage?: unknown }).userMessage
    if (typeof message === 'string' && message) return message
  }
  return e instanceof Error ? e.message : '出错了，请稍后重试'
}

function formatClosingMessage(result: ClosingResult): string {
  const lines = [
    '问题已梳理完成，请确认：',
    `摘要：${result.summary}`,
    `问题类型：${result.confirm.type}`,
    `核心问题：${result.confirm.coreQuestion}`,
  ]
  if (result.confirm.people.length > 0) {
    lines.push(`涉及人物：${result.confirm.people.join('、')}`)
  }
  if (result.confirm.keyPoints.length > 0) {
    lines.push('关键关注点：')
    result.confirm.keyPoints.forEach((point, index) => lines.push(`${index + 1}. ${point}`))
  }
  return lines.join('\n')
}

function typeLabel(session: Session): string {
  const { form } = session
  return form.type === '其他' ? form.typeCustom || '其他' : form.type
}

function aiMessage(kind: Message['kind'], content: string): Message {
  return { id: createId(), role: 'ai', kind, content, at: Date.now() }
}

function userMessage(kind: Message['kind'], content: string): Message {
  return { id: createId(), role: 'user', kind, content, at: Date.now() }
}

export interface ChatScreenProps {
  session: Session
  onChanged: (session: Session) => void
}

export function ChatScreen({ session, onChanged }: ChatScreenProps) {
  const { llm, sessions } = useServices()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState<Busy>(null)
  const [streaming, setStreaming] = useState(false)
  const [live, setLive] = useState('')
  const [error, setError] = useState('')
  const [showReading, setShowReading] = useState(false)

  const mountedAtRef = useRef(Date.now())
  const instantIdsRef = useRef(new Set<string>())
  const autoStartedRef = useRef(false)
  const listEndRef = useRef<HTMLDivElement | null>(null)

  const spread = getSpread(session.spreadId)
  const phase = session.phase
  const locked = busy !== null || streaming

  useEffect(() => {
    listEndRef.current?.scrollIntoView?.({ block: 'end' })
  }, [session.messages, live, busy])

  useEffect(() => {
    if (autoStartedRef.current) return
    if (session.phase === 'clarifying' && session.messages.length === 0) {
      autoStartedRef.current = true
      void requestClarify(session)
    }
  }, [])

  async function requestClarify(target: Session) {
    setBusy('clarify')
    setError('')
    try {
      const questions = await generateClarifyQuestions(target, llm)
      const message = aiMessage('clarify', formatQuestions(questions))
      onChanged(sessions.update(target.id, { messages: [...target.messages, message] }))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  function endClarifying() {
    const note = aiMessage(
      'clarify',
      '好的，信息已经足够。如果你还有想补充的，可以继续输入；也可以点击「结束提问」，我会为你整理这次咨询。',
    )
    try {
      onChanged(
        sessions.update(session.id, {
          messages: [...session.messages, note],
          phase: 'following',
        }),
      )
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function submitAnswer() {
    const text = input.trim()
    if (!text || locked) return
    setInput('')
    setBusy('clarify')
    setError('')

    const rounds = session.clarifyRounds + 1
    const answer = userMessage('answer', text)

    try {
      if (rounds >= MAX_ROUNDS) {
        const note = aiMessage(
          'clarify',
          '感谢你的补充，问题已经足够清晰。你可以点击「结束提问」进行确认，也可以继续补充。',
        )
        onChanged(
          sessions.update(session.id, {
            messages: [...session.messages, answer, note],
            clarifyRounds: rounds,
            phase: 'following',
          }),
        )
        return
      }

      const withAnswer = sessions.update(session.id, {
        messages: [...session.messages, answer],
        clarifyRounds: rounds,
      })
      onChanged(withAnswer)

      const questions = await generateClarifyQuestions(withAnswer, llm)
      const message = aiMessage('clarify', formatQuestions(questions))
      onChanged(sessions.update(withAnswer.id, { messages: [...withAnswer.messages, message] }))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function endQuestioning() {
    if (locked) return
    setBusy('closing')
    setError('')
    try {
      const result = await generateClosing(session, llm)
      const message = aiMessage('closing', formatClosingMessage(result))
      onChanged(
        sessions.update(session.id, {
          messages: [...session.messages, message],
          title: result.title,
          summary: result.summary,
          phase: 'closing',
        }),
      )
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function sendChat(text: string) {
    if (!text || locked) return
    const kind: Message['kind'] = phase === 'postreading' ? 'postreading' : 'followup'
    const promptMessages =
      phase === 'postreading'
        ? buildPostReadingMessages(session, text)
        : buildFollowupMessages(session, text)

    setInput('')
    setError('')
    const withUser = sessions.update(session.id, {
      messages: [...session.messages, userMessage(kind, text)],
    })
    onChanged(withUser)

    setStreaming(true)
    setLive('')
    let full = ''
    try {
      for await (const chunk of llm.stream(promptMessages)) {
        full += chunk
        setLive(full)
      }
      const reply = aiMessage(kind, full.trim() || '（本次没有收到内容，请再试一次）')
      instantIdsRef.current.add(reply.id)
      onChanged(sessions.update(session.id, { messages: [...withUser.messages, reply] }))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setStreaming(false)
      setLive('')
    }
  }

  function handleSend() {
    const text = input.trim()
    if (!text) return
    if (phase === 'clarifying') {
      void submitAnswer()
    } else {
      void sendChat(text)
    }
  }

  const placeholder =
    phase === 'clarifying'
      ? '补充一点信息，帮助我更好地理解…'
      : phase === 'postreading'
        ? '就这次解读继续追问…'
        : '继续补充或追问…'

  return (
    <div className="screen">
      <div className="card-panel" style={{ marginBottom: 12 }}>
        <span className="chip">{typeLabel(session)}</span> <span className="chip">{spread?.name ?? session.spreadId}</span>
        <p style={{ margin: '10px 0 0', lineHeight: 1.7 }}>{session.form.question}</p>
      </div>

      <div className="chat-list">
        {session.messages.map((message) => {
          const animate = message.at >= mountedAtRef.current && !instantIdsRef.current.has(message.id)
          return (
            <div className={`bubble ${message.role === 'ai' ? 'ai' : 'user'}`} key={message.id}>
              {message.role === 'ai' ? (
                <Typewriter text={message.content} instant={!animate} />
              ) : (
                message.content
              )}
            </div>
          )
        })}

        {busy && (
          <div className="bubble ai muted">
            {busy === 'clarify' ? '正在整理问题…' : '正在整理确认信息…'}
          </div>
        )}

        {streaming && (
          <div className="bubble ai">
            {live ? <Typewriter text={live} /> : <span className="muted">正在回应…</span>}
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {error && (
        <div className="row" style={{ marginBottom: 10 }}>
          <p className="error-text" style={{ margin: 0 }}>
            {error}
          </p>
          {phase === 'clarifying' && !busy && (
            <button className="link-btn" onClick={() => void requestClarify(session)}>
              重试
            </button>
          )}
        </div>
      )}

      {phase === 'closing' ? (
        <ClosingPanel session={session} onChanged={onChanged} />
      ) : (
        <>
          {phase === 'postreading' && (
            <div className="row" style={{ marginBottom: 10 }}>
              <button className="link-btn" onClick={() => setShowReading((value) => !value)}>
                {showReading ? '收起本次解读' : '查看本次解读'}
              </button>
            </div>
          )}
          {phase === 'postreading' && showReading && (
            <div className="card-panel" style={{ marginBottom: 12 }}>
              <ReadingView session={session} />
            </div>
          )}

          <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
            {phase === 'clarifying' && `第 ${Math.min(session.clarifyRounds + 1, MAX_ROUNDS)} / ${MAX_ROUNDS} 轮澄清`}
            {phase === 'following' && '可以继续追问，或结束提问进入抽牌。'}
            {phase === 'postreading' && '解读已完成，可以随时追问。'}
          </div>

          <div className="input-row">
            <textarea
              aria-label="输入内容"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={placeholder}
              disabled={locked}
              rows={2}
            />
            <button className="primary" onClick={handleSend} disabled={locked || !input.trim()}>
              发送
            </button>
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            {phase === 'clarifying' && (
              <button className="link-btn" onClick={endClarifying} disabled={locked}>
                直接结束澄清
              </button>
            )}
            {phase === 'following' && (
              <button onClick={() => void endQuestioning()} disabled={locked}>
                结束提问
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function ClosingPanel({
  session,
  onChanged,
}: {
  session: Session
  onChanged: (session: Session) => void
}) {
  const { sessions } = useServices()
  const [titleDraft, setTitleDraft] = useState(session.title ?? '')
  const [error, setError] = useState('')

  useEffect(() => {
    if (session.title !== undefined) setTitleDraft(session.title)
  }, [session.title])

  const { form } = session
  const people = form.people.map((p) => `${p.name}（${p.relation}）`).join('、') || '无'

  function backToFollowup() {
    try {
      onChanged(sessions.update(session.id, { phase: 'following' }))
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function confirmAndDraw() {
    try {
      const title = titleDraft.trim() || session.title || '未命名问题'
      const withTitle = sessions.update(session.id, { title })
      onChanged(withTitle)
      onChanged(sessions.update(session.id, { phase: 'drawing' }))
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="card-panel">
      <h3 style={{ marginTop: 0 }}>确认本次咨询</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        问题类型：{typeLabel(session)} · 涉及人物：{people}
      </p>
      <p>核心问题：{form.question}</p>
      {session.summary && <p className="muted">摘要：{session.summary}</p>}

      <div className="field">
        <label htmlFor="closing-title">简短标题（最多 30 字）</label>
        <input
          id="closing-title"
          value={titleDraft}
          maxLength={30}
          onChange={(e) => setTitleDraft(e.target.value)}
        />
        <p className="muted" style={{ fontSize: 12 }}>
          {titleDraft.length} / 30
        </p>
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="row">
        <button className="primary" onClick={confirmAndDraw}>
          确认并抽牌
        </button>
        <button onClick={backToFollowup}>返回补充</button>
      </div>
    </div>
  )
}