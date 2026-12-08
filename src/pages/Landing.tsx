import { Link } from 'react-router-dom'
import { Monitor, Smartphone, Store, ShieldCheck, ArrowRight, CalendarCheck, Users, Home, BadgePercent, Star, Crown, Sparkles, Bell, RotateCcw, Image as ImageIcon, MapPin, Wallet } from 'lucide-react'
import { Logo } from '../components/common'
import { Img } from '../components/ui'
import { IMG } from '../data/mock'
import { brand } from '../config/brand'

const panels = [
  { to: '/web', icon: Monitor, title: 'Customer website', text: 'Full desktop site: search with filters, salon pages with a live booking panel, checkout and account.', tag: 'Desktop web', grad: 'from-rose-500 to-plum-600' },
  { to: '/app', icon: Smartphone, title: 'Customer app', text: 'Discover salons, pick a stylist, book a slot, join live queues, and pay with UPI.', tag: 'Mobile-first', grad: 'from-brand-500 to-brand-700' },
  { to: '/partner', icon: Store, title: 'Salon partner panel', text: 'Bookings calendar, walk-in queue, services, staff, offers, reviews and weekly payouts.', tag: 'For salon owners', grad: 'from-gray-800 to-gray-950' },
  { to: '/admin', icon: ShieldCheck, title: 'Platform admin', text: 'Approve salons, manage commission, coupons, customers, refunds and support.', tag: 'For your team', grad: 'from-plum-600 to-plum-900' },
]

const features = [
  [CalendarCheck, 'Slot booking', 'Real-time availability per stylist, with smart earliest-slot suggestions'],
  [Users, 'Live queue & wait time', 'Digital walk-in tokens with live “~15 min wait” on every salon'],
  [Home, 'Salon at home', 'Book certified professionals to your doorstep'],
  [Star, 'Reviews & stylist choice', 'Ratings, photo reviews, stylist portfolios and salon replies'],
  [BadgePercent, 'Offers & coupons', 'Platform and salon-funded coupons, auto-applied at checkout'],
  [Sparkles, 'Glam points loyalty', 'Earn on every booking & review, burn up to 20% of the bill'],
  [Crown, `${brand.passName} membership`, 'Paid subscription: extra 10% off and free home visits'],
  [RotateCcw, 'One-tap rebook', 'Repeat your last service from the home screen'],
  [Bell, 'WhatsApp reminders', 'Confirmations and reminders on WhatsApp & SMS'],
  [ShieldCheck, 'Hygiene verified badge', 'Admin-audited trust badge for salons'],
  [ImageIcon, 'Stylist portfolios', 'Before / after work for each stylist'],
  [Wallet, 'UPI-first checkout', 'GPay, PhonePe, cards or pay at salon'],
] as const

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-100">Clickable prototype · v0.1</span>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">The Swiggy for salons</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
            Book salons, spas & stylists <span className="bg-gradient-to-r from-brand-600 to-plum-600 bg-clip-text text-transparent">in seconds.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-gray-600">{brand.name} connects customers with nearby salons. Customers book slots or walk in with zero waiting. Salons fill empty chairs and run their business from one dashboard.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/app" className="btn bg-brand-600 px-6 py-3.5 text-white shadow-lg shadow-brand-600/30 hover:bg-brand-700">Open customer app <ArrowRight className="h-5 w-5" /></Link>
            <button onClick={() => document.getElementById('panels')?.scrollIntoView({ behavior: 'smooth' })} className="btn border border-gray-200 px-6 py-3.5 hover:bg-gray-50">See all 4 views</button>
          </div>
          <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-600" />Kolkata · Bangalore</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-brand-600" />Men · Women · Spa · Bridal</span>
          </div>
        </div>
        <div className="relative mx-auto h-[520px] w-full max-w-sm">
          <div className="absolute inset-0 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-brand-200 to-plum-200" />
          <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] bg-gray-900 p-2.5 shadow-2xl">
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-white">
              <Img src={IMG.salon1} alt="Salon" className="h-1/2 w-full" />
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between"><p className="text-lg font-extrabold">Looks Studio</p><span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">4.7 ★</span></div>
                <p className="text-xs text-gray-500">Salt Lake Sector V · 1.2 km</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">● ~15 min wait · 3 in queue</span>
                <div className="grid grid-cols-4 gap-1.5 pt-1">{['10:30', '11:00', '4:30', '5:00'].map((t, i) => <span key={t} className={`rounded-lg border py-1.5 text-center text-[11px] font-semibold ${i === 2 ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200'}`}>{t}</span>)}</div>
                <div className="rounded-xl bg-brand-600 py-2.5 text-center text-sm font-bold text-white">Book · ₹598</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="panels" className="bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">One platform, four experiences</h2>
          <p className="mt-2 text-center text-gray-500">Click any panel to explore. All data is mock data and every button works.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {panels.map((p) => (
              <Link key={p.to} to={p.to} className="group overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-gray-100 transition hover:-translate-y-1 hover:shadow-xl">
                <div className={`bg-gradient-to-br ${p.grad} p-6 text-white`}>
                  <p.icon className="h-10 w-10" />
                  <p className="mt-8 text-xs font-bold uppercase tracking-wider text-white/70">{p.tag}</p>
                  <p className="text-2xl font-extrabold">{p.title}</p>
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-600">{p.text}</p>
                  <p className="mt-4 flex items-center gap-1 text-sm font-bold text-brand-600">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            ['1', 'Salon registers', 'Owner signs up, uploads KYC, and adds services, staff and timings.'],
            ['2', 'Admin approves', `${brand.name} verifies documents and the salon goes live in the app.`],
            ['3', 'Customer books', 'Customer finds the salon, picks a stylist and slot, and pays online or at the salon.'],
            ['4', 'Everyone wins', `Salon serves and earns. ${brand.name} keeps a ${brand.commissionPct}% commission and pays out weekly.`],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-2xl border border-gray-100 p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-extrabold text-white">{n}</span>
              <p className="mt-4 font-bold">{t}</p>
              <p className="mt-1 text-sm text-gray-500">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-950 py-16 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-extrabold tracking-tight">Features in this prototype</h2>
          <p className="mt-2 text-white/60">Core marketplace, plus growth & retention features</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([Icon, t, d]) => (
              <div key={t} className="flex gap-4 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <Icon className="h-10 w-10 shrink-0 rounded-xl bg-brand-500/15 p-2 text-brand-400" />
                <div><p className="font-bold">{t}</p><p className="mt-0.5 text-sm text-white/60">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">Revenue model</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[[`${brand.commissionPct}%`, 'Commission on online bookings'], ['₹19', 'Customer platform fee per booking'], ['₹149/mo', `${brand.passName} subscription`], ['₹499/wk', 'Sponsored listings for salons']].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-gradient-to-br from-brand-50 to-plum-50 p-6 ring-1 ring-brand-100">
              <p className="text-3xl font-extrabold text-brand-700">{v}</p>
              <p className="mt-1 text-sm text-gray-600">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-xs text-gray-400">{brand.name} prototype · Built for client preview · All names and data are placeholders</footer>
    </div>
  )
}
