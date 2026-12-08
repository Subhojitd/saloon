import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Clock, ShieldCheck, Home, Heart, Share2, Users, Navigation, Phone, Check, Sparkles, ChevronRight, BadgePercent, Trash2, X } from 'lucide-react'
import { Img, RatingPill, Badge, Avatar, Stars, Button, Chip, Tabs, Sheet, cn, toast } from '../../components/ui'
import { ServiceRow, WaitBadge, CategoryIcon, DemoNote } from '../../components/common'
import { categories, stylists as allStylists } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { formatINR } from '../../config/brand'
import { fmtDuration, nextDays, slotsFor, to12h } from '../../lib/booking'
import { useRequireLogin } from './shared'

type Tab = 'services' | 'stylists' | 'reviews' | 'about'

export default function WebSalon() {
  const { id = '' } = useParams()
  const db = useDb()
  const cart = useCart()
  const { favourites, toggleFav } = useAuth()
  const requireLogin = useRequireLogin()
  const salon = db.salons.find((s) => s.id === id)
  const svcs = db.services.filter((s) => s.salonId === id)
  const stylists = allStylists.filter((s) => s.salonId === id)
  const reviews = db.reviews.filter((r) => r.salonId === id)
  const offers = db.offers.filter((o) => o.active && (o.scope === 'platform' || o.salonId === id)).slice(0, 3)
  const [tab, setTab] = useState<Tab>('services')
  const [gallery, setGallery] = useState<number | null>(null)
  const [homeOnly, setHomeOnly] = useState(false)
  const [queueOpen, setQueueOpen] = useState(false)
  const days = nextDays(7)
  const inCart = cart.salonId === id ? cart.serviceIds : []
  const date = cart.salonId === id && cart.date ? cart.date : days[0].iso
  const slots = useMemo(() => (salon ? slotsFor(salon, date, cart.stylistId) : []), [salon, date, cart.stylistId])

  if (!salon) return <div className="p-16 text-center text-gray-500">Salon not found. <Link to="/web/salons" className="font-bold text-brand-600">Browse salons</Link></div>

  const picked = svcs.filter((s) => inCart.includes(s.id))
  const total = picked.reduce((a, s) => a + s.price, 0)
  const duration = picked.reduce((a, s) => a + s.durationMin, 0)
  const shown = homeOnly ? svcs.filter((s) => s.homeService) : svcs
  const grouped = salon.categories.map((c) => ({ cat: categories.find((x) => x.id === c)!, items: shown.filter((s) => s.category === c) })).filter((g) => g.items.length)
  const fav = favourites.includes(id)
  const firstFree = slots.find((s) => s.available)
  const toggle = (sid: string) => {
    if (cart.salonId && cart.salonId !== id && cart.serviceIds.length) toast('Cart replaced with this salon')
    cart.toggleService(id, sid)
  }
  const pickSlot = (time: string) => cart.set({ time, date })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
        <Link to="/web" className="hover:text-gray-800">Home</Link><ChevronRight className="h-3.5 w-3.5" />
        <Link to="/web/salons" className="hover:text-gray-800">Salons in {salon.city}</Link><ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-gray-800">{salon.name}</span>
      </nav>

      {/* Gallery */}
      <div className="grid h-72 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:h-96">
        {[0, 1, 2].map((i) => (
          <button key={i} onClick={() => setGallery(i)} className={cn('relative overflow-hidden', i === 0 ? 'col-span-4 row-span-2 sm:col-span-2' : 'hidden sm:col-span-2 sm:block', i === 1 && 'sm:row-span-1')}>
            <Img src={salon.images[i % salon.images.length]} alt={salon.name} seed={i} className="h-full w-full transition duration-500 hover:scale-105" />
            {i === 2 && <span className="absolute bottom-3 right-3 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-bold">View all photos</span>}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Left */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{salon.name}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-gray-500"><MapPin className="h-4 w-4" />{salon.address} · {salon.distanceKm} km away</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone={salon.isOpen ? 'green' : 'red'}><Clock className="h-3 w-3" />{salon.isOpen ? `Open · till ${salon.closeTime}` : `Closed · opens ${salon.openTime}`}</Badge>
                {salon.hygieneVerified && <Badge tone="green"><ShieldCheck className="h-3 w-3" />Hygiene verified</Badge>}
                {salon.homeService && <Badge tone="plum"><Home className="h-3 w-3" />Home service</Badge>}
                <Badge tone="blue">{salon.gender === 'unisex' ? 'Unisex' : salon.gender === 'men' ? 'Men only' : 'Women only'}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right"><RatingPill value={salon.rating} /><p className="mt-1 text-xs text-gray-500">{salon.reviewCount.toLocaleString('en-IN')} ratings</p></div>
              <button onClick={() => { navigator.clipboard?.writeText(location.href); toast('Link copied') }} className="rounded-full border border-gray-200 p-2.5 hover:bg-gray-50" aria-label="Share"><Share2 className="h-4 w-4" /></button>
              <button onClick={() => toggleFav(id)} className="rounded-full border border-gray-200 p-2.5 hover:bg-gray-50" aria-label="Favourite"><Heart className={cn('h-4 w-4', fav && 'fill-brand-600 text-brand-600')} /></button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {salon.walkIn && (
              <div className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3 ring-1 ring-gray-100">
                <WaitBadge salon={salon} />
                <Button size="sm" variant="dark" onClick={() => setQueueOpen(true)}><Users className="h-3.5 w-3.5" />Join queue</Button>
              </div>
            )}
            {offers.map((o) => (
              <div key={o.id} className="flex items-center gap-2.5 rounded-2xl border border-gray-200 px-4 py-3">
                <BadgePercent className="h-5 w-5 text-brand-600" />
                <div><p className="text-sm font-bold">{o.title}</p><p className="text-xs text-gray-500">Use {o.code}</p></div>
              </div>
            ))}
          </div>

          <div className="sticky top-[65px] z-20 mt-8 bg-white">
            <Tabs<Tab> value={tab} onChange={setTab} tabs={[
              { id: 'services', label: `Services (${svcs.length})` }, { id: 'stylists', label: `Stylists (${stylists.length})` },
              { id: 'reviews', label: `Reviews (${reviews.length})` }, { id: 'about', label: 'About' },
            ]} />
          </div>

          {tab === 'services' && (
            <div>
              {salon.homeService && (
                <div className="flex gap-2 pt-4">
                  <Chip active={!homeOnly} onClick={() => setHomeOnly(false)}>All services</Chip>
                  <Chip active={homeOnly} onClick={() => setHomeOnly(true)}><span className="inline-flex items-center gap-1.5"><Home className="h-3.5 w-3.5" />Available at home</span></Chip>
                </div>
              )}
              {grouped.map((g) => (
                <div key={g.cat.id} className="mt-6">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold"><CategoryIcon id={g.cat.id} boxed />{g.cat.name}<span className="font-medium text-gray-400">({g.items.length})</span></h3>
                  <div className="grid gap-x-8 divide-y divide-dashed divide-gray-200 md:grid-cols-2 md:divide-y-0">
                    {g.items.map((s) => <div key={s.id} className="md:border-b md:border-dashed md:border-gray-200"><ServiceRow svc={s} selected={inCart.includes(s.id)} onToggle={() => toggle(s.id)} /></div>)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'stylists' && (
            <div className="grid gap-4 pt-6 sm:grid-cols-2">
              {stylists.map((st) => (
                <div key={st.id} className={cn('rounded-2xl border p-4', cart.stylistId === st.id ? 'border-brand-400 bg-brand-50/40' : 'border-gray-100')}>
                  <div className="flex items-center gap-3">
                    <Avatar name={st.name} size="h-14 w-14" />
                    <div className="flex-1"><p className="font-bold">{st.name}</p><p className="text-xs text-gray-500">{st.role} · {st.experienceYrs} yrs</p><RatingPill value={st.rating} className="mt-1" /></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">{st.specialties.map((x) => <Badge key={x} tone="plum">{x}</Badge>)}</div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">{st.portfolio.map((p, k) => <Img key={k} src={p} alt="work" seed={k} className="aspect-square rounded-lg" />)}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-700">Next free {st.nextFree}</span>
                    <Button size="sm" variant={cart.stylistId === st.id ? 'primary' : 'secondary'} onClick={() => { cart.set({ stylistId: st.id, time: null }); toast(`${st.name} selected`) }}>{cart.stylistId === st.id ? 'Selected' : 'Choose'}</Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="pt-6">
              <div className="flex items-center gap-6 rounded-2xl bg-gray-50 p-5">
                <div className="text-center"><p className="text-5xl font-extrabold">{salon.rating.toFixed(1)}</p><Stars value={Math.round(salon.rating)} /><p className="mt-1 text-xs text-gray-500">{salon.reviewCount} reviews</p></div>
                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((n) => {
                    const c = reviews.filter((r) => r.rating === n).length
                    return <div key={n} className="flex items-center gap-2 text-xs"><span className="w-3">{n}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${(c / Math.max(1, reviews.length)) * 100}%` }} /></div><span className="w-4 text-gray-400">{c}</span></div>
                  })}
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <div key={r.id} className="py-5">
                    <div className="flex items-center gap-3"><Avatar name={r.user} size="h-9 w-9" /><div className="flex-1"><p className="text-sm font-bold">{r.user}</p><p className="text-xs text-gray-400">{r.date}</p></div><RatingPill value={r.rating} /></div>
                    <p className="mt-2 text-gray-700">{r.text}</p>
                    {r.photos && <div className="mt-2 flex gap-2">{r.photos.map((p, i) => <Img key={i} src={p} alt="review" className="h-24 w-24 rounded-xl" />)}</div>}
                    {r.reply && <div className="mt-3 rounded-xl bg-gray-50 p-3 text-sm"><p className="text-xs font-bold text-gray-500">Response from {salon.name}</p><p className="mt-0.5">{r.reply}</p></div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'about' && (
            <div className="grid gap-8 pt-6 md:grid-cols-2">
              <div className="space-y-5">
                <p className="leading-relaxed text-gray-700">{salon.about}</p>
                <div><p className="label">Amenities</p><div className="grid grid-cols-2 gap-2">{salon.amenities.map((a) => <p key={a} className="flex items-center gap-1.5 text-sm"><Check className="h-4 w-4 text-emerald-600" />{a}</p>)}</div></div>
                <div><p className="label">Timings</p><p className="text-sm">Mon – Sun · {salon.openTime} – {salon.closeTime}</p></div>
                <div><p className="label">Cancellation policy</p><p className="text-sm text-gray-600">Free cancellation up to 2 hours before your slot.</p></div>
              </div>
              <div>
                <div className="h-56 rounded-2xl bg-[#e8efe6] ring-1 ring-gray-200" />
                <p className="mt-3 text-sm">{salon.address}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline"><Navigation className="h-4 w-4" />Directions</Button>
                  <Button size="sm" variant="outline"><Phone className="h-4 w-4" />{salon.phone}</Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: booking panel */}
        <aside>
          <div className="sticky top-24 rounded-3xl bg-white p-5 shadow-card ring-1 ring-gray-100">
            <p className="text-lg font-extrabold">Book an appointment</p>
            {picked.length === 0 ? (
              <div className="mt-4 rounded-2xl border-2 border-dashed border-gray-200 p-6 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-brand-400" />
                <p className="mt-2 text-sm font-semibold">Add services to get started</p>
                <p className="text-xs text-gray-500">Pick from the menu on the left</p>
              </div>
            ) : (
              <>
                <div className="mt-3 divide-y divide-gray-100">
                  {picked.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                      <span className="min-w-0"><span className="block truncate font-semibold">{s.name}</span><span className="text-xs text-gray-500">{fmtDuration(s.durationMin)}</span></span>
                      <span className="flex items-center gap-2 font-semibold">{formatINR(s.price)}<button onClick={() => toggle(s.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button></span>
                    </div>
                  ))}
                </div>

                <p className="label mt-4">Stylist</p>
                <select className="input" value={cart.stylistId ?? ''} onChange={(e) => cart.set({ stylistId: e.target.value || null, time: null })}>
                  <option value="">Any available (earliest slot)</option>
                  {stylists.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.role} · ★ {s.rating}</option>)}
                </select>

                <p className="label mt-4">Date</p>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((d) => (
                    <button key={d.iso} onClick={() => cart.set({ date: d.iso, time: null })} className={cn('flex flex-col items-center rounded-lg border py-1.5', date === d.iso ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 hover:border-brand-300')}>
                      <span className="text-[9px] font-semibold uppercase opacity-80">{d.day}</span><span className="text-sm font-extrabold">{d.date}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between"><p className="label mb-0">Time</p>{firstFree && <button onClick={() => pickSlot(firstFree.time)} className="text-xs font-bold text-emerald-700">Earliest: {firstFree.label}</button>}</div>
                <div className="mt-1.5 grid max-h-44 grid-cols-4 gap-1.5 overflow-y-auto pr-1">
                  {slots.map((s) => (
                    <button key={s.time} disabled={!s.available} onClick={() => pickSlot(s.time)} className={cn('rounded-lg border py-1.5 text-[11px] font-semibold', cart.time === s.time && cart.date === date ? 'border-brand-600 bg-brand-600 text-white' : s.available ? 'border-gray-200 hover:border-brand-400' : 'border-gray-100 bg-gray-50 text-gray-300 line-through')}>
                      {s.label.replace(' ', ' ')}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-gray-100 pt-4">
                  <div><p className="text-xs text-gray-500">{picked.length} service{picked.length > 1 ? 's' : ''} · {fmtDuration(duration)}</p><p className="text-2xl font-extrabold">{formatINR(total)}</p></div>
                  {cart.time && <p className="text-right text-xs text-gray-500">{days.find((d) => d.iso === date)?.day}, {to12h(cart.time)}</p>}
                </div>
                <Button size="lg" className="mt-3 w-full" disabled={!cart.time} onClick={() => requireLogin('/web/checkout')}>{cart.time ? 'Continue to checkout' : 'Pick a time slot'}</Button>
                <p className="mt-2 text-center text-[11px] text-gray-400">Free cancellation up to 2 hours before</p>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Gallery lightbox */}
      {gallery !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6" onClick={() => setGallery(null)}>
          <button className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white" aria-label="Close"><X className="h-6 w-6" /></button>
          <Img src={salon.images[gallery % salon.images.length]} alt={salon.name} className="max-h-[80vh] w-full max-w-4xl rounded-2xl" />
          <div className="absolute bottom-6 flex gap-2" onClick={(e) => e.stopPropagation()}>
            {salon.images.map((im, i) => <button key={i} onClick={() => setGallery(i)}><Img src={im} alt="" seed={i} className={cn('h-14 w-20 rounded-lg', i === gallery % salon.images.length ? 'ring-2 ring-white' : 'opacity-60')} /></button>)}
          </div>
        </div>
      )}

      <Sheet open={queueOpen} onClose={() => setQueueOpen(false)} title="Join the walk-in queue" footer={
        <Button className="w-full" onClick={() => { const t = db.joinQueue(id); setQueueOpen(false); toast(`You're in! Token #${t}. We'll SMS you when it's your turn.`) }}>Get my token</Button>
      }>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-gray-50 p-4"><p className="text-3xl font-extrabold">{salon.queueCount}</p><p className="text-xs text-gray-500">people ahead</p></div>
            <div className="rounded-2xl bg-gray-50 p-4"><p className="text-3xl font-extrabold">~{salon.waitMin || 5}<span className="text-base"> min</span></p><p className="text-xs text-gray-500">estimated wait</p></div>
          </div>
          <DemoNote>Wait times update live from the salon’s queue manager in the Partner panel.</DemoNote>
        </div>
      </Sheet>
    </div>
  )
}
