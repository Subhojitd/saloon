import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IndianRupee, CalendarCheck, Store, Users, TrendingUp, FileText, Check, X, ShieldCheck, Ban, Plus, Search, Download, Percent, Image as ImageIcon, Clock } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar } from 'recharts'
import { format, parseISO } from 'date-fns'
import { Card, Stat, PageHeader, Button, StatusBadge, Avatar, Badge, Table, Sheet, Chip, Toggle, Img, RatingPill, Empty, toast, cn } from '../../components/ui'
import { platformMonthly, categoryShare, categories, getService } from '../../data/mock'
import { useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { to12h } from '../../lib/booking'
import type { Offer, Salon, BookingStatus } from '../../data/types'

const PIE = ['#e11d48', '#7e22ce', '#0ea5e9', '#f59e0b', '#10b981', '#f472b6']

// ======================= Overview =======================
export function Overview() {
  const db = useDb()
  const pending = db.salons.filter((s) => s.status === 'pending')
  const cities = [
    { city: 'Kolkata', salons: 1240, bookings: 9120 },
    { city: 'Bangalore', salons: 860, bookings: 6200 },
    { city: 'Pune (launching)', salons: 45, bookings: 0 },
  ]
  return (
    <div>
      <PageHeader title="Platform overview" subtitle={`${format(new Date(), 'MMMM yyyy')} · all cities`} actions={<Button size="sm" variant="outline"><Download className="h-4 w-4" />Export report</Button>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="GMV (this month)" value="₹47.9L" delta="+15.4%" icon={<IndianRupee className="h-5 w-5" />} />
        <Stat label="Bookings" value="15,320" delta="+13.6%" icon={<CalendarCheck className="h-5 w-5" />} tone="blue" />
        <Stat label="Active salons" value="2,100" delta="+84" icon={<Store className="h-5 w-5" />} tone="plum" />
        <Stat label="Commission revenue" value="₹5.8L" delta="+16%" icon={<TrendingUp className="h-5 w-5" />} tone="green" />
      </div>

      {pending.length > 0 && (
        <Card className="mt-6 flex flex-wrap items-center gap-3 border-l-4 border-amber-400 p-4">
          <FileText className="h-5 w-5 text-amber-500" />
          <p className="flex-1 text-sm"><b>{pending.length} salon{pending.length > 1 ? 's' : ''}</b> waiting for KYC approval</p>
          <Link to="/admin/approvals"><Button size="sm" variant="secondary">Review</Button></Link>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <p className="font-bold">GMV & commission (₹ lakh)</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <LineChart data={platformMonthly} margin={{ left: -15, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 12 }} />
                <Line type="monotone" dataKey="gmv" name="GMV" stroke="#7e22ce" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="commission" name="Commission" stroke="#e11d48" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <p className="font-bold">Bookings by category</p>
          <div className="h-48">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={categoryShare} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {categoryShare.map((_, i) => <Cell key={i} fill={PIE[i]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {categoryShare.map((c, i) => <p key={c.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE[i] }} />{c.name} <b className="ml-auto">{c.value}%</b></p>)}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <p className="mb-4 font-bold">Monthly bookings</p>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={platformMonthly} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 12 }} cursor={{ fill: '#faf5ff' }} />
                <Bar dataKey="bookings" fill="#7e22ce" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <p className="p-5 pb-2 font-bold">Cities</p>
          <Table head={['City', 'Salons', 'Bookings / mo', 'Status']}>
            {cities.map((c) => (
              <tr key={c.city}><td className="px-4 py-3 font-semibold">{c.city}</td><td className="px-4 py-3">{c.salons.toLocaleString('en-IN')}</td><td className="px-4 py-3">{c.bookings.toLocaleString('en-IN')}</td><td className="px-4 py-3"><Badge tone={c.bookings ? 'green' : 'amber'}>{c.bookings ? 'Live' : 'Onboarding'}</Badge></td></tr>
            ))}
          </Table>
          <p className="px-5 pb-4 pt-2 text-xs text-gray-500">Top salon this month: <b>The Barber Room, Park Street</b> · 612 bookings</p>
        </Card>
      </div>
    </div>
  )
}

// ======================= Approvals =======================
export function Approvals() {
  const db = useDb()
  const pending = db.salons.filter((s) => s.status === 'pending')
  const [sel, setSel] = useState<Salon | null>(null)
  const decide = (s: Salon, status: 'active' | 'rejected') => {
    db.updateSalon(s.id, { status })
    setSel(null)
    toast(status === 'active' ? `${s.name} approved & live 🎉` : `${s.name} rejected`)
  }
  return (
    <div>
      <PageHeader title="Salon approvals" subtitle="Verify KYC documents before salons go live" />
      {pending.length === 0 ? (
        <Card><Empty icon={<Check className="h-7 w-7" />} title="All caught up!" text="No salons are waiting for approval. Try registering one from the Partner onboarding." action={<Link to="/partner/onboarding"><Button variant="secondary">Register a test salon</Button></Link>} /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((s) => (
            <Card key={s.id} className="overflow-hidden">
              <div className="flex gap-4 p-5">
                <Img src={s.images[0]} alt={s.name} className="h-20 w-20 rounded-xl" />
                <div className="flex-1">
                  <div className="flex items-start justify-between"><p className="font-bold">{s.name}</p><Badge tone="amber"><Clock className="h-3 w-3" />Pending</Badge></div>
                  <p className="text-sm text-gray-500">{s.area}, {s.city}</p>
                  <p className="mt-1 text-xs text-gray-500">Owner: <b className="text-gray-700">{s.owner}</b> · Applied {s.joined}</p>
                  <div className="mt-2 flex flex-wrap gap-1">{s.categories.map((c) => <Badge key={c} className="capitalize">{c}</Badge>)}</div>
                </div>
              </div>
              <div className="flex gap-2 border-t border-gray-100 bg-gray-50/60 p-3">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setSel(s)}><FileText className="h-4 w-4" />Review documents</Button>
                <Button size="sm" variant="success" onClick={() => decide(s, 'active')}><Check className="h-4 w-4" />Approve</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name} footer={sel && (
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={() => decide(sel, 'rejected')}><X className="h-4 w-4" />Reject</Button>
          <Button variant="success" className="flex-1" onClick={() => decide(sel, 'active')}><Check className="h-4 w-4" />Approve & go live</Button>
        </div>
      )}>
        {sel && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3">
              <div><p className="text-[11px] text-gray-400">Owner</p><p className="font-semibold">{sel.owner}</p></div>
              <div><p className="text-[11px] text-gray-400">Phone</p><p className="font-semibold">{sel.phone}</p></div>
              <div><p className="text-[11px] text-gray-400">GSTIN</p><p className="font-mono text-xs font-semibold">{sel.gst ?? '-'}</p></div>
              <div><p className="text-[11px] text-gray-400">Address</p><p className="font-semibold">{sel.address}</p></div>
            </div>
            <p className="label">Documents</p>
            {['PAN card', 'Shop & Establishment licence', 'Cancelled cheque'].map((d, i) => (
              <div key={d} className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
                <div className="flex h-12 w-10 items-center justify-center rounded bg-gray-100"><FileText className="h-5 w-5 text-gray-400" /></div>
                <div className="flex-1"><p className="font-semibold">{d}</p><p className="text-xs text-gray-500">{['pan.pdf', 'licence.jpg', 'cheque.jpg'][i]} · auto-verified ✓</p></div>
                <button className="text-xs font-bold text-brand-600">View</button>
              </div>
            ))}
            <p className="label">Salon photos</p>
            <div className="grid grid-cols-3 gap-2">{sel.images.map((im, i) => <Img key={i} src={im} alt="" seed={i} className="aspect-square rounded-xl" />)}</div>
            <div><label className="label">Commission rate</label><select className="input" defaultValue={sel.commissionPct}><option value={10}>10%: launch offer</option><option value={12}>12%: standard</option><option value={15}>15%: premium</option></select></div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

// ======================= Salons =======================
export function Salons() {
  const db = useDb()
  const [q, setQ] = useState('')
  const [st, setSt] = useState<'all' | Salon['status']>('all')
  const list = db.salons.filter((s) => (st === 'all' || s.status === st) && `${s.name} ${s.area} ${s.city}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title="Salons" subtitle={`${db.salons.length} registered partners`} />
      <Card>
        <div className="flex flex-wrap items-center gap-2 p-4">
          <div className="relative mr-2"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input className="input w-60 pl-9" placeholder="Search salon, area, city" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {(['all', 'active', 'pending', 'suspended', 'rejected'] as const).map((s) => <Chip key={s} active={st === s} onClick={() => setSt(s)}><span className="capitalize">{s}</span></Chip>)}
        </div>
        <Table head={['Salon', 'City', 'Rating', 'Commission', 'Hygiene', 'Status', 'Actions']}>
          {list.map((s) => (
            <tr key={s.id} className="hover:bg-gray-50">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><Img src={s.images[0]} alt={s.name} className="h-9 w-9 rounded-lg" /><div><p className="font-semibold">{s.name}</p><p className="text-xs text-gray-500">{s.owner}</p></div></div></td>
              <td className="px-4 py-3 text-gray-600">{s.area}, {s.city}</td>
              <td className="px-4 py-3"><RatingPill value={s.rating} /></td>
              <td className="px-4 py-3">{s.commissionPct}%</td>
              <td className="px-4 py-3"><button onClick={() => { db.updateSalon(s.id, { hygieneVerified: !s.hygieneVerified }); toast(s.hygieneVerified ? 'Badge removed' : 'Hygiene badge awarded') }}>{s.hygieneVerified ? <Badge tone="green"><ShieldCheck className="h-3 w-3" />Verified</Badge> : <Badge>Award</Badge>}</button></td>
              <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
              <td className="px-4 py-3">
                {s.status === 'active' && <Button size="sm" variant="danger" onClick={() => { db.updateSalon(s.id, { status: 'suspended' }); toast(`${s.name} suspended`) }}><Ban className="h-3.5 w-3.5" />Suspend</Button>}
                {s.status === 'suspended' && <Button size="sm" variant="secondary" onClick={() => db.updateSalon(s.id, { status: 'active' })}>Reinstate</Button>}
                {s.status === 'pending' && <Link to="/admin/approvals"><Button size="sm" variant="outline">Review</Button></Link>}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}

// ======================= Customers =======================
export function Customers() {
  const db = useDb()
  return (
    <div>
      <PageHeader title="Customers" subtitle="48,210 registered · 12,940 monthly active" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="New this week" value="1,284" delta="+8%" icon={<Users className="h-5 w-5" />} />
        <Stat label="Repeat rate" value="64%" icon={<TrendingUp className="h-5 w-5" />} tone="green" />
        <Stat label={`${brand.passName} members`} value="3,420" icon={<Percent className="h-5 w-5" />} tone="amber" />
        <Stat label="Avg. order value" value="₹612" icon={<IndianRupee className="h-5 w-5" />} tone="blue" />
      </div>
      <Card>
        <Table head={['Customer', 'Phone', 'City', 'Bookings', 'Lifetime spend', 'Tier', 'Status', '']}>
          {db.customers.map((c) => (
            <tr key={c.id} className="hover:bg-gray-50">
              <td className="px-4 py-3"><div className="flex items-center gap-2.5"><Avatar name={c.name} size="h-8 w-8" /><span className="font-semibold">{c.name}</span></div></td>
              <td className="px-4 py-3 text-gray-600">{c.phone}</td>
              <td className="px-4 py-3">{c.city}</td>
              <td className="px-4 py-3">{c.bookings}</td>
              <td className="px-4 py-3 font-semibold">{formatINR(c.spent)}</td>
              <td className="px-4 py-3"><Badge tone={c.tier === 'Gold' ? 'amber' : c.tier === 'Platinum' ? 'plum' : 'gray'}>{c.tier}</Badge></td>
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              <td className="px-4 py-3"><button onClick={() => { db.updateCustomer(c.id, { status: c.status === 'active' ? 'blocked' : 'active' }); toast(c.status === 'active' ? 'Customer blocked' : 'Customer unblocked') }} className={cn('text-xs font-bold', c.status === 'active' ? 'text-red-600' : 'text-emerald-600')}>{c.status === 'active' ? 'Block' : 'Unblock'}</button></td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}

// ======================= Bookings =======================
export function AllBookings() {
  const db = useDb()
  const [f, setF] = useState<'all' | BookingStatus>('all')
  const list = db.bookings.filter((b) => f === 'all' || b.status === f)
  return (
    <div>
      <PageHeader title="All bookings" subtitle="Across every salon on the platform" actions={<Button size="sm" variant="outline"><Download className="h-4 w-4" />CSV</Button>} />
      <Card>
        <div className="flex gap-2 overflow-x-auto p-4 no-scrollbar">
          {(['all', 'upcoming', 'pending', 'in-progress', 'completed', 'cancelled', 'no-show'] as const).map((s) => <Chip key={s} active={f === s} onClick={() => setF(s)}><span className="capitalize">{s.replace('-', ' ')}</span></Chip>)}
        </div>
        <Table head={['ID', 'Customer', 'Salon', 'Service', 'When', 'Mode', 'Amount', 'Status', '']}>
          {list.map((b) => (
            <tr key={b.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-mono text-xs">{b.id}</td>
              <td className="px-4 py-3 font-semibold">{b.customer}</td>
              <td className="px-4 py-3 text-gray-600">{db.salons.find((s) => s.id === b.salonId)?.name}</td>
              <td className="max-w-[160px] truncate px-4 py-3 text-gray-600">{getService(b.serviceIds[0])?.name}</td>
              <td className="px-4 py-3 text-gray-600">{format(parseISO(b.date), 'd MMM')} · {to12h(b.time)}</td>
              <td className="px-4 py-3 capitalize">{b.mode}</td>
              <td className="px-4 py-3 font-semibold">{formatINR(b.amount)}</td>
              <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
              <td className="px-4 py-3">{b.status === 'cancelled' && b.payment !== 'cash' && <button onClick={() => toast(`Refund of ${formatINR(b.amount)} processed`)} className="text-xs font-bold text-brand-600">Refund</button>}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}

// ======================= Coupons & campaigns =======================
export function Coupons() {
  const db = useDb()
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ code: 'NEWYEAR30', title: 'New Year Glow 30% OFF', pct: 30, max: 300, min: 599 })
  return (
    <div>
      <PageHeader title="Coupons & campaigns" subtitle="Platform-funded offers & home-screen banners" actions={<Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />New coupon</Button>} />
      <Card>
        <Table head={['Code', 'Offer', 'Scope', 'Min order', 'Redemptions', 'Valid till', 'Active']}>
          {db.offers.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3"><span className="rounded-md border border-dashed border-gray-300 px-2 py-0.5 font-mono text-xs font-bold">{o.code}</span></td>
              <td className="px-4 py-3 font-semibold">{o.title}</td>
              <td className="px-4 py-3"><Badge tone={o.scope === 'platform' ? 'plum' : 'blue'}>{o.scope === 'platform' ? 'Platform' : db.salons.find((s) => s.id === o.salonId)?.name}</Badge></td>
              <td className="px-4 py-3">{formatINR(o.minOrder)}</td>
              <td className="px-4 py-3">{o.uses.toLocaleString('en-IN')}</td>
              <td className="px-4 py-3 text-gray-600">{o.validTill}</td>
              <td className="px-4 py-3"><Toggle checked={o.active} onChange={(v) => db.upsertOffer({ ...o, active: v })} /></td>
            </tr>
          ))}
        </Table>
      </Card>
      <p className="mb-3 mt-8 font-bold">Home-screen banners</p>
      <div className="grid gap-4 md:grid-cols-3">
        {db.offers.filter((o) => o.scope === 'platform' && o.active).slice(0, 3).map((o, i) => (
          <Card key={o.id} className="overflow-hidden">
            <div className={cn('h-28 bg-gradient-to-br p-4 text-white', o.gradient)}><p className="text-lg font-extrabold">{o.title}</p><p className="text-xs text-white/80">{o.subtitle}</p></div>
            <div className="flex items-center justify-between p-3 text-xs"><span className="text-gray-500">Position {i + 1} · {(12 + i * 3.4).toFixed(1)}% CTR</span><ImageIcon className="h-4 w-4 text-gray-400" /></div>
          </Card>
        ))}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="New platform coupon" footer={<Button className="w-full" onClick={() => {
        const o: Offer = { id: `o${Date.now()}`, code: f.code, title: f.title, subtitle: `Up to ₹${f.max} · All salons`, discountPct: f.pct, maxDiscount: f.max, minOrder: f.min, gradient: 'from-sky-500 to-plum-600', scope: 'platform', active: true, uses: 0, validTill: '2027-01-15' }
        db.upsertOffer(o); setOpen(false); toast('Coupon live for all customers')
      }}>Launch coupon</Button>}>
        <div className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Code</label><input className="input uppercase" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></div>
            <div><label className="label">Discount %</label><input type="number" className="input" value={f.pct} onChange={(e) => setF({ ...f, pct: +e.target.value })} /></div>
            <div><label className="label">Max discount</label><input type="number" className="input" value={f.max} onChange={(e) => setF({ ...f, max: +e.target.value })} /></div>
            <div><label className="label">Min order</label><input type="number" className="input" value={f.min} onChange={(e) => setF({ ...f, min: +e.target.value })} /></div>
          </div>
          <div><label className="label">Target users</label><select className="input"><option>All users</option><option>New users only</option><option>{brand.passName} members</option><option>Inactive 30+ days</option></select></div>
        </div>
      </Sheet>
    </div>
  )
}

// ======================= Categories =======================
export function Categories() {
  const db = useDb()
  return (
    <div>
      <PageHeader title="Service categories" subtitle="Shown on the customer home screen" actions={<Button size="sm"><Plus className="h-4 w-4" />Add category</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => (
          <Card key={c.id} className="flex items-center gap-4 p-5">
            <span className={cn('flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b text-3xl', c.color)}>{c.emoji}</span>
            <div className="flex-1">
              <p className="font-bold">{c.name}</p>
              <p className="text-xs text-gray-500">{db.salons.filter((s) => s.categories.includes(c.id)).length} salons · {db.services.filter((s) => s.category === c.id).length} services</p>
            </div>
            <div className="text-right text-xs text-gray-400">#{i + 1}<Toggle checked onChange={() => {}} /></div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ======================= Payouts & commission =======================
export function Payouts() {
  const db = useDb()
  const active = db.salons.filter((s) => s.status === 'active')
  const [paid, setPaid] = useState<Record<string, boolean>>({})
  return (
    <div>
      <PageHeader title="Payouts & commission" subtitle="Weekly settlement cycle · Mon 1–7 Dec" actions={<Button size="sm" onClick={() => { setPaid(Object.fromEntries(active.map((s) => [s.id, true]))); toast(`${active.length} payouts released via RazorpayX`) }}>Release all payouts</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Table head={['Salon', 'Online GMV', 'Commission', 'Net payout', 'Status']}>
            {active.map((s, i) => {
              const gmv = 28000 + ((i * 13711) % 52000)
              const com = Math.round((gmv * s.commissionPct) / 100)
              return (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold">{s.name}</td>
                  <td className="px-4 py-3">{formatINR(gmv)}</td>
                  <td className="px-4 py-3 text-gray-600">{formatINR(com)} <span className="text-xs">({s.commissionPct}%)</span></td>
                  <td className="px-4 py-3 font-semibold">{formatINR(gmv - com * 1.18)}</td>
                  <td className="px-4 py-3"><StatusBadge status={paid[s.id] ? 'completed' : 'pending'} /></td>
                </tr>
              )
            })}
          </Table>
        </Card>
        <Card className="h-fit space-y-4 p-5">
          <p className="font-bold">Commission settings</p>
          {[['Standard salons', 12], ['Premium salons (₹₹₹)', 15], ['New partners: first 3 months', 8], ['Home service bookings', 18]].map(([l, v]) => (
            <div key={l as string} className="flex items-center justify-between gap-3 text-sm"><span>{l}</span><div className="flex items-center gap-1"><input type="number" defaultValue={v as number} className="input w-16 py-1.5 text-right" />%</div></div>
          ))}
          <div className="border-t border-gray-100 pt-4 text-sm">
            <div className="flex justify-between"><span>Customer platform fee</span><span className="font-semibold">₹19 / booking</span></div>
            <div className="mt-2 flex justify-between"><span>Home visit fee</span><span className="font-semibold">₹99</span></div>
          </div>
          <Button className="w-full" variant="dark" onClick={() => toast('Commission settings saved')}>Save settings</Button>
        </Card>
      </div>
    </div>
  )
}

// ======================= Support =======================
export function Support() {
  const db = useDb()
  return (
    <div>
      <PageHeader title="Support tickets" subtitle="Customer and partner issues" />
      <Card>
        <Table head={['Ticket', 'From', 'Subject', 'Priority', 'Created', 'Status', '']}>
          {db.tickets.map((t) => (
            <tr key={t.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
              <td className="px-4 py-3"><p className="font-semibold">{t.from}</p><p className="text-xs capitalize text-gray-500">{t.type}</p></td>
              <td className="max-w-xs px-4 py-3 text-gray-700">{t.subject}</td>
              <td className="px-4 py-3"><Badge tone={t.priority === 'high' ? 'red' : t.priority === 'medium' ? 'amber' : 'gray'} className="capitalize">{t.priority}</Badge></td>
              <td className="px-4 py-3 text-gray-600">{t.created}</td>
              <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
              <td className="px-4 py-3">{t.status !== 'resolved' && <button onClick={() => { db.updateTicket(t.id, { status: 'resolved' }); toast(`${t.id} resolved`) }} className="text-xs font-bold text-emerald-600">Resolve</button>}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
