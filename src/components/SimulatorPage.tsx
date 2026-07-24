import { useState, useEffect } from 'react'
import MetricCards from './MetricCards'
import CostChart from './CostChart'
import type { HistoryEntry, SimulatorPrefill } from '../App'

const today = new Date().toLocaleDateString('pt-BR', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
})
const todayFormatted = today.charAt(0).toUpperCase() + today.slice(1)

export type FuelType = 'gasolina' | 'etanol' | 'diesel' | 'gnv' | 'hibrido' | 'eletrico'

export interface MaintenanceBreakdown {
  label: string
  value: number
  color: string
  icon: string
}

export interface VersionData {
  version: string
  costPerKm: number
  monthlyEstimate: number
  annualDepreciation: number
  fipeValue: number
  internetAvgValue: number
  breakdown: { name: string; value: number; color: string }[]
  maintenanceBreakdown: MaintenanceBreakdown[]
}

export interface SimResult {
  brand: string
  name: string
  year: string
  versions: VersionData[]
}

export type ViewMode = 'monthly' | 'annual'

// ── Realistic fuel cost per km (R$) ──────────────────────────────────────────
// Gasolina: R$5.89/L ÷ 12.5km/L | Etanol: R$3.90/L ÷ 9.5km/L
// Diesel:   R$6.30/L ÷ 15km/L   | GNV:    R$3.80/m³ ÷ 13km/m³
// Híbrido:  R$5.89/L ÷ 20km/L   | Elétrico: R$0.65/kWh ÷ 6km/kWh
export const FUEL_COST_PER_KM: Record<FuelType, number> = {
  gasolina: 0.47,
  etanol:   0.41,
  diesel:   0.42,
  gnv:      0.29,
  hibrido:  0.29,
  eletrico: 0.11,
}

export const FUEL_PRICE_DISPLAY: Record<FuelType, string> = {
  gasolina: 'R$ 5,89/L',
  etanol:   'R$ 3,90/L',
  diesel:   'R$ 6,30/L',
  gnv:      'R$ 3,80/m³',
  hibrido:  'R$ 5,89/L',
  eletrico: 'R$ 0,65/kWh',
}

const ANNUAL_KM = 15_000

const VERSION_SEEDS = [
  { label: 'Base',     factor: 1.00 },
  { label: 'S',        factor: 1.06 },
  { label: 'SE',       factor: 1.14 },
  { label: 'SEL',      factor: 1.24 },
  { label: 'LT',       factor: 1.10 },
  { label: 'LTZ',      factor: 1.28 },
  { label: 'RS',       factor: 1.35 },
  { label: 'GT',       factor: 1.42 },
  { label: 'Platinum', factor: 1.52 },
]

const MAINT_ITEMS = [
  { label: 'Lubrificação e Filtros',   share: 0.24, color: '#0052CC', icon: '🛢️' },
  { label: 'Sistema de Freios',        share: 0.17, color: '#059669', icon: '🔧' },
  { label: 'Rodas e Suspensão',        share: 0.15, color: '#7C3AED', icon: '⚙️' },
  { label: 'Arrefecimento e Elétrica', share: 0.14, color: '#F59E0B', icon: '⚡' },
  { label: 'Transmissão e Ignição',    share: 0.15, color: '#E11D48', icon: '🔩' },
  { label: 'Outros Serviços',          share: 0.15, color: '#0891B2', icon: '🔑' },
]

function simulateVersion(
  brand: string, name: string, year: string,
  vFactor: number, fuel: FuelType,
): VersionData {
  const seed = (brand + name + year).length
  // Base price of the vehicle (not FIPE — internal simulation reference)
  const base = Math.round((28_000 + seed * 700) * vFactor)
  const fipe = Math.round(base * (0.90 + (seed % 5) * 0.02))
  const internet = Math.round(fipe * (0.96 + (seed % 3) * 0.015))

  // Realistic annual costs
  const fuelAnnual = Math.round(ANNUAL_KM * FUEL_COST_PER_KM[fuel])
  const maintAnnual = Math.round(800 + base * 0.018)   // ~R$140/mês for ~R$30k car
  const seguroAnnual = Math.round(fipe * 0.048)         // ~4.8% do FIPE
  const ipvaAnnual = Math.round(fipe * 0.015)           // 1.5% do FIPE (média estadual)

  const monthlyEstimate = Math.round((fuelAnnual + maintAnnual + seguroAnnual + ipvaAnnual) / 12)

  return {
    version: '',
    costPerKm: FUEL_COST_PER_KM[fuel],
    monthlyEstimate,
    annualDepreciation: Math.round(base * 0.12),
    fipeValue: fipe,
    internetAvgValue: internet,
    breakdown: [
      { name: 'Combustível', value: fuelAnnual,   color: '#0052CC' },
      { name: 'Manutenção',  value: maintAnnual,  color: '#059669' },
      { name: 'Seguro',      value: seguroAnnual, color: '#7C3AED' },
      { name: 'IPVA',        value: ipvaAnnual,   color: '#F59E0B' },
    ],
    maintenanceBreakdown: MAINT_ITEMS.map((m) => ({
      label: m.label,
      value: Math.round(maintAnnual * m.share),
      color: m.color,
      icon: m.icon,
    })),
  }
}

