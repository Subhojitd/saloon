import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, CalendarPlus, Navigation, Share2, CalendarCheck, Home, Store, Clock, RotateCcw, X, Star, Coins, MessageCircle, Camera } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { Button, Card, Img, Tabs, StatusBadge, Sheet, Stars, Empty, Avatar, toast, cn } from '../../components/ui'
import { getService, getStylist } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { formatINR } from '../../config/brand'
import { to12h, nextDays, slotsFor } from '../../lib/booking'
import type { Booking } from '../../data/types'

const ME = 'Ananya Ghosh'

export function Confirmed() {
  const { id } = useParams()
  const b = useDb((s) => s.bookings.find((x) => x.id === id))
  const salon = useDb((s) => s.salons.find((x) => x.id === b?.salonId))
  if (!b || !salon) return null
  const st = getStylist(b.stylistId)
  return (
    <div className="min-h-screen bg-white md:min-h-[calc(100vh-3rem)]">
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-emerald-700 px-6 pb-16 pt-14 text-center text-white">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="absolute h-2 w-2 animate-pop rounded-sm" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 70}%`, background: ['#fde68a', '#fbcfe8', '#bae6fd', '#fff'][i % 4], animationDelay: `${i * 60}ms`, transform: `rotate(${i * 25}deg)` }} />
        ))}
        <div className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-white">
          <Check className="h-10 w-10 text-emerald-600" strokeWidth={3.5} />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold">Booking confirmed!</h1>
        <p className="mt-1 text-sm text-white/85">See you on {format(parseISO(b.date), 'EEE, d MMM')} at {to12h(b.time)}</p>
      </div>
      <div className="relative -mt-10 space-y-4 px-4 pb-8">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Img src={salon.images[0]} alt={salon.name} className="h-14 w-14 rounded-xl" />
            <div className="flex-1"><p className="font-extrabold">{salon.name}</p><p className="text-xs text-gray-500">{b.mode === 'home' ? 'Home service' : salon.address}</p></div>
          </div>
          <div className="my-4 border-t border-dashed border-gray-200" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info l="Booking ID" v={b.id} />
            <Info l="Stylist" v={st?.name ?? 'Any available'} />
            <Info l="Services" v={b.serviceIds.map((x) => getService(x)?.name).join(', ')} />
            <Info l="Amount" v={`${formatINR(b.amount)} · ${b.payment === 'cash' ? 'Pay later' : 'Paid'}`} />
          </div>
          <div className="mt-4 flex items-center justify-center rounded-xl bg-gray-50 p-3">
            <QR />
            <p className="ml-3 text-xs text-gray-500">Show this QR at the salon to check in instantly</p>
          </div>
        </Card>
        <div className="grid grid-cols-3 gap-2">
          {[[CalendarPlus, 'Add to calendar'], [Navigation, 'Directions'], [Share2, 'Share']].map(([I, l]) => {
            const Icon = I as typeof Share2
            return <button key={l as string} onClick={() => toast(`${l} (demo)`)} className="flex flex-col items-center gap-1.5 rounded-2xl bg-gray-50 py-3 text-xs font-semibold"><Icon className="h-5 w-5 text-brand-600" />{l as string}</button>
          })}
        </div>
        <p className="flex items-center gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-800"><MessageCircle className="h-4 w-4" />Confirmation sent on WhatsApp. We’ll remind you 1 hour before.</p>
        <Link to="/app/bookings"><Button size="lg" className="w-full">View my bookings</Button></Link>
        <Link to="/app" className="block text-center text-sm font-bold text-brand-600">Back to home</Link>
      </div>
    </div>
  )
}

function Info({ l, v }: { l: string; v: string }) {
  return <div><p className="text-[11px] font-semibold uppercase text-gray-400">{l}</p><p className="font-semibold">{v}</p></div>
}

