import type { LLMProvider } from '../modules/llm'
import { createOpenAICompatibleProvider } from '../modules/llm'
import type { SettingsStore } from '../modules/settings'
import { createSettingsStore } from '../modules/settings'
import type { SessionStore } from '../modules/session'
import { createSessionStore } from '../modules/session'
import type { Spread } from '../modules/spreads'
import { listSpreads } from '../modules/spreads'

export interface AppRegistry {
  llm: LLMProvider
  settings: SettingsStore
  sessions: SessionStore
  spreads: Spread[]
  features: {
    history: boolean
  }
}

export interface RegistryOverrides {
  llm?: LLMProvider
  settings?: SettingsStore
  sessions?: SessionStore
}

export interface RegistryDeps {
  storage?: Storage
  fetchImpl?: typeof fetch
  overrides?: RegistryOverrides
}

const ENABLED_SPREAD_IDS = [
  'single',
  'three-card',
  'three-card-issue',
  'three-card-action',
  'three-card-relation',
  'choice',
  'five-cross',
  'love-cross',
  'hexagram',
  'horseshoe',
  'venus',
  'celtic-cross',
  'yearly',
]

export function createRegistry(deps: RegistryDeps = {}): AppRegistry {
  const storage = deps.storage ?? window.localStorage
  const settings = deps.overrides?.settings ?? createSettingsStore(storage)
  const llm =
    deps.overrides?.llm ??
    createOpenAICompatibleProvider({
      getSettings: () => settings.load(),
      fetchImpl: deps.fetchImpl,
    })
  const sessions = deps.overrides?.sessions ?? createSessionStore(storage)

  return {
    llm,
    settings,
    sessions,
    spreads: listSpreads().filter((spread) => ENABLED_SPREAD_IDS.includes(spread.id)),
    features: { history: true },
  }
}