function simulate(brand: string, name: string, year: string, fuel: FuelType): SimResult {
  return {
    brand, name, year,
    versions: VERSION_SEEDS.map((v) => ({
      ...simulateVersion(brand, name, year, v.factor, fuel),
      version: v.label,
    })),
  }
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - 1920 + 1 }, (_, i) => String(currentYear - i))

const FUEL_OPTIONS: { value: FuelType; label: string; icon: string }[] = [
  { value: 'gasolina', label: 'Gasolina', icon: '⛽' },
  { value: 'etanol',   label: 'Etanol',   icon: '🌿' },
  { value: 'diesel',   label: 'Diesel',   icon: '🛢️' },
  { value: 'gnv',      label: 'GNV',      icon: '💨' },
  { value: 'hibrido',  label: 'Híbrido',  icon: '🔋' },
  { value: 'eletrico', label: 'Elétrico', icon: '⚡' },
]

function InputField({
  label, value, onChange, placeholder, error, children,
}: {
  label: string; value: string; onChange?: (v: string) => void
  placeholder?: string; error: boolean; children?: React.ReactNode
}) {
  const borderColor = error ? '#FCA5A5' : '#e2e8f0'
  const ring = error ? '#FCA5A540' : '#0052CC40'
  return (
    <div className="flex-1 min-w-0">
      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      {children ?? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-xl border text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-shadow bg-slate-50"
          style={{ borderColor, '--tw-ring-color': ring } as React.CSSProperties}
        />
      )}
      {error && <p className="text-[11px] text-red-400 mt-1">Campo obrigatório</p>}
    </div>
  )
}

interface Props {
  prefill: SimulatorPrefill | null
  onClearPrefill: () => void
  onAddHistory: (e: Omit<HistoryEntry, 'id' | 'searchedAt'>) => void
  onUpdateHistoryVersion: (brand: string, name: string, year: string, fuel: FuelType, version: string, versionIndex: number) => void
}

