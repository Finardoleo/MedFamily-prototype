import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import {
  Cake, Calendar, Camera, Check, ChevronDown, Clipboard, ClipboardList, Clock, Copy, Link, MapPin, Minus,
  Package, Pencil, Phone as PhoneIcon, Pill, Plus, ShoppingCart, Smartphone, Stethoscope, Trash2, User, Users,
} from 'lucide-react'
import {
  DAY_LETTERS, DAY_NAMES, NOW, TODAY, WEEK_DATES, buildDay, clock, currentProfile, daysLeft, daysSummary,
  findMed, missedToday, navigate, plural, readImage, toast, uid,
} from './data'
import type { AppState, Form, Medicine, Task, TaskType, Update } from './data'
import {
  BackButton, Button, Checkbox, Chevron, Chip, ConfirmSheet, Header, IconTile, MedThumb, Phone, QrCode, Screen,
  SectionHeading, Sheet, TimeSlot, WeekCalendar,
} from './ui'

type Props = { state: AppState; update: Update }

function profileStatus(state: AppState, profileId: string) {
  const profile = state.profiles.find((item) => item.id === profileId)
  if (profile?.demo) return { summary: profile.demo.summary, chip: <Chip>Em dia</Chip> }
  const missed = missedToday(state)
  if (missed.length) {
    return {
      summary: `${plural(missed.length, 'dose atrasada', 'doses atrasadas')} às ${missed[0].time}`,
      chip: <Chip tone="red">{plural(missed.length, 'atrasada', 'atrasadas')}</Chip>,
    }
  }
  const entries = buildDay(state, TODAY).filter((day) => day.past).flatMap((day) => day.entries)
  return { summary: `${entries.filter((entry) => entry.status === 'taken').length} de ${entries.length} doses tomadas hoje`, chip: <Chip>Em dia</Chip> }
}

function Avatar({ photo, size = 56 }: { photo?: string; size?: number }) {
  return photo ? <img className="avatar" src={photo} alt="" style={{ width: size, height: size }} /> : <IconTile size={size} round><User size={Math.round(size * 0.4)} /></IconTile>
}

function ImagePicker({ onPick, label }: { onPick: (image: string) => void; label: string }) {
  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) onPick(await readImage(file))
  }
  return <label className="edit-badge" aria-label={label}><Pencil size={16} /><input type="file" accept="image/*" onChange={pick} hidden /></label>
}

/* 1. Escolher idoso */

export function ChooseProfile({ state, update }: Props) {
  const open = (id: string) => {
    update((current) => ({ ...current, activeProfile: id }))
    navigate('/cuidador/perfil')
  }
  return (
    <Phone>
      <Screen>
        <Header title="De quem você vai cuidar?" subtitle="Escolha um perfil para acompanhar" />
        <div className="stack-10">
          {state.profiles.map((profile) => {
            const status = profileStatus(state, profile.id)
            return (
              <button className="card-row profile-card" type="button" key={profile.id} onClick={() => open(profile.id)}>
                <Avatar photo={profile.photo} />
                <span className="row-text grow"><strong className="lg">{profile.name}</strong><small>{status.summary}</small>{status.chip}</span>
                <Chevron />
              </button>
            )
          })}
        </div>
        <Button onClick={() => navigate('/cuidador/novo')}>+ Adicionar</Button>
      </Screen>
    </Phone>
  )
}

/* 1.1 Adicionar idoso */

export function AddProfile({ update }: { update: Update }) {
  const [photo, setPhoto] = useState('')
  const [form, setForm] = useState({ fullName: '', age: '', address: '', phone: '' })
  const set = (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: event.target.value })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const first = form.fullName.trim().split(' ')[0]
    const id = uid('perfil')
    update((current) => ({
      ...current,
      activeProfile: id,
      profiles: [...current.profiles, { id, name: first, of: `de ${first}`, fullName: form.fullName.trim(), age: form.age.replace(/\D/g, ''), address: form.address, phone: form.phone, photo: photo || undefined }],
    }))
    navigate('/cuidador/conectar')
  }
  const fields = [
    { field: 'fullName', label: 'Nome', icon: <User size={18} />, placeholder: 'José da Silva', type: 'text' },
    { field: 'age', label: 'Idade', icon: <Cake size={18} />, placeholder: '78 anos', type: 'text' },
    { field: 'address', label: 'Endereço', icon: <MapPin size={18} />, placeholder: 'Rua das Flores, 123 · Centro', type: 'text' },
    { field: 'phone', label: 'Telefone', icon: <PhoneIcon size={18} />, placeholder: '(11) 98765-4321', type: 'tel' },
  ] as const

  return (
    <Phone>
      <form className="form-screen" onSubmit={submit}>
        <Screen footer={<Button type="submit">Continuar</Button>}>
          <Header back="/cuidador" title="Adicionar idoso" subtitle="Preencha os dados de quem você vai cuidar" />
          <label className="photo-picker">
            <span className="photo-circle">{photo ? <img src={photo} alt="" /> : <User size={40} />}<span className="camera-badge"><Camera size={14} /></span></span>
            <strong>Adicionar foto</strong>
            <input type="file" accept="image/*" hidden onChange={async (event) => { const file = event.target.files?.[0]; if (file) setPhoto(await readImage(file)) }} />
          </label>
          {fields.map((item) => (
            <label className="field" key={item.field}>
              <span>{item.label}</span>
              <span className="input-box">{item.icon}<input type={item.type} value={form[item.field]} onChange={set(item.field)} placeholder={item.placeholder} required={item.field === 'fullName'} /></span>
            </label>
          ))}
        </Screen>
      </form>
    </Phone>
  )
}

