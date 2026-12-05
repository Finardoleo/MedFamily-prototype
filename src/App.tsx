import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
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

function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const [submitted, setSubmitted] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <section className="phone auth-phone">
        <div className="auth-success">
          <span className="auth-mark">✓</span>
          <h1>{mode === 'login' ? 'Acesso confirmado' : 'Conta criada'}</h1>
          <p>{mode === 'login' ? 'Bem-vindo ao MedFamily.' : 'Seu perfil e dados foram registrados.'}</p>
          <button className="primary-button" type="button" onClick={() => { window.location.hash = '/' }}>Continuar</button>
        </div>
      </section>
    )
  }

  return (
    <section className="phone auth-phone">
      <header className="auth-header">
        <button type="button" onClick={() => { window.location.hash = '/' }}>←</button>
        <strong>{mode === 'login' ? 'Entrar' : 'Criar conta'}</strong>
        <span />
      </header>
      <form className="auth-form" onSubmit={submit}>
        <h1>{mode === 'login' ? 'Bem-vindo de volta' : 'Comece a cuidar'}</h1>
        <p>{mode === 'login' ? 'Acesse seus perfis e medicamentos.' : 'Informe seus dados para criar uma conta.'}</p>
        {mode === 'register' && <label>Seu nome<input required type="text" placeholder="Nome completo" /></label>}
        <label>E-mail<input required type="email" placeholder="nome@email.com" /></label>
        <label>Senha<input required type="password" minLength={6} placeholder="Mínimo 6 caracteres" /></label>
        {mode === 'register' && <label>Telefone do cuidador<input type="tel" placeholder="(51) 99999-9999" /></label>}
        <button className="primary-button" type="submit">{mode === 'login' ? 'Entrar' : 'Criar conta'}</button>
      </form>
      <button className="auth-switch" type="button" onClick={() => { window.location.hash = mode === 'login' ? '/register' : '/login' }}>
        {mode === 'login' ? 'Ainda não tem conta? Criar conta' : 'Já tem conta? Entrar'}
      </button>
    </section>
  )
}

function LateDosesScreen() {
  const [selected, setSelected] = useState<string[]>([])
  const toggle = (name: string) => setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])
  return (
    <section className="phone late-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Doses atrasadas</strong><span /></header>
      <div className="late-content"><h1>Qual remédio você tomou?</h1><p>Selecione todas as doses que já foram tomadas.</p>
        {['Amoxicilina · 500 mg','Pantoprazol · 40 mg','Bromoprida · 10 mg'].map((name) => (
          <label className="medicine-check" key={name}><input type="checkbox" checked={selected.includes(name)} onChange={() => toggle(name)} /><span>{name}</span></label>
        ))}
      </div>
      <footer className="actions"><button className="primary-button" type="button" disabled={!selected.length} onClick={() => { window.location.hash = '/completion' }}>Confirmar {selected.length ? `(${selected.length})` : ''}</button></footer>
    </section>
  )
}

function CompletionScreen() {
  return (
    <section className="phone completion-phone">
      <div className="auth-success"><span className="auth-mark">✓</span><h1>Doses registradas</h1><p>Os horários foram atualizados no cronograma.</p><button className="primary-button" type="button" onClick={() => { window.location.hash = '/' }}>Voltar ao início</button></div>
    </section>
  )
}

function MedicationScreen() {
  return (
    <section className="phone detail-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Amoxicilina</strong><button type="button" onClick={() => { window.location.hash = '/schedule' }}>Horários</button></header>
      <div className="medicine-hero"><span className="medicine-pill">500 mg</span></div>
      <div className="detail-content">
        <h1>Amoxicilina</h1>
        <p className="detail-subtitle">500 mg · Comprimido</p>
        <dl className="detail-list">
          <div><dt>Dose</dt><dd>1 comprimido · 500 mg</dd></div>
          <div><dt>Horários</dt><dd>08:00 · 13:30 · 20:00</dd></div>
          <div><dt>Instrução</dt><dd>Tomar conforme orientação médica.</dd></div>
        </dl>
      </div>
    </section>
  )
}

function SelectionScreen() {
  const openProfile = (name: string) => { window.location.hash = name === 'Pai' ? '/late-doses' : '/screen/cuidador-83-100' }
  return (
    <section className="phone" aria-label="MedFamily - Escolher idoso">
      <header className="status-bar">
        <time>8:00</time>
        <div className="device-status" aria-label="Status do dispositivo"><Signal size={18} strokeWidth={2.4} /><Wifi size={18} strokeWidth={2.4} /><BatteryFull size={25} strokeWidth={2.1} /></div>
      </header>
      <div className="content">
        <header className="page-header"><div className="title-row"><h1>De quem você vai cuidar?</h1><button className="account-button" type="button" onClick={() => { window.location.hash = '/login' }}>Entrar</button></div><p>Escolha um perfil para acompanhar</p></header>
        <div className="profiles">
          {caregivers.map((caregiver) => (
            <button className="profile-card" type="button" key={caregiver.name} onClick={() => openProfile(caregiver.name)}>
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

  if (route === '/login') return <main className="app-shell"><AuthScreen mode="login" /></main>
  if (route === '/register') return <main className="app-shell"><AuthScreen mode="register" /></main>
  if (route === '/med/amoxicilina') return <main className="app-shell"><MedicationScreen /></main>
  if (route === '/late-doses') return <main className="app-shell"><LateDosesScreen /></main>
  if (route === '/completion') return <main className="app-shell"><CompletionScreen /></main>
  if (route === '/catalog') return <Catalog screens={screens} />
  if (route.startsWith('/screen/')) {
    const slug = route.replace('/screen/', '')
    const screen = screens.find((item) => item.src.includes(slug))
    if (screen) return <ScreenView screen={screen} />
  }
  return <main className="app-shell"><SelectionScreen /></main>
}

export default App
