import { useState } from 'react'
import FuelGaugeIcon from './FuelGaugeIcon'

type Screen = 'login' | 'register' | 'reset' | 'reset-newpw'

interface Props {
  onAuth: () => void
}

const CAR_BG = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&h=900&fit=crop&auto=format'

function InputRow({
  label, type = 'text', placeholder, value, onChange,
}: {
  label: string; type?: string; placeholder?: string; value: string; onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-300 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
        style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
      />
    </div>
  )
}

function PrimaryBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full py-3.5 rounded-xl font-semibold text-white text-sm transition-all disabled:opacity-50 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.99]"
      style={{ background: '#0052CC' }}
    >
      {children}
    </button>
  )
}

export default function Auth({ onAuth }: Props) {
  const [screen, setScreen] = useState<Screen>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  function go(s: Screen) {
    setScreen(s)
    setPassword('')
    setConfirm('')
  }

  function submit() {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (screen === 'reset') { setScreen('reset-newpw'); return }
      if (screen === 'reset-newpw') { go('login'); return }
      onAuth()
    }, 800)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — form panel */}
      <div className="w-full max-w-md flex flex-col justify-center px-8 py-12 bg-white">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: '#0052CC' }}
          >
            <FuelGaugeIcon size={20} color="#fff" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">Carlytics</p>
            <p className="text-xs text-slate-400">Simulador de Custos</p>
          </div>
        </div>

        {/* ── Login ── */}
        {screen === 'login' && (
          <div className="space-y-5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">Bem-vindo de volta</h1>
              <p className="text-sm text-slate-400 mt-1">Acesse sua conta para continuar</p>
            </div>
            <InputRow label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={setEmail} />
            <InputRow label="Senha" type="password" placeholder="••••••••" value={password} onChange={setPassword} />
            <div className="flex justify-end">
              <button onClick={() => go('reset')} className="text-xs font-medium cursor-pointer hover:underline" style={{ color: '#0052CC' }}>
                Esqueci minha senha
              </button>
            </div>
            <PrimaryBtn onClick={submit} disabled={!email || !password || loading}>
              {loading ? 'Entrando…' : 'Entrar'}
            </PrimaryBtn>
            <p className="text-center text-sm text-slate-400">
              Não tem conta?{' '}
              <button onClick={() => go('register')} className="font-semibold cursor-pointer hover:underline" style={{ color: '#0052CC' }}>
                Criar conta
              </button>
            </p>
          </div>
        )}

        {/* ── Register ── */}
        {screen === 'register' && (
          <div className="space-y-4">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">Criar conta</h1>
              <p className="text-sm text-slate-400 mt-1">Preencha os dados para se cadastrar</p>
            </div>
            <InputRow label="Nome completo" placeholder="Carlos Oliveira" value={name} onChange={setName} />
            <InputRow label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={setEmail} />
            <InputRow label="Senha" type="password" placeholder="Mínimo 8 caracteres" value={password} onChange={setPassword} />
            <InputRow label="Confirmar senha" type="password" placeholder="Repita a senha" value={confirm} onChange={setConfirm} />
            <div className="pt-1">
              <PrimaryBtn onClick={submit} disabled={!name || !email || !password || !confirm || loading}>
                {loading ? 'Criando conta…' : 'Criar conta'}
              </PrimaryBtn>
            </div>
            <p className="text-center text-sm text-slate-400">
              Já tem conta?{' '}
              <button onClick={() => go('login')} className="font-semibold cursor-pointer hover:underline" style={{ color: '#0052CC' }}>
                Entrar
              </button>
            </p>
          </div>
        )}

        {/* ── Reset — step 1: e-mail ── */}
        {screen === 'reset' && (
          <div className="space-y-5">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center text-white" style={{ background: '#0052CC' }}>1</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">de 2 — Confirmar identidade</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Redefinir senha</h1>
              <p className="text-sm text-slate-400 mt-1">Informe o e-mail cadastrado na sua conta.</p>
            </div>
            <InputRow label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={setEmail} />
            <PrimaryBtn onClick={submit} disabled={!email || loading}>
              {loading ? 'Verificando…' : 'Continuar'}
            </PrimaryBtn>
            <p className="text-center text-sm text-slate-400">
              Lembrou a senha?{' '}
              <button onClick={() => go('login')} className="font-semibold cursor-pointer hover:underline" style={{ color: '#0052CC' }}>
                Voltar ao login
              </button>
            </p>
          </div>
        )}

        {/* ── Reset — step 2: nova senha ── */}
        {screen === 'reset-newpw' && (
          <div className="space-y-5">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center text-white" style={{ background: '#0052CC' }}>2</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">de 2 — Nova senha</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Criar nova senha</h1>
              <p className="text-sm text-slate-400 mt-1">
                Conta identificada: <strong className="text-slate-600">{email}</strong>
              </p>
            </div>
            <InputRow label="Nova senha" type="password" placeholder="Mínimo 8 caracteres" value={password} onChange={setPassword} />
            <InputRow label="Confirmar nova senha" type="password" placeholder="Repita a senha" value={confirm} onChange={setConfirm} />
            <PrimaryBtn onClick={submit} disabled={!password || !confirm || password !== confirm || loading}>
              {loading ? 'Salvando…' : 'Salvar nova senha'}
            </PrimaryBtn>
            {password && confirm && password !== confirm && (
              <p className="text-xs text-red-400 text-center">As senhas não coincidem.</p>
            )}
          </div>
        )}
      </div>

      {/* Right — photo panel (hidden on small screens) */}
      <div
        className="hidden md:flex flex-1 relative items-end p-10"
        style={{ background: `url(${CAR_BG}) center/cover no-repeat` }}
      >
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(0,82,204,0.7) 0%, rgba(0,0,0,0.55) 100%)' }} />
        <div className="relative z-10 text-white max-w-sm">
          <p className="text-3xl font-bold leading-snug mb-3">
            Conheça o custo real do seu veículo
          </p>
          <p className="text-sm text-blue-100 leading-relaxed">
            Calcule o TCO completo — combustível, manutenção, seguro, IPVA e depreciação — tudo em um só lugar.
          </p>
        </div>
      </div>
    </div>
  )
}
