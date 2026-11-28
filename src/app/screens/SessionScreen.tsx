import { useState } from 'react'
import type { Session } from '../../modules/session'
import { useServices } from '../services'
import { ChatScreen } from './ChatScreen'
import { DrawScreen } from './DrawScreen'
import { ReadingScreen } from './ReadingScreen'

export interface SessionScreenProps {
  sessionId: string
  onHome: () => void
}

export function SessionScreen({ sessionId, onHome }: SessionScreenProps) {
  const { sessions } = useServices()
  const [session, setSession] = useState<Session | null>(() => sessions.get(sessionId))

  if (!session) {
    return (
      <div className="screen">
        <p className="error-text">会话不存在或已被删除。</p>
        <button onClick={onHome}>返回首页</button>
      </div>
    )
  }

  switch (session.phase) {
    case 'drawing':
      return <DrawScreen session={session} onChanged={setSession} />
    case 'reading':
      return <ReadingScreen session={session} onChanged={setSession} onHome={onHome} />
    default:
      return <ChatScreen session={session} onChanged={setSession} />
  }
}