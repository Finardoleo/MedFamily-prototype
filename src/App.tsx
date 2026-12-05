import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  CalendarDays, ChevronLeft, ChevronRight, HelpCircle,
  Home, Package, Pill, Plus, Search, Settings, UserRound, Users,
  Check, Phone as PhoneIcon, MessageSquare, ClipboardList,
} from 'lucide-react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './App.css'

type Medication = {
  id: string
  name: string
  dose: string
  form: string
  stock: number
  times: string[]
  status: 'taken' | 'pending' | 'late'
}

type AppState = {
  role: 'elderly' | 'caregiver' | null
  selectedProfile: 'Mãe' | 'Pai'
  medications: Medication[]
  taskDone: boolean
}

const defaultState: AppState = {
  role: null,
  selectedProfile: 'Pai',
  taskDone: false,
  medications: [
    { id: 'amoxicilina', name: 'Amoxicilina', dose: '500 mg', form: 'Comprimido', stock: 12, times: ['08:00', '13:30', '20:00'], status: 'pending' },
    { id: 'pantoprazol', name: 'Pantoprazol', dose: '40 mg', form: 'Comprimido', stock: 8, times: ['18:00'], status: 'late' },
    { id: 'bromoprida', name: 'Bromoprida', dose: '10 mg', form: 'Comprimido', stock: 32, times: ['12:00'], status: 'taken' },
  ],
}

function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem('medfamily-app-state')
      return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState
    } catch {
      return defaultState
    }
  })

  useEffect(() => {
    localStorage.setItem('medfamily-app-state', JSON.stringify(state))
  }, [state])

  return [state, setState] as const
}

function navigate(path: string) {
  window.location.hash = path
}