/* 1.2 Conectar celular do idoso */

export function ConnectPhone({ state }: { state: AppState }) {
  const profile = currentProfile(state)
  const first = profile.fullName.split(' ')[0] || profile.name
  const link = `medfamily.app/conectar/${first.slice(0, 1).toUpperCase()}S-4821`
  return (
    <Phone>
      <Screen footer={<Button onClick={() => navigate('/cuidador')}>Concluir</Button>}>
        <Header back="/cuidador/novo" title="Conectar celular" subtitle={`No celular do ${first}, abra o MedFamily e escaneie este código`} />
        <section className="card qr-card">
          <Chip tone="yellow"><span className="dot" />Aguardando conexão</Chip>
          <QrCode value={link} />
          <p className="muted-line"><Smartphone size={16} />Código válido por 24 horas</p>
        </section>
        <section className="stack-14">
          <SectionHeading title="Ou envie o link" />
          <p className="muted">Mande por mensagem para o celular do {first} e toque no link lá.</p>
          <CopyLink link={link} />
        </section>
      </Screen>
    </Phone>
  )
}

function CopyLink({ link, button = true }: { link: string; button?: boolean }) {
  return (
    <div className="card link-card">
      <Link size={18} /><strong>{link}</strong>
      {button && <button className="round-icon" type="button" onClick={() => copy(link)} aria-label="Copiar link"><Copy size={18} /></button>}
    </div>
  )
}

function copy(text: string) {
  navigator.clipboard?.writeText(text).catch(() => undefined)
  toast('Link copiado.')
}

/* 2. Perfil do idoso */

export function ProfileHome({ state, update }: Props) {
  const profile = currentProfile(state)
  const [confirm, setConfirm] = useState(false)
  const empty = state.medicines.filter((med) => med.stock === 0).length
  const pending = state.tasks.filter((task) => task.status === 'pending').length
  const items = [
    { label: 'Cronograma', icon: <Calendar size={22} />, path: '/cuidador/cronograma' },
    { label: 'Remédios', icon: <Pill size={22} />, path: '/cuidador/remedios' },
    { label: 'Estoque', icon: <Package size={22} />, path: '/cuidador/estoque', chip: empty > 0 && <Chip tone="red">{empty} {empty === 1 ? 'acabou' : 'acabaram'}</Chip> },
    { label: 'Tarefas', icon: <ClipboardList size={22} />, path: '/cuidador/tarefas', chip: pending > 0 && <Chip>{plural(pending, 'pendente', 'pendentes')}</Chip> },
    { label: 'Cuidadores', icon: <Users size={22} />, path: '/cuidador/cuidadores' },
  ]
  const remove = () => {
    update((current) => {
      const profiles = current.profiles.filter((item) => item.id !== profile.id)
      return { ...current, profiles, activeProfile: profiles[0]?.id ?? '' }
    })
    navigate('/cuidador')
  }
  return (
    <Phone>
      <Screen footer={<Button variant="danger" onClick={() => setConfirm(true)}>Apagar perfil</Button>}>
        <Header back="/cuidador" side={<Avatar photo={profile.photo} size={44} />} title={profile.name} subtitle={`${profile.fullName.split(' ')[0]} · ${profile.age} anos`} />
        <nav className="stack-10">
          {items.map((item) => (
            <button className="card-row menu-row" type="button" key={item.label} onClick={() => navigate(item.path)}>
              <IconTile>{item.icon}</IconTile><strong className="grow">{item.label}</strong>{item.chip}<Chevron />
            </button>
          ))}
        </nav>
      </Screen>
      {confirm && <ConfirmSheet title="Apagar perfil?" text={`Tem certeza que quer apagar esse perfil? O cronograma, os remédios e as tarefas ${profile.of} também serão apagados.`} onCancel={() => setConfirm(false)} onConfirm={remove} />}
    </Phone>
  )
}

/* 3. Cronograma */