export default function SimulatorPage({ prefill, onClearPrefill, onAddHistory, onUpdateHistoryVersion }: Props) {
  const [brand, setBrand] = useState('')
  const [name,  setName]  = useState('')
  const [year,  setYear]  = useState('')
  const [fuel,  setFuel]  = useState<FuelType>('gasolina')
  const [touched,    setTouched]    = useState(false)
  const [result,     setResult]     = useState<SimResult | null>(null)
  const [activeVersion, setActiveVersion] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'picking' | 'results'>('idle')
  const [loading,    setLoading]    = useState(false)
  const [viewMode,   setViewMode]   = useState<ViewMode>('monthly')
  const [installments, setInstallments] = useState(0)
  const [kmPerYear, setKmPerYear] = useState(15_000)

  useEffect(() => {
    if (!prefill) return
    setBrand(prefill.brand); setName(prefill.name)
    setYear(prefill.year);   setFuel(prefill.fuel)
    setTouched(false); setResult(null); setPhase('idle')
    const targetVersion = prefill.versionIndex
    onClearPrefill()
    setTimeout(() => {
      setLoading(true)
      setTimeout(() => {
        setResult(simulate(prefill.brand, prefill.name, prefill.year, prefill.fuel))
        if (targetVersion !== undefined) {
          setActiveVersion(targetVersion)
          setPhase('results')
        } else {
          setActiveVersion(0)
          setPhase('picking')
        }
        setLoading(false)
      }, 700)
    }, 0)
  }, [prefill]) // eslint-disable-line react-hooks/exhaustive-deps

  const canCalc = brand.trim() && name.trim() && year.trim()

  const handleCalc = () => {
    setTouched(true)
    if (!canCalc) return
    setLoading(true)
    setPhase('idle')
    onAddHistory({ brand: brand.trim(), name: name.trim(), year: year.trim(), fuel })
    setTimeout(() => {
      setResult(simulate(brand.trim(), name.trim(), year.trim(), fuel))
      setActiveVersion(0); setLoading(false); setPhase('picking')
    }, 700)
  }

  const versionData = result?.versions[activeVersion] ?? null

  // Adjust monthly estimate when km changes (fuel cost is the only km-dependent item)
  const adjustedMonthly = versionData
    ? Math.round(versionData.monthlyEstimate + (kmPerYear - ANNUAL_KM) * FUEL_COST_PER_KM[fuel] / 12)
    : 0

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Olá, Carlos! 👋</h1>
        <p className="text-sm text-slate-400 mt-0.5">{todayFormatted}</p>
      </div>

      {/* Form card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">🚗</span>
          <h2 className="text-base font-semibold text-slate-800">Simulador de TCO</h2>
        </div>
        <p className="text-sm text-slate-400 mb-5">
          Preencha os campos abaixo para calcular o custo total de propriedade.
        </p>

        <div className="flex gap-4 flex-col sm:flex-row mb-5">
          <InputField label="Marca" value={brand} onChange={setBrand} placeholder="ex: Ford" error={touched && !brand.trim()} />
          <InputField label="Modelo" value={name} onChange={setName} placeholder="ex: Ka" error={touched && !name.trim()} />
          <InputField label="Ano" value={year} error={touched && !year.trim()}>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border text-sm text-slate-800 focus:outline-none focus:ring-2 transition-shadow bg-slate-50 cursor-pointer appearance-none"
              style={{
                borderColor: touched && !year.trim() ? '#FCA5A5' : '#e2e8f0',
                '--tw-ring-color': '#0052CC40',
              } as React.CSSProperties}
            >
              <option value="">Selecione</option>
              {years.map((y) => (
                <option key={y} value={y}
                  style={y === '2018' ? { paddingLeft: 12, paddingRight: 12, marginLeft: 12, marginRight: 12 } : undefined}>
                  {y}
                </option>
              ))}
            </select>
          </InputField>
        </div>

        <button
          onClick={handleCalc}
          disabled={loading}
          className="w-full py-4 rounded-xl font-semibold text-white text-base transition-all duration-150 disabled:opacity-60 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.99]"
          style={{ background: '#0052CC' }}
        >
          {loading ? 'Calculando…' : '🔍 Calcular Custos'}
        </button>
      </div>

      {/* Phase: version picker */}
      {phase === 'picking' && result && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-slate-800">Escolha a versão</h3>
            <p className="text-sm text-slate-400 mt-0.5">
              {result.brand} {result.name} {result.year} — selecione a versão para ver os resultados detalhados.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {result.versions.map((v, i) => {
              const fipe = v.fipeValue
              const pct = i > 0 ? `+${Math.round((VERSION_SEEDS[i].factor - 1) * 100)}%` : 'Base'
              return (
                <button
                  key={v.version}
                  onClick={() => {
                    setActiveVersion(i)
                    setPhase('results')
                    onUpdateHistoryVersion(result.brand, result.name, result.year, fuel, v.version, i)
                  }}
                  className="flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-150 hover:shadow-md cursor-pointer group"
                  style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0052CC'; e.currentTarget.style.background = '#EBF2FF' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc' }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                    style={{ background: '#0052CC' }}
                  >
                    {v.version.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-800">{v.version}</p>
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
                        style={{ background: i === 0 ? '#D1FAE5' : '#EBF2FF', color: i === 0 ? '#059669' : '#0052CC' }}>
                        {pct}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      FIPE: {fipe.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#059669' }}>
                      ~{v.monthlyEstimate.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/mês
                    </p>
                  </div>
                  <span className="text-slate-300 group-hover:text-blue-400 transition-colors text-sm shrink-0">›</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Phase: full results */}
      {phase === 'results' && result && versionData && (
        <div>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
            <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
              Resultados — {result.brand} {result.name} {result.year}
            </h3>
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer bg-white">
              <span>📄</span> Exportar Relatório em PDF
            </button>
          </div>

          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <span
              className="px-3 py-1.5 rounded-lg text-sm font-semibold"
              style={{ background: '#EBF2FF', color: '#0052CC' }}
            >
              {versionData.version}
            </span>
            <button
              onClick={() => setPhase('picking')}
              className="text-xs font-medium cursor-pointer hover:underline"
              style={{ color: '#0052CC' }}
            >
              ← Trocar versão
            </button>
          </div>

          <MetricCards result={versionData} viewMode={viewMode} adjustedMonthly={adjustedMonthly} />
          <CostChart
            breakdown={versionData.breakdown}
            maintenanceBreakdown={versionData.maintenanceBreakdown}
            fipeValue={versionData.fipeValue}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            installments={installments}
            onInstallmentsChange={setInstallments}
            kmPerYear={kmPerYear}
            onKmChange={setKmPerYear}
            fuel={fuel}
            onFuelChange={(f) => {
              setFuel(f)
              setResult(simulate(brand.trim(), name.trim(), year.trim(), f))
            }}
          />
        </div>
      )}

      {phase === 'idle' && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-400 text-sm">Os resultados da simulação aparecerão aqui após o cálculo.</p>
        </div>
      )}
    </div>
  )
}
