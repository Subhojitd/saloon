import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Heart, Share2, MapPin, Clock, ShieldCheck, Home, Navigation, Phone, Users, ChevronRight, Check, BadgePercent, Star } from 'lucide-react'
import { Img, RatingPill, Tabs, Badge, Avatar, Stars, Button, Sheet, Chip, cn, toast } from '../../components/ui'
import { ServiceRow, WaitBadge, DemoNote, CategoryIcon } from '../../components/common'
import { categories, stylists as allStylists } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { formatINR } from '../../config/brand'
import type { Stylist } from '../../data/types'
import { fmtDuration } from '../../lib/booking'

type Tab = 'services' | 'stylists' | 'reviews' | 'about'

export default function SalonDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const db = useDb()
  const salon = db.salons.find((s) => s.id === id)
  const svcs = db.services.filter((s) => s.salonId === id)
  const stylists = allStylists.filter((s) => s.salonId === id)
  const reviews = db.reviews.filter((r) => r.salonId === id)
  const offers = db.offers.filter((o) => o.active && (o.scope === 'platform' || o.salonId === id)).slice(0, 3)
  const cart = useCart()
  const { favourites, toggleFav } = useAuth()
  const [tab, setTab] = useState<Tab>('services')
  const [img, setImg] = useState(0)
  const [homeOnly, setHomeOnly] = useState(false)
  const [stylist, setStylist] = useState<Stylist | null>(null)
  const [queueOpen, setQueueOpen] = useState(false)

  if (!salon) return <div className="p-8 text-center">Salon not found</div>

  const inCart = cart.salonId === id ? cart.serviceIds : []
  const cartSvcs = svcs.filter((s) => inCart.includes(s.id))
  const total = cartSvcs.reduce((a, s) => a + s.price, 0)
  const fav = favourites.includes(id)
  const shownSvcs = homeOnly ? svcs.filter((s) => s.homeService) : svcs
  const grouped = salon.categories.map((c) => ({ cat: categories.find((x) => x.id === c)!, items: shownSvcs.filter((s) => s.category === c) })).filter((g) => g.items.length)
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }))

  return (
    <div className={cn(inCart.length > 0 && 'pb-24')}>
      {/* Gallery */}
      <div className="relative">
        <Img src={salon.images[img]} alt={salon.name} seed={img} className="h-64 w-full" />
        <div className="absolute inset-x-0 top-0 flex justify-between p-4">
          <button onClick={() => nav(-1)} className="rounded-full bg-white/90 p-2 shadow"><ArrowLeft className="h-5 w-5" /></button>
          <div className="flex gap-2">
            <button onClick={() => { navigator.clipboard?.writeText(location.href); toast('Link copied') }} className="rounded-full bg-white/90 p-2 shadow"><Share2 className="h-5 w-5" /></button>
            <button onClick={() => toggleFav(id)} className="rounded-full bg-white/90 p-2 shadow"><Heart className={cn('h-5 w-5', fav && 'fill-brand-600 text-brand-600')} /></button>
          </div>
        </div>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {salon.images.map((_, i) => <button key={i} onClick={() => setImg(i)} className={cn('h-1.5 rounded-full transition-all', i === img ? 'w-5 bg-white' : 'w-1.5 bg-white/60')} />)}
        </div>
      </div>

      {/* Info */}
      <div className="relative -mt-5 rounded-t-3xl bg-white px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{salon.name}</h1>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500"><MapPin className="h-3.5 w-3.5" />{salon.area}, {salon.city} · {salon.distanceKm} km</p>
          </div>
          <div className="text-center">
            <RatingPill value={salon.rating} />
            <p className="mt-1 text-[10px] text-gray-500">{salon.reviewCount.toLocaleString('en-IN')} ratings</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone={salon.isOpen ? 'green' : 'red'}><Clock className="h-3 w-3" />{salon.isOpen ? `Open · till ${salon.closeTime}` : `Closed · opens ${salon.openTime}`}</Badge>
          {salon.hygieneVerified && <Badge tone="green"><ShieldCheck className="h-3 w-3" />Hygiene verified</Badge>}
          {salon.homeService && <Badge tone="plum"><Home className="h-3 w-3" />Home service</Badge>}
          <Badge tone="blue">{salon.gender === 'unisex' ? 'Unisex' : salon.gender === 'men' ? 'Men only' : 'Women only'}</Badge>
        </div>

        {salon.walkIn && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-500">Live walk-in status</p>
              <div className="mt-1"><WaitBadge salon={salon} /></div>
            </div>
            <Button size="sm" variant="dark" onClick={() => setQueueOpen(true)}><Users className="h-3.5 w-3.5" />Join queue</Button>
          </div>
        )}

        <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 no-scrollbar">
          {offers.map((o) => (
            <div key={o.id} className="flex w-60 shrink-0 items-center gap-2.5 rounded-xl border border-gray-200 p-2.5">
              <BadgePercent className="h-8 w-8 shrink-0 rounded-lg bg-brand-50 p-1.5 text-brand-600" />
              <div className="min-w-0"><p className="truncate text-sm font-bold">{o.title}</p><p className="truncate text-[11px] text-gray-500">Use {o.code}</p></div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-semibold">
          <a className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2.5"><Navigation className="h-4 w-4 text-brand-600" />Directions</a>
          <a className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2.5"><Phone className="h-4 w-4 text-brand-600" />Call</a>
          <button onClick={() => setTab('reviews')} className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-2.5"><Star className="h-4 w-4 text-brand-600" />Reviews</button>
        </div>
      </div>

      <div className="sticky top-0 z-20 bg-white">
        <Tabs<Tab> value={tab} onChange={setTab} className="px-2" tabs={[
          { id: 'services', label: `Services (${svcs.length})` },
          { id: 'stylists', label: 'Stylists' },
          { id: 'reviews', label: 'Reviews' },
          { id: 'about', label: 'About' },
        ]} />
      </div>

      <div className="bg-white px-4">
        {tab === 'services' && (
          <div className="pb-6">
            {salon.homeService && (
              <div className="flex items-center gap-2 py-3">
                <Chip active={!homeOnly} onClick={() => setHomeOnly(false)}>All services</Chip>
                <Chip active={homeOnly} onClick={() => setHomeOnly(true)}><span className="inline-flex items-center gap-1.5"><Home className="h-3.5 w-3.5" />Available at home</span></Chip>
              </div>
            )}
            {grouped.map((g) => (
              <div key={g.cat.id}>
                <h3 className="flex items-center gap-2 pt-5 text-base font-extrabold"><CategoryIcon id={g.cat.id} boxed />{g.cat.name} <span className="font-medium text-gray-400">({g.items.length})</span></h3>
                <div className="divide-y divide-dashed divide-gray-200">
                  {g.items.map((s) => <ServiceRow key={s.id} svc={s} selected={inCart.includes(s.id)} onToggle={() => {
                    if (cart.salonId && cart.salonId !== id && cart.serviceIds.length) toast('Cart replaced with this salon')
                    cart.toggleService(id, s.id)
                  }} />)}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'stylists' && (
          <div className="space-y-3 py-4">
            <p className="text-sm text-gray-500">Pick a favourite stylist during booking, or choose “Any available” for the earliest slot.</p>
            {stylists.map((st) => (
              <button key={st.id} onClick={() => setStylist(st)} className="flex w-full items-center gap-3 rounded-2xl border border-gray-100 p-3 text-left hover:bg-gray-50">
                <Avatar name={st.name} size="h-14 w-14" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{st.name}</p>
                  <p className="text-xs text-gray-500">{st.role} · {st.experienceYrs} yrs exp</p>
                  <div className="mt-1 flex items-center gap-2"><RatingPill value={st.rating} /><span className="text-[11px] font-semibold text-emerald-700">Next free {st.nextFree}</span></div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
            ))}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="py-4">
            <div className="flex items-center gap-5 rounded-2xl bg-gray-50 p-4">
              <div className="text-center">
                <p className="text-4xl font-extrabold">{salon.rating.toFixed(1)}</p>
                <Stars value={Math.round(salon.rating)} size="h-3.5 w-3.5" />
                <p className="mt-1 text-[11px] text-gray-500">{salon.reviewCount} reviews</p>
              </div>
              <div className="flex-1 space-y-1">
                {dist.map((d) => (
                  <div key={d.n} className="flex items-center gap-2 text-xs">
                    <span className="w-3">{d.n}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${(d.c / Math.max(1, reviews.length)) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 divide-y divide-gray-100">
              {reviews.map((r) => (
                <div key={r.id} className="py-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={r.user} size="h-8 w-8" />
                    <div className="flex-1"><p className="text-sm font-bold">{r.user}</p><p className="text-[11px] text-gray-400">{r.date}</p></div>
                    <RatingPill value={r.rating} />
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{r.text}</p>
                  {r.photos && <div className="mt-2 flex gap-2">{r.photos.map((p, i) => <Img key={i} src={p} alt="review" className="h-20 w-20 rounded-xl" />)}</div>}
                  {r.reply && <div className="mt-2 rounded-xl bg-gray-50 p-3 text-xs"><p className="font-bold text-gray-700">Response from salon</p><p className="mt-0.5 text-gray-600">{r.reply}</p></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div className="space-y-5 py-4 pb-8">
            <p className="text-sm leading-relaxed text-gray-700">{salon.about}</p>
            <div>
              <p className="label">Amenities</p>
              <div className="grid grid-cols-2 gap-2">{salon.amenities.map((a) => <p key={a} className="flex items-center gap-1.5 text-sm"><Check className="h-4 w-4 text-emerald-600" />{a}</p>)}</div>
            </div>
            <div>
              <p className="label">Timings</p>
              <p className="text-sm">Mon – Sun · {salon.openTime} – {salon.closeTime}</p>
            </div>
            <div>
              <p className="label">Address</p>
              <p className="text-sm">{salon.address}</p>
              <div className="mt-2 h-32 rounded-2xl bg-[#e8efe6] ring-1 ring-gray-200" />
            </div>
            <div>
              <p className="label">Cancellation policy</p>
              <p className="text-sm text-gray-600">Free cancellation up to 2 hours before your slot. Late cancellations may be charged 25% of the booking value.</p>
            </div>
          </div>
        )}
      </div>

      {/* Cart bar */}
      {inCart.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:absolute">
          <button onClick={() => nav('/app/checkout')} className="flex w-full animate-up items-center justify-between rounded-2xl bg-brand-600 px-5 py-3.5 text-white shadow-xl shadow-brand-600/30">
            <div className="text-left">
              <p className="text-xs font-semibold text-white/80">{inCart.length} service{inCart.length > 1 ? 's' : ''} · {fmtDuration(cartSvcs.reduce((a, s) => a + s.durationMin, 0))}</p>
              <p className="text-lg font-extrabold">{formatINR(total)}</p>
            </div>
            <span className="flex items-center gap-1 font-bold">Select slot <ChevronRight className="h-5 w-5" /></span>
          </button>
        </div>
      )}

      {/* Stylist portfolio */}
      <Sheet open={!!stylist} onClose={() => setStylist(null)} title={stylist?.name} footer={
        <Button className="w-full" onClick={() => { if (stylist) cart.set({ stylistId: stylist.id }); setStylist(null); toast(`${stylist?.name} selected as your stylist`); setTab('services') }}>Book with {stylist?.name}</Button>
      }>
        {stylist && (
          <div>
            <div className="flex items-center gap-3">
              <Avatar name={stylist.name} size="h-16 w-16" />
              <div>
                <p className="font-bold">{stylist.role}</p>
                <p className="text-sm text-gray-500">{stylist.experienceYrs} years experience</p>
                <RatingPill value={stylist.rating} className="mt-1" />
              </div>
            </div>
            <p className="label mt-5">Specialties</p>
            <div className="flex flex-wrap gap-2">{stylist.specialties.map((s) => <Badge key={s} tone="plum">{s}</Badge>)}</div>
            <p className="label mt-5">Portfolio · before & after</p>
            <div className="grid grid-cols-3 gap-2">{stylist.portfolio.map((p, i) => <Img key={i} src={p} alt="portfolio" seed={i} className="aspect-square w-full rounded-xl" />)}</div>
          </div>
        )}
      </Sheet>

      {/* Join queue */}
      <Sheet open={queueOpen} onClose={() => setQueueOpen(false)} title="Join the walk-in queue" footer={
        <Button className="w-full" onClick={() => { db.joinQueue(id); setQueueOpen(false); nav('/app/queue') }}>Get my token</Button>
      }>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-gray-50 p-4"><p className="text-3xl font-extrabold">{salon.queueCount}</p><p className="text-xs text-gray-500">people ahead</p></div>
            <div className="rounded-2xl bg-gray-50 p-4"><p className="text-3xl font-extrabold">~{salon.waitMin || 5}<span className="text-base"> min</span></p><p className="text-xs text-gray-500">estimated wait</p></div>
          </div>
          <p className="text-sm text-gray-600">Get a digital token and roam around freely. We’ll notify you when you’re <b>2nd in line</b> so you can walk in right on time.</p>
          <DemoNote>Wait times update live from the salon’s queue manager in the Partner panel.</DemoNote>
        </div>
      </Sheet>
    </div>
  )
}
