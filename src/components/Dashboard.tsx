import type { NavPage, HistoryEntry, SimulatorPrefill } from '../App'
import SimulatorPage from './SimulatorPage'
import HistoryPage from './HistoryPage'
import SettingsPage from './SettingsPage'
import type { FuelType } from './SimulatorPage'

interface Props {
  activePage: NavPage
  history: HistoryEntry[]
  prefill: SimulatorPrefill | null
  onAddHistory: (e: Omit<HistoryEntry, 'id' | 'searchedAt'>) => void
  onUpdateHistoryVersion: (brand: string, name: string, year: string, fuel: FuelType, version: string, versionIndex: number) => void
  onDeleteHistoryEntry: (id: string) => void
  onClearPrefill: () => void
  onSearchAgain: (e: HistoryEntry) => void
  onViewResults: (e: HistoryEntry) => void
  onClearHistory: () => void
  onLogout: () => void
}

export default function Dashboard({
  activePage, history, prefill, onAddHistory, onUpdateHistoryVersion,
  onDeleteHistoryEntry, onClearPrefill, onSearchAgain, onViewResults, onClearHistory, onLogout,
}: Props) {
  if (activePage === 'simulator') {
    return (
      <SimulatorPage
        prefill={prefill}
        onClearPrefill={onClearPrefill}
        onAddHistory={onAddHistory}
        onUpdateHistoryVersion={onUpdateHistoryVersion}
      />
    )
  }
  if (activePage === 'history') {
    return (
      <HistoryPage
        history={history}
        onSearchAgain={onSearchAgain}
        onViewResults={onViewResults}
        onDeleteEntry={onDeleteHistoryEntry}
      />
    )
  }
  return <SettingsPage onClearHistory={onClearHistory} onLogout={onLogout} />
}
