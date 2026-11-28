import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppRegistry } from '../config/registry'
import { createRegistry } from '../config/registry'
import { getSpread } from '../modules/spreads'
import { ServicesProvider, useServices } from './services'
import { HistoryDetailScreen } from './screens/HistoryDetailScreen'
import { HomeScreen } from './screens/HomeScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { QuestionFormScreen } from './screens/QuestionFormScreen'
import { SessionScreen } from './screens/SessionScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { SpreadPickerScreen } from './screens/SpreadPickerScreen'

type View =
  | { name: 'home' }
  | { name: 'spread' }
  | { name: 'form'; spreadId: string }
  | { name: 'session'; sessionId: string }
  | { name: 'history'; sessionId: string }
  | { name: 'settings' }

export function App({ registry }: { registry?: AppRegistry } = {}) {
  const resolved = useMemo(() => registry ?? createRegistry(), [registry])
  return (
    <ServicesProvider registry={resolved}>
      <AppInner />
    </ServicesProvider>
  )
}

function AppInner() {
  const { settings, sessions } = useServices()
  const [configured, setConfigured] = useState(() => settings.load() !== null)
  const [view, setView] = useState<View>({ name: 'home' })

  if (!configured) {
    return (
      <div className="app-shell">
        <OnboardingScreen
          onSaved={() => {
            setConfigured(true)
            setView({ name: 'home' })
          }}
        />
      </div>
    )
  }

  function openWithFollowup(sessionId: string) {
    const session = sessions.get(sessionId)
    if (session && session.phase === 'reading') {
      try {
        sessions.update(sessionId, { phase: 'postreading' })
      } catch {
        // 如果状态已变化，直接打开当前状态
      }
    }
    setView({ name: 'session', sessionId })
  }

  let content: ReactNode
  switch (view.name) {
    case 'spread':
      content = (
        <SpreadPickerScreen
          onBack={() => setView({ name: 'home' })}
          onSelect={(spreadId) => setView({ name: 'form', spreadId })}
        />
      )
      break
    case 'form': {
      const spread = getSpread(view.spreadId)
      content = spread ? (
        <QuestionFormScreen
          spreadId={spread.id}
          spreadName={spread.name}
          onBack={() => setView({ name: 'spread' })}
          onCreated={(sessionId) => setView({ name: 'session', sessionId })}
        />
      ) : (
        <HomeScreen
          onNew={() => setView({ name: 'spread' })}
          onOpenSession={(sessionId) => setView({ name: 'session', sessionId })}
          onHistory={(sessionId) => setView({ name: 'history', sessionId })}
        />
      )
      break
    }
    case 'session':
      content = (
        <SessionScreen sessionId={view.sessionId} onHome={() => setView({ name: 'home' })} />
      )
      break
    case 'history':
      content = (
        <HistoryDetailScreen
          session={sessions.get(view.sessionId)}
          onBack={() => setView({ name: 'home' })}
          onContinue={openWithFollowup}
        />
      )
      break
    case 'settings':
      content = (
        <SettingsScreen
          onBack={() => setView({ name: 'home' })}
          onCleared={() => {
            setConfigured(false)
            setView({ name: 'home' })
          }}
        />
      )
      break
    default:
      content = (
        <HomeScreen
          onNew={() => setView({ name: 'spread' })}
          onOpenSession={(sessionId) => setView({ name: 'session', sessionId })}
          onHistory={(sessionId) => setView({ name: 'history', sessionId })}
        />
      )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="brand">星语塔罗</span>
        <div className="row">
          {view.name !== 'home' && (
            <button className="link-btn" onClick={() => setView({ name: 'home' })}>
              首页
            </button>
          )}
          {view.name !== 'settings' && (
            <button className="link-btn" onClick={() => setView({ name: 'settings' })}>
              设置
            </button>
          )}
        </div>
      </header>
      {content}
    </div>
  )
}