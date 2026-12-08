import { useNavigate } from 'react-router-dom'
import { Copy, Gift, Crown, Check, ArrowLeft, Home, Percent, Zap, Headphones, Users, Coins } from 'lucide-react'
import { Button, Card, toast, cn } from '../../components/ui'
import { useAuth, useDb } from '../../store'
import { brand } from '../../config/brand'

export default function Offers() {
  const { points, passMember } = useAuth()
  const offers = useDb((s) => s.offers.filter((o) => o.active))
  const nav = useNavigate()
  const tier = points >= 1000 ? 'Gold' : 'Silver'
  const nextAt = tier === 'Silver' ? 1000 : 2500
  return (
    <div>
      <div className="px-4 pt-5"><h1 className="text-2xl font-extrabold">Offers & rewards</h1></div>

      <div className="space-y-6 p-4">
        {/* Loyalty card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 p-5 text-white shadow-lg shadow-amber-500/30">
          <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <p className="text-xs font-bold uppercase tracking-wider text-white/80">Glam points · {tier} member</p>
          <p className="mt-1 flex items-center gap-2 text-4xl font-extrabold"><Coins className="h-8 w-8" />{points}</p>
          <p className="text-xs text-white/85">= ₹{points} off your next bookings</p>
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, (points / nextAt) * 100)}%` }} /></div>
            <p className="mt-1.5 text-[11px] text-white/90">{nextAt - points} more points to unlock <b>{tier === 'Silver' ? 'Gold' : 'Platinum'}</b>: priority slots & birthday treats</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {[['Book', '1 pt per ₹20'], ['Review', '+25 pts'], ['Refer', '+200 pts']].map(([a, b]) => (
            <div key={a} className="rounded-2xl bg-white p-3 ring-1 ring-gray-100"><p className="font-bold">{a}</p><p className="text-gray-500">{b}</p></div>
          ))}
        </div>

        {/* Pass */}
        <button onClick={() => nav('/app/pass')} className="flex w-full items-center gap-3 rounded-2xl bg-gray-900 p-4 text-left text-white">
          <Crown className="h-9 w-9 rounded-xl bg-white/10 p-2 text-amber-300" />
          <div className="flex-1"><p className="font-extrabold">{brand.passName}</p><p className="text-xs text-white/70">{passMember ? 'Active · renews 8 Jan' : 'Extra 10% off on every booking + free home visits'}</p></div>
          <span className="rounded-lg bg-amber-300 px-2.5 py-1 text-xs font-extrabold text-gray-900">{passMember ? 'Manage' : 'Join'}</span>
        </button>

        {/* Coupons */}
        <div>
          <h2 className="mb-3 text-[15px] font-extrabold uppercase tracking-wide">Coupons for you</h2>
          <div className="space-y-3">
            {offers.map((o) => (
              <div key={o.id} className="flex overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-gray-100">
                <div className={cn('flex w-20 shrink-0 items-center justify-center bg-gradient-to-b text-white', o.gradient)}>
                  <p className="-rotate-90 whitespace-nowrap text-sm font-extrabold tracking-wide">{o.flat ? `₹${o.flat} OFF` : `${o.discountPct}% OFF`}</p>
                </div>
                <div className="relative flex-1 p-4">
                  <span className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-gray-50" />
                  <span className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-gray-50" />
                  <div className="flex items-center justify-between">
                    <span className="rounded-md border border-dashed border-gray-300 px-2 py-0.5 text-xs font-extrabold tracking-wider">{o.code}</span>
                    <button onClick={() => { navigator.clipboard?.writeText(o.code); toast(`${o.code} copied`) }} className="flex items-center gap-1 text-xs font-bold text-brand-600"><Copy className="h-3.5 w-3.5" />Copy</button>
                  </div>
                  <p className="mt-2 text-sm font-bold">{o.title}</p>
                  <p className="text-xs text-gray-500">{o.subtitle} · Min ₹{o.minOrder}{o.scope === 'salon' ? ' · Salon offer' : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Referral */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-brand-500 to-plum-600 p-5 text-white">
            <Gift className="h-8 w-8" />
            <p className="mt-3 text-lg font-extrabold">Refer friends, get ₹200 each</p>
            <p className="text-xs text-white/80">Your friend gets 50% off their first booking too.</p>
          </div>
          <div className="flex items-center gap-2 p-4">
            <div className="flex-1 rounded-xl border-2 border-dashed border-gray-200 px-3 py-2 text-center font-extrabold tracking-widest">ANANYA200</div>
            <Button onClick={() => toast('Invite link copied: share on WhatsApp!')}>Invite</Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export function Pass() {
  const nav = useNavigate()
  const { passMember, setPass } = useAuth()
  const perks = [
    [Percent, 'Extra 10% off', 'On every salon & home booking'],
    [Home, 'Free home visits', 'Save ₹99 visit fee every time'],
    [Zap, 'Priority slots', 'Access to peak-hour slots first'],
    [Headphones, 'Priority support', '24×7 dedicated help line'],
    [Users, 'Share with 1 family member', 'Same benefits, one plan'],
  ] as const
  return (
    <div className="min-h-screen bg-gray-950 text-white md:min-h-[calc(100vh-3rem)]">
      <div className="relative overflow-hidden px-5 pb-8 pt-5">
        <span className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl" />
        <span className="absolute -left-20 top-40 h-60 w-60 rounded-full bg-brand-500/20 blur-3xl" />
        <button onClick={() => nav(-1)} className="relative rounded-full bg-white/10 p-2"><ArrowLeft className="h-5 w-5" /></button>
        <div className="relative mt-8 text-center">
          <Crown className="mx-auto h-14 w-14 text-amber-300" />
          <h1 className="mt-3 bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-4xl font-extrabold text-transparent">{brand.passName}</h1>
          <p className="mt-2 text-sm text-white/70">Members save ₹480 a month on average</p>
        </div>
      </div>
      <div className="space-y-3 px-5">
        {perks.map(([Icon, t, s]) => (
          <div key={t} className="flex items-center gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <Icon className="h-9 w-9 rounded-xl bg-amber-300/10 p-2 text-amber-300" />
            <div><p className="font-bold">{t}</p><p className="text-xs text-white/60">{s}</p></div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 px-5 pt-6">
        <div className="rounded-2xl p-4 ring-1 ring-white/20"><p className="text-xs text-white/60">Monthly</p><p className="text-2xl font-extrabold">₹149</p></div>
        <div className="relative rounded-2xl bg-amber-300/10 p-4 ring-2 ring-amber-300">
          <span className="absolute -top-2.5 right-3 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-gray-900">SAVE 44%</span>
          <p className="text-xs text-white/60">Yearly</p><p className="text-2xl font-extrabold">₹999</p>
        </div>
      </div>
      <div className="p-5 pb-10">
        {passMember ? (
          <div className="space-y-3">
            <p className="flex items-center justify-center gap-2 font-bold text-emerald-400"><Check className="h-5 w-5" />You’re a member</p>
            <Button variant="outline" className="w-full border-white/20 bg-transparent text-white hover:bg-white/10" onClick={() => setPass(false)}>Cancel membership (demo)</Button>
          </div>
        ) : (
          <Button size="lg" className="w-full bg-amber-300 text-gray-900 hover:bg-amber-200" onClick={() => { setPass(true); toast(`Welcome to ${brand.passName} ✨`); nav(-1) }}>Join now · ₹999/year</Button>
        )}
      </div>
    </div>
  )
}
