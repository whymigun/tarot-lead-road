import { useEffect, useState } from 'react'
import type { SessionSummary } from '../../modules/session'
import { getSpread } from '../../modules/spreads'
import { useServices } from '../services'

export interface HomeScreenProps {
  onNew: () => void
  onOpenSession: (sessionId: string) => void
  onHistory: (sessionId: string) => void
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function HomeScreen({ onNew, onOpenSession, onHistory }: HomeScreenProps) {
  const { sessions, features } = useServices()
  const [items, setItems] = useState<SessionSummary[]>([])
  const [error, setError] = useState('')

  const refresh = () => setItems(sessions.list())

  useEffect(() => {
    refresh()
  }, [])

  function handleContinueFollowup(summary: SessionSummary) {
    setError('')
    try {
      const session = sessions.get(summary.id)
      if (!session) {
        refresh()
        return
      }
      if (session.phase === 'reading') {
        sessions.update(summary.id, { phase: 'postreading' })
      }
      onOpenSession(summary.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作失败，请重试')
    }
  }

  function handleDelete(summary: SessionSummary) {
    const name = summary.title || '这个未命名的问题'
    if (!window.confirm(`确定删除「${name}」吗？删除后不可恢复。`)) return
    sessions.remove(summary.id)
    refresh()
  }

  return (
    <div className="screen">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
        <h2 style={{ margin: 0 }}>我的问题</h2>
        <button className="primary" onClick={onNew}>
          新建问题
        </button>
      </div>
      <p className="muted">所有对话与解读只保存在本机浏览器中。</p>

      {error && <p className="error-text">{error}</p>}

      {items.length === 0 ? (
        <div className="card-panel" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p>还没有问题。选一个牌阵，开始第一次塔罗咨询吧。</p>
          <button className="primary" onClick={onNew}>
            开始
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          {items.map((item) => {
            const spread = getSpread(item.spreadId)
            const completed = item.status === 'completed'
            return (
              <div className="list-item" key={item.id}>
                <div>
                  <strong>{item.title || '澄清中的问题'}</strong>
                  <p className="muted" style={{ margin: '6px 0', fontSize: 13 }}>
                    {spread?.name ?? item.spreadId} · 更新于 {formatTime(item.updatedAt)}
                  </p>
                  <span className="chip">{completed ? '已完成' : '进行中'}</span>
                </div>
                <div className="row">
                  {completed ? (
                    <>
                      {features.history && (
                        <button onClick={() => onHistory(item.id)}>回看</button>
                      )}
                      <button className="primary" onClick={() => handleContinueFollowup(item)}>
                        继续追问
                      </button>
                    </>
                  ) : (
                    <button className="primary" onClick={() => onOpenSession(item.id)}>
                      继续
                    </button>
                  )}
                  <button className="link-btn" onClick={() => handleDelete(item)}>
                    删除
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}