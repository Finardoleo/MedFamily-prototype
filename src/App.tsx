import { BatteryFull, ChevronRight, Signal, UserRound, Wifi } from 'lucide-react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './App.css'

const caregivers = [
  {
    name: 'Mãe',
    summary: '2 de 4 doses tomadas hoje',
    status: 'Em dia',
  },
  {
    name: 'Pai',
    summary: '1 dose atrasada às 18:00',
    status: '1 atrasada',
  },
]

function App() {
  return (
    <main className="app-shell">
      <section className="phone" aria-label="MedFamily - Escolher idoso">
        <header className="status-bar">
          <time>8:00</time>
          <div className="device-status" aria-label="Status do dispositivo">
            <Signal size={18} strokeWidth={2.4} />
            <Wifi size={18} strokeWidth={2.4} />
            <BatteryFull size={25} strokeWidth={2.1} />
          </div>
        </header>

        <div className="content">
          <header className="page-header">
            <h1>De quem você vai cuidar?</h1>
            <p>Escolha um perfil para acompanhar</p>
          </header>

          <div className="profiles">
            {caregivers.map((caregiver) => (
              <button className="profile-card" type="button" key={caregiver.name}>
                <span className="avatar" aria-hidden="true">
                  <UserRound size={25} strokeWidth={1.8} />
                </span>
                <span className="profile-info">
                  <strong>{caregiver.name}</strong>
                  <span className="summary">{caregiver.summary}</span>
                  <span className={`status-chip ${caregiver.name === 'Pai' ? 'late' : ''}`}>
                    {caregiver.status}
                  </span>
                </span>
                <ChevronRight className="chevron" size={24} strokeWidth={2} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="spacer" />

        <footer className="actions">
          <button className="primary-button" type="button">+ Adicionar</button>
        </footer>

        <div className="home-indicator-area" aria-hidden="true">
          <span className="home-indicator" />
        </div>
      </section>
    </main>
  )
}

export default App
