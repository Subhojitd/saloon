import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, MapPin, Search, Mic, Home as HomeIcon, Crown, RotateCcw, Zap, ChevronRight, Timer } from 'lucide-react'
import { Avatar, Sheet, Chip, Img } from '../../components/ui'
import { SalonCard, SectionTitle, WaitBadge } from '../../components/common'
import { categories, getService } from '../../data/mock'
import { useAuth, useCart, useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { LocationPicker } from './Onboarding'
import type { CategoryId } from '../../data/types'

export default function Home() {
  const { city, area, name, points, passMember, setLocation } = useAuth()
  const { salons, offers, bookings, myQueueToken } = useDb()
  const cart = useCart()
  const nav = useNavigate()
  const [locOpen, setLocOpen] = useState(false)
  const [cat, setCat] = useState<CategoryId | null>(null)

  const citySalons = salons.filter((s) => s.city === city && s.status === 'active')
  const filtered = cat ? citySalons.filter((s) => s.categories.includes(cat)) : citySalons
  const topRated = [...citySalons].sort((a, b) => b.rating - a.rating).slice(0, 5)
  const lowWait = citySalons.filter((s) => s.walkIn && s.isOpen).sort((a, b) => a.waitMin - b.waitMin).slice(0, 4)
  const last = bookings.find((b) => b.customer.startsWith('Ananya') && b.status === 'completed')
  const lastSalon = last && salons.find((s) => s.id === last.salonId)
  const hour = new Date().getHours()

  const rebook = () => {
    if (!last) return
    cart.clear()
    last.serviceIds.forEach((id) => cart.toggleService(last.salonId, id))
    nav('/app/checkout')
  }

  return (
    <div>
      {/* Header */}
      <header className="bg-gradient-to-b from-brand-50 to-gray-50 px-4 pb-3 pt-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setLocOpen(true)} className="min-w-0 text-left">
            <span className="flex items-center gap-1 text-base font-extrabold">
              <MapPin className="h-5 w-5 fill-brand-600 text-white" /> {area.split(' ')[0]} {area.split(' ')[1] ?? ''}
              <ChevronDown className="h-4 w-4" />
            </span>
            <span className="block truncate pl-6 text-xs text-gray-500">{area}, {city}</span>
          </button>
          <Link to="/app/profile"><Avatar name={name} /></Link>
        </div>
        <Link to="/app/search" className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-card ring-1 ring-gray-100">
          <Search className="h-5 w-5 text-brand-600" />
          <span className="flex-1 text-sm text-gray-400">Search “haircut”, “facial”, “bridal”…</span>
          <span className="h-5 w-px bg-gray-200" />
          <Mic className="h-5 w-5 text-brand-600" />
        </Link>
      </header>

      <div className="space-y-7 px-4 pt-2">
        {/* Greeting + points */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-extrabold">Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, {name} 👋</p>
            <p className="text-xs text-gray-500">Ready for a fresh look?</p>
          </div>
          <Link to="/app/offers" className="rounded-xl bg-amber-50 px-3 py-1.5 text-right ring-1 ring-amber-100">
            <p className="text-[10px] font-semibold uppercase text-amber-700">Glam points</p>
            <p className="text-sm font-extrabold text-amber-800">🪙 {points}</p>
          </Link>
        </div>

        {/* Live queue card */}
        {myQueueToken && (
          <Link to="/app/queue" className="flex items-center gap-3 rounded-2xl bg-gray-900 p-4 text-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-lg font-extrabold">#{myQueueToken.token}</div>
            <div className="flex-1"><p className="text-sm font-bold">You’re in the queue</p><p className="text-xs text-white/60">Tap to see live position</p></div>
            <Timer className="h-5 w-5 animate-pulse text-brand-400" />
          </Link>
        )}

        {/* Categories */}
        <section>
          <SectionTitle title="What are you looking for?" />
          <div className="grid grid-cols-3 gap-3">
            {categories.map((c) => (
              <button key={c.id} onClick={() => nav(`/app/search?cat=${c.id}`)} className={`flex flex-col items-center gap-1 rounded-2xl bg-gradient-to-b ${c.color} py-3.5 ring-1 ring-black/5 transition active:scale-95`}>
                <span className="text-3xl">{c.emoji}</span>
                <span className="text-xs font-bold text-gray-800">{c.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Offers carousel */}
        <section className="-mx-4">
          <div className="flex snap-x gap-3 overflow-x-auto px-4 no-scrollbar">
            {offers.filter((o) => o.active && o.scope === 'platform').map((o) => (
              <Link to="/app/offers" key={o.id} className={`relative flex h-32 w-72 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${o.gradient} p-4 text-white`}>
                <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
                <span className="absolute -bottom-10 right-8 h-24 w-24 rounded-full bg-white/10" />
                <div>
                  <p className="text-xl font-extrabold leading-tight">{o.title}</p>
                  <p className="text-xs text-white/80">{o.subtitle}</p>
                </div>
                <span className="w-fit rounded-lg border border-dashed border-white/60 px-2 py-0.5 text-xs font-bold tracking-wider">{o.code}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Repeat booking */}
        {last && lastSalon && (
          <section className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-gray-100">
            <Img src={lastSalon.images[0]} alt={lastSalon.name} className="h-14 w-14 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase text-gray-400">Book again</p>
              <p className="truncate text-sm font-bold">{last.serviceIds.map((id) => getService(id)?.name).join(' + ')}</p>
              <p className="truncate text-xs text-gray-500">{lastSalon.name} · {formatINR(last.amount)}</p>
            </div>
            <button onClick={rebook} className="flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700"><RotateCcw className="h-3.5 w-3.5" /> Repeat</button>
          </section>
        )}

        {/* Home service + Pass banners */}
        <section className="grid grid-cols-2 gap-3">
          <Link to="/app/search?home=1" className="relative overflow-hidden rounded-2xl bg-plum-700 p-4 text-white">
            <HomeIcon className="h-7 w-7 text-plum-100" />
            <p className="mt-6 text-base font-extrabold leading-tight">Salon at home</p>
            <p className="text-xs text-white/70">Experts at your door in 60 mins</p>
            <ChevronRight className="absolute bottom-4 right-3 h-5 w-5" />
          </Link>
          <Link to="/app/pass" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-gray-700 p-4 text-white">
            <Crown className="h-7 w-7 text-amber-300" />
            <p className="mt-6 text-base font-extrabold leading-tight">{brand.passName}</p>
            <p className="text-xs text-white/70">{passMember ? 'You’re a member ✨' : 'Extra 10% off + free home visits'}</p>
            <ChevronRight className="absolute bottom-4 right-3 h-5 w-5" />
          </Link>
        </section>

        {/* Low wait */}
        {lowWait.length > 0 && (
          <section>
            <SectionTitle title="Walk in now · low wait" action={<Zap className="h-4 w-4 text-amber-500" />} />
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {lowWait.map((s) => (
                <Link key={s.id} to={`/app/salon/${s.id}`} className="w-44 shrink-0 rounded-2xl bg-white p-3 shadow-card ring-1 ring-gray-100">
                  <Img src={s.images[0]} alt={s.name} className="h-20 w-full rounded-xl" seed={s.id.charCodeAt(1)} />
                  <p className="mt-2 truncate text-sm font-bold">{s.name}</p>
                  <p className="mb-1.5 text-xs text-gray-500">{s.distanceKm} km</p>
                  <WaitBadge salon={s} compact />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Top rated */}
        <section>
          <SectionTitle title="Top rated near you" />
          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 no-scrollbar">
            {topRated.map((s) => <SalonCard key={s.id} salon={s} variant="compact" />)}
          </div>
        </section>

        {/* All salons */}
        <section>
          <SectionTitle title={`${filtered.length} salons around you`} />
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
            <Chip active={!cat} onClick={() => setCat(null)}>All</Chip>
            {categories.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>{c.emoji} {c.name}</Chip>)}
          </div>
          <div className="space-y-4">
            {filtered.map((s) => <SalonCard key={s.id} salon={s} />)}
          </div>
        </section>

        <div className="pb-6 pt-4 text-center">
          <p className="text-3xl font-extrabold text-gray-300">Look good,<br />feel good ❤️</p>
        </div>
      </div>

      <Sheet open={locOpen} onClose={() => setLocOpen(false)} title="Select location">
        <LocationPicker onPick={(c, a) => { setLocation(c, a); setLocOpen(false) }} />
      </Sheet>
    </div>
  )
}
