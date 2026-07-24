import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Auth from './components/Auth'
import type { FuelType } from './components/SimulatorPage'

export type NavPage = 'simulator' | 'history' | 'settings'

export interface HistoryEntry {
  id: string
  brand: string
  name: string
  year: string
  fuel: FuelType
  version?: string
  versionIndex?: number
  searchedAt: Date
}

export interface SimulatorPrefill {
  brand: string
  name: string
  year: string
  fuel: FuelType
  /** When set, skip version picker and jump straight to results */
  versionIndex?: number
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(false)
  const [activePage, setActivePage] = useState<NavPage>('simulator')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [prefill, setPrefill] = useState<SimulatorPrefill | null>(null)

  if (!authenticated) {
    return <Auth onAuth={() => setAuthenticated(true)} />
  }

  function addHistory(entry: Omit<HistoryEntry, 'id' | 'searchedAt'>) {
    setHistory((prev) => {
      const exists = prev.find(
        (h) => h.brand === entry.brand && h.name === entry.name && h.year === entry.year && h.fuel === entry.fuel,
      )
      if (exists) {
        return [{ ...exists, ...entry, searchedAt: new Date() }, ...prev.filter((h) => h.id !== exists.id)]
      }
      return [{ ...entry, id: crypto.randomUUID(), searchedAt: new Date() }, ...prev]
    })
  }

  function deleteHistoryEntry(id: string) {
    setHistory((prev) => prev.filter((h) => h.id !== id))
  }

  function updateHistoryVersion(brand: string, name: string, year: string, fuel: FuelType, version: string, versionIndex: number) {
    setHistory((prev) => {
      const exists = prev.find(
        (h) => h.brand === brand && h.name === name && h.year === year && h.fuel === fuel && h.version === version,
      )
      if (exists) {
        return [{ ...exists, versionIndex, searchedAt: new Date() }, ...prev.filter((h) => h.id !== exists.id)]
      }
      return [
        { brand, name, year, fuel, version, versionIndex, id: crypto.randomUUID(), searchedAt: new Date() },
        ...prev,
      ]
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={() => setAuthenticated(false)}
      />
      <main className="flex-1 overflow-y-auto">
        <Dashboard
          activePage={activePage}
          history={history}
          prefill={prefill}
          onAddHistory={addHistory}
          onUpdateHistoryVersion={updateHistoryVersion}
          onDeleteHistoryEntry={deleteHistoryEntry}
          onClearPrefill={() => setPrefill(null)}
          onSearchAgain={(entry) => {
            setPrefill({ brand: entry.brand, name: entry.name, year: entry.year, fuel: entry.fuel })
            setActivePage('simulator')
          }}
          onViewResults={(entry) => {
            setPrefill({ brand: entry.brand, name: entry.name, year: entry.year, fuel: entry.fuel, versionIndex: entry.versionIndex })
            setActivePage('simulator')
          }}
          onClearHistory={() => setHistory([])}
          onLogout={() => setAuthenticated(false)}
        />
      </main>
    </div>
  )
}
