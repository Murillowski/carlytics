import type { NavPage } from '../App'
import FuelGaugeIcon from './FuelGaugeIcon'

interface Props {
  activePage: NavPage
  onNavigate: (page: NavPage) => void
  onLogout: () => void
}

const navItems: { id: NavPage; label: string; icon: string }[] = [
  { id: 'simulator', label: 'Simulador',              icon: '⚙️' },
  { id: 'history',   label: 'Histórico de Pesquisas', icon: '📋' },
]

const CAR_PHOTO = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=120&h=120&fit=crop&auto=format'

export default function Sidebar({ activePage, onNavigate, onLogout }: Props) {
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col h-full shadow-sm">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: '#0052CC' }}
          >
            <FuelGaugeIcon size={20} color="#fff" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">Carlytics</p>
            <p className="text-xs text-slate-400">Simulador de Custos</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left cursor-pointer"
              style={{
                background: active ? '#EBF2FF' : 'transparent',
                color: active ? '#0052CC' : '#475569',
              }}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
              {active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: '#0052CC' }} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Profile card — replaces "Configurações do Perfil" nav item */}
      <div className="px-3 pb-4">
        <button
          onClick={() => onNavigate('settings')}
          className="w-full rounded-2xl border cursor-pointer text-left transition-all duration-150 px-3 py-3 flex items-center gap-3"
          style={{
            borderColor: activePage === 'settings' ? '#0052CC' : '#e2e8f0',
            background: activePage === 'settings' ? '#EBF2FF' : '#f8fafc',
          }}
        >
          <img
            src={CAR_PHOTO}
            alt="Foto de perfil"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-white shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 leading-tight truncate">Carlos Oliveira</p>
            <p className="text-xs text-slate-400 truncate">carlos@empresa.com.br</p>
          </div>
          <span className="text-slate-300 text-xs shrink-0" style={{ color: activePage === 'settings' ? '#0052CC' : undefined }}>⚙</span>
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
        >
          <span>→</span> Sair da conta
        </button>
      </div>
    </aside>
  )
}
