import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { create } from 'zustand'
import { ChevronDown, MapPin, Search, User, CalendarCheck, Heart, LogOut, BadgePercent, Crown, Store, Smartphone, Coins } from 'lucide-react'
import { Avatar, Button, Sheet, cn } from '../../components/ui'
import { Logo } from '../../components/common'
import { DemoSwitcher } from '../../layouts'
import { useAuth } from '../../store'
import { brand } from '../../config/brand'

// ---------- Login modal state (opened from anywhere on the website) ----------
interface WebUi { loginOpen: boolean; next: string | null; openLogin: (next?: string) => void; closeLogin: () => void }
export const useWebUi = create<WebUi>((set) => ({
  loginOpen: false,
  next: null,
  openLogin: (next) => set({ loginOpen: true, next: next ?? null }),
  closeLogin: () => set({ loginOpen: false, next: null }),
}))

/** Returns a function that runs `go` if logged in, otherwise opens login and goes to `path` afterwards. */
export function useRequireLogin() {
  const loggedIn = useAuth((s) => s.loggedIn)
  const openLogin = useWebUi((s) => s.openLogin)
  const nav = useNavigate()
  return (path: string) => (loggedIn ? nav(path) : openLogin(path))
}

const CITIES: Record<'Kolkata' | 'Bangalore', string[]> = {
  Kolkata: ['Salt Lake Sector V', 'Park Street', 'New Town', 'Ballygunge', 'Gariahat'],
  Bangalore: ['Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield'],
}

