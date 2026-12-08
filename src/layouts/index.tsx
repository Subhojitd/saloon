import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { Home, Search, CalendarCheck, BadgePercent, User, Menu, X, Bell, ArrowLeftRight, type LucideIcon } from 'lucide-react'
import { cn, Avatar } from '../components/ui'
import { Logo } from '../components/common'
import { useDb } from '../store'

// ============ Customer (mobile-first, phone frame on desktop) ============
const tabs = [
  { to: '/app', icon: Home, label: 'Home', end: true },
  { to: '/app/search', icon: Search, label: 'Search' },
  { to: '/app/bookings', icon: CalendarCheck, label: 'Bookings' },
  { to: '/app/offers', icon: BadgePercent, label: 'Offers' },
  { to: '/app/profile', icon: User, label: 'Profile' },
]

export function CustomerLayout() {
  const { pathname } = useLocation()
  const showNav = tabs.some((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to)))
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-plum-50 md:py-6">
      <DemoSwitcher />
      <div className="relative mx-auto min-h-screen max-w-md bg-gray-50 md:min-h-[calc(100vh-3rem)] md:overflow-hidden md:rounded-[2.5rem] md:shadow-2xl md:ring-8 md:ring-gray-900">
        <div className={cn(showNav && 'pb-20')}>
          <Outlet />
        </div>
        {showNav && (
          <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-gray-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:absolute md:rounded-b-[2rem]">
            <div className="grid grid-cols-5">
              {tabs.map((t) => (
                <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold', isActive ? 'text-brand-600' : 'text-gray-500')}>
                  {({ isActive }) => (
                    <>
                      <t.icon className={cn('h-5 w-5', isActive && 'stroke-[2.5]')} />
                      {t.label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  )
}

// ============ Floating demo switcher (client walkthrough helper) ============
export function DemoSwitcher({ dark }: { dark?: boolean }) {
  const [open, setOpen] = useState(false)
  const reset = useDb((s) => s.reset)
  return (
    <div className="fixed bottom-24 left-3 z-[55] md:bottom-6 md:left-auto md:right-6">
      {open && (
        <div className="absolute bottom-12 left-0 w-56 animate-pop md:left-auto md:right-0 rounded-2xl bg-white p-2 text-sm shadow-2xl ring-1 ring-gray-200">
          <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">Switch demo view</p>
          {[
            ['/', 'Demo home'],
            ['/web', 'Customer website (desktop)'],
            ['/app', 'Customer app (mobile)'],
            ['/partner', 'Salon partner panel'],
            ['/admin', 'Platform admin'],
          ].map(([to, l]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 font-medium hover:bg-gray-50">{l}</Link>
          ))}
          <button
            onClick={() => { reset(); localStorage.removeItem('glamr-auth'); localStorage.removeItem('glamr-cart'); location.hash = '/'; location.reload() }}
            className="mt-1 block w-full rounded-lg px-2 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Reset demo data
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        title="Switch demo view"
        className={cn('flex items-center gap-1.5 rounded-full p-2.5 text-xs font-bold opacity-80 shadow-xl hover:opacity-100 md:px-3.5 md:opacity-100', dark ? 'bg-white text-gray-900' : 'bg-gray-900 text-white')}
      >
        <ArrowLeftRight className="h-4 w-4" /> <span className="hidden md:inline">Demo views</span>
      </button>
    </div>
  )
}

// ============ Desktop panel layout (Partner + Admin) ============
export interface NavItem { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: ReactNode }

export function PanelLayout({ nav, title, accent, user, role, topRight }: { nav: NavItem[]; title: string; accent: 'brand' | 'plum'; user: string; role: string; topRight?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const side = (
    <div className={cn('flex h-full flex-col', accent === 'plum' ? 'bg-plum-900' : 'bg-gray-900')}>
      <div className="flex items-center justify-between px-5 py-5">
        <Logo light suffix={title} />
        <button className="text-white/70 lg:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white')
            }
          >
            <n.icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            <span className="flex-1">{n.label}</span>
            {n.badge}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
        <Avatar name={user} size="h-9 w-9" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user}</p>
          <p className="truncate text-xs text-white/50">{role}</p>
        </div>
      </div>
    </div>
  )
  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 animate-fade">{side}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gray-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-1.5 hover:bg-gray-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><Menu className="h-5 w-5" /></button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input className="input w-72 bg-gray-50 pl-9" placeholder="Search bookings, customers…" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {topRight}
            <button className="relative rounded-full p-2 hover:bg-gray-100" aria-label="Notifications">
              <Bell className="h-5 w-5 text-gray-600" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
      <DemoSwitcher />
    </div>
  )
}