export function ScheduleScreen({ state }: { state: AppState }) {
  const [day, setDay] = useState(TODAY)
  const slots = buildDay(state, day)
  const past = slots.filter((item) => item.past)
  const upcoming = slots.filter((item) => !item.past)
  const edit = (id: string) => navigate(`/cuidador/horario/${id}`)
  return (
    <Phone time={NOW}>
      <Screen>
        <Header back="/cuidador/perfil" title="Cronograma" subtitle={`${DAY_NAMES[day]}, ${WEEK_DATES[day]} de Outubro`} />
        <WeekCalendar selected={day} onSelect={setDay} />
        {past.length > 0 && <section className="stack-14"><SectionHeading title="Horários passados" />{past.map((item) => <TimeSlot key={item.slot.id} day={item} onOpen={() => edit(item.slot.id)} />)}</section>}
        {upcoming.length > 0 && <section className="stack-14"><SectionHeading title="Próximos horários" meta={day === TODAY ? 'toque para editar' : undefined} />{upcoming.map((item) => <TimeSlot key={item.slot.id} day={item} onOpen={() => edit(item.slot.id)} />)}</section>}
        {!slots.length && <p className="empty">Nenhum horário neste dia.</p>}
        <Button variant="secondary" onClick={() => navigate('/cuidador/horario/novo')}>+ Adicionar horário</Button>
      </Screen>
    </Phone>
  )
}

/* 3.1 Adicionar horário · 3.2 Editar horário */

export function SlotForm({ state, update, id }: Props & { id: string }) {
  const existing = state.slots.find((slot) => slot.id === id)
  const profile = currentProfile(state)
  const [days, setDays] = useState<number[]>(existing?.days ?? [0, 2, 4])
  const [time, setTime] = useState(existing?.time ?? '08:00')
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries((existing?.items ?? []).map((item) => [item.medId, item.qty])))
  const [confirm, setConfirm] = useState(false)
  const selected = Object.keys(qty)

  const toggleDay = (day: number) => setDays((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]))
  const toggleMed = (medId: string) => setQty((current) => {
    if (medId in current) {
      const next = { ...current }
      delete next[medId]
      return next
    }
    return { ...current, [medId]: 1 }
  })
  const step = (medId: string, delta: number) => setQty((current) => (medId in current ? { ...current, [medId]: Math.max(1, current[medId] + delta) } : current))
  const save = () => {
    if (!days.length || !selected.length) return toast('Escolha pelo menos um dia e um remédio.')
    const slot = { id: existing?.id ?? uid('horario'), time, days: [...days].sort(), items: selected.map((medId) => ({ medId, qty: qty[medId] })) }
    update((current) => ({ ...current, slots: existing ? current.slots.map((item) => (item.id === slot.id ? slot : item)) : [...current.slots, slot] }))
    toast(existing ? 'Horário atualizado.' : 'Horário adicionado.')
    navigate('/cuidador/cronograma')
  }
  const remove = () => {
    update((current) => ({ ...current, slots: current.slots.filter((item) => item.id !== id) }))
    navigate('/cuidador/cronograma')
  }

  return (
    <Phone>
      <Screen footer={<Button onClick={save}>Pronto</Button>}>
        <Header back="/cuidador/cronograma" title={existing ? 'Editar horário' : 'Adicionar horário'} subtitle={profile.name}
          side={existing && <button className="danger-tile" type="button" onClick={() => setConfirm(true)} aria-label="Apagar horário"><Trash2 size={22} /></button>} />
        <section className="stack-14">
          <SectionHeading title="Dias da semana" />
          <div className="week-picker">
            {DAY_LETTERS.map((letter, day) => <button type="button" key={day} className={days.includes(day) ? 'on' : ''} onClick={() => toggleDay(day)} aria-label={DAY_NAMES[day]} aria-pressed={days.includes(day)}>{letter}</button>)}
          </div>
          <p className="caption">{daysSummary(days)}</p>
        </section>
        <section className="stack-14">
          <SectionHeading title="Horário" />
          <label className="card time-field"><Clock size={22} /><input type="time" value={time} onChange={(event) => setTime(event.target.value)} required /><Pencil size={18} /></label>
        </section>
        <section className="stack-14">
          <SectionHeading title="Remédios" meta={plural(selected.length, 'selecionado', 'selecionados')} />
          <div className="stack-10">
            {state.medicines.map((med) => {
              const on = med.id in qty
              return (
                <div className={`card-row select-row ${on ? '' : 'off'}`} key={med.id}>
                  <button className="row-toggle" type="button" onClick={() => toggleMed(med.id)} aria-pressed={on} aria-label={`Selecionar ${med.name}`}>
                    <Checkbox checked={on} /><MedThumb med={med} size={44} /><span className="row-text"><strong>{med.name}</strong><small>{med.strength}</small></span>
                  </button>
                  <span className="stepper small">
                    <button type="button" onClick={() => step(med.id, -1)} disabled={!on} aria-label="Menos"><Minus size={16} /></button>
                    <strong>×{qty[med.id] ?? 1}</strong>
                    <button type="button" onClick={() => step(med.id, 1)} disabled={!on} aria-label="Mais"><Plus size={16} /></button>
                  </span>
                </div>
              )
            })}
          </div>
          <Button variant="secondary" onClick={() => navigate('/cuidador/remedios/novo')}>+ Adicionar remédio</Button>
        </section>
      </Screen>
      {confirm && <ConfirmSheet title="Apagar horário?" text={`Tem certeza que quer apagar esse horário? Ele será removido do cronograma ${profile.of}.`} onCancel={() => setConfirm(false)} onConfirm={remove} />}
    </Phone>
  )
}

