import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Store, Home, Clock, Coins, Crown, Bell, ShieldCheck, Wallet, CreditCard, Banknote, Check, Plus, Tag, CalendarPlus, Navigation, MessageCircle, Sparkles } from 'lucide-react'
import { Button, Img, Avatar, Toggle, Badge, Empty, cn, toast } from '../../components/ui'
import { stylists as allStylists, getService, getStylist } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { priceBreakdown, fmtDuration, to12h, offerDiscount } from '../../lib/booking'
import type { Booking } from '../../data/types'

export default function WebCheckout() {
  const nav = useNavigate()
  const cart = useCart()
  const auth = useAuth()
  const db = useDb()
  const [pay, setPay] = useState<'upi' | 'card' | 'cash'>('upi')
  const [upiApp, setUpiApp] = useState('GPay')
  const [code, setCode] = useState('')
  const [newAddr, setNewAddr] = useState('')
  const [paying, setPaying] = useState(false)

  if (!auth.loggedIn) return <Navigate to="/web" replace />
  const salon = db.salons.find((s) => s.id === cart.salonId)
  const svcs = db.services.filter((s) => cart.serviceIds.includes(s.id))
  if (!salon || !svcs.length || !cart.time || !cart.date)
    return <div className="mx-auto max-w-xl py-16"><Empty icon={<Sparkles className="h-7 w-7" />} title="Nothing to check out yet" text="Pick services and a time slot on a salon page first." action={<Link to="/web/salons"><Button>Browse salons</Button></Link>} /></div>

  const stylist = allStylists.find((s) => s.id === cart.stylistId)
  const offer = db.offers.find((o) => o.code === cart.coupon)
  const bill = priceBreakdown(svcs, { offer, usePoints: cart.usePoints, points: auth.points, mode: cart.mode, pass: auth.passMember })
  const homeOk = salon.homeService && svcs.every((s) => s.homeService)
  const available = db.offers.filter((o) => o.active && (o.scope === 'platform' || o.salonId === salon.id))
  const canPay = cart.mode === 'salon' || !!cart.addressId

  const apply = (c: string) => {
    const o = db.offers.find((x) => x.code === c && x.active)
    if (!o) return toast('Invalid coupon code')
    if (offerDiscount(o, bill.subtotal) === 0) return toast(`Minimum booking of ${formatINR(o.minOrder)} needed`)
    if (o.code === 'PASS30' && !auth.passMember) return toast(`Only for ${brand.passName} members`)
    cart.set({ coupon: o.code }); toast(`${o.code} applied`)
  }

  const confirm = () => {
    setPaying(true)
    setTimeout(() => {
      const id = `GL${Math.floor(90000 + Math.random() * 9999)}`
      const b: Booking = {
        id, salonId: salon.id, customer: 'Ananya Ghosh', customerPhone: auth.phone || '+91 9830012345', serviceIds: cart.serviceIds,
        stylistId: cart.stylistId ?? allStylists.find((s) => s.salonId === salon.id)?.id, date: cart.date!, time: cart.time!,
        status: 'upcoming', mode: cart.mode, amount: bill.total, discount: bill.coupon + bill.passDiscount + bill.pointsUsed, payment: pay,
      }
      db.addBooking(b)
      auth.addPoints(bill.earnPoints - bill.pointsUsed)
      cart.clear()
      nav(`/web/booking/${id}`, { replace: true })
    }, 1500)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Review & pay</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Appointment */}
          <Section title="Your appointment" action={<Link to={`/web/salon/${salon.id}`} className="text-sm font-bold text-brand-600">Change</Link>}>
            <div className="flex gap-4">
              <Img src={salon.images[0]} alt={salon.name} className="h-20 w-20 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold">{salon.name}</p>
                <p className="text-sm text-gray-500">{salon.address}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <span className="flex items-center gap-1.5 font-semibold"><Clock className="h-4 w-4 text-brand-600" />{format(parseISO(cart.date), 'EEE, d MMM')} · {to12h(cart.time)} · {fmtDuration(bill.duration)}</span>
                  <span className="flex items-center gap-1.5">{stylist ? <><Avatar name={stylist.name} size="h-5 w-5" className="text-[9px]" />{stylist.name}</> : <><Sparkles className="h-4 w-4 text-brand-600" />Any available stylist</>}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 divide-y divide-gray-100 rounded-2xl bg-gray-50 px-4">
              {svcs.map((s) => <div key={s.id} className="flex justify-between py-2.5 text-sm"><span>{s.name}</span><span className="font-semibold">{formatINR(s.price)}</span></div>)}
            </div>
          </Section>

          {/* Where */}
          <Section title="Where would you like the service?">
            <div className="grid gap-3 sm:grid-cols-2">
              {([['salon', Store, 'At the salon', salon.area], ['home', Home, 'At my home', homeOk ? (auth.passMember ? 'Free visit with Pass' : '+₹99 visit fee') : 'Not available for these services']] as const).map(([m, Icon, l, sub]) => (
                <button key={m} disabled={m === 'home' && !homeOk} onClick={() => cart.set({ mode: m })} className={cn('flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition disabled:opacity-40', cart.mode === m ? 'border-brand-500 bg-brand-50/50' : 'border-gray-200 hover:border-gray-300')}>
                  <Icon className={cn('h-6 w-6', cart.mode === m ? 'text-brand-600' : 'text-gray-400')} />
                  <div><p className="font-bold">{l}</p><p className="text-xs text-gray-500">{sub}</p></div>
                </button>
              ))}
            </div>
            {cart.mode === 'home' && (
              <div className="mt-4 space-y-2">
                {auth.addresses.map((a) => (
                  <button key={a.id} onClick={() => cart.set({ addressId: a.id })} className={cn('flex w-full items-start gap-3 rounded-xl border p-3 text-left', cart.addressId === a.id ? 'border-brand-500 bg-brand-50/50' : 'border-gray-200')}>
                    <span className={cn('mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2', cart.addressId === a.id ? 'border-brand-600 bg-brand-600' : 'border-gray-300')} />
                    <div><p className="text-sm font-bold">{a.label}</p><p className="text-xs text-gray-500">{a.line}</p></div>
                  </button>
                ))}
                <div className="flex gap-2">
                  <input className="input" value={newAddr} onChange={(e) => setNewAddr(e.target.value)} placeholder="Add a new address: flat, building, street, area" />
                  <Button variant="secondary" disabled={!newAddr} onClick={() => { auth.addAddress('Other', newAddr); setNewAddr('') }}><Plus className="h-4 w-4" />Add</Button>
                </div>
              </div>
            )}
          </Section>

          {/* Payment */}
          <Section title="Payment method">
            <div className="space-y-3">
              <PayRow icon={<Wallet className="h-5 w-5" />} title="UPI" sub="Google Pay, PhonePe, Paytm, BHIM" active={pay === 'upi'} onClick={() => setPay('upi')} badge="Recommended" />
              {pay === 'upi' && <div className="grid grid-cols-4 gap-2 pl-12">{['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((a) => <button key={a} onClick={() => setUpiApp(a)} className={cn('rounded-xl border py-2 text-xs font-bold', upiApp === a ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200')}>{a}</button>)}</div>}
              <PayRow icon={<CreditCard className="h-5 w-5" />} title="Credit / debit card" sub="Visa •••• 4242" active={pay === 'card'} onClick={() => setPay('card')} />
              <PayRow icon={<Banknote className="h-5 w-5" />} title={cart.mode === 'home' ? 'Pay after service' : 'Pay at salon'} sub="Cash or UPI after your appointment" active={pay === 'cash'} onClick={() => setPay('cash')} />
            </div>
          </Section>

          <Section title="Notifications">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-sky-600" />
              <div className="flex-1"><p className="font-semibold">WhatsApp & SMS reminders</p><p className="text-xs text-gray-500">Confirmation now, reminders 1 day and 1 hour before</p></div>
              <Toggle checked={cart.reminders} onChange={(v) => cart.set({ reminders: v })} />
            </div>
          </Section>
        </div>

        {/* Bill */}
        <aside>
          <div className="sticky top-24 space-y-4">
            <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-gray-100">
              <p className="flex items-center gap-2 font-bold"><Tag className="h-4 w-4 text-brand-600" />Offers & coupons</p>
              {offer ? (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-sm ring-1 ring-emerald-100">
                  <span><b>{offer.code}</b> applied · saved {formatINR(bill.coupon)}</span>
                  <button onClick={() => cart.set({ coupon: null })} className="text-xs font-bold text-red-600">Remove</button>
                </div>
              ) : (
                <>
                  <div className="mt-3 flex gap-2">
                    <input className="input uppercase" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter code" />
                    <Button variant="secondary" disabled={!code} onClick={() => apply(code)}>Apply</Button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {available.slice(0, 4).map((o) => {
                      const d = offerDiscount(o, bill.subtotal)
                      const ok = d > 0 && (o.code !== 'PASS30' || auth.passMember)
                      return (
                        <button key={o.id} disabled={!ok} onClick={() => apply(o.code)} className="flex w-full items-center justify-between rounded-xl border border-dashed border-gray-200 px-3 py-2 text-left text-xs hover:border-brand-300 disabled:opacity-50">
                          <span><b className="tracking-wider">{o.code}</b><span className="block text-gray-500">{o.title}</span></span>
                          <span className="font-bold text-brand-600">{ok ? `−${formatINR(d)}` : 'N/A'}</span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
              <div className="mt-4 flex items-center gap-3 border-t border-gray-100 pt-4">
                <Coins className="h-5 w-5 text-amber-500" />
                <div className="flex-1"><p className="text-sm font-semibold">Use Glam points</p><p className="text-xs text-gray-500">{auth.points} pts · up to 20% of bill</p></div>
                <Toggle checked={cart.usePoints} onChange={(v) => cart.set({ usePoints: v })} />
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-gray-100">
              <p className="font-bold">Bill details</p>
              <div className="mt-3 space-y-2 text-sm">
                <Row l="Item total" r={<>{bill.mrpTotal > bill.subtotal && <span className="mr-1.5 text-xs text-gray-400 line-through">{formatINR(bill.mrpTotal)}</span>}{formatINR(bill.subtotal)}</>} />
                {bill.coupon > 0 && <Row l={`Coupon (${offer?.code})`} r={`−${formatINR(bill.coupon)}`} green />}
                {bill.passDiscount > 0 && <Row l={`${brand.passName} (10%)`} r={`−${formatINR(bill.passDiscount)}`} green />}
                {bill.pointsUsed > 0 && <Row l="Glam points" r={`−${formatINR(bill.pointsUsed)}`} green />}
                {cart.mode === 'home' && <Row l="Home visit fee" r={bill.homeFee ? formatINR(bill.homeFee) : 'FREE'} />}
                <Row l="Platform fee" r={formatINR(bill.platformFee)} />
                <Row l="Taxes & charges" r={formatINR(bill.taxes)} />
                <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-base font-extrabold"><span>To pay</span><span>{formatINR(bill.total)}</span></div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"><Coins className="h-3.5 w-3.5" />You’ll earn <b>{bill.earnPoints} Glam points</b></p>
              {!auth.passMember && <Link to="/web/offers" className="mt-2 flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-xs text-white"><Crown className="h-3.5 w-3.5 text-amber-300" />Save {formatINR(Math.round(bill.subtotal * 0.1))} more with {brand.passName}</Link>}
              <Button size="lg" className="mt-4 w-full" disabled={!canPay || paying} onClick={confirm}>
                {paying ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Processing…</> : !canPay ? 'Choose an address' : pay === 'cash' ? 'Confirm booking' : `Pay ${formatINR(bill.total)}`}
              </Button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-gray-400"><ShieldCheck className="h-3.5 w-3.5" />Secure payment · Free cancellation up to 2 hrs before</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function WebConfirmed() {
  const { id } = useParams()
  const b = useDb((s) => s.bookings.find((x) => x.id === id))
  const salon = useDb((s) => s.salons.find((x) => x.id === b?.salonId))
  if (!b || !salon) return <Navigate to="/web" replace />
  const st = getStylist(b.stylistId)
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6">
      <div className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-emerald-500"><Check className="h-10 w-10 text-white" strokeWidth={3.5} /></div>
      <h1 className="mt-5 text-3xl font-extrabold">You’re booked!</h1>
      <p className="mt-1 text-gray-500">See you on <b className="text-gray-800">{format(parseISO(b.date), 'EEEE, d MMMM')}</b> at <b className="text-gray-800">{to12h(b.time)}</b></p>
      <div className="mt-8 rounded-3xl bg-white p-6 text-left shadow-card ring-1 ring-gray-100">
        <div className="flex items-center gap-4">
          <Img src={salon.images[0]} alt={salon.name} className="h-16 w-16 rounded-2xl" />
          <div className="flex-1"><p className="text-lg font-bold">{salon.name}</p><p className="text-sm text-gray-500">{b.mode === 'home' ? 'Home service' : salon.address}</p></div>
          <Badge tone="blue">{b.id}</Badge>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-dashed border-gray-200 pt-5 text-sm sm:grid-cols-4">
          <Info l="Services" v={b.serviceIds.map((x) => getService(x)?.name).join(', ')} />
          <Info l="Stylist" v={st?.name ?? 'Any available'} />
          <Info l="Where" v={b.mode === 'home' ? 'At home' : 'At salon'} />
          <Info l="Amount" v={`${formatINR(b.amount)} · ${b.payment === 'cash' ? 'pay later' : 'paid'}`} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => toast('Added to calendar (demo)')}><CalendarPlus className="h-4 w-4" />Add to calendar</Button>
        <Button variant="outline" onClick={() => toast('Opening maps (demo)')}><Navigation className="h-4 w-4" />Directions</Button>
      </div>
      <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 text-sm text-sky-800"><MessageCircle className="h-4 w-4" />Confirmation sent on WhatsApp</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/web/account"><Button size="lg">View my bookings</Button></Link>
        <Link to="/web"><Button size="lg" variant="ghost">Back to home</Button></Link>
      </div>
    </div>
  )
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-gray-100 sm:p-6"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{title}</h2>{action}</div>{children}</section>
}
function Row({ l, r, green }: { l: React.ReactNode; r: React.ReactNode; green?: boolean }) {
  return <div className={cn('flex justify-between', green ? 'text-emerald-600' : 'text-gray-700')}><span>{l}</span><span>{r}</span></div>
}
function Info({ l, v }: { l: string; v: string }) {
  return <div><p className="text-[11px] font-semibold uppercase text-gray-400">{l}</p><p className="font-semibold">{v}</p></div>
}
function PayRow({ icon, title, sub, active, onClick, badge }: { icon: React.ReactNode; title: string; sub: string; active: boolean; onClick: () => void; badge?: string }) {
  return (
    <button onClick={onClick} className={cn('flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left', active ? 'border-brand-500 bg-brand-50/40' : 'border-gray-200 hover:border-gray-300')}>
      <span className="rounded-xl bg-white p-2 ring-1 ring-gray-200">{icon}</span>
      <div className="flex-1"><p className="flex items-center gap-2 font-bold">{title}{badge && <Badge tone="green">{badge}</Badge>}</p><p className="text-xs text-gray-500">{sub}</p></div>
      <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', active ? 'border-brand-600 bg-brand-600' : 'border-gray-300')}>{active && <Check className="h-3 w-3 text-white" strokeWidth={3} />}</span>
    </button>
  )
}
