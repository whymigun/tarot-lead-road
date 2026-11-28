import { useState } from 'react'
import type { FormEvent } from 'react'
import type { LLMSettings, SettingsField } from '../../modules/settings'
import { normalizeBaseURL, validateSettings } from '../../modules/settings'
import { useServices } from '../services'

export interface SettingsFormProps {
  initial?: LLMSettings | null
  submitLabel?: string
  onSaved: (settings: LLMSettings) => void
  onCancel?: () => void
}

export function SettingsForm({
  initial,
  submitLabel = '保存配置',
  onSaved,
  onCancel,
}: SettingsFormProps) {
  const { settings, llm } = useServices()
  const [baseURL, setBaseURL] = useState(initial?.baseURL ?? '')
  const [apiKey, setApiKey] = useState(initial?.apiKey ?? '')
  const [model, setModel] = useState(initial?.model ?? '')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SettingsField, string>>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    const result = validateSettings({ baseURL, apiKey, model })
    if (!result.ok) {
      const map: Partial<Record<SettingsField, string>> = {}
      for (const item of result.errors) map[item.field] = item.message
      setFieldErrors(map)
      return
    }

    setBusy(true)
    try {
      const candidate: LLMSettings = {
        baseURL: normalizeBaseURL(baseURL),
        apiKey: apiKey.trim(),
        model: model.trim(),
        updatedAt: Date.now(),
      }
      const test = await llm.testConnection(candidate)
      if (!test.ok) {
        setError(test.error?.userMessage ?? '连接测试失败，请检查接口配置')
        return
      }
      onSaved(settings.save(candidate))
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card-panel" onSubmit={handleSubmit} aria-label="LLM 接口配置">
      <div className="field">
        <label htmlFor="settings-base-url">接口地址（Base URL）</label>
        <input
          id="settings-base-url"
          value={baseURL}
          onChange={(e) => setBaseURL(e.target.value)}
          placeholder="https://api.openai.com/v1"
          autoComplete="off"
        />
        {fieldErrors.baseURL && <p className="error-text">{fieldErrors.baseURL}</p>}
      </div>

      <div className="field">
        <label htmlFor="settings-api-key">API Key</label>
        <input
          id="settings-api-key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
          autoComplete="off"
        />
        {fieldErrors.apiKey && <p className="error-text">{fieldErrors.apiKey}</p>}
      </div>

      <div className="field">
        <label htmlFor="settings-model">模型名称</label>
        <input
          id="settings-model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="gpt-4o-mini"
          autoComplete="off"
        />
        {fieldErrors.model && <p className="error-text">{fieldErrors.model}</p>}
      </div>

      <p className="muted" style={{ fontSize: 12 }}>
        兼容 OpenAI 格式的接口均可使用。API Key 仅保存在本机浏览器 localStorage
        中（明文），请求只会发送到你填写的接口地址。若接口不支持浏览器跨域（CORS）访问，将无法连接。
      </p>

      {error && <p className="error-text">{error}</p>}

      <div className="row">
        <button className="primary" type="submit" disabled={busy}>
          {busy ? '正在测试连接…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={busy}>
            取消
          </button>
        )}
      </div>
    </form>
  )
}