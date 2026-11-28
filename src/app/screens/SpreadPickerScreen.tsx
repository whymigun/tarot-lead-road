import { useServices } from '../services'

export function SpreadPickerScreen({
  onBack,
  onSelect,
}: {
  onBack: () => void
  onSelect: (spreadId: string) => void
}) {
  const { spreads } = useServices()

  return (
    <div className="screen">
      <h2>选择牌阵</h2>
      <p className="muted">不同牌阵适合不同深度的问题，先选一个开始。</p>

      {spreads.map((spread) => (
        <div className="list-item spread-item" key={spread.id}>
          <div>
            <strong>{spread.name}</strong>
            <p className="muted" style={{ margin: '6px 0' }}>
              {spread.description}
            </p>
            {spread.scenario && (
              <p className="spread-scenario">
                <span className="spread-scenario-label">适用场景：</span>
                {spread.scenario}
              </p>
            )}
            <span className="chip">{spread.cardCount} 张牌</span>
          </div>
          <button className="primary" onClick={() => onSelect(spread.id)}>
            选择
          </button>
        </div>
      ))}

      <div className="row" style={{ marginTop: 8 }}>
        <button onClick={onBack}>返回</button>
      </div>
    </div>
  )
}