function useRoute() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/welcome')
  useEffect(() => {
    const update = () => setRoute(window.location.hash.slice(1) || '/welcome')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

function Phone({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className="app-shell"><section className={`phone ${className}`}>{children}</section></main>
}

function StatusBar({ title, back }: { title: string; back?: string }) {
  return (
    <header className="status-bar">
      {back ? <button className="icon-back" type="button" onClick={() => navigate(back)} aria-label="Voltar"><ChevronLeft size={22} /></button> : <span />}
      <strong>{title}</strong>
      <button className="icon-button" type="button" onClick={() => navigate('/help')} aria-label="Ajuda"><HelpCircle size={20} /></button>
    </header>
  )
}

function BottomNav({ active }: { active: 'inicio' | 'remedios' | 'tarefas' | 'estoque' | 'perfil' }) {
  const items = [
    { id: 'inicio', label: 'Início', icon: Home, path: '/caregiver' },
    { id: 'remedios', label: 'Remédios', icon: Pill, path: '/caregiver/medicines' },
    { id: 'tarefas', label: 'Tarefas', icon: ClipboardList, path: '/caregiver/tasks' },
    { id: 'estoque', label: 'Estoque', icon: Package, path: '/caregiver/stock' },
  ] as const
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {items.map((item) => {
        const Icon = item.icon
        return <button key={item.id} type="button" className={active === item.id ? 'active' : ''} onClick={() => navigate(item.path)}><Icon size={21} /><span>{item.label}</span></button>
      })}
    </nav>
  )
}

function Welcome({ setState }: { setState: (value: AppState) => void }) {
  return (
    <Phone className="welcome-phone">
      <div className="welcome-brand"><div className="brand-mark"><Pill size={28} /></div><h1>MedFamily</h1><p>Cuide melhor, com a família.</p></div>
      <div className="welcome-options">
        <h2>Como você vai usar?</h2>
        <button type="button" onClick={() => setState({ ...defaultState, role: 'elderly', selectedProfile: 'Pai' })}><span className="option-icon"><UserRound /></span><span><strong>Sou idoso</strong><small>Ver meus horários e medicamentos</small></span><ChevronRight /></button>
        <button type="button" onClick={() => setState({ ...defaultState, role: 'caregiver', selectedProfile: 'Pai' })}><span className="option-icon"><Users /></span><span><strong>Sou cuidador</strong><small>Gerenciar a família e o estoque</small></span><ChevronRight /></button>
      </div>
    </Phone>
  )
}

function ElderlyHome({ state }: { state: AppState }) {
  const pending = state.medications.filter((item) => item.status !== 'taken').length
  return (
    <Phone className="elderly-home">
      <StatusBar title="MedFamily" />
      <div className="elderly-scroll">
        <header className="elderly-greeting"><div><p>Bom dia</p><h1>Seu pai</h1></div><button type="button" onClick={() => navigate('/elderly/profile')}><UserRound /></button></header>
        <section className="day-summary"><CalendarDays size={22} /><div><strong>Sexta-feira, 16</strong><p>{pending === 0 ? 'Todas as doses concluídas' : `${pending} doses pendentes hoje`}</p></div></section>
        <h2 className="section-title">Próximos medicamentos</h2>
        <div className="dose-list">
          {state.medications.map((medicine) => (
            <button className={`dose-card ${medicine.status}`} key={medicine.id} type="button" onClick={() => navigate(`/elderly/medicine/${medicine.id}`)}>
              <span className="dose-time"><strong>{medicine.times[0]}</strong><small>{medicine.status === 'late' ? 'Atrasado' : medicine.status === 'taken' ? 'Tomado' : 'Hoje'}</small></span>
              <span className="dose-info"><strong>{medicine.name}</strong><small>{medicine.dose} · {medicine.form}</small></span>
              <span className="dose-action">{medicine.status === 'taken' ? <Check /> : <ChevronRight />}</span>
            </button>
          ))}
        </div>
        <button className="late-action" type="button" onClick={() => navigate('/elderly/late')}>Registrar uma dose atrasada</button>
        <button className="caregiver-mini" type="button" onClick={() => navigate('/elderly/caregiver')}><span className="avatar-small">MS</span><span><strong>Maria Silva</strong><small>Cuidadora</small></span><PhoneIcon size={20} /></button>
      </div>
      <nav className="elderly-nav"><button className="active" type="button" onClick={() => navigate('/elderly')}><Home /><span>Hoje</span></button><button type="button" onClick={() => navigate('/elderly/schedule')}><CalendarDays /><span>Cronograma</span></button><button type="button" onClick={() => navigate('/elderly/help')}><HelpCircle /><span>Ajuda</span></button></nav>
    </Phone>
  )
}

function ElderlyMedicine({ state, setState, id }: { state: AppState; setState: (value: AppState) => void; id: string }) {
  const medicine = state.medications.find((item) => item.id === id)
  const [confirmed, setConfirmed] = useState(false)
  if (!medicine) return <Phone><StatusBar title="Remédio" back="/elderly" /><div className="empty-state">Remédio não encontrado.</div></Phone>

  const confirm = () => {
    setState({ ...state, medications: state.medications.map((item) => item.id === id ? { ...item, status: 'taken', stock: Math.max(0, item.stock - 1) } : item) })
    setConfirmed(true)
  }

  return (
    <Phone>
      <StatusBar title={medicine.name} back="/elderly" />
      {confirmed ? <div className="success-screen"><span className="success-mark"><Check /></span><h1>Dose registrada</h1><p>{medicine.name} foi marcado como tomado.</p><button className="primary-button" type="button" onClick={() => navigate('/elderly')}>Voltar para hoje</button></div> : <div className="take-content"><div className="medicine-visual"><Pill size={44} /><span>{medicine.dose}</span></div><h1>{medicine.name}</h1><p>{medicine.dose} · {medicine.form}</p><section className="instruction-box"><strong>Como tomar</strong><p>Tomar 1 {medicine.form.toLowerCase()} às {medicine.times[0]}.</p></section><button className="primary-button" type="button" onClick={confirm}>Marquei que tomei</button></div>}
    </Phone>
  )
}

function ElderlySchedule({ state }: { state: AppState }) {
  return <Phone><StatusBar title="Cronograma" back="/elderly" /><div className="simple-content"><h1>Hoje, sexta-feira</h1>{state.medications.map((item) => <div className="schedule-row" key={item.id}><span>{item.times[0]}</span><div><strong>{item.name}</strong><small>{item.dose} · {item.form}</small></div><b className={item.status}>{item.status === 'taken' ? 'Tomado' : item.status === 'late' ? 'Atrasado' : 'Pendente'}</b></div>)}</div></Phone>
}

function LateDoses({ state, setState }: { state: AppState; setState: (value: AppState) => void }) {
  const [selected, setSelected] = useState<string[]>([])
  const [approved] = useState(localStorage.getItem('late-dose-approved') === 'true')
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const confirm = () => {
    setState({ ...state, medications: state.medications.map((item) => selected.includes(item.id) ? { ...item, status: 'taken', stock: Math.max(0, item.stock - 1) } : item) })
    navigate('/elderly/confirmed')
  }
  return <Phone><StatusBar title="Doses atrasadas" back="/elderly" /><div className="simple-content"><h1>O que você tomou?</h1><p>Selecione todos os medicamentos registrados como atrasados.</p>{state.medications.map((item) => <label className="check-row" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} /><span><strong>{item.name}</strong><small>{item.dose} · {item.form}</small></span></label>)}<button className="secondary-button" type="button" onClick={() => navigate('/elderly/caregiver')}>Solicitar aprovação ao cuidador</button></div><footer className="bottom-action"><button className="primary-button" type="button" disabled={!selected.length || !approved} onClick={confirm}>{approved ? 'Confirmar doses' : 'Aguardando aprovação'}</button></footer></Phone>
}

function CaregiverContact() {
  const [message, setMessage] = useState('')
  const approve = () => { localStorage.setItem('late-dose-approved', 'true'); setMessage('A aprovação foi registrada para esta dose.') }
  return <Phone><StatusBar title="Cuidador" back="/elderly" /><div className="simple-content"><div className="caregiver-profile"><span>MS</span><div><h1>Maria Silva</h1><p>Cuidadora cadastrada</p></div></div><button className="contact-row" type="button" onClick={() => setMessage('Uma mensagem foi aberta para Maria Silva.')}><MessageSquare />Enviar mensagem</button><button className="contact-row" type="button" onClick={() => setMessage('Ligação preparada para (51) 99999-9999.')}><PhoneIcon />Fazer ligação</button><button className="secondary-button" type="button" onClick={approve}>Registrar aprovação da dose</button>{message && <p className="feedback" role="status"><Check /> {message}</p>}</div></Phone>
}

function CaregiverDashboard({ state }: { state: AppState }) {
  const pending = state.medications.filter((item) => item.status !== 'taken').length
  return <Phone><StatusBar title="Perfil do idoso" /><div className="caregiver-scroll"><header className="caregiver-greeting"><div><p>Olá, Maria</p><h1>Pai</h1></div><button type="button" onClick={() => navigate('/caregiver/profile')}><UserRound /></button></header><section className="status-card"><span><strong>{pending}</strong><small>doses pendentes</small></span><div><b>Hoje</b><p>{pending ? 'Há doses que precisam de atenção.' : 'Tudo em dia.'}</p></div></section><h2 className="section-title">Ações rápidas</h2><div className="quick-grid"><button type="button" onClick={() => navigate('/caregiver/schedule')}><CalendarDays /><span>Cronograma</span></button><button type="button" onClick={() => navigate('/caregiver/medicines')}><Pill /><span>Remédios</span></button><button type="button" onClick={() => navigate('/caregiver/stock')}><Package /><span>Estoque</span></button><button type="button" onClick={() => navigate('/caregiver/tasks')}><ClipboardList /><span>Tarefas</span></button></div><h2 className="section-title">Medicamentos de hoje</h2>{state.medications.map((item) => <button className="medicine-row" type="button" key={item.id} onClick={() => navigate(`/caregiver/medicine/${item.id}`)}><span className="medicine-dot"><Pill /></span><span><strong>{item.name}</strong><small>{item.times.join(' · ')}</small></span><b className={item.status}>{item.status === 'taken' ? 'Tomado' : item.status === 'late' ? 'Atrasado' : 'Pendente'}</b></button>)}</div><BottomNav active="inicio" /></Phone>
}

function ScheduleScreen({ state, setState }: { state: AppState; setState: (value: AppState) => void }) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [time, setTime] = useState('')
  const openEditor = (id: string, currentTime: string) => { setEditingId(id); setTime(currentTime) }
  const saveTime = () => {
    if (!editingId || !time) return
    setState({ ...state, medications: state.medications.map((item) => item.id === editingId ? { ...item, times: [time] } : item) })
    setEditingId(null)
  }
  return <Phone><StatusBar title="Cronograma" back="/caregiver" /><div className="simple-content caregiver-scroll"><h1>Horários de hoje</h1>{state.medications.map((item) => <div className="schedule-row" key={item.id}><span>{item.times[0]}</span><div><strong>{item.name}</strong><small>{item.dose}</small></div><button type="button" onClick={() => openEditor(item.id, item.times[0])}><Settings size={18} /></button></div>)}</div>{editingId && <div className="time-editor"><label>Horário<input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label><button type="button" onClick={saveTime}>Salvar horário</button><button type="button" onClick={() => setEditingId(null)}>×</button></div>}<BottomNav active="inicio" /></Phone>
}

