export interface LLMSettings {
  baseURL: string
  apiKey: string
  model: string
  updatedAt: number
}

export type SettingsField = 'baseURL' | 'apiKey' | 'model'

export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: { field: SettingsField; message: string }[] }

export interface SettingsStore {
  load(): LLMSettings | null
  save(settings: Omit<LLMSettings, 'updatedAt'>): LLMSettings
  clear(): void
}

export { SETTINGS_KEY, normalizeBaseURL, validateSettings, maskKey } from './internal/validate'
export { createSettingsStore } from './internal/store'