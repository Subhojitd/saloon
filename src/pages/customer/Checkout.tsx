import { useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Store, Home, Sparkles, Tag, ChevronRight, Coins, Bell, ShieldCheck, Clock, Trash2, CreditCard, Wallet, Banknote, Check, Crown, Plus, Sunrise, Sun, Moon } from 'lucide-react'
import { Button, Card, Img, Avatar, Sheet, Toggle, CheckCircle, cn, toast, Empty, Badge } from '../../components/ui'
import { stylists as allStylists } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { slotsFor, nextDays, priceBreakdown, fmtDuration, to12h, offerDiscount } from '../../lib/booking'
import type { Booking } from '../../data/types'

export default function Checkout() {
  const nav = useNavigate()
  const cart = useCart()
  const auth = useAuth()
  const db = useDb()
  const [couponOpen, setCouponOpen] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'cash'>('upi')
  const [upiApp, setUpiApp] = useState('GPay')
  const [paying, setPaying] = useState(false)
  const [code, setCode] = useState('')
  const [addrOpen, setAddrOpen] = useState(false)
  const [newAddr, setNewAddr] = useState('')

  const salon = db.salons.find((s) => s.id === cart.salonId)
  const svcs = db.services.filter((s) => cart.serviceIds.includes(s.id))
  const stylists = allStylists.filter((s) => s.salonId === cart.salonId)
  const days = nextDays(7)
  const date = cart.date ?? days[0].iso
  const slots = useMemo(() => (salon ? slotsFor(salon, date, cart.stylistId) : []), [salon, date, cart.stylistId])
  const firstFree = slots.find((s) => s.available)
  const offer = db.offers.find((o) => o.code === cart.coupon)
  const bill = priceBreakdown(svcs, { offer, usePoints: cart.usePoints, points: auth.points, mode: cart.mode, pass: auth.passMember })
  const homeOk = salon?.homeService && svcs.every((s) => s.homeService)

  if (!salon || !svcs.length)
    return (
      <div className="min-h-screen bg-white">
        <Header onBack={() => nav(-1)} title="Your booking" />
        <Empty icon={<Sparkles className="h-7 w-7" />} title="Your cart is empty" text="Add services from a salon to book a slot." action={<Link to="/app"><Button>Explore salons</Button></Link>} />
      </div>
    )

  const canPay = !!cart.time && (cart.mode === 'salon' || !!cart.addressId)

  const confirm = () => {
    setPaying(true)
    setTimeout(() => {
      const id = `GL${Math.floor(90000 + Math.random() * 9999)}`
      const b: Booking = {
        id, salonId: salon.id, customer: 'Ananya Ghosh', customerPhone: auth.phone || '+91 9830012345',
        serviceIds: cart.serviceIds, stylistId: cart.stylistId ?? stylists[0]?.id, date, time: cart.time!,
        status: 'upcoming', mode: cart.mode, amount: bill.total, discount: bill.coupon + bill.passDiscount + bill.pointsUsed, payment: payMethod,
      }
      db.addBooking(b)
      auth.addPoints(bill.earnPoints - bill.pointsUsed)
      cart.clear()
      setPaying(false)
      nav(`/app/booking/${id}/confirmed`, { replace: true })
    }, 1600)
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header onBack={() => nav(-1)} title={salon.name} subtitle={`${salon.area} · ${salon.distanceKm} km`} />

      <div className="space-y-4 p-4">
        {/* Mode */}
        <Card className="p-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {([['salon', Store, 'At salon', salon.area], ['home', Home, 'At home', homeOk ? `+${formatINR(auth.passMember ? 0 : 99)} visit fee` : 'Not available']] as const).map(([m, Icon, l, sub]) => (
              <button
                key={m}
                disabled={m === 'home' && !homeOk}
                onClick={() => cart.set({ mode: m })}
                className={cn('flex items-center gap-2.5 rounded-xl p-3 text-left transition disabled:opacity-40', cart.mode === m ? 'bg-brand-50 ring-2 ring-brand-500' : 'hover:bg-gray-50')}
              >
                <Icon className={cn('h-5 w-5', cart.mode === m ? 'text-brand-600' : 'text-gray-500')} />
                <div><p className="text-sm font-bold">{l}</p><p className="text-[11px] text-gray-500">{sub}</p></div>
              </button>
            ))}
          </div>
        </Card>

        {cart.mode === 'home' && (
          <Card className="p-4">
            <p className="mb-2 text-sm font-extrabold">Service address</p>
            <div className="space-y-2">
              {auth.addresses.map((a) => (
                <button key={a.id} onClick={() => cart.set({ addressId: a.id })} className={cn('flex w-full items-start gap-3 rounded-xl border p-3 text-left', cart.addressId === a.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200')}>
                  <CheckCircle checked={cart.addressId === a.id} />
                  <div><p className="text-sm font-bold">{a.label}</p><p className="text-xs text-gray-500">{a.line}</p></div>
                </button>
              ))}
              <button onClick={() => setAddrOpen(true)} className="flex items-center gap-1.5 text-sm font-bold text-brand-600"><Plus className="h-4 w-4" />Add new address</button>
            </div>
          </Card>
        )}

        {/* Services */}
        <Card className="divide-y divide-gray-100">
          {svcs.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 p-4">
              <div><p className="text-sm font-bold">{s.name}</p><p className="text-xs text-gray-500"><Clock className="mr-1 inline h-3 w-3" />{fmtDuration(s.durationMin)}</p></div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-bold">{formatINR(s.price)}</p>
                <button onClick={() => cart.toggleService(salon.id, s.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          <Link to={`/app/salon/${salon.id}`} className="flex items-center gap-1.5 p-4 text-sm font-bold text-brand-600"><Plus className="h-4 w-4" />Add more services</Link>
        </Card>

        {/* Stylist */}
        <Card className="p-4">
          <p className="mb-3 text-sm font-extrabold">Choose your stylist</p>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 no-scrollbar">
            <button onClick={() => cart.set({ stylistId: null, time: null })} className="flex w-20 shrink-0 flex-col items-center gap-1.5">
              <span className={cn('flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-plum-100 ring-offset-2', !cart.stylistId && 'ring-2 ring-brand-600')}><Sparkles className="h-6 w-6 text-brand-600" /></span>
              <span className="text-xs font-bold">Any</span>
              <span className="-mt-1 text-[10px] text-gray-500">Earliest slot</span>
            </button>
            {stylists.map((st) => (
              <button key={st.id} onClick={() => cart.set({ stylistId: st.id, time: null })} className="flex w-20 shrink-0 flex-col items-center gap-1.5">
                <Avatar name={st.name} size="h-14 w-14" className={cn('ring-offset-2', cart.stylistId === st.id && 'ring-2 ring-brand-600')} />
                <span className="text-xs font-bold">{st.name}</span>
                <span className="-mt-1 text-[10px] text-gray-500">★ {st.rating}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Date & slot */}
        <Card className="p-4">
          <p className="mb-3 text-sm font-extrabold">Select date & time</p>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            {days.map((d) => (
              <button key={d.iso} onClick={() => cart.set({ date: d.iso, time: null })} className={cn('flex w-14 shrink-0 flex-col items-center rounded-xl border py-2', date === d.iso ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200')}>
                <span className={cn('text-[10px] font-semibold uppercase', date === d.iso ? 'text-white/80' : 'text-gray-500')}>{d.day}</span>
                <span className="text-lg font-extrabold">{d.date}</span>
                <span className={cn('text-[10px]', date === d.iso ? 'text-white/80' : 'text-gray-400')}>{d.month}</span>
              </button>
            ))}
          </div>

          {firstFree && !cart.time && (
            <button onClick={() => cart.set({ time: firstFree.time })} className="mt-3 flex w-full items-center gap-2 rounded-xl bg-emerald-50 p-3 text-left text-sm ring-1 ring-emerald-100">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span className="flex-1"><b>Smart pick:</b> earliest at {firstFree.label}{cart.stylistId ? ` with ${stylists.find((s) => s.id === cart.stylistId)?.name}` : ` with ${stylists[0]?.name}`}</span>
              <ChevronRight className="h-4 w-4 text-emerald-700" />
            </button>
          )}

          {(['Morning', 'Afternoon', 'Evening'] as const).map((p) => {
            const ps = slots.filter((s) => s.period === p)
            if (!ps.length) return null
            return (
              <div key={p} className="mt-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-gray-500">{p === 'Morning' ? <Sunrise className="h-3.5 w-3.5 text-amber-500" /> : p === 'Afternoon' ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />} {p} <span className="text-gray-400">· {ps.filter((s) => s.available).length} available</span></p>
                <div className="grid grid-cols-4 gap-2">
                  {ps.map((s) => (
                    <button
                      key={s.time}
                      disabled={!s.available}
                      onClick={() => cart.set({ time: s.time })}
                      className={cn(
                        'rounded-lg border py-2 text-xs font-semibold transition',
                        cart.time === s.time ? 'border-brand-600 bg-brand-600 text-white' : s.available ? 'border-gray-200 hover:border-brand-400' : 'border-gray-100 bg-gray-50 text-gray-300 line-through',
                      )}
                    >
                      {s.label.replace(' ', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </Card>

        {/* Offers */}
        <Card className="p-4">
          <div role="button" onClick={() => setCouponOpen(true)} className="flex w-full cursor-pointer items-center gap-3 text-left">
            <Tag className="h-5 w-5 text-brand-600" />
            <div className="flex-1">
              {offer ? (
                <><p className="text-sm font-bold">‘{offer.code}’ applied</p><p className="text-xs font-semibold text-emerald-600">You save {formatINR(bill.coupon)}</p></>
              ) : (
                <><p className="text-sm font-bold">Apply coupon</p><p className="text-xs text-gray-500">{db.offers.filter((o) => o.active).length} offers available</p></>
              )}
            </div>
            {offer ? <button onClick={(e) => { e.stopPropagation(); cart.set({ coupon: null }) }} className="text-xs font-bold text-red-500">Remove</button> : <ChevronRight className="h-5 w-5 text-gray-400" />}
          </div>
          <div className="my-3 border-t border-dashed border-gray-200" />
          <div className="flex items-center gap-3">
            <Coins className="h-5 w-5 text-amber-500" />
            <div className="flex-1"><p className="text-sm font-bold">Use Glam points</p><p className="text-xs text-gray-500">Balance {auth.points} pts · max 20% of bill</p></div>
            <Toggle checked={cart.usePoints} onChange={(v) => cart.set({ usePoints: v })} />
          </div>
          {!auth.passMember && (
            <Link to="/app/pass" className="mt-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-gray-900 to-gray-700 p-3 text-white">
              <Crown className="h-5 w-5 text-amber-300" />
              <p className="flex-1 text-xs"><b>Save {formatINR(Math.round(bill.subtotal * 0.1) + (cart.mode === 'home' ? 99 : 0))} more</b> on this booking with {brand.passName}</p>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </Card>

        {/* Reminders */}
        <Card className="flex items-center gap-3 p-4">
          <Bell className="h-5 w-5 text-sky-600" />
          <div className="flex-1"><p className="text-sm font-bold">WhatsApp & SMS reminders</p><p className="text-xs text-gray-500">1 day and 1 hour before your slot</p></div>
          <Toggle checked={cart.reminders} onChange={(v) => cart.set({ reminders: v })} />
        </Card>

        {/* Bill */}
        <Card className="p-4">
          <p className="mb-3 text-sm font-extrabold">Bill details</p>
          <div className="space-y-2 text-sm">
            <Row l="Item total" r={<>{bill.mrpTotal > bill.subtotal && <span className="mr-1.5 text-xs text-gray-400 line-through">{formatINR(bill.mrpTotal)}</span>}{formatINR(bill.subtotal)}</>} />
            {bill.coupon > 0 && <Row l={`Coupon (${offer?.code})`} r={`−${formatINR(bill.coupon)}`} green />}
            {bill.passDiscount > 0 && <Row l={`${brand.passName} discount`} r={`−${formatINR(bill.passDiscount)}`} green />}
            {bill.pointsUsed > 0 && <Row l="Glam points" r={`−${formatINR(bill.pointsUsed)}`} green />}
            {cart.mode === 'home' && <Row l="Home visit fee" r={bill.homeFee ? formatINR(bill.homeFee) : <span className="text-emerald-600">FREE</span>} />}
            <Row l="Platform fee" r={formatINR(bill.platformFee)} />
            <Row l="Taxes & charges" r={formatINR(bill.taxes)} />
            <div className="border-t border-gray-100 pt-2"><Row l={<b>To pay</b>} r={<b className="text-base">{formatINR(bill.total)}</b>} /></div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"><Coins className="h-3.5 w-3.5 shrink-0" />You’ll earn <b>{bill.earnPoints} Glam points</b> on this booking</p>
        </Card>

        <div className="flex items-start gap-2 px-1 text-xs text-gray-500">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <p><b className="text-gray-700">Free cancellation</b> up to 2 hours before your slot. Reschedule anytime from My Bookings.</p>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-gray-100 bg-white p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:absolute">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-lg font-extrabold">{formatINR(bill.total)}</p>
            <p className="truncate text-[11px] text-gray-500">{cart.time ? `${days.find((d) => d.iso === date)?.day}, ${to12h(cart.time)}` : 'Select a slot'} · {fmtDuration(bill.duration)}</p>
          </div>
          <Button size="lg" className="flex-1" disabled={!canPay} onClick={() => setPayOpen(true)}>
            {!cart.time ? 'Pick a time slot' : cart.mode === 'home' && !cart.addressId ? 'Add address' : 'Proceed to pay'}
          </Button>
        </div>
      </div>

      {/* Coupons */}
      <Sheet open={couponOpen} onClose={() => setCouponOpen(false)} title="Apply coupon">
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="input uppercase" placeholder="Enter coupon code" />
          <Button variant="secondary" onClick={() => {
            const o = db.offers.find((x) => x.code === code && x.active)
            if (!o) return toast('Invalid coupon code')
            cart.set({ coupon: o.code }); setCouponOpen(false); toast(`🎉 ${o.code} applied!`)
          }}>Apply</Button>
        </div>
        <div className="mt-4 space-y-3">
          {db.offers.filter((o) => o.active && (o.scope === 'platform' || o.salonId === salon.id)).map((o) => {
            const d = offerDiscount(o, bill.subtotal)
            const ok = d > 0 && (o.code !== 'PASS30' || auth.passMember)
            return (
              <div key={o.id} className={cn('rounded-2xl border p-4', ok ? 'border-gray-200' : 'border-gray-100 opacity-60')}>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border border-dashed border-brand-400 bg-brand-50 px-2 py-0.5 text-xs font-extrabold tracking-wider text-brand-700">{o.code}</span>
                  <button disabled={!ok} onClick={() => { cart.set({ coupon: o.code }); setCouponOpen(false); toast(`🎉 ${o.code} applied!`) }} className="text-sm font-extrabold text-brand-600 disabled:text-gray-400">APPLY</button>
                </div>
                <p className="mt-2 text-sm font-bold">{o.title}</p>
                <p className="text-xs text-gray-500">{ok ? `Save ${formatINR(d)} on this booking` : o.code === 'PASS30' ? `Only for ${brand.passName} members` : `Add ${formatINR(o.minOrder - bill.subtotal)} more to unlock`}</p>
              </div>
            )
          })}
        </div>
      </Sheet>

      {/* Address */}
      <Sheet open={addrOpen} onClose={() => setAddrOpen(false)} title="Add address" footer={<Button className="w-full" disabled={!newAddr} onClick={() => { auth.addAddress('Other', newAddr); setAddrOpen(false); setNewAddr('') }}>Save address</Button>}>
        <div className="mb-3 h-36 rounded-2xl bg-[#e8efe6] ring-1 ring-gray-200" />
        <textarea value={newAddr} onChange={(e) => setNewAddr(e.target.value)} className="input h-24" placeholder="House / flat no., building, street, landmark" />
      </Sheet>

      {/* Payment */}
      <Sheet open={payOpen} onClose={() => !paying && setPayOpen(false)} title="Payment" footer={
        <Button size="lg" className="w-full" onClick={confirm} disabled={paying}>
          {paying ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Processing…</> : payMethod === 'cash' ? `Confirm booking · ${formatINR(bill.total)}` : `Pay ${formatINR(bill.total)}`}
        </Button>
      }>
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
            <Img src={salon.images[0]} alt={salon.name} className="h-12 w-12 rounded-xl" />
            <div className="text-sm"><p className="font-bold">{salon.name}</p><p className="text-xs text-gray-500">{days.find((d) => d.iso === date)?.day} {days.find((d) => d.iso === date)?.date} {days.find((d) => d.iso === date)?.month} · {cart.time && to12h(cart.time)} · {cart.mode === 'home' ? 'At home' : 'At salon'}</p></div>
          </div>

          <PayOption icon={<Wallet className="h-5 w-5" />} title="UPI" sub="Google Pay, PhonePe, Paytm, BHIM" active={payMethod === 'upi'} onClick={() => setPayMethod('upi')} badge="Recommended" />
          {payMethod === 'upi' && (
            <div className="grid grid-cols-4 gap-2 pl-2">
              {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((a) => (
                <button key={a} onClick={() => setUpiApp(a)} className={cn('rounded-xl border py-2.5 text-xs font-bold', upiApp === a ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200')}>{a}</button>
              ))}
            </div>
          )}
          <PayOption icon={<CreditCard className="h-5 w-5" />} title="Credit / Debit card" sub="Visa •••• 4242" active={payMethod === 'card'} onClick={() => setPayMethod('card')} />
          <PayOption icon={<Banknote className="h-5 w-5" />} title="Pay at salon" sub={cart.mode === 'home' ? 'Pay the professional after service' : 'Cash or UPI after your service'} active={payMethod === 'cash'} onClick={() => setPayMethod('cash')} />
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400"><ShieldCheck className="h-3.5 w-3.5" />100% secure payments · Razorpay</p>
        </div>
      </Sheet>
    </div>
  )
}

function Header({ onBack, title, subtitle }: { onBack: () => void; title: string; subtitle?: string }) {
  return (
    <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-3">
      <button onClick={onBack} className="rounded-full p-1.5 hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></button>
      <div className="min-w-0"><p className="truncate font-extrabold">{title}</p>{subtitle && <p className="truncate text-xs text-gray-500">{subtitle}</p>}</div>
    </div>
  )
}

function Row({ l, r, green }: { l: React.ReactNode; r: React.ReactNode; green?: boolean }) {
  return <div className={cn('flex items-center justify-between', green ? 'text-emerald-600' : 'text-gray-700')}><span>{l}</span><span>{r}</span></div>
}

function PayOption({ icon, title, sub, active, onClick, badge }: { icon: React.ReactNode; title: string; sub: string; active: boolean; onClick: () => void; badge?: string }) {
  return (
    <button onClick={onClick} className={cn('flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left', active ? 'border-brand-500 bg-brand-50/50' : 'border-gray-200')}>
      <span className="rounded-xl bg-white p-2 text-gray-700 ring-1 ring-gray-200">{icon}</span>
      <div className="flex-1"><p className="flex items-center gap-2 text-sm font-bold">{title}{badge && <Badge tone="green">{badge}</Badge>}</p><p className="text-xs text-gray-500">{sub}</p></div>
      <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', active ? 'border-brand-600 bg-brand-600' : 'border-gray-300')}>{active && <Check className="h-3 w-3 text-white" strokeWidth={3} />}</span>
    </button>
  )
}