export function LocationMenu({ light }: { light?: boolean }) {
  const { city, area, setLocation } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className={cn('flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold', light ? 'bg-white/15 text-white hover:bg-white/25' : 'hover:bg-gray-100')}>
        <MapPin className={cn('h-4 w-4', light ? 'text-white' : 'text-brand-600')} />
        <span className="max-w-[10rem] truncate">{area}, {city}</span>
        <ChevronDown className="h-4 w-4 opacity-60" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-72 animate-pop rounded-2xl bg-white p-2 text-gray-900 shadow-2xl ring-1 ring-gray-100">
          {(Object.keys(CITIES) as ('Kolkata' | 'Bangalore')[]).map((c) => (
            <div key={c} className="py-1">
              <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">{c}</p>
              {CITIES[c].map((a) => (
                <button key={a} onClick={() => { setLocation(c, a); setOpen(false) }} className={cn('flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50', a === area && 'font-bold text-brand-700')}>
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />{a}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const auth = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  const items = [
    { icon: CalendarCheck, label: 'My bookings', to: '/web/account' },
    { icon: Heart, label: 'Favourites', to: '/web/account?tab=favourites' },
    { icon: Coins, label: `Glam points · ${auth.points}`, to: '/web/account?tab=points' },
    { icon: User, label: 'Profile', to: '/web/account?tab=profile' },
  ]
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-gray-100">
        <Avatar name={`${auth.name} Ghosh`} size="h-8 w-8" className="text-xs" />
        <span className="hidden text-sm font-semibold lg:inline">{auth.name}</span>
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-pop rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-gray-100">
          {items.map((i) => (
            <Link key={i.label} to={i.to} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-gray-50">
              <i.icon className="h-4 w-4 text-gray-500" />{i.label}
            </Link>
          ))}
          <button onClick={() => { auth.logout(); setOpen(false); nav('/web') }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
            <LogOut className="h-4 w-4" />Log out
          </button>
        </div>
      )}
    </div>
  )
}

export function WebNavbar() {
  const loggedIn = useAuth((s) => s.loggedIn)
  const openLogin = useWebUi((s) => s.openLogin)
  const nav = useNavigate()
  const [q, setQ] = useState('')
  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/web" className="shrink-0"><Logo /></Link>
        <div className="hidden md:block"><LocationMenu /></div>
        <form onSubmit={(e) => { e.preventDefault(); nav(`/web/salons${q ? `?q=${encodeURIComponent(q)}` : ''}`) }} className="relative mx-2 hidden flex-1 lg:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input rounded-full bg-gray-50 py-2.5 pl-10" placeholder="Search salons, services or areas" />
        </form>
        <nav className="ml-auto flex items-center gap-1 text-sm font-semibold text-gray-700">
          <NavLink to="/web/salons" className={({ isActive }) => cn('hidden rounded-lg px-3 py-2 hover:bg-gray-100 sm:block', isActive && 'text-brand-600')}>Salons</NavLink>
          <NavLink to="/web/offers" className={({ isActive }) => cn('hidden items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-gray-100 md:flex', isActive && 'text-brand-600')}><BadgePercent className="h-4 w-4" />Offers</NavLink>
          <Link to="/partner/onboarding" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-gray-100 xl:flex"><Store className="h-4 w-4" />For salons</Link>
          {loggedIn ? <UserMenu /> : (
            <>
              <button onClick={() => openLogin()} className="rounded-lg px-3 py-2 hover:bg-gray-100">Log in</button>
              <Button size="sm" onClick={() => openLogin()}>Sign up</Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

function WebFooter() {
  const cols: [string, string[]][] = [
    ['For customers', ['Book a salon', 'Salon at home', brand.passName, 'Gift cards', 'Offers']],
    ['For salons', ['Partner with us', 'Partner app', 'Pricing', 'Success stories']],
    ['Company', ['About us', 'Careers', 'Blog', 'Press']],
    ['Help', ['Support', 'Cancellation policy', 'Terms', 'Privacy']],
  ]
  return (
    <footer className="mt-16 bg-gray-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm text-white/60">{brand.tagline} Book salons, spas and stylists near you in Kolkata and Bangalore.</p>
          <div className="mt-5 flex gap-2">
            {['App Store', 'Google Play'].map((s) => (
              <span key={s} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold"><Smartphone className="h-4 w-4" />{s}</span>
            ))}
          </div>
        </div>
        {cols.map(([h, ls]) => (
          <div key={h}>
            <p className="text-sm font-bold">{h}</p>
            <ul className="mt-3 space-y-2 text-sm text-white/60">{ls.map((l) => <li key={l}><span className="cursor-pointer hover:text-white">{l}</span></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">© 2026 {brand.name} · Prototype for client preview · All data is placeholder</div>
    </footer>
  )
}

export function LoginModal() {
  const { loginOpen, next, closeLogin } = useWebUi()
  const { login, setOnboarded } = useAuth()
  const nav = useNavigate()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  useEffect(() => { if (loginOpen) { setStep('phone'); setOtp('') } }, [loginOpen])
  const finish = () => {
    login(`+91 ${phone || '9830012345'}`)
    setOnboarded()
    const to = next
    closeLogin()
    if (to) nav(to)
  }
  return (
    <Sheet open={loginOpen} onClose={closeLogin} title={step === 'phone' ? 'Log in or sign up' : 'Verify OTP'}>
      {step === 'phone' ? (
        <div className="space-y-4 pb-2">
          <p className="text-sm text-gray-500">Book faster, track your bookings and earn Glam points.</p>
          <div className="flex items-center gap-2 rounded-xl border-2 border-gray-200 px-4 py-3 focus-within:border-brand-500">
            <span className="font-semibold text-gray-700">+91</span><span className="h-6 w-px bg-gray-200" />
            <input autoFocus inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Mobile number" className="flex-1 bg-transparent text-lg font-semibold outline-none placeholder:text-base placeholder:font-normal" />
          </div>
          <Button size="lg" className="w-full" disabled={phone.length !== 10} onClick={() => setStep('otp')}>Send OTP</Button>
          <button onClick={() => setPhone('9830012345')} className="w-full text-center text-xs font-semibold text-brand-600">Demo: fill sample number</button>
        </div>
      ) : (
        <div className="space-y-4 pb-2">
          <p className="text-sm text-gray-500">Enter the 6-digit code sent to <b className="text-gray-800">+91 {phone}</b></p>
          <input autoFocus inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" className="input py-3 text-center text-2xl font-bold tracking-[.5em]" />
          <Button size="lg" className="w-full" disabled={otp.length !== 6} onClick={finish}>Verify & continue</Button>
          <button onClick={() => { setOtp('123456'); setTimeout(finish, 300) }} className="w-full text-center text-xs font-semibold text-brand-600">Demo: any 6 digits work, so tap to auto-fill</button>
        </div>
      )}
    </Sheet>
  )
}

export function WebLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <WebNavbar />
      <main className="flex-1"><Outlet /></main>
      <WebFooter />
      <LoginModal />
      <DemoSwitcher />
    </div>
  )
}

export function PassStrip() {
  const passMember = useAuth((s) => s.passMember)
  return (
    <Link to="/web/offers" className="flex items-center gap-4 rounded-3xl bg-gradient-to-r from-gray-950 to-gray-800 p-6 text-white">
      <Crown className="h-12 w-12 shrink-0 rounded-2xl bg-white/10 p-2.5 text-amber-300" />
      <div className="flex-1">
        <p className="text-lg font-extrabold">{brand.passName}{passMember && <span className="ml-2 rounded-full bg-emerald-500 px-2 py-0.5 text-xs">Active</span>}</p>
        <p className="text-sm text-white/70">Extra 10% off every booking, free home visits and priority slots. ₹999/year.</p>
      </div>
      <span className="hidden rounded-xl bg-amber-300 px-4 py-2 text-sm font-extrabold text-gray-900 sm:block">{passMember ? 'View benefits' : 'Join now'}</span>
    </Link>
  )
}
