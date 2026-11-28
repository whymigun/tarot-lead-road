import type { LLMSettings, SettingsStore } from '../index'
import { SETTINGS_KEY, normalizeBaseURL, validateSettings } from './validate'

export function createSettingsStore(storage: Storage, now: () => number = Date.now): SettingsStore {
  return {
    load() {
      try {
        const raw = storage.getItem(SETTINGS_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<LLMSettings>
        if (!parsed || typeof parsed !== 'object') return null
        const result = validateSettings(parsed)
        if (!result.ok) return null
        return {
          baseURL: normalizeBaseURL(String(parsed.baseURL)),
          apiKey: String(parsed.apiKey),
          model: String(parsed.model),
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
        }
      } catch {
        return null
      }
    },

    save(settings) {
      const result = validateSettings(settings)
      if (!result.ok) {
        throw new Error(result.errors.map((e) => e.message).join('；'))
      }
      const stored: LLMSettings = {
        baseURL: normalizeBaseURL(settings.baseURL),
        apiKey: settings.apiKey.trim(),
        model: settings.model.trim(),
        updatedAt: now(),
      }
      storage.setItem(SETTINGS_KEY, JSON.stringify(stored))
      return stored
    },

    clear() {
      storage.removeItem(SETTINGS_KEY)
    },
  }
}