/* 4. Remédios */

export function MedicinesScreen({ state }: { state: AppState }) {
  const profile = currentProfile(state)
  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/perfil" title="Remédios" subtitle={`${profile.name} · ${plural(state.medicines.length, 'remédio cadastrado', 'remédios cadastrados')}`} />
        <Button variant="secondary" onClick={() => navigate('/cuidador/remedios/novo')}>+ Adicionar remédio</Button>
        <div className="stack-10">
          {state.medicines.map((med) => (
            <button className="card-row med-row" type="button" key={med.id} onClick={() => navigate(`/cuidador/remedios/${med.id}`)}>
              <MedThumb med={med} size={64} />
              <span className="row-text grow"><strong>{med.name}</strong><small>{med.strength} · {med.form}</small><b>Ver mais</b></span>
              <Chevron />
            </button>
          ))}
        </div>
        <Button variant="secondary" onClick={() => toast('PDF com a lista de remédios gerado.')}>Gerar PDF com a lista</Button>
      </Screen>
    </Phone>
  )
}

function EditCard({ label, value, onSave, multiline, big, children }: { label: string; value: string; onSave: (value: string) => void; multiline?: boolean; big?: boolean; children?: ReactNode }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const save = () => {
    setEditing(false)
    if (draft.trim() && draft !== value) onSave(draft.trim())
  }
  return (
    <section className="card edit-card">
      <div className="edit-card-head">
        <small>{label}</small>
        <button className="round-icon" type="button" onClick={() => (editing ? save() : (setDraft(value), setEditing(true)))} aria-label={editing ? 'Salvar' : `Editar ${label.toLowerCase()}`}>{editing ? <Check size={18} /> : <Pencil size={16} />}</button>
      </div>
      {editing
        ? multiline
          ? <textarea autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={save} rows={3} />
          : <input autoFocus className={big ? 'big' : ''} value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={save} onKeyDown={(event) => event.key === 'Enter' && save()} />
        : children ?? <p className={big ? 'big' : ''}>{value}</p>}
    </section>
  )
}

/* 4.1 Ver remédio */

export function MedicineDetail({ state, update, id }: Props & { id: string }) {
  const med = findMed(state, id)
  const [confirm, setConfirm] = useState(false)
  const [editingName, setEditingName] = useState(false)
  if (!med) return <Phone><Screen><Header back="/cuidador/remedios" title="Remédio não encontrado" /></Screen></Phone>

  const change = (patch: Partial<Medicine>) => update((current) => ({ ...current, medicines: current.medicines.map((item) => (item.id === id ? { ...item, ...patch } : item)) }))
  const times = [...new Set(state.slots.filter((slot) => slot.items.some((item) => item.medId === id)).map((slot) => slot.time))].sort()
  const remove = () => {
    update((current) => ({
      ...current,
      medicines: current.medicines.filter((item) => item.id !== id),
      slots: current.slots.map((slot) => ({ ...slot, items: slot.items.filter((item) => item.medId !== id) })).filter((slot) => slot.items.length),
      tasks: current.tasks.map((task) => ({ ...task, medIds: task.medIds.filter((medId) => medId !== id) })),
    }))
    navigate('/cuidador/remedios')
  }

  return (
    <Phone>
      <Screen footer={<Button variant="danger" onClick={() => setConfirm(true)}>Apagar remédio</Button>}>
        <div className="top-bar"><BackButton to="/cuidador/remedios" /></div>
        <section className="med-head">
          <span className="photo-slot"><MedThumb med={med} size={96} /><ImagePicker label="Trocar foto" onPick={(photo) => change({ photo })} /></span>
          {editingName
            ? <input className="name-input" autoFocus defaultValue={med.name} onBlur={(event) => { setEditingName(false); if (event.target.value.trim()) change({ name: event.target.value.trim() }) }} onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()} />
            : <span className="row-text"><h1>{med.name}</h1><small>{med.strength} · {med.form}</small></span>}
          <button className="round-icon" type="button" onClick={() => setEditingName(true)} aria-label="Editar nome"><Pencil size={16} /></button>
        </section>
        <EditCard label="Descrição" value={med.description} multiline onSave={(description) => change({ description })} />
        <EditCard label="Dose" value={med.strength} big onSave={(strength) => change({ strength })}>
          <p className="big">1 {med.form.toLowerCase()} · {med.strength}</p>
        </EditCard>
        <section className="card edit-card">
          <small>Horários</small>
          <div className="time-chips">{times.length ? times.map((time) => <Chip key={time}>{time}</Chip>) : <p className="muted">Nenhum horário no cronograma.</p>}</div>
        </section>
        <section className="card edit-card">
          <figure className="box-frame">{med.box ? <img src={med.box} alt={`Caixa de ${med.name}`} /> : <span className="box-placeholder" />}</figure>
          <div className="edit-card-head"><small>Caixa</small><span className="badge-inline"><ImagePicker label="Trocar foto da caixa" onPick={(box) => change({ box })} /></span></div>
        </section>
      </Screen>
      {confirm && <ConfirmSheet title="Apagar remédio?" text="Tem certeza que quer apagar esse remédio? Ele será removido do cronograma e tarefas de compra." onCancel={() => setConfirm(false)} onConfirm={remove} />}
    </Phone>
  )
}