function MedicinesScreen({ state }: { state: AppState }) {
  return <Phone><StatusBar title="Remédios" back="/caregiver" /><div className="simple-content caregiver-scroll"><div className="search-row"><Search /><input placeholder="Buscar remédio" /></div>{state.medications.map((item) => <button className="medicine-row" type="button" key={item.id} onClick={() => navigate(`/caregiver/medicine/${item.id}`)}><span className="medicine-dot"><Pill /></span><span><strong>{item.name}</strong><small>{item.dose} · {item.form}</small></span><ChevronRight /></button>)}<button className="primary-button add-med" type="button" onClick={() => navigate('/caregiver/medicine/new')}><Plus /> Adicionar remédio</button></div><BottomNav active="remedios" /></Phone>
}

function MedicineDetail({ state, setState, id }: { state: AppState; setState: (value: AppState) => void; id: string }) {
  const existing = state.medications.find((item) => item.id === id)
  const [name, setName] = useState(existing?.name || '')
  const [dose, setDose] = useState(existing?.dose || '')
  const [saved, setSaved] = useState(false)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (id === 'new') {
      setState({ ...state, medications: [...state.medications, { id: `med-${Date.now()}`, name: name || 'Novo remédio', dose: dose || 'Não informado', form: 'Comprimido', stock: 0, times: ['08:00'], status: 'pending' }] })
    } else {
      setState({ ...state, medications: state.medications.map((item) => item.id === id ? { ...item, name, dose } : item) })
    }
    setSaved(true)
  }
  return <Phone><StatusBar title={existing?.name || 'Adicionar remédio'} back="/caregiver/medicines" /><form className="form-content caregiver-scroll" onSubmit={save}><label>Nome do remédio<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Dose<input value={dose} onChange={(event) => setDose(event.target.value)} required /></label><label>Horários<input value={existing?.times.join(', ') || '08:00'} readOnly /></label><button className="primary-button" type="submit">Salvar remédio</button>{saved && <p className="feedback" role="status"><Check /> Alterações salvas.</p>}</form></Phone>
}

