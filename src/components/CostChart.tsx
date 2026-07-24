import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { useState } from 'react'
import type { ViewMode, FuelType, MaintenanceBreakdown } from './SimulatorPage'
import { FUEL_COST_PER_KM, FUEL_PRICE_DISPLAY } from './SimulatorPage'

interface Item { name: string; value: number; color: string }

const FUEL_OPTIONS: { value: FuelType; label: string; icon: string }[] = [
  { value: 'gasolina', label: 'Gasolina', icon: '⛽' },
  { value: 'etanol',   label: 'Etanol',   icon: '🌿' },
  { value: 'diesel',   label: 'Diesel',   icon: '🛢️' },
  { value: 'gnv',      label: 'GNV',      icon: '💨' },
  { value: 'hibrido',  label: 'Híbrido',  icon: '🔋' },
  { value: 'eletrico', label: 'Elétrico', icon: '⚡' },
]

interface Props {
  breakdown: Item[]
  maintenanceBreakdown: MaintenanceBreakdown[]
  fipeValue: number
  viewMode: ViewMode
  onViewModeChange: (m: ViewMode) => void
  installments: number
  onInstallmentsChange: (v: number) => void
  fuel: FuelType
  onFuelChange: (f: FuelType) => void
  kmPerYear: number
  onKmChange: (v: number) => void
}

const fmt = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const INTEREST = 0.0149
const MAX_INSTALLMENTS = 84

function calcInstallment(principal: number, months: number) {
  if (months === 0) return 0
  const r = INTEREST
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload?: { name?: string; label?: string } }[] }) => {
  if (!active || !payload?.length) return null
  const entry = payload[0]
  const label = entry.payload?.name ?? entry.payload?.label ?? entry.name
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-lg text-sm">
      <p className="font-semibold text-slate-800">{label}</p>
      <p className="text-slate-500"><span className="text-slate-400 font-normal">Valor: </span>{fmt(entry.value)}</p>
    </div>
  )
}

const DEFAULT_KM = 15_000
const MAX_KM = 150_000
const KM_STEP = 1_000

