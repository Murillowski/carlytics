import { useState } from 'react'

interface Props {
  onClearHistory: () => void
  onLogout: () => void
}

type Modal = 'name' | 'email' | 'password' | 'deleteHistory' | 'deleteAccount' | null

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type="text"
        defaultValue={value}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
        style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
      />
    </div>
  )
}

interface ConfirmModalProps {
  title: string
  description: string
  confirmLabel: string
  confirmColor: string
  onConfirm: () => void
  onCancel: () => void
  children?: React.ReactNode
}

function Modal({ title, description, confirmLabel, confirmColor, onConfirm, onCancel, children }: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(15,23,42,0.4)' }}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">{title}</h2>
        <p className="text-sm text-slate-400 mb-5">{description}</p>
        {children}
        <div className="flex gap-3 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer"
            style={{ background: confirmColor }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage({ onClearHistory, onLogout }: Props) {
  const [openModal, setOpenModal] = useState<Modal>(null)
  const [toast, setToast] = useState('')

  // form state (local only — no real backend)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [deletePw, setDeletePw] = useState('')
  const [deleteError, setDeleteError] = useState(false)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function close() {
    setOpenModal(null)
    setDeletePw('')
    setDeleteError(false)
    setNewName('')
    setNewEmail('')
    setCurrentPw('')
    setNewPw('')
    setConfirmPw('')
  }

  const sections = [
    {
      title: 'Conta',
      items: [
        {
          id: 'name' as Modal,
          icon: '✏️',
          label: 'Alterar nome',
          sub: 'Carlos Oliveira',
        },
        {
          id: 'email' as Modal,
          icon: '📧',
          label: 'Alterar e-mail',
          sub: 'carlos@empresa.com.br',
        },
        {
          id: 'password' as Modal,
          icon: '🔒',
          label: 'Alterar senha',
          sub: 'Última alteração há 30 dias',
        },
      ],
    },
    {
      title: 'Dados',
      items: [
        {
          id: 'deleteHistory' as Modal,
          icon: '🗑️',
          label: 'Excluir histórico',
          sub: 'Remove todas as simulações salvas',
          danger: true,
        },
        {
          id: 'deleteAccount' as Modal,
          icon: '⚠️',
          label: 'Apagar conta',
          sub: 'Exclui permanentemente sua conta e dados',
          danger: true,
        },
      ],
    },
  ]

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      {/* Header with avatar */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Configurações do Perfil</h1>
        <p className="text-sm text-slate-400 mt-0.5">Gerencie suas informações e preferências</p>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6 flex items-center gap-5">
        <img
          src="https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=120&h=120&fit=crop&auto=format"
          alt="Foto de perfil padrão"
          className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-100 shrink-0"
        />
        <div>
          <p className="text-base font-semibold text-slate-900">Carlos Oliveira</p>
          <p className="text-sm text-slate-400">carlos@empresa.com.br</p>
          <p className="text-xs text-slate-300 mt-1">Membro desde janeiro de 2024</p>
        </div>
      </div>

      {/* Sections */}
      {sections.map((section) => (
        <div key={section.title} className="mb-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 px-1">
            {section.title}
          </p>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            {section.items.map((item) => (
              <button
                key={item.id}
                onClick={() => setOpenModal(item.id)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer text-left first:rounded-t-2xl last:rounded-b-2xl"
              >
                <span className="text-xl w-7 text-center shrink-0">{item.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: item.danger ? '#E11D48' : '#0f172a' }}>
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                </div>
                <span className="text-slate-300 text-sm">›</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* ── Modals ── */}
      {openModal === 'name' && (
        <Modal
          title="Alterar nome"
          description="Informe o novo nome que deseja exibir no sistema."
          confirmLabel="Salvar"
          confirmColor="#0052CC"
          onCancel={close}
          onConfirm={() => { close(); showToast('Nome atualizado com sucesso.') }}
        >
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Novo nome</label>
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="ex: Carlos Oliveira"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
              style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
            />
          </div>
        </Modal>
      )}

      {openModal === 'email' && (
        <Modal
          title="Alterar e-mail"
          description="Informe o novo endereço de e-mail."
          confirmLabel="Aplicar"
          confirmColor="#0052CC"
          onCancel={close}
          onConfirm={() => { close(); showToast('E-mail atualizado com sucesso.') }}
        >
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Novo e-mail</label>
            <input
              autoFocus
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ex: novo@email.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
              style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
            />
          </div>
        </Modal>
      )}

      {openModal === 'password' && (
        <Modal
          title="Alterar senha"
          description="Sua senha deve ter no mínimo 8 caracteres."
          confirmLabel="Atualizar senha"
          confirmColor="#0052CC"
          onCancel={close}
          onConfirm={() => { close(); showToast('Senha atualizada com sucesso.') }}
        >
          <div className="space-y-3">
            {[
              { label: 'Senha atual',   value: currentPw, setter: setCurrentPw },
              { label: 'Nova senha',    value: newPw,     setter: setNewPw },
              { label: 'Confirmar nova senha', value: confirmPw, setter: setConfirmPw },
            ].map(({ label, value, setter }) => (
              <div key={label}>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{label}</label>
                <input
                  type="password"
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
                  style={{ '--tw-ring-color': '#0052CC40' } as React.CSSProperties}
                />
              </div>
            ))}
          </div>
        </Modal>
      )}

      {openModal === 'deleteHistory' && (
        <Modal
          title="Excluir histórico"
          description="Todas as simulações salvas serão removidas permanentemente. Essa ação não pode ser desfeita."
          confirmLabel="Excluir histórico"
          confirmColor="#E11D48"
          onCancel={close}
          onConfirm={() => { onClearHistory(); close(); showToast('Histórico excluído.') }}
        />
      )}

      {openModal === 'deleteAccount' && (
        <Modal
          title="Apagar conta"
          description="Sua conta e todos os dados serão excluídos permanentemente. Esta ação é irreversível."
          confirmLabel="Apagar minha conta"
          confirmColor="#E11D48"
          onCancel={close}
          onConfirm={() => {
            const MOCK_PASSWORD = '123456'
            if (deletePw !== MOCK_PASSWORD) {
              setDeleteError(true)
              return
            }
            close()
            onLogout()
          }}
        >
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
              Confirme sua senha para continuar
            </label>
            <input
              autoFocus
              type="password"
              value={deletePw}
              onChange={(e) => { setDeletePw(e.target.value); setDeleteError(false) }}
              placeholder="Digite sua senha atual"
              className="w-full px-4 py-3 rounded-xl border text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 transition-shadow"
              style={{
                borderColor: deleteError ? '#FCA5A5' : '#e2e8f0',
                '--tw-ring-color': deleteError ? '#FCA5A540' : '#0052CC40',
              } as React.CSSProperties}
            />
            {deleteError && (
              <p className="text-xs text-red-400 mt-1.5">Senha incorreta. Tente novamente.</p>
            )}
          </div>
        </Modal>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl text-sm font-medium text-white shadow-lg z-50 transition-all"
          style={{ background: '#0f172a' }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