function StockScreen({ state, setState }: { state: AppState; setState: (value: AppState) => void }) {
  const updateStock = (id: string, stock: number) => setState({ ...state, medications: state.medications.map((item) => item.id === id ? { ...item, stock: Math.max(0, stock) } : item) })
  return <Phone><StatusBar title="Estoque" back="/caregiver" /><div className="simple-content caregiver-scroll"><h1>Estoque de medicamentos</h1>{state.medications.map((item) => <div className="stock-row" key={item.id}><div><strong>{item.name}</strong><small className={item.stock <= 10 ? 'low' : ''}>{item.stock <= 10 ? 'Estoque baixo' : 'Estoque suficiente'} · {item.stock} doses</small></div><div className="quantity"><button type="button" onClick={() => updateStock(item.id, item.stock - 1)}>−</button><strong>{item.stock}</strong><button type="button" onClick={() => updateStock(item.id, item.stock + 1)}>+</button></div></div>)}</div><BottomNav active="estoque" /></Phone>
}

function TasksScreen({ state, setState }: { state: AppState; setState: (value: AppState) => void }) {
  const lowStock = state.medications.filter((item) => item.stock <= 10)
  const complete = () => setState({ ...state, taskDone: true })
  return <Phone><StatusBar title="Tarefas" back="/caregiver" /><div className="simple-content caregiver-scroll"><h1>Tarefas da família</h1><article className="task-detail"><div className="task-title"><span><strong>Comprar remédios</strong><small>{state.taskDone ? 'Concluída' : 'Em progresso · Você'}</small></span><b className={state.taskDone ? 'done' : 'pending'}>{state.taskDone ? 'Pronta' : 'Pendente'}</b></div><h2>Lista de compras</h2>{lowStock.map((item) => <p key={item.id}>{item.name} · {item.stock} doses restantes</p>)}</article>{state.taskDone && <p className="feedback" role="status"><Check /> Tarefa concluída para todos os cuidadores.</p>}</div><footer className="bottom-action"><button className="primary-button" type="button" disabled={state.taskDone} onClick={complete}>{state.taskDone ? 'Tarefa concluída' : 'Marcar como pronta'}</button></footer><BottomNav active="tarefas" /></Phone>
}