/* 4.2 Adicionar remédio */

export function AddMedicine({ update }: { update: Update }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [dose, setDose] = useState('')
  const [photo, setPhoto] = useState('')
  const [box, setBox] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const strength = dose.match(/\d+[.,]?\d*\s*(mg|mcg|g|ml)/i)?.[0] ?? (dose.trim() || 'Dose não informada')
    const form: Form = /c[aá]psula/i.test(dose) ? 'Cápsula' : 'Comprimido'
    const med: Medicine = { id: uid('remedio'), name: name.trim(), strength, form, description: description.trim() || 'Sem descrição.', photo: photo || undefined, box: box || undefined, stock: 0, perDay: 1 }
    update((current) => ({ ...current, medicines: [...current.medicines, med] }))
    toast(`${med.name} foi adicionado.`)
    navigate('/cuidador/remedios')
  }
  return (
    <Phone>
      <form className="form-screen" onSubmit={submit}>
        <Screen footer={<Button type="submit">Adicionar remédio</Button>}>
          <div className="top-bar"><BackButton to="/cuidador/remedios" /></div>
          <span className="photo-slot">{photo ? <img className="med-thumb" src={photo} alt="" style={{ width: 96, height: 96 }} /> : <span className="mint-box" style={{ width: 96, height: 96 }} />}<ImagePicker label="Adicionar foto" onPick={setPhoto} /></span>
          <label className="card edit-card"><small>Nome do remédio</small><input value={name} onChange={(event) => setName(event.target.value)} placeholder="insira o nome aqui" required /></label>
          <label className="card edit-card"><small>Descrição</small><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Coloque a descrição aqui" rows={2} /></label>
          <label className="card edit-card"><small>Dose</small><input className="big" value={dose} onChange={(event) => setDose(event.target.value)} placeholder="Insira a dose aqui" /></label>
          <section className="card edit-card">
            <small>Caixa</small>
            <span className="photo-slot box-slot">{box ? <img src={box} alt="" /> : <span className="mint-box" />}<ImagePicker label="Adicionar foto da caixa" onPick={setBox} /></span>
          </section>
        </Screen>
      </form>
    </Phone>
  )
}

/* 5. Cuidadores */

export function CaregiversScreen({ state, update }: Props) {
  const profile = currentProfile(state)
  const [removing, setRemoving] = useState<string | null>(null)
  const target = state.caregivers.find((item) => item.id === removing)
  const remove = () => {
    update((current) => ({ ...current, caregivers: current.caregivers.filter((item) => item.id !== removing) }))
    setRemoving(null)
  }
  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/perfil" title="Cuidadores" subtitle={`Pessoas que cuidam ${profile.of}`} />
        <div className="stack-10">
          {state.caregivers.map((caregiver) => (
            <div className="card-row" key={caregiver.id}>
              <Avatar size={48} />
              <span className="row-text grow"><strong>{caregiver.name}{caregiver.you && ' (você)'}</strong><small>{caregiver.relation}{caregiver.admin && ' · Administradora'}</small></span>
              {!caregiver.you && <button className="danger-tile round" type="button" onClick={() => setRemoving(caregiver.id)} aria-label={`Remover ${caregiver.name}`}><Trash2 size={18} /></button>}
            </div>
          ))}
        </div>
        <Button onClick={() => navigate('/cuidador/convidar')}>Convidar cuidador</Button>
      </Screen>
      {target && <ConfirmSheet title="Remover cuidador?" text={`Tem certeza que quer remover ${target.name}? Ele perderá acesso às informações ${profile.of} e suas tarefas em progresso serão perdidas.`} onCancel={() => setRemoving(null)} onConfirm={remove} />}
    </Phone>
  )
}

