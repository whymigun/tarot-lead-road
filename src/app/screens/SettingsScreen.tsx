import { maskKey } from '../../modules/settings'
import { SettingsForm } from '../components/SettingsForm'
import { useServices } from '../services'

export interface SettingsScreenProps {
  onBack: () => void
  onCleared: () => void
}

export function SettingsScreen({ onBack, onCleared }: SettingsScreenProps) {
  const { settings } = useServices()
  const current = settings.load()

  function clearSettings() {
    if (!window.confirm('确定清除本机保存的 LLM 配置吗？清除后需要重新填写才能继续使用。')) return
    settings.clear()
    onCleared()
  }

  return (
    <div className="screen">
      <h2>设置</h2>
      {current && (
        <p className="muted">
          当前接口：{current.baseURL} · 模型：{current.model} · API Key：{maskKey(current.apiKey)}
        </p>
      )}

      <SettingsForm
        initial={current}
        submitLabel="保存修改"
        onSaved={onBack}
        onCancel={onBack}
      />

      <div style={{ marginTop: 16 }}>
        <button className="link-btn" onClick={clearSettings}>
          清除本机配置
        </button>
      </div>
    </div>
  )
}