function HelpScreen() {
  return <Phone><StatusBar title="Ajuda" back="/welcome" /><div className="simple-content"><h1>Como usar o MedFamily</h1><details open><summary>Registrar uma dose</summary><p>Abra o medicamento, leia a instrução e toque em “Marquei que tomei”.</p></details><details><summary>Atualizar o estoque</summary><p>Entre em Estoque e use − ou + para ajustar cada quantidade.</p></details><details><summary>Dose atrasada</summary><p>Selecione as doses tomadas e solicite a aprovação do cuidador quando necessário.</p></details><button className="secondary-button" type="button" onClick={() => navigate('/welcome')}>Trocar perfil</button></div></Phone>
}

function ConfirmedScreen() {
  return <Phone><StatusBar title="Registro concluído" back="/elderly" /><div className="success-screen"><span className="success-mark"><Check /></span><h1>Doses registradas</h1><p>Os horários foram atualizados.</p><button className="primary-button" type="button" onClick={() => navigate('/elderly')}>Voltar ao início</button></div></Phone>
}

function ProfileScreen({ state, setState }: { state: AppState; setState: (value: AppState) => void }) {
  return <Phone><StatusBar title="Perfil do idoso" back={state.role === 'elderly' ? '/elderly' : '/caregiver'} /><div className="simple-content"><div className="caregiver-profile"><span>Pai</span><div><h1>Pai</h1><p>Dados do idoso</p></div></div><section className="profile-info"><p><strong>Cuidadora</strong><span>Maria Silva</span></p><p><strong>Telefone</strong><span>(51) 99999-9999</span></p></section><button className="secondary-button danger" type="button" onClick={() => setState(defaultState)}>Sair deste perfil</button></div></Phone>
}

function App() {
  const [state, setState] = useAppState()
  const route = useRoute()

  useEffect(() => {
    if (state.role && route === '/welcome') navigate(state.role === 'elderly' ? '/elderly' : '/caregiver')
    if (!state.role && route !== '/welcome' && route !== '/') navigate('/welcome')
  }, [state.role, route])

  if (route === '/welcome' || route === '/') return <Welcome setState={(value) => { setState(value); navigate(value.role === 'elderly' ? '/elderly' : '/caregiver') }} />
  if (route === '/help' || route === '/elderly/help') return <HelpScreen />
  if (route === '/elderly/profile' || route === '/caregiver/profile') return <ProfileScreen state={state} setState={setState} />
  if (route === '/elderly') return <ElderlyHome state={state} />
  if (route === '/elderly/schedule') return <ElderlySchedule state={state} />
  if (route === '/elderly/late') return <LateDoses state={state} setState={setState} />
  if (route === '/elderly/caregiver') return <CaregiverContact />
  if (route === '/elderly/confirmed') return <ConfirmedScreen />
  if (route.startsWith('/elderly/medicine/')) return <ElderlyMedicine state={state} setState={setState} id={route.split('/').pop() || ''} />
  if (route === '/caregiver') return <CaregiverDashboard state={state} />
  if (route === '/caregiver/schedule') return <ScheduleScreen state={state} setState={setState} />
  if (route === '/caregiver/medicines') return <MedicinesScreen state={state} />
  if (route.startsWith('/caregiver/medicine/')) return <MedicineDetail state={state} setState={setState} id={route.split('/').pop() || ''} />
  if (route === '/caregiver/stock') return <StockScreen state={state} setState={setState} />
  if (route === '/caregiver/tasks') return <TasksScreen state={state} setState={setState} />
  return <Welcome setState={(value) => { setState(value); navigate(value.role === 'elderly' ? '/elderly' : '/caregiver') }} />
}

export default App
