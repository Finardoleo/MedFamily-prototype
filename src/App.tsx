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
  const approved = localStorage.getItem('late-dose-approved') === 'true'
  const toggle = (name: string) => setSelected((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])
  return (
    <section className="phone late-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Doses atrasadas</strong><span /></header>
      <div className="late-content"><h1>Qual remédio você tomou?</h1><p>Selecione todas as doses que já foram tomadas.</p><button className="contact-link" type="button" onClick={() => { window.location.hash = '/contact' }}>Verificar com cuidador</button>
        {['Amoxicilina · 500 mg','Pantoprazol · 40 mg','Bromoprida · 10 mg'].map((name) => (
          <label className="medicine-check" key={name}><input type="checkbox" checked={selected.includes(name)} onChange={() => toggle(name)} /><span>{name}</span></label>
        ))}
      </div>
      <footer className="actions"><button className="primary-button" type="button" disabled={!selected.length || !approved} onClick={() => { window.location.hash = '/completion' }}>{approved ? `Confirmar ${selected.length ? `(${selected.length})` : ''}` : 'Aguardando aprovação'}</button></footer>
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

function ApprovalScreen() {
  const [approved, setApproved] = useState(false)
  const approve = () => { setApproved(true); localStorage.setItem('late-dose-approved','true') }
  return (
    <section className="phone approval-phone"><header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/contact' }}>←</button><strong>Aprovação</strong><span /></header><div className="approval-content"><h1>{approved ? 'Dose autorizada' : 'Aguardando cuidador'}</h1><p>{approved ? 'Maria aprovou o registro desta dose atrasada.' : 'Solicitação enviada para Maria Silva.'}</p>{!approved && <button className="primary-button" type="button" onClick={approve}>Simular aprovação do cuidador</button>}</div></section>
  )
}

function ContactScreen() {
  const [notice, setNotice] = useState('')
  return (
    <section className="phone contact-phone"><header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/late-doses' }}>←</button><strong>Contatar cuidador</strong><span /></header><div className="contact-content"><h1>Maria Silva</h1><p>Cuidadora cadastrada · (51) 99999-9999</p><button className="contact-option" type="button" onClick={() => setNotice('Mensagem preparada para Maria. Você será direcionado ao aplicativo de mensagens.')}>Enviar mensagem</button><button className="contact-option" type="button" onClick={() => setNotice('Ligação iniciada para (51) 99999-9999.')}>Fazer ligação</button>    {notice && <p className="inline-success" role="status">✓ {notice}</p>}<button className="primary-button approval-link" type="button" onClick={() => { window.location.hash = '/approval' }}>Solicitar aprovação da dose</button></div></section>  )
}

function HelpScreen() {
  const sections = [
    ['Como registrar uma dose','Abra o remédio ou a lista de atrasados, selecione o que foi tomado e confirme.'],
    ['Como atualizar o estoque','Use Atualizar estoque e informe a quantidade disponível.'],
    ['Como adicionar um cuidador','Abra Cuidadores e use Convidar cuidador.'],
  ]
  return (
    <section className="phone help-phone"><header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Ajuda</strong><span /></header><div className="help-content"><h1>Como usar o MedFamily</h1>{sections.map(([title,text]) => <details key={title}><summary>{title}</summary><p>{text}</p></details>)}</div></section>
  )
}

function PdfScreen() {
  const [generated, setGenerated] = useState(false)
  return (
    <section className="phone pdf-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Remédios</strong><span /></header>
      <div className="pdf-content"><h1>Lista de medicamentos</h1><p>Amoxicilina · Pantoprazol · Bromoprida</p>{generated && <p className="inline-success" role="status">✓ PDF gerado e pronto para compartilhar.</p>}</div>
      <footer className="actions"><button className="primary-button" type="button" onClick={() => setGenerated(true)}>{generated ? 'Gerar novamente' : 'Gerar PDF com a lista'}</button></footer>
    </section>
  )
}

function TasksScreen() {
  const [done, setDone] = useState(false)
  return (
    <section className="phone tasks-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Tarefas</strong><span /></header>
      <div className="tasks-content"><article className="task-card"><div><strong>Comprar remédios</strong><p>{done ? 'Concluída · agora' : 'Em progresso · Você'}</p></div><span className="task-badge">{done ? 'Concluída' : '2 pendentes'}</span></article><div className="purchase-list"><h2>Lista baseada no estoque</h2><p>Metformina · 0 doses</p><p>Sinvastatina · 0 doses</p></div>{done && <p className="inline-success" role="status">✓ Tarefa concluída e visível para todos os cuidadores.</p>}</div>
      <footer className="actions"><button className="primary-button" type="button" onClick={() => setDone(true)}>{done ? 'Tarefa concluída' : 'Marcar como pronta'}</button></footer>
    </section>
  )
}

function StockScreen() {
  const [stocks, setStocks] = useState([
    { name: 'Amoxicilina', doses: 12, section: 'Acabando' },
    { name: 'Pantoprazol', doses: 8, section: 'Acabando' },
    { name: 'Metformina', doses: 0, section: 'Acabando' },
    { name: 'Sinvastatina', doses: 0, section: 'Acabando' },
    { name: 'Bromoprida', doses: 32, section: 'Outros' },
  ])
  const update = (name: string, amount: number) => setStocks((current) => current.map((item) => item.name === name ? { ...item, doses: Math.max(0, amount), section: amount <= 10 ? 'Acabando' : 'Outros' } : item))
  const sections = ['Acabando', 'Outros'].map((section) => ({ section, items: stocks.filter((item) => item.section === section) }))
  return (
    <section className="phone stock-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Estoque</strong><button type="button" onClick={() => { window.location.hash = '/stock-update' }}>Atualizar</button></header>
      <div className="stock-content">
        {sections.map(({ section, items }) => (
          <section className="stock-section" key={section}><h2>{section} <span>{items.length} remédios</span></h2>
            {items.map((item) => <article className="stock-item" key={item.name}><div><strong>{item.name}</strong><small>{item.doses} doses</small></div><button type="button" onClick={() => update(item.name, item.doses + 20)}>+20</button></article>)}
          </section>
        ))}
      </div>
    </section>
  )
}

function StockUpdateScreen() {
  const [amount, setAmount] = useState(20)
  const [saved, setSaved] = useState(false)
  return (
    <section className="phone stock-update-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/stock' }}>←</button><strong>Atualizar estoque</strong><span /></header>
      <div className="stock-update-content"><p>Adicionar doses</p><div className="quantity-control"><button type="button" onClick={() => setAmount((value) => Math.max(0, value - 1))}>−</button><input aria-label="Quantidade de doses" type="number" min="0" value={amount} onChange={(event) => setAmount(Math.max(0, Number(event.target.value)))} /><button type="button" onClick={() => setAmount((value) => value + 1)}>+</button></div><button className="primary-button" type="button" onClick={() => setSaved(true)}>Salvar estoque</button>{saved && <p className="inline-success" role="status">✓ Estoque atualizado para {amount} doses</p>}</div>
    </section>
  )
}

function BromoprideScreen() {
  return (
    <section className="phone detail-phone"><header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Bromoprida</strong><span /></header><div className="medicine-hero"><span className="medicine-pill">10 mg</span></div><div className="detail-content"><h1>Bromoprida</h1><p className="edit-note">Campos editáveis: nome, descrição, dose e caixa</p><p className="detail-subtitle">10 mg · Comprimido</p><dl className="detail-list"><div><dt>Dose</dt><dd>1 comprimido · 10 mg</dd></div><div><dt>Horários</dt><dd>Conforme prescrição médica</dd></div></dl></div></section>
  )
}

function MedicationScreen() {
  return (
    <section className="phone detail-phone">
      <header className="detail-header"><button type="button" onClick={() => { window.location.hash = '/' }}>←</button><strong>Amoxicilina</strong><button type="button" onClick={() => { window.location.hash = '/schedule' }}>Horários</button></header>
      <div className="medicine-hero"><span className="medicine-pill">500 mg</span></div>
      <div className="detail-content">
        <h1>Amoxicilina</h1><p className="edit-note">Campos editáveis: nome, descrição, dose e caixa</p>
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
        <header className="page-header"><div className="title-row"><h1>De quem você vai cuidar?</h1><div className="header-actions"><button className="account-button" type="button" onClick={() => { window.location.hash = '/help' }}>Ajuda</button><button className="account-button" type="button" onClick={() => { window.location.hash = '/login' }}>Entrar</button></div></div><p>Escolha um perfil para acompanhar</p></header>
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
  if (route === '/med/bromoprida') return <main className="app-shell"><BromoprideScreen /></main>
  if (route === '/stock') return <main className="app-shell"><StockScreen /></main>
  if (route === '/tasks') return <main className="app-shell"><TasksScreen /></main>
  if (route === '/pdf') return <main className="app-shell"><PdfScreen /></main>
  if (route === '/help') return <main className="app-shell"><HelpScreen /></main>
  if (route === '/contact') return <main className="app-shell"><ContactScreen /></main>
  if (route === '/approval') return <main className="app-shell"><ApprovalScreen /></main>
  if (route === '/stock-update') return <main className="app-shell"><StockUpdateScreen /></main>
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
