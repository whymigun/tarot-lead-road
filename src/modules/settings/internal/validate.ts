import type { SettingsField, ValidationResult } from '../index'

export const SETTINGS_KEY = 'traot.v1.settings'

type SettingsInput = { baseURL?: string; apiKey?: string; model?: string }

export function normalizeBaseURL(input: string): string {
  let url = input.trim()
  while (url.endsWith('/')) url = url.slice(0, -1)
  if (!/\/v\d+(\.\d+)?$/.test(url)) url = `${url}/v1`
  return url
}

export function validateSettings(input: SettingsInput): ValidationResult {
  const errors: { field: SettingsField; message: string }[] = []
  const baseURL = input.baseURL?.trim() ?? ''
  if (!baseURL) {
    errors.push({ field: 'baseURL', message: '请输入接口地址（Base URL）' })
  } else {
    try {
      const parsed = new URL(baseURL)
      if (!/^https?:$/.test(parsed.protocol)) {
        errors.push({ field: 'baseURL', message: '接口地址需以 http:// 或 https:// 开头' })
      }
    } catch {
      errors.push({ field: 'baseURL', message: '接口地址格式不正确' })
    }
  }
  if (!input.apiKey?.trim()) errors.push({ field: 'apiKey', message: '请输入 API Key' })
  if (!input.model?.trim()) errors.push({ field: 'model', message: '请输入模型名' })
  return errors.length ? { ok: false, errors } : { ok: true }
}

export function maskKey(key: string): string {
  if (key.length <= 8) return '••••'
  return `${key.slice(0, 3)}••••${key.slice(-4)}`
}