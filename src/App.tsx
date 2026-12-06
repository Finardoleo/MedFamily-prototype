import { useEffect } from 'react'
import { User, Users } from 'lucide-react'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import './App.css'
import { TODAY, initialState, navigate, useAppState, useRoute } from './data'
import type { AppState, Update } from './data'
import { AlarmScreen, DayScreen, TakeScreen } from './elderly'
import {
  AddMedicine, AddProfile, CaregiversScreen, ChooseProfile, ConnectPhone, InviteScreen, MedicineDetail, MedicinesScreen,
  NewTask, ProfileHome, ScheduleScreen, SlotForm, StockScreen, StockUpdate, TaskDetail, TasksScreen,
} from './caregiver'
import { Chevron, Header, IconTile, Phone, Screen } from './ui'

function Welcome({ update }: { update: Update }) {
  const choose = (role: AppState['role']) => {
    update((state) => ({ ...state, role }))
    navigate(role === 'elderly' ? '/idoso' : '/cuidador')
  }
  const reset = () => {
    update(() => initialState)
    navigate('/')
  }
  return (
    <Phone>
      <Screen>
        <Header title="MedFamily" subtitle="Cuide melhor, com a família. Como você vai usar o aplicativo?" />
        <div className="stack-10">
          <button className="card-row menu-row" type="button" onClick={() => choose('elderly')}>
            <IconTile size={56}><User size={25} /></IconTile><span className="row-text grow"><strong className="lg">Sou idoso</strong><small>Ver meus horários e tomar os remédios</small></span><Chevron />
          </button>
          <button className="card-row menu-row" type="button" onClick={() => choose('caregiver')}>
            <IconTile size={56}><Users size={25} /></IconTile><span className="row-text grow"><strong className="lg">Sou cuidador</strong><small>Gerenciar cronograma, estoque e tarefas</small></span><Chevron />
          </button>
        </div>
        <div className="grow" />
        <button className="text-link" type="button" onClick={reset}>Restaurar dados de exemplo</button>
      </Screen>
    </Phone>
  )
}

function Routes({ state, update }: { state: AppState; update: Update }) {
  const { path, params } = useRoute()
  const parts = path.split('/').filter(Boolean)
  const [area, page, id] = parts

  if (area === 'idoso') {
    if (!page) return <AlarmScreen state={state} />
    if (page === 'hoje') return <DayScreen state={state} day={TODAY} />
    if (page === 'ontem') return <DayScreen state={state} day={TODAY - 1} />
    if (page === 'tomar' && id) return <TakeScreen key={id} state={state} update={update} id={id} params={params} />
    if (page === 'remedio' && id) return <TakeScreen key={id} state={state} update={update} id={id} params={new URLSearchParams({ modo: 'ver', de: params.get('de') ?? 'hoje' })} />
  }

  if (area === 'cuidador') {
    if (!page) return <ChooseProfile state={state} update={update} />
    if (page === 'novo') return <AddProfile update={update} />
    if (page === 'conectar') return <ConnectPhone state={state} />
    if (page === 'perfil') return <ProfileHome state={state} update={update} />
    if (page === 'cronograma') return <ScheduleScreen state={state} />
    if (page === 'horario' && id) return <SlotForm key={id} state={state} update={update} id={id} />
    if (page === 'remedios' && id === 'novo') return <AddMedicine update={update} />
    if (page === 'remedios' && id) return <MedicineDetail key={id} state={state} update={update} id={id} />
    if (page === 'remedios') return <MedicinesScreen state={state} />
    if (page === 'cuidadores') return <CaregiversScreen state={state} update={update} />
    if (page === 'convidar') return <InviteScreen state={state} />
    if (page === 'tarefas' && id === 'nova') return <NewTask state={state} update={update} />
    if (page === 'tarefas' && id) return <TaskDetail state={state} update={update} id={id} />
    if (page === 'tarefas') return <TasksScreen state={state} />
    if (page === 'estoque' && id) return <StockUpdate key={`${id}-${params.get('tarefa')}`} state={state} update={update} id={id} params={params} />
    if (page === 'estoque') return <StockScreen state={state} />
  }

  return <Welcome update={update} />
}

function App() {
  const [state, setState] = useAppState()
  const update: Update = (change) => setState((current) => change(current))
  const { path } = useRoute()

  useEffect(() => {
    if (path.startsWith('/idoso') && state.role !== 'elderly') setState((current) => ({ ...current, role: 'elderly' }))
    if (path.startsWith('/cuidador') && state.role !== 'caregiver') setState((current) => ({ ...current, role: 'caregiver' }))
  }, [path, state.role, setState])

  return (
    <>
      <Routes state={state} update={update} />
      {path !== '/' && <button className="role-switch" type="button" onClick={() => navigate('/')}>Trocar perfil</button>}
    </>
  )
}

export default App
