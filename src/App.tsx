import { useEffect, useState } from 'react'
import { BatteryFull, ChevronLeft, ChevronRight, Signal, UserRound, Wifi } from 'lucide-react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './App.css'

const caregivers = [
  { name: 'Mãe', summary: '2 de 4 doses tomadas hoje', status: 'Em dia' },
  { name: 'Pai', summary: '1 dose atrasada às 18:00', status: '1 atrasada' },
]

type Screen = { id: string; page: string; name: string; src: string; width: number; height: number }

function SelectionScreen() {
  const openProfile = () => { window.location.hash = '/screen/cuidador-83-100' }
  return (
    <section className="phone" aria-label="MedFamily - Escolher idoso">
      <header className="status-bar">
        <time>8:00</time>
        <div className="device-status" aria-label="Status do dispositivo"><Signal size={18} strokeWidth={2.4} /><Wifi size={18} strokeWidth={2.4} /><BatteryFull size={25} strokeWidth={2.1} /></div>
      </header>
      <div className="content">
        <header className="page-header"><h1>De quem você vai cuidar?</h1><p>Escolha um perfil para acompanhar</p></header>
        <div className="profiles">
          {caregivers.map((caregiver) => (
            <button className="profile-card" type="button" key={caregiver.name} onClick={openProfile}>
              <span className="avatar" aria-hidden="true"><UserRound size={25} strokeWidth={1.8} /></span>
              <span className="profile-info"><strong>{caregiver.name}</strong><span className="summary">{caregiver.summary}</span><span className={`status-chip ${caregiver.name === 'Pai' ? 'late' : ''}`}>{caregiver.status}</span></span>
              <ChevronRight className="chevron" size={24} strokeWidth={2} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="spacer" />
      <footer className="actions"><button className="primary-button" type="button" onClick={() => { window.location.hash = '/screen/cuidador-98-273' }}>+ Adicionar</button></footer>
      <div className="home-indicator-area" aria-hidden="true"><span className="home-indicator" /></div>
    </section>
  )
}

function ScreenView({ screen }: { screen: Screen }) {
  return (
    <main className="prototype-view">
      <button className="back-button" type="button" onClick={() => { window.location.hash = '/' }}><ChevronLeft size={20} />Voltar</button>
      <section className="rendered-phone" aria-label={screen.name}><img src={screen.src} alt={`${screen.page} — ${screen.name}`} /></section>
      <button className="catalog-button" type="button" onClick={() => { window.location.hash = '/catalog' }}>Ver todas as telas</button>
    </main>
  )
}

function Catalog({ screens }: { screens: Screen[] }) {
  return (
    <main className="catalog">
      <header className="catalog-header"><button type="button" onClick={() => { window.location.hash = '/' }}><ChevronLeft size={20} />Protótipo</button><h1>Telas do Figma</h1><span>{screens.length} telas</span></header>
      <div className="catalog-grid">
        {screens.map((screen) => (
          <button className="catalog-card" type="button" key={`${screen.page}-${screen.id}`} onClick={() => { window.location.hash = `/screen/${screen.src.split('/').pop()?.replace('.png', '')}` }}>
            <img src={screen.src} alt={screen.name} loading="lazy" /><span><small>{screen.page}</small><strong>{screen.name}</strong></span>
          </button>
        ))}
      </div>
    </main>
  )
}

function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/')
  const [screens, setScreens] = useState<Screen[]>([])
  useEffect(() => {
    const updateRoute = () => setRoute(window.location.hash.slice(1) || '/')
    window.addEventListener('hashchange', updateRoute)
    fetch('/screens/manifest.json').then((response) => response.json()).then((data) => setScreens(data.screens)).catch(() => setScreens([]))
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  if (route === '/catalog') return <Catalog screens={screens} />
  if (route.startsWith('/screen/')) {
    const slug = route.replace('/screen/', '')
    const screen = screens.find((item) => item.src.includes(slug))
    if (screen) return <ScreenView screen={screen} />
  }
  return <main className="app-shell"><SelectionScreen /></main>
}

export default App