/* 5.1 Convidar cuidador */

export function InviteScreen({ state }: { state: AppState }) {
  const link = `medfamily.app/convite/7KQ2-${currentProfile(state).name.toUpperCase().slice(0, 3)}`
  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/cuidadores" title="Convidar cuidador" subtitle="Peça para a pessoa escanear o código ou envie o link" />
        <section className="card qr-card"><QrCode value={link} /></section>
        <section className="stack-14"><SectionHeading title="Link do convite" /><CopyLink link={link} button={false} /></section>
        <Button onClick={() => copy(link)}>Copiar link</Button>
      </Screen>
    </Phone>
  )
}

/* 6. Tarefas */

const TASK_TYPES: { type: TaskType; label: string; icon: ReactNode }[] = [
  { type: 'compra', label: 'Comprar remédios', icon: <ShoppingCart size={22} /> },
  { type: 'consulta', label: 'Consulta médica', icon: <Stethoscope size={22} /> },
  { type: 'outro', label: 'Outro', icon: <Clipboard size={22} /> },
]

function taskSubtitle(state: AppState, task: Task) {
  if (task.status === 'progress') return `${task.assignee === 'Você' ? 'Você' : task.assignee} está fazendo`
  if (task.status === 'done') return 'Concluída'
  if (task.type === 'compra') return task.medIds.map((id) => findMed(state, id)?.name).filter(Boolean).join(', ') || 'Nenhum remédio'
  return task.subtitle || task.description
}

export function TasksScreen({ state }: { state: AppState }) {
  const profile = currentProfile(state)
  const groups = [
    { title: 'Pendentes', tasks: state.tasks.filter((task) => task.status === 'pending') },
    { title: 'Em progresso', tasks: state.tasks.filter((task) => task.status === 'progress') },
    { title: 'Concluídas', tasks: state.tasks.filter((task) => task.status === 'done') },
  ]
  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/perfil" title="Tarefas" subtitle={profile.name} />
        <Button variant="secondary" onClick={() => navigate('/cuidador/tarefas/nova')}>+ Nova tarefa</Button>
        {groups.filter((group) => group.tasks.length).map((group) => (
          <section className="stack-14" key={group.title}>
            <SectionHeading title={group.title} meta={plural(group.tasks.length, 'tarefa', 'tarefas')} />
            <div className="stack-10">
              {group.tasks.map((task) => (
                <button className={`card-row task-row ${task.status}`} type="button" key={task.id} onClick={() => navigate(`/cuidador/tarefas/${task.id}`)}>
                  {task.status === 'progress' ? <Avatar size={44} /> : <IconTile>{task.status === 'done' ? <Check size={22} /> : TASK_TYPES.find((item) => item.type === task.type)?.icon}</IconTile>}
                  <span className="row-text grow"><strong>{task.title}</strong><small>{taskSubtitle(state, task)}</small></span>
                  <Chevron />
                </button>
              ))}
            </div>
          </section>
        ))}
      </Screen>
    </Phone>
  )
}

/* 6.1 Criar tarefa */

export function NewTask({ state, update }: Props) {
  const [type, setType] = useState<TaskType>('compra')
  const [choosing, setChoosing] = useState(false)
  const [selected, setSelected] = useState(() => state.medicines.filter((med) => med.stock > 0 && daysLeft(med) <= 2).map((med) => med.id))
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState('')
  const [description, setDescription] = useState('')
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  const current = TASK_TYPES.find((item) => item.type === type)!
  const create = () => {
    if (type === 'compra' && !selected.length) return toast('Selecione pelo menos um remédio.')
    const task: Task = {
      id: uid('tarefa'), type, status: 'pending', checked: [], createdAt: `hoje, ${clock()}`,
      title: type === 'compra' ? 'Comprar remédios' : title.trim() || current.label,
      subtitle: when.trim(), description: description.trim(), medIds: type === 'compra' ? selected : [],
    }
    update((state) => ({ ...state, tasks: [...state.tasks, task] }))
    toast('Tarefa criada.')
    navigate('/cuidador/tarefas')
  }
  return (
    <Phone>
      <Screen footer={<Button onClick={create}>Criar</Button>}>
        <Header back="/cuidador/tarefas" title="Nova tarefa" subtitle={currentProfile(state).name} />
        <section className="stack-14">
          <SectionHeading title="Tipo" />
          <button className="card-row" type="button" onClick={() => setChoosing(true)}><IconTile>{current.icon}</IconTile><strong className="grow">{current.label}</strong><ChevronDown size={20} className="chevron" /></button>
        </section>
        {type === 'compra' ? (
          <section className="stack-14">
            <SectionHeading title="Selecionar remédios" meta={plural(selected.length, 'selecionado', 'selecionados')} />
            <div className="stack-10">
              {state.medicines.map((med) => (
                <button className="card-row select-row" type="button" key={med.id} onClick={() => toggle(med.id)} aria-pressed={selected.includes(med.id)}>
                  <Checkbox checked={selected.includes(med.id)} /><MedThumb med={med} size={44} />
                  <span className="row-text grow"><strong>{med.name}</strong><small>{med.stock ? `Restam ${plural(med.stock, 'dose', 'doses')}` : 'Sem estoque'}</small></span>
                  {med.stock === 0 ? <Chip tone="red">Acabou</Chip> : daysLeft(med) <= 2 && <Chip tone="red">Acabando</Chip>}
                </button>
              ))}
            </div>
            <label className="card edit-card"><small>Observação</small><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ex.: pode comprar o genérico" rows={2} /></label>
          </section>
        ) : (
          <section className="stack-14">
            <label className="card edit-card"><small>Título</small><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={current.label} /></label>
            {type === 'consulta' && <label className="card edit-card"><small>Quando</small><input value={when} onChange={(event) => setWhen(event.target.value)} placeholder="Cardiologista · 25 de out, 14:00" /></label>}
            <label className="card edit-card"><small>Descrição</small><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Coloque a descrição aqui" rows={3} /></label>
          </section>
        )}
      </Screen>
      {choosing && (
        <Sheet onClose={() => setChoosing(false)}>
          <h2 className="sheet-title small">Escolher o tipo de tarefa</h2>
          {TASK_TYPES.map((item) => (
            <button className="card-row" type="button" key={item.type} onClick={() => { setType(item.type); setChoosing(false) }}>
              <IconTile>{item.icon}</IconTile><strong className="grow">{item.label}</strong>{item.type === type && <Check size={20} className="chevron" />}
            </button>
          ))}
        </Sheet>
      )}
    </Phone>
  )
}

