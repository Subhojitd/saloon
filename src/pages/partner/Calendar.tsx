import { useState } from 'react'
import { ChevronLeft, ChevronRight, Home, Phone, Plus, CalendarDays, List } from 'lucide-react'
import { addDays, format, parseISO } from 'date-fns'
import { Card, PageHeader, Button, StatusBadge, Avatar, Sheet, Segmented, Table, Chip, toast, cn } from '../../components/ui'
import { stylists as allStylists, getService } from '../../data/mock'
import { useDb } from '../../store'
import { formatINR } from '../../config/brand'
import { to12h, fmtDuration } from '../../lib/booking'
import type { Booking, BookingStatus } from '../../data/types'
import { MY_SALON } from './Dashboard'

const HOURS = Array.from({ length: 12 }, (_, i) => 9 + i)
const ROW = 88 // px per hour (a 30-min booking stays readable)

const statusColor: Record<string, string> = {
  upcoming: 'bg-sky-50 border-sky-400 text-sky-900',
  pending: 'bg-amber-50 border-amber-400 text-amber-900',
  'in-progress': 'bg-plum-50 border-plum-500 text-plum-900',
  completed: 'bg-emerald-50 border-emerald-500 text-emerald-900',
  cancelled: 'bg-gray-50 border-gray-300 text-gray-400 line-through',
  'no-show': 'bg-gray-100 border-gray-400 text-gray-500',
}

