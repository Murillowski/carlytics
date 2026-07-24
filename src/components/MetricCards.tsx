import type { VersionData, ViewMode } from './SimulatorPage'

interface Props {
  result: VersionData
  viewMode: ViewMode
  adjustedMonthly: number
}

const fmt = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const fmtKm = (n: number) => `R$ ${n.toFixed(2).replace('.', ',')}/km`

export default function MetricCards({ result, viewMode, adjustedMonthly }: Props) {
  const isMonthly = viewMode === 'monthly'
  const periodValue = isMonthly ? adjustedMonthly : adjustedMonthly * 12
  const periodLabel = isMonthly ? 'Gasto Mensal Estimado' : 'Gasto Anual Estimado'
  const periodSub = isMonthly ? 'todos os custos incluídos' : 'projeção para 12 meses'

  const topCards = [
    {
      label: 'Custo por Km',
      value: fmtKm(result.costPerKm),
      sub: 'média ponderada anual',
      icon: '⛽',
      accent: '#0052CC',
      bg: '#EBF2FF',
    },
    {
      label: periodLabel,
      value: fmt(periodValue),
      sub: periodSub,
      icon: isMonthly ? '📅' : '📆',
      accent: '#059669',
      bg: '#D1FAE5',
    },
    {
      label: 'Depreciação Anual',
      value: fmt(result.annualDepreciation),
      sub: 'perda de valor estimada',
      icon: '📉',
      accent: '#7C3AED',
      bg: '#EDE9FE',
    },
  ]

  const bottomCards = [
    {
      label: 'Valor FIPE',
      value: fmt(result.fipeValue),
      sub: 'tabela FIPE atual',
      icon: '📋',
      accent: '#0F766E',
      bg: '#CCFBF1',
      badge: 'FIPE',
      badgeColor: '#0F766E',
    },
    {
      label: 'Preço Médio na Internet',
      value: fmt(result.internetAvgValue),
      sub: 'média de anúncios online',
      icon: '🌐',
      accent: '#B45309',
      bg: '#FEF3C7',
      badge: 'WEB',
      badgeColor: '#B45309',
    },
  ]

  const diff = result.internetAvgValue - result.fipeValue
  const diffPct = ((diff / result.fipeValue) * 100).toFixed(1)
  const aboveFipe = diff > 0

  return (
    <div className="space-y-4 mb-8">
      {/* Row 1 — 3 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {topCards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start gap-4"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ background: c.bg }}
            >
              {c.icon}
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium mb-0.5">{c.label}</p>
              <p className="text-lg font-bold" style={{ color: c.accent }}>
                {c.value}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Row 2 — 2 cards + comparison badge */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {bottomCards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start gap-4"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ background: c.bg }}
            >
              {c.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-xs text-slate-400 font-medium">{c.label}</p>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-md text-white"
                  style={{ background: c.badgeColor }}
                >
                  {c.badge}
                </span>
              </div>
              <p className="text-lg font-bold" style={{ color: c.accent }}>
                {c.value}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison insight */}
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-xl border text-sm"
        style={{
          background: aboveFipe ? '#FFF7ED' : '#F0FDF4',
          borderColor: aboveFipe ? '#FED7AA' : '#BBF7D0',
        }}
      >
        <span className="text-base">{aboveFipe ? '⚠️' : '✅'}</span>
        <p style={{ color: aboveFipe ? '#9A3412' : '#166534' }}>
          O preço médio na internet está{' '}
          <strong>
            {aboveFipe ? `${diffPct}% acima` : `${Math.abs(Number(diffPct))}% abaixo`}
          </strong>{' '}
          da tabela FIPE — {aboveFipe ? 'negocie com cautela.' : 'oportunidade de compra!'}
        </p>
      </div>
    </div>
  )
}
