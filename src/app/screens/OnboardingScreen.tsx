import { SettingsForm } from '../components/SettingsForm'

export function OnboardingScreen({ onSaved }: { onSaved: () => void }) {
  return (
    <div className="screen">
      <header style={{ textAlign: 'center', margin: '32px 0 28px' }}>
        <h1 style={{ color: 'var(--gold)', letterSpacing: '0.18em', marginBottom: 8 }}>星语塔罗</h1>
        <p className="muted">在开始之前，先接入你自己的大模型接口</p>
      </header>

      <div className="card-panel" style={{ marginBottom: 16 }}>
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          本产品不内置任何模型服务。你的对话与解读将由你填写的 LLM 接口生成，配置仅保存在本机浏览器中。
          完成配置并通过连接测试后，即可开始使用。
        </p>
      </div>

      <SettingsForm submitLabel="保存并开始" onSaved={onSaved} />
    </div>
  )
}