export default function CostChart({
  breakdown, maintenanceBreakdown, fipeValue,
  viewMode, onViewModeChange, installments, onInstallmentsChange,
  fuel, onFuelChange, kmPerYear, onKmChange,
}: Props) {
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie')
  const [disabled, setDisabled] = useState<Set<string>>(new Set())
  const [showMaintDetail, setShowMaintDetail] = useState(false)

  const isMonthly = viewMode === 'monthly'
  const mult = isMonthly ? 1 / 12 : 1
  const period = isMonthly ? 'mensal' : 'anual'

  const installMonthly = calcInstallment(fipeValue, installments)
  const installPeriod = installments > 0 ? (isMonthly ? installMonthly : installMonthly * 12) : 0

  const toggleDisabled = (name: string) => {
    setDisabled((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const baseData: Item[] = [
    ...breakdown.map((d) => {
      // Override fuel cost based on user-entered km
      if (d.name === 'Combustível') {
        return { ...d, value: Math.round(kmPerYear * FUEL_COST_PER_KM[fuel] * mult) }
      }
      return { ...d, value: Math.round(d.value * mult) }
    }),
    ...(installments > 0
      ? [{ name: 'Parcela do Veículo', value: Math.round(installPeriod), color: '#E11D48' }]
      : []),
  ]
  const data = baseData.filter((d) => !disabled.has(d.name))
  const total = data.reduce((s, d) => s + d.value, 0)

  const maintData = maintenanceBreakdown.map((m) => ({ ...m, value: Math.round(m.value * mult) }))
  const maintTotal = maintData.reduce((s, m) => s + m.value, 0)

  // Installments counter handlers
  const decInstall = () => onInstallmentsChange(Math.max(0, installments - 1))
  const incInstall = () => onInstallmentsChange(Math.min(MAX_INSTALLMENTS, installments + 1))
  const handleInstallInput = (v: string) => {
    const n = parseInt(v, 10)
    if (isNaN(n)) { onInstallmentsChange(0); return }
    onInstallmentsChange(Math.min(MAX_INSTALLMENTS, Math.max(0, n)))
  }

  return (
    <div className="space-y-4">
      {/* Main chart card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Distribuição de Custos</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold" style={{ color: '#0052CC' }}>{fmt(total)}</span>
              <span className="text-xs text-slate-400 font-medium">/ {period}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
              {(['monthly', 'annual'] as ViewMode[]).map((m) => (
                <button key={m} onClick={() => onViewModeChange(m)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer"
                  style={{ background: viewMode === m ? '#0052CC' : 'transparent', color: viewMode === m ? '#fff' : '#64748b' }}>
                  {m === 'monthly' ? 'Mensal' : 'Anual'}
                </button>
              ))}
            </div>
            <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
              {(['pie', 'bar'] as const).map((t) => (
                <button key={t} onClick={() => setChartType(t)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer"
                  style={{ background: chartType === t ? '#475569' : 'transparent', color: chartType === t ? '#fff' : '#64748b' }}>
                  {t === 'pie' ? '🥧 Pizza' : '📊 Barras'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Toggle visibility */}
        <div className="flex flex-wrap gap-2 mb-5">
          {baseData.map((item) => {
            const off = disabled.has(item.name)
            return (
              <button key={item.name} onClick={() => toggleDisabled(item.name)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer"
                style={{
                  background: off ? '#f8fafc' : item.color + '18',
                  borderColor: off ? '#e2e8f0' : item.color + '60',
                  color: off ? '#94a3b8' : item.color,
                  textDecoration: off ? 'line-through' : 'none',
                }}>
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: off ? '#cbd5e1' : item.color }} />
                {item.name}
              </button>
            )
          })}
        </div>

        {/* Km per year counter */}
        <div className="flex flex-wrap items-center gap-3 mb-5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
          <span className="text-base">🛣️</span>
          <span className="text-xs font-semibold text-slate-600 shrink-0">Km percorridos por ano:</span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onKmChange(Math.max(0, kmPerYear - KM_STEP))}
              disabled={kmPerYear <= 0}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all cursor-pointer text-base font-bold select-none"
            >−</button>

            <input
              type="number"
              min={0}
              max={MAX_KM}
              step={KM_STEP}
              value={kmPerYear === 0 ? '' : kmPerYear}
              placeholder="0"
              onChange={(e) => {
                const n = parseInt(e.target.value, 10)
                onKmChange(isNaN(n) ? 0 : Math.min(MAX_KM, Math.max(0, n)))
              }}
              className="w-20 text-center px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 appearance-none"
              style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
            />

            <button
              onClick={() => onKmChange(Math.min(MAX_KM, kmPerYear + KM_STEP))}
              disabled={kmPerYear >= MAX_KM}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all cursor-pointer text-base font-bold select-none"
            >+</button>
          </div>

          <span className="text-xs text-slate-400">km/ano</span>

          {kmPerYear !== DEFAULT_KM && (
            <button
              onClick={() => onKmChange(DEFAULT_KM)}
              className="text-xs font-medium cursor-pointer hover:underline ml-auto"
              style={{ color: '#0052CC' }}
            >
              Padrão ({DEFAULT_KM.toLocaleString('pt-BR')} km)
            </button>
          )}
        </div>

        {/* Fuel select + price */}
        <div className="flex flex-wrap items-center gap-3 mb-5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
          <span className="text-base">⛽</span>
          <span className="text-xs font-semibold text-slate-600 shrink-0">Combustível:</span>
          <select
            value={fuel}
            onChange={(e) => onFuelChange(e.target.value as FuelType)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 cursor-pointer appearance-none shadow-sm"
            style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
          >
            {FUEL_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>{f.icon} {f.label}</option>
            ))}
          </select>
          <div className="flex items-center gap-2 ml-1">
            <span className="text-xs text-slate-400">Preço de referência:</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: '#0052CC' }}>
              {FUEL_PRICE_DISPLAY[fuel]}
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500 font-medium">
              R$ {FUEL_COST_PER_KM[fuel].toFixed(2).replace('.', ',')}/km
            </span>
          </div>
        </div>

        {/* Installments counter */}
        <div className="flex flex-wrap items-center gap-3 mb-5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
          <span className="text-base">💳</span>
          <span className="text-xs font-semibold text-slate-600 shrink-0">Parcela do veículo:</span>

          <div className="flex items-center gap-1">
            <button
              onClick={decInstall}
              disabled={installments === 0}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all cursor-pointer text-base font-bold select-none"
            >−</button>

            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={MAX_INSTALLMENTS}
                value={installments === 0 ? '' : installments}
                placeholder="0"
                onChange={(e) => handleInstallInput(e.target.value)}
                className="w-14 text-center px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 appearance-none"
                style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
              />
              <span className="text-xs font-semibold text-slate-500">×</span>
            </div>

            <button
              onClick={incInstall}
              disabled={installments >= MAX_INSTALLMENTS}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all cursor-pointer text-base font-bold select-none"
            >+</button>
          </div>

          <span className="text-xs text-slate-400">máx. {MAX_INSTALLMENTS}×</span>

          {installments > 0 && (
            <span className="text-xs font-semibold ml-auto" style={{ color: '#E11D48' }}>
              {fmt(Math.round(installMonthly))}/mês · 1,49% a.m.
            </span>
          )}
        </div>

        {/* Chart */}
        {data.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'pie' ? (
                <PieChart>
                  <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                    {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
                </PieChart>
              ) : (
                <BarChart data={data} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-300 text-sm">
            Nenhum custo selecionado
          </div>
        )}

        {data.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-100">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                <div>
                  <p className="text-xs text-slate-400 leading-tight">{item.name}</p>
                  <p className="text-xs font-semibold text-slate-700">{((item.value / total) * 100).toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Maintenance detail */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <button
          onClick={() => setShowMaintDetail((v) => !v)}
          className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-base">🔧</span>
            <span className="text-sm font-semibold text-slate-800">Composição da Manutenção</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              {fmt(maintTotal)} / {period}
            </span>
          </div>
          <span className="text-slate-400 text-sm" style={{ display: 'inline-block', transform: showMaintDetail ? 'rotate(180deg)' : 'none' }}>▼</span>
        </button>

        {showMaintDetail && (
          <div className="px-6 pb-6">
            <div className="flex items-center gap-2 mb-4 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-100">
              <span className="text-sm">⚠️</span>
              <p className="text-xs text-amber-700">
                <strong>Estimativa para reserva de manutenção.</strong> Os valores representam uma provisão média recomendada por categoria, calculada com base no valor do veículo. Consulte a revisão do fabricante para valores exatos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
              {maintData.map((m) => (
                <div key={m.label} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0" style={{ background: m.color + '18' }}>
                    {m.icon}
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 leading-tight">{m.label}</p>
                    <p className="text-sm font-bold mt-0.5" style={{ color: m.color }}>{fmt(m.value)}</p>
                    <p className="text-[11px] text-slate-300">{((m.value / maintTotal) * 100).toFixed(0)}% da manutenção</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maintData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `R$${(v / 1000).toFixed(1)}k`} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                    {maintData.map((m, i) => <Cell key={i} fill={m.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
