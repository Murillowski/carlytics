import { useState } from 'react'
import type { HistoryEntry } from '../App'

function timeAgo(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diff < 60) return 'agora mesmo'
  if (diff < 3600) return `há ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `há ${Math.floor(diff / 3600)}h`
  return date.toLocaleDateString('pt-BR')
}

interface Props {
  history: HistoryEntry[]
  onSearchAgain: (entry: HistoryEntry) => void
  onViewResults: (entry: HistoryEntry) => void
  onDeleteEntry: (id: string) => void
}

export default function HistoryPage({ history, onSearchAgain, onViewResults, onDeleteEntry }: Props) {
  const [query, setQuery] = useState('')
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const filtered = history.filter((h) => {
    const q = query.toLowerCase()
    return (
      h.brand.toLowerCase().includes(q) ||
      h.name.toLowerCase().includes(q) ||
      h.year.includes(q) ||
      (h.version ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Histórico de Pesquisas</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          {history.length === 0
            ? 'Nenhuma simulação realizada ainda.'
            : `${history.length} simulaç${history.length === 1 ? 'ão' : 'ões'} realizadas`}
        </p>
      </div>

      {/* Search box */}
      <div className="relative mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar por marca, modelo, ano ou versão…"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-300 bg-white focus:outline-none focus:ring-2 shadow-sm transition-shadow"
          style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors cursor-pointer text-lg leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* Empty states */}
      {history.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-14 text-center">
          <div className="text-4xl mb-3">🕑</div>
          <p className="text-slate-400 text-sm">As simulações que você realizar aparecerão aqui.</p>
        </div>
      )}

      {history.length > 0 && filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
          <div className="text-3xl mb-2">🔎</div>
          <p className="text-slate-400 text-sm">
            Nenhum resultado para <strong>"{query}"</strong>
          </p>
        </div>
      )}

      {/* List */}
      {filtered.length > 0 && (
        <div className="space-y-2">
          {filtered.map((entry, idx) => (
            <div
              key={entry.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-4 flex items-center gap-4"
            >
              {/* Index badge */}
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                style={{ background: '#0052CC' }}
              >
                {idx + 1}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 leading-tight">
                  {entry.brand} {entry.name}
                  <span className="ml-2 font-semibold" style={{ color: '#0052CC' }}>{entry.year}</span>
                  {entry.version && (
                    <span
                      className="ml-2 text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
                      style={{ background: '#EBF2FF', color: '#0052CC' }}
                    >
                      {entry.version}
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{timeAgo(entry.searchedAt)}</p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onSearchAgain(entry)}
                  title="Buscar novamente"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
                >
                  🔄 <span className="hidden sm:inline">Buscar</span>
                </button>

                <button
                  onClick={() => onViewResults(entry)}
                  disabled={entry.versionIndex === undefined}
                  title={entry.versionIndex === undefined ? 'Escolha uma versão primeiro' : 'Ver resultados'}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: '#0052CC' }}
                >
                  📊 <span className="hidden sm:inline">Resultados</span>
                </button>

                {confirmingId === entry.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        onDeleteEntry(entry.id)
                        setConfirmingId(null)
                      }}
                      title="Confirmar exclusão"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-all cursor-pointer"
                    >
                      Confirmar
                    </button>
                    <button
                      onClick={() => setConfirmingId(null)}
                      title="Cancelar"
                      className="flex items-center px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmingId(entry.id)}
                    title="Excluir do histórico"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-500 hover:bg-red-50 hover:border-red-300 transition-all cursor-pointer"
                  >
                    🗑️ <span className="hidden sm:inline">Excluir</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
