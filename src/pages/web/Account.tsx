import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { CalendarCheck, Heart, Coins, MapPin, User, Clock, Home, Store, RotateCcw, X, Star, Copy, Gift, Crown, Check, Percent, Zap, Headphones, Users, Plus } from 'lucide-react'
import { Button, Img, Avatar, Tabs, StatusBadge, Sheet, Stars, Empty, Toggle, cn, toast } from '../../components/ui'
import { SalonCard } from '../../components/common'
import { getService, getStylist } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { to12h } from '../../lib/booking'
import type { Booking } from '../../data/types'

type Section = 'bookings' | 'favourites' | 'points' | 'addresses' | 'profile'
const ME = 'Ananya Ghosh'

export default function WebAccount() {
  const [params, setParams] = useSearchParams()
  const auth = useAuth()
  if (!auth.loggedIn) return <Navigate to="/web" replace />
  const section = (params.get('tab') as Section) ?? 'bookings'
  const nav: { id: Section; label: string; icon: typeof User }[] = [
    { id: 'bookings', label: 'My bookings', icon: CalendarCheck },
    { id: 'favourites', label: 'Favourites', icon: Heart },
    { id: 'points', label: 'Glam points', icon: Coins },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'profile', label: 'Profile & settings', icon: User },
  ]
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center gap-4">
        <Avatar name={`${auth.name} Ghosh`} size="h-16 w-16" className="text-xl" />
        <div>
          <h1 className="text-2xl font-extrabold">{auth.name} Ghosh</h1>
          <p className="text-sm text-gray-500">{auth.phone || '+91 98300 12345'} · {auth.passMember ? <span className="font-semibold text-amber-700">{brand.passName} member</span> : 'Silver member'}</p>
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <nav className="flex gap-1 overflow-x-auto no-scrollbar md:sticky md:top-24 md:flex-col">
            {nav.map((n) => (
              <button key={n.id} onClick={() => setParams(n.id === 'bookings' ? {} : { tab: n.id })} className={cn('flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold', section === n.id ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-50')}>
                <n.icon className="h-4 w-4" />{n.label}
              </button>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">
          {section === 'bookings' && <BookingsSection />}
          {section === 'favourites' && <FavouritesSection />}
          {section === 'points' && <PointsSection />}
          {section === 'addresses' && <AddressesSection />}
          {section === 'profile' && <ProfileSection />}
        </div>
      </div>
    </div>
  )
}

function BookingsSection() {
  const db = useDb()
  const cart = useCart()
  const nav = useNavigate()
  const [tab, setTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming')
  const [cancel, setCancel] = useState<Booking | null>(null)
  const [review, setReview] = useState<Booking | null>(null)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const mine = db.bookings.filter((b) => b.customer === ME)
  const list = mine.filter((b) => tab === 'upcoming' ? ['upcoming', 'pending', 'in-progress'].includes(b.status) : tab === 'past' ? ['completed', 'no-show'].includes(b.status) : b.status === 'cancelled')
    .sort((a, b) => (tab === 'upcoming' ? 1 : -1) * (a.date + a.time).localeCompare(b.date + b.time))
  const rebook = (b: Booking) => { cart.clear(); b.serviceIds.forEach((id) => cart.toggleService(b.salonId, id)); nav(`/web/salon/${b.salonId}`) }
  return (
    <div>
      <h2 className="text-xl font-extrabold">My bookings</h2>
      <Tabs value={tab} onChange={setTab} className="mt-3" tabs={[{ id: 'upcoming', label: 'Upcoming' }, { id: 'past', label: 'Past' }, { id: 'cancelled', label: 'Cancelled' }]} />
      <div className="mt-5 space-y-4">
        {list.length === 0 && <Empty icon={<CalendarCheck className="h-7 w-7" />} title={`No ${tab} bookings`} action={<Link to="/web/salons"><Button>Book a salon</Button></Link>} />}
        {list.map((b) => {
          const salon = db.salons.find((s) => s.id === b.salonId)!
          const st = getStylist(b.stylistId)
          return (
            <div key={b.id} className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-gray-100 sm:flex-row sm:items-center">
              <Link to={`/web/salon/${salon.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <Img src={salon.images[0]} alt={salon.name} seed={salon.id.charCodeAt(1)} className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><p className="truncate font-bold">{salon.name}</p><StatusBadge status={b.status} /></div>
                  <p className="truncate text-sm text-gray-500">{b.serviceIds.map((x) => getService(x)?.name).join(', ')}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs font-semibold text-gray-700">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{format(parseISO(b.date), 'EEE, d MMM')} · {to12h(b.time)}</span>
                    <span className="flex items-center gap-1 text-gray-500">{b.mode === 'home' ? <Home className="h-3 w-3" /> : <Store className="h-3 w-3" />}{b.mode === 'home' ? 'Home' : 'Salon'}{st && ` · ${st.name}`}</span>
                    <span>{formatINR(b.amount)}</span>
                  </p>
                </div>
              </Link>
              <div className="flex shrink-0 gap-2">
                {tab === 'upcoming' && <><Button size="sm" variant="ghost" onClick={() => setCancel(b)}><X className="h-3.5 w-3.5" />Cancel</Button><Button size="sm" variant="secondary" onClick={() => rebook(b)}>Reschedule</Button></>}
                {tab === 'past' && <>{b.status === 'completed' && !b.reviewed && <Button size="sm" variant="ghost" onClick={() => { setReview(b); setRating(5); setText('') }}><Star className="h-3.5 w-3.5" />Rate</Button>}<Button size="sm" variant="secondary" onClick={() => rebook(b)}><RotateCcw className="h-3.5 w-3.5" />Book again</Button></>}
                {tab === 'cancelled' && <Button size="sm" variant="secondary" onClick={() => rebook(b)}>Book again</Button>}
              </div>
            </div>
          )
        })}
      </div>
      <Sheet open={!!cancel} onClose={() => setCancel(null)} title="Cancel this booking?" footer={
        <div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => setCancel(null)}>Keep it</Button><Button variant="danger" className="flex-1" onClick={() => { db.updateBooking(cancel!.id, { status: 'cancelled' }); setCancel(null); toast('Booking cancelled. Refund initiated.') }}>Yes, cancel</Button></div>
      }>
        <p className="text-sm text-gray-600">You’re within the free cancellation window. <b>{cancel && formatINR(cancel.amount)}</b> will be refunded in 3–5 working days.</p>
      </Sheet>
      <Sheet open={!!review} onClose={() => setReview(null)} title="Rate your visit" footer={
        <Button className="w-full" onClick={() => {
          db.updateBooking(review!.id, { reviewed: true })
          db.addReview({ id: `r${Date.now()}`, salonId: review!.salonId, user: 'Ananya G.', rating, text: text || 'Great experience!', date: format(new Date(), 'yyyy-MM-dd'), stylistId: review!.stylistId })
          useAuth.getState().addPoints(25); setReview(null); toast('Thanks! +25 Glam points')
        }}>Submit review</Button>
      }>
        <div className="flex flex-col items-center text-center">
          <p className="font-bold">{review && db.salons.find((s) => s.id === review.salonId)?.name}</p>
          <div className="my-4"><Stars value={rating} onChange={setRating} size="h-9 w-9" /></div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} className="input h-24" placeholder="Tell others about your experience…" />
        </div>
      </Sheet>
    </div>
  )
}

function FavouritesSection() {
  const { favourites } = useAuth()
  const salons = useDb((s) => s.salons.filter((x) => favourites.includes(x.id)))
  return (
    <div>
      <h2 className="mb-5 text-xl font-extrabold">Favourite salons</h2>
      {salons.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{salons.map((s) => <SalonCard key={s.id} salon={s} base="/web" />)}</div>
        : <Empty icon={<Heart className="h-7 w-7" />} title="No favourites yet" text="Tap the heart on any salon to save it here." action={<Link to="/web/salons"><Button>Browse salons</Button></Link>} />}
    </div>
  )
}

function PointsSection() {
  const { points } = useAuth()
  const history = [['Booking at Looks Studio', +24, '2 Dec'], ['Review for The Barber Room', +25, '28 Nov'], ['Redeemed on booking', -60, '28 Nov'], ['Referral bonus: Sourav', +200, '20 Nov'], ['Booking at Fade Factory', +15, '14 Nov']] as const
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-white/80">Glam points balance</p>
        <p className="mt-1 flex items-center gap-2 text-5xl font-extrabold"><Coins className="h-10 w-10" />{points}</p>
        <p className="text-sm text-white/85">Worth ₹{points}. Use up to 20% of any booking.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">{[['Book', '1 pt per ₹20 spent'], ['Review', '+25 pts per review'], ['Refer', '+200 pts per friend']].map(([a, b]) => <div key={a} className="rounded-2xl border border-gray-100 p-4"><p className="font-bold">{a}</p><p className="text-sm text-gray-500">{b}</p></div>)}</div>
      <div className="rounded-2xl border border-gray-100">
        <p className="border-b border-gray-100 p-4 font-bold">History</p>
        {history.map(([l, n, d]) => <div key={l} className="flex items-center justify-between border-b border-gray-50 px-4 py-3 text-sm last:border-0"><div><p className="font-medium">{l}</p><p className="text-xs text-gray-400">{d}</p></div><span className={cn('font-bold', n > 0 ? 'text-emerald-600' : 'text-red-600')}>{n > 0 ? `+${n}` : n}</span></div>)}
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-r from-brand-500 to-plum-600 p-5 text-white">
        <Gift className="h-8 w-8" />
        <div className="flex-1"><p className="font-extrabold">Refer friends, get ₹200 each</p><p className="text-sm text-white/80">Your code: <b>ANANYA200</b></p></div>
        <Button className="bg-white text-brand-700 hover:bg-brand-50" onClick={() => toast('Invite link copied')}>Copy invite link</Button>
      </div>
    </div>
  )
}

function AddressesSection() {
  const { addresses, addAddress } = useAuth()
  const [line, setLine] = useState('')
  return (
    <div>
      <h2 className="mb-5 text-xl font-extrabold">Saved addresses</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => <div key={a.id} className="flex gap-3 rounded-2xl border border-gray-100 p-4"><MapPin className="h-5 w-5 shrink-0 text-brand-600" /><div><p className="font-bold">{a.label}</p><p className="text-sm text-gray-500">{a.line}</p></div></div>)}
      </div>
      <div className="mt-5 flex gap-2"><input className="input" value={line} onChange={(e) => setLine(e.target.value)} placeholder="Flat, building, street, area, city" /><Button disabled={!line} onClick={() => { addAddress('Other', line); setLine(''); toast('Address saved') }}><Plus className="h-4 w-4" />Add</Button></div>
    </div>
  )
}

function ProfileSection() {
  const auth = useAuth()
  const [n, setN] = useState({ wa: true, sms: true, promo: false })
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold">Profile & settings</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Full name</label><input className="input" defaultValue={`${auth.name} Ghosh`} /></div>
        <div><label className="label">Mobile</label><input className="input" defaultValue={auth.phone || '+91 98300 12345'} disabled /></div>
        <div><label className="label">Email</label><input className="input" defaultValue="ananya@example.com" /></div>
        <div><label className="label">Gender</label><select className="input"><option>Female</option><option>Male</option><option>Prefer not to say</option></select></div>
      </div>
      <div className="space-y-4 rounded-2xl border border-gray-100 p-5">
        <p className="font-bold">Notifications</p>
        {([['wa', 'WhatsApp updates'], ['sms', 'SMS reminders'], ['promo', 'Offers & promotions']] as const).map(([k, l]) => <div key={k} className="flex items-center justify-between text-sm">{l}<Toggle checked={n[k]} onChange={(v) => setN({ ...n, [k]: v })} /></div>)}
      </div>
      <Button onClick={() => toast('Profile saved')}>Save changes</Button>
    </div>
  )
}

export function WebOffers() {
  const offers = useDb((s) => s.offers.filter((o) => o.active))
  const { passMember, setPass, loggedIn } = useAuth()
  const perks = [[Percent, 'Extra 10% off', 'Every salon & home booking'], [Home, 'Free home visits', 'No ₹99 visit fee'], [Zap, 'Priority slots', 'First access to peak hours'], [Headphones, 'Priority support', '24×7 helpline'], [Users, 'Family sharing', '1 extra member']] as const
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Offers & membership</h1>
      <div className="mt-6 grid gap-6 overflow-hidden rounded-3xl bg-gray-950 p-8 text-white lg:grid-cols-[1fr_1.2fr]">
        <div>
          <Crown className="h-12 w-12 text-amber-300" />
          <h2 className="mt-3 bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-4xl font-extrabold text-transparent">{brand.passName}</h2>
          <p className="mt-2 text-white/70">Members save ₹480 a month on average.</p>
          <div className="mt-6 flex gap-3">
            <div className="rounded-2xl p-4 ring-1 ring-white/20"><p className="text-xs text-white/60">Monthly</p><p className="text-2xl font-extrabold">₹149</p></div>
            <div className="rounded-2xl bg-amber-300/10 p-4 ring-2 ring-amber-300"><p className="text-xs text-white/60">Yearly · save 44%</p><p className="text-2xl font-extrabold">₹999</p></div>
          </div>
          {passMember ? <p className="mt-6 flex items-center gap-2 font-bold text-emerald-400"><Check className="h-5 w-5" />You’re a member</p>
            : <Button size="lg" className="mt-6 bg-amber-300 text-gray-900 hover:bg-amber-200" onClick={() => { if (!loggedIn) return toast('Log in to join'); setPass(true); toast(`Welcome to ${brand.passName}`) }}>Join now · ₹999/year</Button>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {perks.map(([I, t, s]) => <div key={t} className="flex items-center gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"><I className="h-9 w-9 shrink-0 rounded-xl bg-amber-300/10 p-2 text-amber-300" /><div><p className="font-bold">{t}</p><p className="text-xs text-white/60">{s}</p></div></div>)}
        </div>
      </div>
      <h2 className="mb-4 mt-12 text-2xl font-extrabold">Coupons</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {offers.map((o) => (
          <div key={o.id} className="flex overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-gray-100">
            <div className={cn('flex w-20 shrink-0 items-center justify-center bg-gradient-to-b text-white', o.gradient)}><p className="-rotate-90 whitespace-nowrap text-sm font-extrabold">{o.flat ? `₹${o.flat} OFF` : `${o.discountPct}% OFF`}</p></div>
            <div className="flex-1 p-4">
              <div className="flex items-center justify-between"><span className="rounded-md border border-dashed border-gray-300 px-2 py-0.5 text-xs font-extrabold tracking-wider">{o.code}</span><button onClick={() => { navigator.clipboard?.writeText(o.code); toast(`${o.code} copied`) }} className="flex items-center gap-1 text-xs font-bold text-brand-600"><Copy className="h-3.5 w-3.5" />Copy</button></div>
              <p className="mt-2 font-bold">{o.title}</p>
              <p className="text-xs text-gray-500">{o.subtitle} · Min ₹{o.minOrder} · till {o.validTill}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