export default function Calendar() {
  const db = useDb()
  const [day, setDay] = useState(new Date())
  const [view, setView] = useState<'day' | 'list'>('day')
  const [sel, setSel] = useState<Booking | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | BookingStatus>('all')
  const [nb, setNb] = useState({ name: '', phone: '', svc: '', stylist: `${MY_SALON}-st0`, time: '15:00' })

  const stylists = allStylists.filter((s) => s.salonId === MY_SALON)
  const iso = format(day, 'yyyy-MM-dd')
  const mine = db.bookings.filter((b) => b.salonId === MY_SALON)
  const dayB = mine.filter((b) => b.date === iso)
  const svcs = db.services.filter((s) => s.salonId === MY_SALON)
  const listB = mine.filter((b) => filter === 'all' || b.status === filter).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))

  const act = (status: BookingStatus, msg: string) => {
    if (!sel) return
    db.updateBooking(sel.id, { status })
    setSel({ ...sel, status })
    toast(msg)
  }

  const addWalkIn = () => {
    const svc = svcs.find((s) => s.id === nb.svc) ?? svcs[0]
    db.addBooking({ id: `GL${Math.floor(90000 + Math.random() * 9999)}`, salonId: MY_SALON, customer: nb.name || 'Walk-in customer', customerPhone: nb.phone ? `+91 ${nb.phone}` : '-', serviceIds: [svc.id], stylistId: nb.stylist, date: iso, time: nb.time, status: 'upcoming', mode: 'salon', amount: svc.price, discount: 0, payment: 'cash' })
    setNewOpen(false)
    toast('Walk-in booking added')
  }

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Manage appointments across your stylists" actions={<>
        <Segmented value={view} onChange={setView} options={[{ id: 'day', label: <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />Calendar</span> }, { id: 'list', label: <span className="flex items-center gap-1"><List className="h-3.5 w-3.5" />List</span> }]} />
        <Button size="sm" onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" />Add booking</Button>
      </>} />

      {view === 'day' ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-100 p-4">
            <div className="flex items-center gap-2">
              <button onClick={() => setDay(addDays(day, -1))} className="rounded-lg p-1.5 hover:bg-gray-100"><ChevronLeft className="h-5 w-5" /></button>
              <p className="w-44 text-center font-bold">{format(day, 'EEE, d MMMM yyyy')}</p>
              <button onClick={() => setDay(addDays(day, 1))} className="rounded-lg p-1.5 hover:bg-gray-100"><ChevronRight className="h-5 w-5" /></button>
              <Button size="sm" variant="outline" onClick={() => setDay(new Date())}>Today</Button>
            </div>
            <p className="hidden text-sm text-gray-500 sm:block">{dayB.length} bookings</p>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid border-b border-gray-100" style={{ gridTemplateColumns: `64px repeat(${stylists.length}, 1fr)` }}>
                <div />
                {stylists.map((s) => (
                  <div key={s.id} className="flex items-center gap-2 border-l border-gray-100 p-3">
                    <Avatar name={s.name} size="h-8 w-8" />
                    <div><p className="text-sm font-bold">{s.name}</p><p className="text-[11px] text-gray-500">{s.role}</p></div>
                  </div>
                ))}
              </div>
              <div className="relative grid" style={{ gridTemplateColumns: `64px repeat(${stylists.length}, 1fr)` }}>
                <div>{HOURS.map((h) => <div key={h} style={{ height: ROW }} className="pr-2 pt-1 text-right text-[11px] text-gray-400">{to12h(`${h}:00`).replace(':00', '')}</div>)}</div>
                {stylists.map((st) => (
                  <div key={st.id} className="relative border-l border-gray-100">
                    {HOURS.map((h) => <div key={h} style={{ height: ROW }} className="border-b border-dashed border-gray-100" />)}
                    {dayB.filter((b) => b.stylistId === st.id).map((b) => {
                      const [h, m] = b.time.split(':').map(Number)
                      const dur = b.serviceIds.reduce((a, x) => a + (getService(x)?.durationMin ?? 30), 0)
                      return (
                        <button
                          key={b.id}
                          onClick={() => setSel(b)}
                          style={{ top: (h - 9 + m / 60) * ROW + 2, height: Math.max(30, (dur / 60) * ROW - 4) }}
                          className={cn('absolute inset-x-1.5 overflow-hidden rounded-lg border-l-4 px-2 py-1 text-left text-xs shadow-sm transition hover:shadow-md', statusColor[b.status])}
                        >
                          <p className="flex items-center gap-1 truncate font-bold">{b.customer}{b.mode === 'home' && <Home className="h-3 w-3 shrink-0" />}</p>
                          <p className="truncate opacity-80">{to12h(b.time)} · {getService(b.serviceIds[0])?.name}</p>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {!dayB.length && <p className="border-t border-gray-100 p-4 text-center text-sm text-gray-400">No bookings on this day. Try “Today”.</p>}
        </Card>
      ) : (
        <Card>
          <div className="flex gap-2 overflow-x-auto p-4 no-scrollbar">
            {(['all', 'pending', 'upcoming', 'in-progress', 'completed', 'cancelled', 'no-show'] as const).map((f) => <Chip key={f} active={filter === f} onClick={() => setFilter(f)}><span className="capitalize">{f.replace('-', ' ')}</span></Chip>)}
          </div>
          <Table head={['Booking', 'Customer', 'Services', 'Date & time', 'Stylist', 'Amount', 'Status']}>
            {listB.map((b) => (
              <tr key={b.id} onClick={() => setSel(b)} className="cursor-pointer hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{b.id}</td>
                <td className="px-4 py-3 font-semibold">{b.customer}</td>
                <td className="max-w-[200px] truncate px-4 py-3 text-gray-600">{b.serviceIds.map((x) => getService(x)?.name).join(', ')}</td>
                <td className="px-4 py-3 text-gray-600">{format(parseISO(b.date), 'd MMM')} · {to12h(b.time)}</td>
                <td className="px-4 py-3">{stylists.find((s) => s.id === b.stylistId)?.name ?? '-'}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(b.amount)}</td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
              </tr>
            ))}
          </Table>
        </Card>
      )}

      <Sheet open={!!sel} onClose={() => setSel(null)} title={`Booking ${sel?.id ?? ''}`} footer={sel && (
        <div className="flex flex-wrap gap-2">
          {sel.status === 'pending' && <><Button variant="success" className="flex-1" onClick={() => act('upcoming', 'Booking accepted')}>Accept</Button><Button variant="danger" className="flex-1" onClick={() => act('cancelled', 'Booking declined')}>Decline</Button></>}
          {sel.status === 'upcoming' && <><Button className="flex-1" onClick={() => act('in-progress', 'Customer checked in')}>Check in</Button><Button variant="outline" className="flex-1" onClick={() => act('no-show', 'Marked as no-show')}>No-show</Button></>}
          {sel.status === 'in-progress' && <Button variant="success" className="flex-1" onClick={() => act('completed', 'Service completed 🎉')}>Mark completed</Button>}
          {['completed', 'cancelled', 'no-show'].includes(sel.status) && <Button variant="outline" className="flex-1" onClick={() => setSel(null)}>Close</Button>}
        </div>
      )}>
        {sel && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar name={sel.customer} size="h-12 w-12" />
              <div className="flex-1"><p className="font-bold">{sel.customer}</p><p className="flex items-center gap-1 text-xs text-gray-500"><Phone className="h-3 w-3" />{sel.customerPhone}</p></div>
              <StatusBadge status={sel.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3">
              <div><p className="text-[11px] text-gray-400">When</p><p className="font-semibold">{format(parseISO(sel.date), 'EEE d MMM')} · {to12h(sel.time)}</p></div>
              <div><p className="text-[11px] text-gray-400">Where</p><p className="flex items-center gap-1 font-semibold">{sel.mode === 'home' ? <><Home className="h-3.5 w-3.5" />Home visit</> : 'At salon'}</p></div>
              <div><p className="text-[11px] text-gray-400">Stylist</p><p className="font-semibold">{stylists.find((s) => s.id === sel.stylistId)?.name ?? 'Any'}</p></div>
              <div><p className="text-[11px] text-gray-400">Payment</p><p className="font-semibold uppercase">{sel.payment === 'cash' ? 'Pay at salon' : `${sel.payment} · paid`}</p></div>
            </div>
            <div>
              {sel.serviceIds.map((x) => { const s = getService(x); return s && <div key={x} className="flex justify-between py-1.5"><span>{s.name} <span className="text-gray-400">· {fmtDuration(s.durationMin)}</span></span><span className="font-semibold">{formatINR(s.price)}</span></div> })}
              {sel.discount > 0 && <div className="flex justify-between py-1.5 text-emerald-600"><span>Discount (platform-funded)</span><span>−{formatINR(sel.discount)}</span></div>}
              <div className="mt-1 flex justify-between border-t border-gray-100 pt-2 font-bold"><span>Customer pays</span><span>{formatINR(sel.amount)}</span></div>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={newOpen} onClose={() => setNewOpen(false)} title="Add walk-in / phone booking" footer={<Button className="w-full" onClick={addWalkIn}>Add booking</Button>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Customer name</label><input className="input" value={nb.name} onChange={(e) => setNb({ ...nb, name: e.target.value })} placeholder="Walk-in" /></div>
            <div><label className="label">Phone</label><input className="input" value={nb.phone} onChange={(e) => setNb({ ...nb, phone: e.target.value })} placeholder="Optional" /></div>
          </div>
          <div><label className="label">Service</label><select className="input" value={nb.svc} onChange={(e) => setNb({ ...nb, svc: e.target.value })}>{svcs.map((s) => <option key={s.id} value={s.id}>{s.name} · {formatINR(s.price)}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Stylist</label><select className="input" value={nb.stylist} onChange={(e) => setNb({ ...nb, stylist: e.target.value })}>{stylists.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div><label className="label">Time</label><input type="time" className="input" value={nb.time} onChange={(e) => setNb({ ...nb, time: e.target.value })} /></div>
          </div>
          <p className="text-xs text-gray-500">Booking is added for {format(day, 'EEE, d MMM')}. Walk-ins carry 0% commission.</p>
        </div>
      </Sheet>
    </div>
  )
}
