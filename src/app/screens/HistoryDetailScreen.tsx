import type { Session } from '../../modules/session'
import { getSpread } from '../../modules/spreads'
import { ReadingView } from '../components/ReadingView'

export interface HistoryDetailScreenProps {
  session: Session | null
  onBack: () => void
  onContinue: (sessionId: string) => void
}

function typeLabel(session: Session): string {
  const { form } = session
  return form.type === '其他' ? form.typeCustom || '其他' : form.type
}

export function HistoryDetailScreen({ session, onBack, onContinue }: HistoryDetailScreenProps) {
  if (!session) {
    return (
      <div className="screen">
        <p className="error-text">这个问题不存在或已被删除。</p>
        <button onClick={onBack}>返回首页</button>
      </div>
    )
  }

  const spread = getSpread(session.spreadId)

  return (
    <div className="screen">
      <h2>{session.title || '未命名的问题'}</h2>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="chip">{typeLabel(session)}</span>
        <span className="chip">{spread?.name ?? session.spreadId}</span>
        <span className="chip">已完成</span>
      </div>
      {session.summary && <p className="muted">{session.summary}</p>}

      <div className="card-panel" style={{ marginBottom: 16 }}>
        <p style={{ margin: 0, lineHeight: 1.7 }}>{session.form.question}</p>
      </div>

      <h3>对话记录</h3>
      {session.messages.length === 0 ? (
        <p className="muted">没有对话记录。</p>
      ) : (
        <div className="chat-list">
          {session.messages.map((message) => (
            <div className={`bubble ${message.role === 'ai' ? 'ai' : 'user'}`} key={message.id}>
              {message.content}
            </div>
          ))}
        </div>
      )}

      <h3>牌面与解读</h3>
      {session.reading ? (
        <ReadingView session={session} />
      ) : (
        <p className="muted">本次问题还没有生成解读。</p>
      )}

      <div className="row" style={{ marginTop: 20 }}>
        <button className="primary" onClick={() => onContinue(session.id)}>
          继续追问
        </button>
        <button onClick={onBack}>返回首页</button>
      </div>
    </div>
  )
}