import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ArrowRight, Home as HomeIcon, Zap, ShieldCheck, CalendarCheck, Star, Store, ChevronRight } from 'lucide-react'
import { Img, Button } from '../../components/ui'
import { SalonCard, CategoryIcon, WaitBadge } from '../../components/common'
import { categories, IMG } from '../../data/mock'
import { useAuth, useDb } from '../../store'
import { brand } from '../../config/brand'
import { LocationMenu, PassStrip } from './shared'

export default function WebHome() {
  const { city } = useAuth()
  const { salons, offers } = useDb()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const live = salons.filter((s) => s.city === city && s.status === 'active')
  const top = [...live].sort((a, b) => b.rating - a.rating).slice(0, 4)
  const walkIn = live.filter((s) => s.walkIn && s.isOpen).sort((a, b) => a.waitMin - b.waitMin).slice(0, 4)
  const home = live.filter((s) => s.homeService).slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Img src={IMG.salon2} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/70 to-plum-900/60" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-300">{live.length}+ salons in {city}</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">Your next look, booked in seconds.</h1>
          <p className="mt-4 max-w-xl text-lg text-white/75">Discover top-rated salons, spas and stylists near you. Pick a slot, skip the queue, or get pampered at home.</p>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/web/salons${q ? `?q=${encodeURIComponent(q)}` : ''}`) }} className="mt-8 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center">
            <div className="border-b border-gray-100 pb-2 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-2"><LocationMenu /></div>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-xl py-3 pl-11 pr-3 text-base outline-none" placeholder="Haircut, facial, bridal makeup, salon name…" />
            </div>
            <Button size="lg" type="submit">Search</Button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {['Haircut', 'Beard trim', 'Hair spa', 'Facial', 'Gel manicure'].map((t) => (
              <button key={t} onClick={() => nav(`/web/salons?q=${encodeURIComponent(t)}`)} className="rounded-full bg-white/10 px-3 py-1.5 font-medium text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20">{t}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 text-sm sm:px-6 lg:grid-cols-4">
          {[[CalendarCheck, 'Instant confirmation', 'Real-time slots'], [ShieldCheck, 'Hygiene verified', 'Audited salons'], [Star, '4.6 average rating', 'From 50,000+ reviews'], [Zap, 'Live wait times', 'Walk in, zero waiting']].map(([I, t, s]) => {
            const Icon = I as typeof Zap
            return <div key={t as string} className="flex items-center gap-3"><Icon className="h-9 w-9 shrink-0 rounded-xl bg-white p-2 text-brand-600 ring-1 ring-gray-100" /><div><p className="font-bold">{t as string}</p><p className="text-xs text-gray-500">{s as string}</p></div></div>
          })}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-14 sm:px-6">
        {/* Categories */}
        <section>
          <SectionHead title="Explore by category" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => (
              <Link key={c.id} to={`/web/salons?cat=${c.id}`} className="group relative aspect-[4/5] overflow-hidden rounded-3xl">
                <Img src={c.image} alt={c.name} className="h-full w-full transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <CategoryIcon id={c.id} className="h-5 w-5" />
                  <span className="mt-1 block text-lg font-extrabold">{c.name}</span>
                  <span className="text-xs text-white/70">{live.filter((s) => s.categories.includes(c.id)).length} salons</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Offers */}
        <section>
          <SectionHead title="Offers for you" to="/web/offers" />
          <div className="grid gap-4 md:grid-cols-3">
            {offers.filter((o) => o.active && o.scope === 'platform').slice(0, 3).map((o) => (
              <div key={o.id} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${o.gradient} p-6 text-white`}>
                <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                <p className="text-2xl font-extrabold">{o.title}</p>
                <p className="mt-1 text-sm text-white/80">{o.subtitle}</p>
                <span className="mt-5 inline-block rounded-lg border border-dashed border-white/60 px-3 py-1 text-sm font-bold tracking-wider">{o.code}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Top rated */}
        <section>
          <SectionHead title={`Top rated in ${city}`} to="/web/salons?sort=rating" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{top.map((s) => <SalonCard key={s.id} salon={s} base="/web" />)}</div>
        </section>

        {/* Walk in now */}
        {walkIn.length > 0 && (
          <section className="rounded-3xl bg-emerald-50/60 p-6 ring-1 ring-emerald-100 sm:p-8">
            <SectionHead title="Walk in now · shortest wait" icon={<Zap className="h-5 w-5 text-amber-500" />} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {walkIn.map((s) => (
                <Link key={s.id} to={`/web/salon/${s.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-gray-100 hover:shadow-lg">
                  <Img src={s.images[0]} alt={s.name} seed={s.id.charCodeAt(1)} className="h-16 w-16 shrink-0 rounded-xl" />
                  <div className="min-w-0"><p className="truncate font-bold">{s.name}</p><p className="mb-1 truncate text-xs text-gray-500">{s.area} · {s.distanceKm} km</p><WaitBadge salon={s} compact /></div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* At home */}
        <section className="grid items-center gap-8 overflow-hidden rounded-3xl bg-plum-900 text-white lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <HomeIcon className="h-10 w-10 text-plum-100" />
            <h2 className="mt-4 text-3xl font-extrabold">Salon at home</h2>
            <p className="mt-2 text-white/70">Certified professionals at your doorstep in as little as 60 minutes, with sanitised single-use kits.</p>
            <div className="mt-6 space-y-2">
              {home.slice(0, 3).map((s) => <Link key={s.id} to={`/web/salon/${s.id}`} className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-2.5 text-sm hover:bg-white/15"><span className="font-semibold">{s.name}</span><ChevronRight className="h-4 w-4" /></Link>)}
            </div>
            <Link to="/web/salons?home=1"><Button className="mt-6 bg-white text-plum-900 hover:bg-plum-50">Book at home <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          <Img src={IMG.makeup} alt="At home" className="hidden h-full min-h-[22rem] w-full lg:block" />
        </section>

        <PassStrip />

        {/* Partner CTA */}
        <section className="flex flex-col items-start gap-6 rounded-3xl bg-gradient-to-br from-brand-50 to-plum-50 p-8 ring-1 ring-brand-100 sm:flex-row sm:items-center sm:p-12">
          <Store className="h-14 w-14 shrink-0 rounded-2xl bg-white p-3 text-brand-600 shadow-card" />
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold">Own a salon or spa?</h2>
            <p className="mt-1 text-gray-600">List it on {brand.name} for free and fill every chair. Only {brand.commissionPct}% on online bookings.</p>
          </div>
          <Link to="/partner/onboarding"><Button size="lg">Partner with us</Button></Link>
        </section>
      </div>
    </div>
  )
}

function SectionHead({ title, to, icon }: { title: string; to?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">{icon}{title}</h2>
      {to && <Link to={to} className="flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline">See all <ArrowRight className="h-4 w-4" /></Link>}
    </div>
  )
}
