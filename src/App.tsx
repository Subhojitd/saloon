import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, Users, Scissors, UserCog, Clock, BadgePercent, Star, Wallet, Store, FileCheck, CalendarCheck, Ticket, LayoutGrid, IndianRupee, LifeBuoy, UserCircle } from 'lucide-react'
import { Toaster } from './components/ui'
import { CustomerLayout, PanelLayout, type NavItem } from './layouts'
import { useAuth, useDb } from './store'
import { brand } from './config/brand'

import Landing from './pages/Landing'
import { Welcome, Login } from './pages/customer/Onboarding'
import Home from './pages/customer/Home'
import Search from './pages/customer/Search'
import SalonDetail from './pages/customer/SalonDetail'
import Checkout from './pages/customer/Checkout'
import MyBookings, { Confirmed } from './pages/customer/Bookings'
import Offers, { Pass } from './pages/customer/Offers'
import Profile, { Queue } from './pages/customer/Profile'

import PartnerOnboarding from './pages/partner/Onboarding'
import Dashboard from './pages/partner/Dashboard'
import Calendar from './pages/partner/Calendar'
import { PartnerQueue, Services, Staff, SlotSettings, PartnerOffers, PartnerReviews, Earnings, SalonProfile } from './pages/partner/Manage'

import { WebLayout } from './pages/web/shared'
import WebHome from './pages/web/Home'
import WebSalons from './pages/web/Salons'
import WebSalon from './pages/web/Salon'
import WebCheckout, { WebConfirmed } from './pages/web/Checkout'
import WebAccount, { WebOffers } from './pages/web/Account'

import { Overview, Approvals, Salons, Customers, AllBookings, Coupons, Categories, Payouts, Support } from './pages/admin/Admin'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0) // newer Chrome returns a Promise here, so never return it as a cleanup
  }, [pathname])
  return null
}

function RequireCustomer() {
  const loggedIn = useAuth((s) => s.loggedIn && s.onboarded)
  return loggedIn ? <Outlet /> : <Navigate to="/app/welcome" replace />
}

function PartnerShell() {
  const waiting = useDb((s) => s.queue.filter((q) => q.status === 'waiting').length)
  const pending = useDb((s) => s.bookings.filter((b) => b.salonId === 's1' && b.status === 'pending').length)
  const nav: NavItem[] = [
    { to: '/partner', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/partner/calendar', label: 'Bookings', icon: CalendarDays, badge: pending ? <Pill>{pending}</Pill> : null },
    { to: '/partner/queue', label: 'Live queue', icon: Users, badge: waiting ? <Pill>{waiting}</Pill> : null },
    { to: '/partner/services', label: 'Services & pricing', icon: Scissors },
    { to: '/partner/staff', label: 'Staff', icon: UserCog },
    { to: '/partner/slots', label: 'Timings & slots', icon: Clock },
    { to: '/partner/offers', label: 'Offers', icon: BadgePercent },
    { to: '/partner/reviews', label: 'Reviews', icon: Star },
    { to: '/partner/earnings', label: 'Earnings', icon: Wallet },
    { to: '/partner/profile', label: 'Salon profile', icon: Store },
  ]
  return <PanelLayout nav={nav} title="Partner" accent="brand" user="Ritika Sen" role="Owner · Looks Studio" />
}

function AdminShell() {
  const pending = useDb((s) => s.salons.filter((x) => x.status === 'pending').length)
  const open = useDb((s) => s.tickets.filter((t) => t.status !== 'resolved').length)
  const nav: NavItem[] = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/approvals', label: 'Salon approvals', icon: FileCheck, badge: pending ? <Pill>{pending}</Pill> : null },
    { to: '/admin/salons', label: 'Salons', icon: Store },
    { to: '/admin/customers', label: 'Customers', icon: UserCircle },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/admin/coupons', label: 'Coupons & campaigns', icon: Ticket },
    { to: '/admin/categories', label: 'Categories', icon: LayoutGrid },
    { to: '/admin/payouts', label: 'Payouts & commission', icon: IndianRupee },
    { to: '/admin/support', label: 'Support', icon: LifeBuoy, badge: open ? <Pill>{open}</Pill> : null },
  ]
  return <PanelLayout nav={nav} title="Admin" accent="plum" user="Ops Team" role={`${brand.name} HQ · Super admin`} />
}

const Pill = ({ children }: { children: React.ReactNode }) => <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{children}</span>

export default function App() {
  return (
    <>
      <ScrollTop />
      <Toaster />
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route path="/app" element={<CustomerLayout />}>
          <Route path="welcome" element={<Welcome />} />
          <Route path="login" element={<Login />} />
          <Route element={<RequireCustomer />}>
            <Route index element={<Home />} />
            <Route path="search" element={<Search />} />
            <Route path="salon/:id" element={<SalonDetail />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="booking/:id/confirmed" element={<Confirmed />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="offers" element={<Offers />} />
            <Route path="pass" element={<Pass />} />
            <Route path="profile" element={<Profile />} />
            <Route path="queue" element={<Queue />} />
          </Route>
        </Route>

        <Route path="/web" element={<WebLayout />}>
          <Route index element={<WebHome />} />
          <Route path="salons" element={<WebSalons />} />
          <Route path="salon/:id" element={<WebSalon />} />
          <Route path="checkout" element={<WebCheckout />} />
          <Route path="booking/:id" element={<WebConfirmed />} />
          <Route path="account" element={<WebAccount />} />
          <Route path="offers" element={<WebOffers />} />
        </Route>

        <Route path="/partner/onboarding" element={<PartnerOnboarding />} />
        <Route path="/partner" element={<PartnerShell />}>
          <Route index element={<Dashboard />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="queue" element={<PartnerQueue />} />
          <Route path="services" element={<Services />} />
          <Route path="staff" element={<Staff />} />
          <Route path="slots" element={<SlotSettings />} />
          <Route path="offers" element={<PartnerOffers />} />
          <Route path="reviews" element={<PartnerReviews />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="profile" element={<SalonProfile />} />
        </Route>

        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Overview />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="salons" element={<Salons />} />
          <Route path="customers" element={<Customers />} />
          <Route path="bookings" element={<AllBookings />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="categories" element={<Categories />} />
          <Route path="payouts" element={<Payouts />} />
          <Route path="support" element={<Support />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
