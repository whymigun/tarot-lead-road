import { useEffect, useState } from 'react'
import { generateReading } from '../../modules/reading'
import type { Session } from '../../modules/session'
import { ReadingView } from '../components/ReadingView'
import { useServices } from '../services'

export interface ReadingScreenProps {
  session: Session
  onChanged: (session: Session) => void
  onHome: () => void
}

export function ReadingScreen({ session, onChanged, onHome }: ReadingScreenProps) {
  const { llm, sessions } = useServices()
  const [busy, setBusy] = useState(session.reading === undefined)
  const [error, setError] = useState('')
  const [fresh, setFresh] = useState(false)

  useEffect(() => {
    if (!session.reading) void run()
  }, [])

  async function run() {
    setBusy(true)
    setError('')
    try {
      const reading = await generateReading(session, llm)
      setFresh(true)
      onChanged(sessions.update(session.id, { reading, status: 'completed' }))
    } catch (e) {
      setError(e instanceof Error ? e.message : '解读生成失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  function continueFollowup() {
    try {
      onChanged(sessions.update(session.id, { phase: 'postreading' }))
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作失败，请重试')
    }
  }

  return (
    <div className="screen">
      <h2>{session.title || '本次解读'}</h2>
      {session.summary && <p className="muted">{session.summary}</p>}

      {busy && <div className="loading">正在为你解读牌面…</div>}

      {error && (
        <div className="row">
          <p className="error-text">{error}</p>
          <button className="link-btn" onClick={() => void run()} disabled={busy}>
            重试
          </button>
        </div>
      )}

      {!busy && session.reading && <ReadingView session={session} animate={fresh} />}

      <div className="row" style={{ marginTop: 20 }}>
        {!busy && session.reading && (
          <button className="primary" onClick={continueFollowup}>
            继续追问
          </button>
        )}
        <button onClick={onHome}>返回首页</button>
      </div>
    </div>
  )
}