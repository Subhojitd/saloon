import { Link } from 'react-router-dom'
import { CalendarCheck, IndianRupee, Users, Star, ArrowRight, Clock, Home, Store } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { format, parseISO } from 'date-fns'
import { Card, Stat, PageHeader, Button, StatusBadge, Avatar, Badge, toast } from '../../components/ui'
import { weeklyRevenue, getService, getStylist } from '../../data/mock'
import { useDb } from '../../store'
import { formatINR } from '../../config/brand'
import { to12h } from '../../lib/booking'

export const MY_SALON = 's1'

export default function Dashboard() {
  const db = useDb()
  const salon = db.salons.find((s) => s.id === MY_SALON)!
  const today = format(new Date(), 'yyyy-MM-dd')
  const mine = db.bookings.filter((b) => b.salonId === MY_SALON)
  const todays = mine.filter((b) => b.date === today && b.status !== 'cancelled')
  const upcoming = mine.filter((b) => ['upcoming', 'pending', 'in-progress'].includes(b.status)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6)
  const pending = mine.filter((b) => b.status === 'pending')
  const waiting = db.queue.filter((q) => q.status === 'waiting').length

  return (
    <div>
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, Ritika 👋`}
        subtitle={`${salon.name} · ${salon.area} · ${format(new Date(), 'EEEE, d MMMM')}`}
        actions={<>
          <Badge tone={salon.isOpen ? 'green' : 'red'} className="px-3 py-1.5 text-xs">● {salon.isOpen ? 'Accepting bookings' : 'Closed'}</Badge>
          <Link to="/partner/calendar"><Button size="sm">+ New walk-in booking</Button></Link>
        </>}
      />

      {pending.length > 0 && (
        <Card className="mb-6 flex flex-wrap items-center gap-3 border-l-4 border-amber-400 p-4">
          <Clock className="h-5 w-5 text-amber-500" />
          <p className="flex-1 text-sm"><b>{pending.length} booking request{pending.length > 1 ? 's' : ''}</b> waiting for your confirmation</p>
          <Link to="/partner/calendar"><Button size="sm" variant="secondary">Review now</Button></Link>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Today’s bookings" value={todays.length} delta="+18%" icon={<CalendarCheck className="h-5 w-5" />} />
        <Stat label="Today’s revenue" value={formatINR(todays.reduce((a, b) => a + b.amount, 0) + 4200)} delta="+12%" icon={<IndianRupee className="h-5 w-5" />} tone="green" />
        <Stat label="In queue now" value={waiting} icon={<Users className="h-5 w-5" />} tone="plum" />
        <Stat label="Rating" value={<span className="flex items-center gap-1">{salon.rating}<Star className="h-5 w-5 fill-amber-400 text-amber-400" /></span>} icon={<Star className="h-5 w-5" />} tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div><p className="font-bold">Revenue this week</p><p className="text-xs text-gray-500">Online + walk-in</p></div>
            <p className="text-xl font-extrabold">{formatINR(weeklyRevenue.reduce((a, d) => a + d.revenue, 0))}</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={weeklyRevenue} margin={{ left: -10, right: 8 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e11d48" stopOpacity={0.25} /><stop offset="100%" stopColor="#e11d48" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f4" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ borderRadius: 12, border: '1px solid #eee' }} />
                <Area type="monotone" dataKey="revenue" stroke="#e11d48" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold">Live queue</p>
            <Link to="/partner/queue" className="text-xs font-bold text-brand-600">Manage →</Link>
          </div>
          <div className="space-y-2">
            {db.queue.slice(0, 5).map((q) => (
              <div key={q.token} className="flex items-center gap-3 rounded-xl bg-gray-50 p-2.5">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold ${q.status === 'serving' ? 'bg-emerald-500 text-white' : 'bg-white ring-1 ring-gray-200'}`}>{q.token}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{q.name}</p><p className="truncate text-xs text-gray-500">{q.service}</p></div>
                {q.status === 'serving' ? <Badge tone="green">Serving</Badge> : <span className="text-xs text-gray-400">{q.joinedAt}</span>}
              </div>
            ))}
            {!db.queue.length && <p className="py-6 text-center text-sm text-gray-400">Queue is empty</p>}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between p-5 pb-2">
          <p className="font-bold">Upcoming appointments</p>
          <Link to="/partner/calendar" className="flex items-center gap-1 text-xs font-bold text-brand-600">View calendar <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="divide-y divide-gray-50">
          {upcoming.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <Avatar name={b.customer} size="h-9 w-9" />
              <div className="min-w-[10rem] flex-1">
                <p className="text-sm font-semibold">{b.customer}</p>
                <p className="text-xs text-gray-500">{b.serviceIds.map((x) => getService(x)?.name).join(', ')}</p>
              </div>
              <p className="w-32 text-xs text-gray-600"><b>{format(parseISO(b.date), 'd MMM')}</b> · {to12h(b.time)}</p>
              <p className="flex w-24 items-center gap-1 text-xs text-gray-600">{b.mode === 'home' ? <Home className="h-3.5 w-3.5 text-plum-600" /> : <Store className="h-3.5 w-3.5" />}{getStylist(b.stylistId)?.name}</p>
              <p className="w-16 text-sm font-bold">{formatINR(b.amount)}</p>
              <StatusBadge status={b.status} />
              {b.status === 'pending' && (
                <div className="flex gap-1.5">
                  <Button size="sm" variant="success" onClick={() => { db.updateBooking(b.id, { status: 'upcoming' }); toast('Booking accepted') }}>Accept</Button>
                  <Button size="sm" variant="danger" onClick={() => { db.updateBooking(b.id, { status: 'cancelled' }); toast('Booking declined') }}>Decline</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