function QR() {
  const cells = Array.from({ length: 121 }, (_, i) => ((i * 7919) % 13) % 3 !== 0)
  return (
    <div className="grid h-20 w-20 shrink-0 grid-cols-11 gap-px rounded-lg bg-white p-1.5 ring-1 ring-gray-200">
      {cells.map((c, i) => {
        const r = Math.floor(i / 11), col = i % 11
        const finder = (r < 3 && col < 3) || (r < 3 && col > 7) || (r > 7 && col < 3)
        return <span key={i} className={finder || c ? 'bg-gray-900' : ''} />
      })}
    </div>
  )
}

type Tab = 'upcoming' | 'past' | 'cancelled'

export default function MyBookings() {
  const db = useDb()
  const cart = useCart()
  const nav = useNavigate()
  const [tab, setTab] = useState<Tab>('upcoming')
  const [cancel, setCancel] = useState<Booking | null>(null)
  const [resched, setResched] = useState<Booking | null>(null)
  const [review, setReview] = useState<Booking | null>(null)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [rDate, setRDate] = useState(nextDays()[1].iso)
  const [rTime, setRTime] = useState<string | null>(null)

  const mine = db.bookings.filter((b) => b.customer === ME)
  const list = mine.filter((b) =>
    tab === 'upcoming' ? ['upcoming', 'pending', 'in-progress'].includes(b.status) : tab === 'past' ? ['completed', 'no-show'].includes(b.status) : b.status === 'cancelled',
  )

  const rebook = (b: Booking) => {
    cart.clear()
    b.serviceIds.forEach((id) => cart.toggleService(b.salonId, id))
    nav('/app/checkout')
  }

  return (
    <div>
      <div className="sticky top-0 z-20 bg-white px-4 pt-5">
        <h1 className="text-2xl font-extrabold">My bookings</h1>
        <Tabs<Tab> value={tab} onChange={setTab} className="mt-2" tabs={[
          { id: 'upcoming', label: 'Upcoming' }, { id: 'past', label: 'Past' }, { id: 'cancelled', label: 'Cancelled' },
        ]} />
      </div>
      <div className="space-y-3 p-4">
        {list.length === 0 && <Empty icon={<CalendarCheck className="h-7 w-7" />} title={`No ${tab} bookings`} text="Your next glow-up is just a few taps away." action={<Link to="/app"><Button>Book now</Button></Link>} />}
        {list.map((b) => {
          const salon = db.salons.find((s) => s.id === b.salonId)!
          const st = getStylist(b.stylistId)
          return (
            <Card key={b.id} className="overflow-hidden">
              <Link to={`/app/salon/${salon.id}`} className="flex items-center gap-3 p-4">
                <Img src={salon.images[0]} alt={salon.name} className="h-14 w-14 rounded-xl" seed={salon.id.charCodeAt(1)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><p className="truncate font-bold">{salon.name}</p><StatusBadge status={b.status} /></div>
                  <p className="truncate text-xs text-gray-500">{b.serviceIds.map((x) => getService(x)?.name).join(', ')}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-gray-700">
                    <Clock className="h-3 w-3" />{format(parseISO(b.date), 'EEE, d MMM')} · {to12h(b.time)}
                    <span className="flex items-center gap-1 text-gray-500">{b.mode === 'home' ? <Home className="h-3 w-3" /> : <Store className="h-3 w-3" />}{b.mode === 'home' ? 'Home' : 'Salon'}</span>
                  </p>
                </div>
              </Link>
              <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/60 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-gray-500">{st && <><Avatar name={st.name} size="h-6 w-6" className="text-[10px]" />{st.name}</>} · <b className="text-gray-800">{formatINR(b.amount)}</b></div>
                <div className="flex gap-1.5">
                  {tab === 'upcoming' && <>
                    <Button size="sm" variant="ghost" onClick={() => setCancel(b)}><X className="h-3.5 w-3.5" />Cancel</Button>
                    <Button size="sm" variant="secondary" onClick={() => { setResched(b); setRTime(null) }}>Reschedule</Button>
                  </>}
                  {tab === 'past' && <>
                    {b.status === 'completed' && !b.reviewed && <Button size="sm" variant="ghost" onClick={() => { setReview(b); setRating(5); setText('') }}><Star className="h-3.5 w-3.5" />Rate</Button>}
                    <Button size="sm" variant="secondary" onClick={() => rebook(b)}><RotateCcw className="h-3.5 w-3.5" />Book again</Button>
                  </>}
                  {tab === 'cancelled' && <Button size="sm" variant="secondary" onClick={() => rebook(b)}>Book again</Button>}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Sheet open={!!cancel} onClose={() => setCancel(null)} title="Cancel booking?" footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setCancel(null)}>Keep it</Button>
          <Button variant="danger" className="flex-1" onClick={() => { db.updateBooking(cancel!.id, { status: 'cancelled' }); setCancel(null); toast('Booking cancelled. Refund initiated.') }}>Yes, cancel</Button>
        </div>
      }>
        <p className="text-sm text-gray-600">You’re within the free cancellation window. <b>{cancel && formatINR(cancel.amount)}</b> will be refunded to your original payment method in 3–5 working days.</p>
        <p className="label mt-4">Reason (optional)</p>
        <div className="flex flex-wrap gap-2">{['Change of plans', 'Booked by mistake', 'Found another salon', 'Other'].map((r) => <span key={r} className="rounded-full border border-gray-200 px-3 py-1.5 text-xs">{r}</span>)}</div>
      </Sheet>

      <Sheet open={!!resched} onClose={() => setResched(null)} title="Reschedule" footer={
        <Button className="w-full" disabled={!rTime} onClick={() => { db.updateBooking(resched!.id, { date: rDate, time: rTime! }); setResched(null); toast('Booking rescheduled ✅') }}>Confirm new slot</Button>
      }>
        {resched && (() => {
          const salon = db.salons.find((s) => s.id === resched.salonId)!
          const slots = slotsFor(salon, rDate, resched.stylistId ?? null).filter((s) => s.available)
          return (
            <>
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar">
                {nextDays().map((d) => (
                  <button key={d.iso} onClick={() => { setRDate(d.iso); setRTime(null) }} className={cn('flex w-14 shrink-0 flex-col items-center rounded-xl border py-2', rDate === d.iso ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200')}>
                    <span className="text-[10px] font-semibold uppercase">{d.day}</span><span className="text-lg font-extrabold">{d.date}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {slots.map((s) => <button key={s.time} onClick={() => setRTime(s.time)} className={cn('rounded-lg border py-2 text-xs font-semibold', rTime === s.time ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200')}>{s.label}</button>)}
              </div>
            </>
          )
        })()}
      </Sheet>

      <Sheet open={!!review} onClose={() => setReview(null)} title="Rate your experience" footer={
        <Button className="w-full" onClick={() => {
          db.updateBooking(review!.id, { reviewed: true })
          db.addReview({ id: `r${Date.now()}`, salonId: review!.salonId, user: 'Ananya G.', rating, text: text || 'Great experience!', date: format(new Date(), 'yyyy-MM-dd'), stylistId: review!.stylistId })
          setReview(null); toast('Thanks! +25 Glam points 🪙')
          useAuth.getState().addPoints(25)
        }}>Submit review</Button>
      }>
        <div className="flex flex-col items-center text-center">
          <p className="text-sm text-gray-500">How was your visit to</p>
          <p className="font-extrabold">{review && db.salons.find((s) => s.id === review.salonId)?.name}</p>
          <div className="my-4"><Stars value={rating} onChange={setRating} size="h-9 w-9" /></div>
          <div className="flex flex-wrap justify-center gap-2">{['On time', 'Great service', 'Clean & hygienic', 'Friendly staff', 'Value for money'].map((t) => <span key={t} className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold">{t}</span>)}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} className="input mt-4 h-24" placeholder="Tell others about your experience…" />
          <button className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-gray-200 py-3 text-xs font-semibold text-gray-500"><Camera className="h-4 w-4" />Add before / after photos</button>
          <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-700"><Coins className="h-3.5 w-3.5" />Earn 25 Glam points for reviewing</p>
        </div>
      </Sheet>
    </div>
  )
}