/* 6.2 / 6.3 / 6.4 Tarefa */

export function TaskDetail({ state, update, id }: Props & { id: string }) {
  const task = state.tasks.find((item) => item.id === id)
  if (!task) return <Phone><Screen><Header back="/cuidador/tarefas" title="Tarefa não encontrada" /></Screen></Phone>

  const mine = task.status === 'progress' && task.assignee === 'Você'
  const meds = task.medIds.flatMap((medId) => findMed(state, medId) ?? [])
  const change = (patch: Partial<Task>) => update((current) => ({ ...current, tasks: current.tasks.map((item) => (item.id === id ? { ...item, ...patch } : item)) }))
  const toggle = (medId: string) => change({ checked: task.checked.includes(medId) ? task.checked.filter((item) => item !== medId) : [...task.checked, medId] })
  const finish = () => {
    if (task.type === 'compra' && meds.length) {
      navigate(`/cuidador/estoque/${meds[0].id}?${new URLSearchParams({ tarefa: id, fila: meds.map((med) => med.id).join(',') })}`)
      return
    }
    change({ status: 'done' })
    toast('Tarefa concluída.')
    navigate('/cuidador/tarefas')
  }
  const chip = task.status === 'pending' ? <Chip tone="yellow">Pendente</Chip> : task.status === 'done' ? <Chip>Concluída</Chip> : <Chip>Em progresso · {task.assignee}</Chip>

  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/tarefas" side={chip} title={task.title} subtitle={`Criada por Ana · ${task.createdAt}`} />
        {task.subtitle && <section className="card edit-card"><small>Quando</small><p>{task.subtitle}</p></section>}
        {task.type === 'compra' && (
          <section className="stack-14">
            <SectionHeading title="Lista" meta={plural(meds.length, 'remédio', 'remédios')} />
            <div className="stack-10">
              {meds.map((med) => {
                const content = <><MedThumb med={med} size={48} /><span className="row-text grow"><strong>{med.name}</strong><small>1 caixa · {med.strength}</small></span></>
                return mine
                  ? <button className="card-row" type="button" key={med.id} onClick={() => toggle(med.id)} aria-pressed={task.checked.includes(med.id)}><Checkbox checked={task.checked.includes(med.id)} />{content}</button>
                  : <div className="card-row" key={med.id}>{content}</div>
              })}
            </div>
          </section>
        )}
        {task.description && <section className="card edit-card"><small>{task.type === 'compra' ? 'Observação' : 'Descrição'}</small><p>{task.description}</p></section>}
        {task.status === 'pending' && <Button onClick={() => change({ status: 'progress', assignee: 'Você' })}>Vou fazer</Button>}
        {mine && <Button onClick={finish}>Pronta</Button>}
      </Screen>
    </Phone>
  )
}

/* 7. Estoque */

