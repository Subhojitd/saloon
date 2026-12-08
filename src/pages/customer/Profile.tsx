import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, MapPin, Heart, CreditCard, Gift, HelpCircle, Store, LogOut, Bell, Crown, Coins, ArrowLeft, Users, Bell as BellRing, X, Shield } from 'lucide-react'
import { Avatar, Card, Button, Sheet, Img, Toggle, toast } from '../../components/ui'
import { SalonCard } from '../../components/common'
import { useAuth, useDb } from '../../store'
import { brand } from '../../config/brand'

export default function Profile() {
  const auth = useAuth()
  const salons = useDb((s) => s.salons)
  const count = useDb((s) => s.bookings.filter((b) => b.customer === 'Ananya Ghosh').length)
  const nav = useNavigate()
  const [sheet, setSheet] = useState<'fav' | 'addr' | 'pay' | 'notif' | null>(null)
  const [notifs, setNotifs] = useState({ wa: true, sms: true, promo: false })

  const items = [
    { icon: Heart, label: 'Favourite salons', sub: `${auth.favourites.length} saved`, onClick: () => setSheet('fav') },
    { icon: MapPin, label: 'Saved addresses', sub: `${auth.addresses.length} addresses`, onClick: () => setSheet('addr') },
    { icon: CreditCard, label: 'Payment methods', sub: 'UPI, cards', onClick: () => setSheet('pay') },
    { icon: Bell, label: 'Notifications', sub: 'WhatsApp, SMS, offers', onClick: () => setSheet('notif') },
    { icon: Gift, label: 'Gift cards', sub: 'Gift a glow-up to someone', onClick: () => toast('Gift cards coming soon') },
    { icon: HelpCircle, label: 'Help & support', sub: brand.supportPhone, onClick: () => toast('Opening chat support… (demo)') },
    { icon: Shield, label: 'Privacy & terms', onClick: () => {} },
  ]

  return (
    <div>
      <div className="bg-gradient-to-br from-brand-600 to-plum-700 px-4 pb-16 pt-6 text-white">
        <div className="flex items-center gap-4">
          <Avatar name={`${auth.name} Ghosh`} size="h-16 w-16" className="text-xl ring-4 ring-white/20" />
          <div>
            <p className="text-xl font-extrabold">{auth.name} Ghosh</p>
            <p className="text-sm text-white/75">{auth.phone || '+91 98300 12345'}</p>
            <button className="mt-1 text-xs font-bold text-white underline underline-offset-2">Edit profile</button>
          </div>
        </div>
      </div>
      <div className="-mt-10 space-y-4 px-4 pb-8">
        <Card className="grid grid-cols-3 divide-x divide-gray-100 py-3 text-center">
          <Link to="/app/bookings"><p className="text-lg font-extrabold">{count}</p><p className="text-[11px] text-gray-500">Bookings</p></Link>
          <Link to="/app/offers"><p className="flex items-center justify-center gap-1 text-lg font-extrabold"><Coins className="h-4 w-4 text-amber-500" />{auth.points}</p><p className="text-[11px] text-gray-500">Glam points</p></Link>
          <Link to="/app/pass"><p className="flex items-center justify-center gap-1 text-lg font-extrabold"><Crown className="h-4 w-4 text-amber-500" />{auth.passMember ? 'Active' : 'Join'}</p><p className="text-[11px] text-gray-500">{brand.passName}</p></Link>
        </Card>

        <Card className="divide-y divide-gray-100">
          {items.map((i) => (
            <button key={i.label} onClick={i.onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
              <i.icon className="h-5 w-5 text-gray-500" />
              <div className="flex-1"><p className="text-sm font-semibold">{i.label}</p>{i.sub && <p className="text-xs text-gray-500">{i.sub}</p>}</div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </button>
          ))}
        </Card>

        <Link to="/partner/onboarding" className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50 p-4">
          <Store className="h-10 w-10 rounded-xl bg-white p-2 text-brand-600" />
          <div className="flex-1"><p className="font-extrabold text-brand-800">Own a salon?</p><p className="text-xs text-brand-700">List it on {brand.name} for free and get more customers</p></div>
          <ChevronRight className="h-5 w-5 text-brand-600" />
        </Link>

        <Button variant="outline" className="w-full" onClick={() => { auth.logout(); nav('/app/welcome') }}><LogOut className="h-4 w-4" />Log out</Button>
        <p className="text-center text-[11px] text-gray-400">{brand.name} v0.1 · Prototype</p>
      </div>

      <Sheet open={sheet === 'fav'} onClose={() => setSheet(null)} title="Favourite salons">
        <div className="space-y-4">
          {salons.filter((s) => auth.favourites.includes(s.id)).map((s) => <SalonCard key={s.id} salon={s} />)}
          {!auth.favourites.length && <p className="py-8 text-center text-sm text-gray-500">Tap ♥ on any salon to save it here.</p>}
        </div>
      </Sheet>
      <Sheet open={sheet === 'addr'} onClose={() => setSheet(null)} title="Saved addresses">
        <div className="space-y-3">
          {auth.addresses.map((a) => <div key={a.id} className="flex gap-3 rounded-xl border border-gray-200 p-3"><MapPin className="h-5 w-5 text-brand-600" /><div><p className="text-sm font-bold">{a.label}</p><p className="text-xs text-gray-500">{a.line}</p></div></div>)}
        </div>
      </Sheet>
      <Sheet open={sheet === 'pay'} onClose={() => setSheet(null)} title="Payment methods">
        <div className="space-y-3 text-sm">
          {['ananya@okhdfcbank · UPI', 'Visa •••• 4242', 'Paytm wallet · ₹320'].map((p) => <div key={p} className="flex items-center gap-3 rounded-xl border border-gray-200 p-3"><CreditCard className="h-5 w-5 text-gray-500" />{p}</div>)}
        </div>
      </Sheet>
      <Sheet open={sheet === 'notif'} onClose={() => setSheet(null)} title="Notifications">
        <div className="space-y-4">
          {([['wa', 'WhatsApp updates', 'Booking confirmations & reminders'], ['sms', 'SMS reminders', '1 hour before your slot'], ['promo', 'Offers & promotions', 'Deals from salons near you']] as const).map(([k, l, s]) => (
            <div key={k} className="flex items-center justify-between"><div><p className="text-sm font-semibold">{l}</p><p className="text-xs text-gray-500">{s}</p></div><Toggle checked={notifs[k]} onChange={(v) => setNotifs({ ...notifs, [k]: v })} /></div>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

export function Queue() {
  const nav = useNavigate()
  const { myQueueToken, leaveQueue, salons } = useDb()
  const salon = salons.find((s) => s.id === myQueueToken?.salonId)
  const [ahead, setAhead] = useState(salon?.queueCount ?? 3)
  useEffect(() => {
    const t = setInterval(() => setAhead((a) => Math.max(0, a - 1)), 12000)
    return () => clearInterval(t)
  }, [])
  if (!myQueueToken || !salon)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white p-6 text-center">
        <Users className="h-12 w-12 text-gray-300" />
        <p className="font-bold">You’re not in any queue</p>
        <Button onClick={() => nav('/app')}>Find a salon</Button>
      </div>
    )
  const pct = ((salon.queueCount - ahead) / Math.max(1, salon.queueCount)) * 100
  return (
    <div className="min-h-screen bg-gray-900 text-white md:min-h-[calc(100vh-3rem)]">
      <div className="flex items-center gap-3 p-4">
        <button onClick={() => nav('/app')} className="rounded-full bg-white/10 p-2"><ArrowLeft className="h-5 w-5" /></button>
        <p className="font-bold">Live queue</p>
      </div>
      <div className="flex flex-col items-center px-6 pt-6 text-center">
        <div className="relative flex h-56 w-56 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" stroke="rgba(255,255,255,.1)" strokeWidth="6" fill="none" />
            <circle cx="50" cy="50" r="45" stroke="#fb7185" strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray={`${(Math.max(8, pct) / 100) * 283} 283`} className="transition-all duration-700" />
          </svg>
          <div>
            <p className="text-xs uppercase tracking-widest text-white/50">Your token</p>
            <p className="text-6xl font-extrabold">#{myQueueToken.token}</p>
          </div>
        </div>
        {ahead === 0 ? (
          <div className="mt-6 animate-pop rounded-2xl bg-emerald-500 px-5 py-3 font-bold">🎉 It’s your turn! Please walk in.</div>
        ) : (
          <>
            <p className="mt-6 text-2xl font-extrabold">{ahead} {ahead === 1 ? 'person' : 'people'} ahead of you</p>
            <p className="mt-1 text-white/60">Estimated wait ~{ahead * 7} min</p>
          </>
        )}
        <div className="mt-8 flex w-full items-center gap-3 rounded-2xl bg-white/5 p-3 text-left ring-1 ring-white/10">
          <Img src={salon.images[0]} alt={salon.name} className="h-12 w-12 rounded-xl" />
          <div className="flex-1"><p className="font-bold">{salon.name}</p><p className="text-xs text-white/60">{salon.area} · {salon.distanceKm} km away</p></div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-white/60"><BellRing className="h-4 w-4" />We’ll notify you when you’re 2nd in line</p>
        <button onClick={() => { leaveQueue(); toast('You left the queue'); nav('/app') }} className="mt-8 flex items-center gap-1.5 text-sm font-semibold text-red-300"><X className="h-4 w-4" />Leave queue</button>
      </div>
    </div>
  )
}