export function StockScreen({ state }: { state: AppState }) {
  const profile = currentProfile(state)
  const groups = [
    { title: 'Acabando', meds: state.medicines.filter((med) => med.stock > 0 && daysLeft(med) <= 10) },
    { title: 'Acabou', meds: state.medicines.filter((med) => med.stock === 0) },
    { title: 'Outros', meds: state.medicines.filter((med) => med.stock > 0 && daysLeft(med) > 10) },
  ]
  return (
    <Phone>
      <Screen>
        <Header back="/cuidador/perfil" title="Estoque" subtitle={`${profile.name} · toque em um remédio para repor`} />
        {groups.filter((group) => group.meds.length).map((group) => (
          <section className="stack-14" key={group.title}>
            <SectionHeading title={group.title} meta={plural(group.meds.length, 'remédio', 'remédios')} />
            <div className="stack-10">
              {group.meds.map((med) => {
                const days = daysLeft(med)
                const text = med.stock === 0 ? '0 doses' : `${group.title === 'Acabando' ? 'Restam ' : ''}${plural(med.stock, 'dose', 'doses')} · ${plural(days, 'dia', 'dias')}`
                return (
                  <button className="card-row stock-row" type="button" key={med.id} onClick={() => navigate(`/cuidador/estoque/${med.id}`)}>
                    <MedThumb med={med} size={56} />
                    <span className="row-text grow"><strong>{med.name}</strong><small className={med.stock > 0 && days <= 2 ? 'alert' : ''}>{text}</small></span>
                    {med.stock === 0 && <Chip tone="red">Sem estoque</Chip>}
                    <Chevron />
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </Screen>
    </Phone>
  )
}

/* 7.1 Atualizar estoque */

export function StockUpdate({ state, update, id, params }: Props & { id: string; params: URLSearchParams }) {
  const taskId = params.get('tarefa')
  const queue = (params.get('fila') ?? '').split(',').filter(Boolean)
  const [medId, setMedId] = useState(id)
  const [amount, setAmount] = useState(20)
  const [choosing, setChoosing] = useState(false)
  const med = findMed(state, medId)
  if (!med) return <Phone><Screen><Header back="/cuidador/estoque" title="Remédio não encontrado" /></Screen></Phone>

  const total = med.stock + amount
  const save = () => {
    update((current) => ({ ...current, medicines: current.medicines.map((item) => (item.id === medId ? { ...item, stock: item.stock + amount } : item)) }))
    toast(`Estoque de ${med.name} atualizado.`)
    const next = queue[queue.indexOf(id) + 1]
    if (taskId && next) navigate(`/cuidador/estoque/${next}?${new URLSearchParams({ tarefa: taskId, fila: queue.join(',') })}`)
    else if (taskId) {
      update((current) => ({ ...current, tasks: current.tasks.map((task) => (task.id === taskId ? { ...task, status: 'done' } : task)) }))
      navigate('/cuidador/perfil')
    } else navigate('/cuidador/estoque')
  }

  return (
    <Phone>
      <Screen footer={<Button onClick={save}>Atualizar</Button>}>
        <Header back={taskId ? `/cuidador/tarefas/${taskId}` : '/cuidador/estoque'} title="Atualizar estoque" subtitle={taskId ? `Compra ${queue.indexOf(id) + 1} de ${queue.length} · registre o que você comprou` : 'Registre os remédios que você comprou'} />
        <section className="stack-14">
          <SectionHeading title="Remédio" />
          <button className="card-row" type="button" onClick={() => setChoosing(true)} disabled={Boolean(taskId)}>
            <MedThumb med={med} size={44} /><span className="row-text grow"><strong>{med.name}</strong><small>{med.strength} · {med.form}</small></span>{!taskId && <ChevronDown size={20} className="chevron" />}
          </button>
        </section>
        <section className="stack-14">
          <SectionHeading title="Adicionar doses" />
          <div className="card stepper large">
            <button type="button" onClick={() => setAmount((value) => Math.max(1, value - 1))} aria-label="Menos"><Minus size={22} /></button>
            <input type="number" min={1} value={amount} onChange={(event) => setAmount(Math.max(1, Number(event.target.value) || 1))} aria-label="Doses compradas" />
            <button type="button" onClick={() => setAmount((value) => value + 1)} aria-label="Mais"><Plus size={22} /></button>
          </div>
          <p className="caption">Novo estoque: {plural(total, 'dose', 'doses')} · dura cerca de {plural(med.perDay ? Math.floor(total / med.perDay) : total, 'dia', 'dias')}</p>
        </section>
      </Screen>
      {choosing && (
        <Sheet onClose={() => setChoosing(false)}>
          <h2 className="sheet-title small">Escolher remédio</h2>
          <div className="sheet-list">
            {state.medicines.map((item) => (
              <button className="card-row" type="button" key={item.id} onClick={() => { setMedId(item.id); setChoosing(false) }}>
                <MedThumb med={item} size={44} /><span className="row-text grow"><strong>{item.name}</strong><small>{plural(item.stock, 'dose', 'doses')} em estoque</small></span>{item.id === medId && <Check size={20} className="chevron" />}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </Phone>
  )
}
