import { useState } from 'react'
import { Plus, Pencil, Trash2, Megaphone, UserPlus, Clock, Download, IndianRupee, Wallet, Percent, Upload, PhoneCall, CheckCheck, Users, Search } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Card, PageHeader, Button, Badge, Avatar, Sheet, Toggle, RatingPill, Stars, Table, Stat, Img, Chip, StatusBadge, toast, cn } from '../../components/ui'
import { categories, stylists as allStylists, weeklyRevenue } from '../../data/mock'
import { CategoryLabel } from '../../components/common'
import { useDb } from '../../store'
import { brand, formatINR } from '../../config/brand'
import { fmtDuration } from '../../lib/booking'
import type { CategoryId, Offer, Service } from '../../data/types'
import { MY_SALON } from './Dashboard'

// ======================= Queue =======================
export function PartnerQueue() {
  const { queue, queueCallNext, queueAdd, salons, updateSalon } = useDb()
  const salon = salons.find((s) => s.id === MY_SALON)!
  const [name, setName] = useState('')
  const serving = queue.find((q) => q.status === 'serving')
  const waiting = queue.filter((q) => q.status === 'waiting')
  const sync = (n: number) => updateSalon(MY_SALON, { queueCount: n, waitMin: n * 7 })
  return (
    <div>
      <PageHeader title="Live walk-in queue" subtitle="Customers see this wait time live on the app" actions={
        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-gray-200">Accept walk-ins <Toggle checked={salon.walkIn} onChange={(v) => updateSalon(MY_SALON, { walkIn: v })} /></div>
      } />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 p-8 text-center text-white lg:row-span-2">
          <p className="text-xs uppercase tracking-widest text-white/50">Now serving</p>
          <p className="my-3 text-7xl font-extrabold">{serving ? `#${serving.token}` : '-'}</p>
          <p className="font-semibold">{serving?.name ?? 'No one'}</p>
          <p className="text-sm text-white/60">{serving?.service}</p>
          <Button size="lg" className="mt-8 w-full" onClick={() => { queueCallNext(); sync(Math.max(0, waiting.length - 1)); toast(waiting[0] ? `Calling token #${waiting[0].token} 📣` : 'Queue cleared') }}>
            <PhoneCall className="h-5 w-5" />Call next
          </Button>
          <p className="mt-3 text-xs text-white/50">Customer gets a push + SMS when called</p>
        </Card>
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <Stat label="Waiting" value={waiting.length} icon={<Users className="h-5 w-5" />} tone="plum" />
          <Stat label="Est. wait shown to customers" value={`~${waiting.length * 7} min`} icon={<Clock className="h-5 w-5" />} tone="amber" />
        </div>
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-4">
            <input className="input flex-1" placeholder="Walk-in customer name" value={name} onChange={(e) => setName(e.target.value)} />
            <Button onClick={() => { queueAdd(name || 'Walk-in', 'Haircut & Styling'); sync(waiting.length + 1); setName(''); toast('Token issued') }}><Plus className="h-4 w-4" />Issue token</Button>
          </div>
          <div className="divide-y divide-gray-50">
            {waiting.map((q, i) => (
              <div key={q.token} className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 font-extrabold">{q.token}</span>
                <div className="flex-1"><p className="font-semibold">{q.name}</p><p className="text-xs text-gray-500">{q.service} · joined {q.joinedAt}</p></div>
                <Badge tone={i === 0 ? 'green' : 'gray'}>{i === 0 ? 'Next' : `~${(i + 1) * 7} min`}</Badge>
              </div>
            ))}
            {!waiting.length && <p className="p-8 text-center text-sm text-gray-400">No one waiting 🎉</p>}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ======================= Services =======================
export function Services() {
  const db = useDb()
  const svcs = db.services.filter((s) => s.salonId === MY_SALON)
  const [edit, setEdit] = useState<Service | null>(null)
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [q, setQ] = useState('')
  const blank: Service = { id: `${MY_SALON}-new-${Date.now()}`, salonId: MY_SALON, name: '', category: 'men', durationMin: 30, price: 299, gender: 'men', homeService: false }
  const shown = svcs.filter((s) => (cat === 'all' || s.category === cat) && s.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title="Services & pricing" subtitle={`${svcs.length} services on your menu`} actions={<Button size="sm" onClick={() => setEdit(blank)}><Plus className="h-4 w-4" />Add service</Button>} />
      <Card>
        <div className="flex flex-wrap items-center gap-2 p-4">
          <div className="relative mr-2"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input className="input w-56 pl-9" placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Chip active={cat === 'all'} onClick={() => setCat('all')}>All</Chip>
          {categories.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}><CategoryLabel id={c.id} name={c.name} /></Chip>)}
        </div>
        <Table head={['Service', 'Category', 'Duration', 'Price', 'At home', 'Online', '']}>
          {shown.map((s) => (
            <tr key={s.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-semibold">{s.name}{s.popular && <Badge tone="amber" className="ml-2">Bestseller</Badge>}</td>
              <td className="px-4 py-3 capitalize text-gray-600">{s.category}</td>
              <td className="px-4 py-3 text-gray-600">{fmtDuration(s.durationMin)}</td>
              <td className="px-4 py-3 font-semibold">{formatINR(s.price)}{s.mrp && <span className="ml-1 text-xs font-normal text-gray-400 line-through">{formatINR(s.mrp)}</span>}</td>
              <td className="px-4 py-3"><Toggle checked={s.homeService} onChange={(v) => db.upsertService({ ...s, homeService: v })} /></td>
              <td className="px-4 py-3"><Toggle checked onChange={() => toast('Service hidden from app (demo)')} /></td>
              <td className="px-4 py-3">
                <div className="flex gap-1">
                  <button onClick={() => setEdit(s)} className="rounded-lg p-1.5 hover:bg-gray-100"><Pencil className="h-4 w-4 text-gray-500" /></button>
                  <button onClick={() => { db.deleteService(s.id); toast('Service deleted') }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.name ? 'Edit service' : 'New service'} footer={<Button className="w-full" disabled={!edit?.name} onClick={() => { db.upsertService(edit!); setEdit(null); toast('Service saved') }}>Save service</Button>}>
        {edit && (
          <div className="space-y-4">
            <div><label className="label">Service name</label><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="e.g. Hair Spa" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Category</label><select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as CategoryId })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="label">For</label><select className="input" value={edit.gender} onChange={(e) => setEdit({ ...edit, gender: e.target.value as Service['gender'] })}><option value="men">Men</option><option value="women">Women</option><option value="unisex">Unisex</option></select></div>
              <div><label className="label">Price (₹)</label><input type="number" className="input" value={edit.price} onChange={(e) => setEdit({ ...edit, price: +e.target.value })} /></div>
              <div><label className="label">Duration (min)</label><input type="number" step={5} className="input" value={edit.durationMin} onChange={(e) => setEdit({ ...edit, durationMin: +e.target.value })} /></div>
            </div>
            <div><label className="label">Description</label><textarea className="input h-20" value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></div>
            <label className="flex items-center justify-between text-sm font-medium">Available for home service <Toggle checked={edit.homeService} onChange={(v) => setEdit({ ...edit, homeService: v })} /></label>
          </div>
        )}
      </Sheet>
    </div>
  )
}

// ======================= Staff =======================
export function Staff() {
  const staff = allStylists.filter((s) => s.salonId === MY_SALON)
  const [leave, setLeave] = useState<Record<string, boolean>>({})
  return (
    <div>
      <PageHeader title="Staff & stylists" subtitle="Customers can choose a stylist when booking" actions={<Button size="sm" onClick={() => toast('Invite sent via SMS (demo)')}><UserPlus className="h-4 w-4" />Add stylist</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {staff.map((s, i) => (
          <Card key={s.id} className="p-5">
            <div className="flex items-start gap-3">
              <Avatar name={s.name} size="h-14 w-14" />
              <div className="flex-1">
                <p className="font-bold">{s.name}</p>
                <p className="text-xs text-gray-500">{s.role} · {s.experienceYrs} yrs</p>
                <RatingPill value={s.rating} className="mt-1" />
              </div>
              <Badge tone={leave[s.id] ? 'red' : 'green'}>{leave[s.id] ? 'On leave' : 'Available'}</Badge>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">{s.specialties.map((x) => <Badge key={x} tone="plum">{x}</Badge>)}</div>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-gray-50 p-3 text-center text-xs">
              <div><p className="text-base font-extrabold">{18 + i * 7}</p><p className="text-gray-500">Bookings/wk</p></div>
              <div><p className="text-base font-extrabold">{formatINR(9200 + i * 3100)}</p><p className="text-gray-500">Revenue/wk</p></div>
              <div><p className="text-base font-extrabold">{86 + i * 4}%</p><p className="text-gray-500">Utilisation</p></div>
            </div>
            <p className="mt-3 text-xs text-gray-500"><Clock className="mr-1 inline h-3 w-3" />Mon–Sat · 10:00–19:00 · Sun off</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">{s.portfolio.map((p, k) => <Img key={k} src={p} alt="work" seed={k} className="aspect-square rounded-lg" />)}</div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline" className="flex-1">Edit hours</Button>
              <Button size="sm" variant={leave[s.id] ? 'secondary' : 'ghost'} className="flex-1" onClick={() => setLeave({ ...leave, [s.id]: !leave[s.id] })}>{leave[s.id] ? 'Mark available' : 'Mark leave'}</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ======================= Slot settings =======================
export function SlotSettings() {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const [open, setOpen] = useState<Record<string, boolean>>(Object.fromEntries(days.map((d) => [d, true])))
  const [slot, setSlot] = useState(30)
  const [buffer, setBuffer] = useState(10)
  const [maxPer, setMaxPer] = useState(3)
  return (
    <div>
      <PageHeader title="Timings & slots" subtitle="Control when customers can book" actions={<Button size="sm" onClick={() => toast('Settings saved')}>Save changes</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <p className="mb-4 font-bold">Opening hours</p>
          <div className="divide-y divide-gray-50">
            {days.map((d) => (
              <div key={d} className="flex flex-wrap items-center gap-3 py-3">
                <p className="w-28 text-sm font-semibold">{d}</p>
                <Toggle checked={open[d]} onChange={(v) => setOpen({ ...open, [d]: v })} />
                {open[d] ? (
                  <div className="flex items-center gap-2 text-sm">
                    <input type="time" defaultValue="09:00" className="input w-32 py-1.5" /> to <input type="time" defaultValue={d === 'Sunday' ? '18:00' : '21:00'} className="input w-32 py-1.5" />
                  </div>
                ) : <span className="text-sm text-gray-400">Closed</span>}
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card className="space-y-5 p-5">
            <p className="font-bold">Booking rules</p>
            <div><p className="label">Slot interval</p><div className="flex gap-2">{[15, 30, 45, 60].map((n) => <Chip key={n} active={slot === n} onClick={() => setSlot(n)}>{n} min</Chip>)}</div></div>
            <div><p className="label">Buffer between bookings: {buffer} min</p><input type="range" min={0} max={30} step={5} value={buffer} onChange={(e) => setBuffer(+e.target.value)} className="w-full accent-brand-600" /></div>
            <div><p className="label">Max parallel bookings per slot</p><input type="number" className="input" value={maxPer} onChange={(e) => setMaxPer(+e.target.value)} /></div>
            <div><p className="label">Advance booking window</p><select className="input"><option>7 days</option><option>14 days</option><option>30 days</option></select></div>
            <label className="flex items-center justify-between text-sm font-medium">Auto-accept online bookings <Toggle checked onChange={() => {}} /></label>
          </Card>
          <Card className="p-5">
            <p className="mb-3 font-bold">Holidays</p>
            {['25 Dec · Christmas', '1 Jan · New Year'].map((h) => <p key={h} className="flex items-center justify-between py-1.5 text-sm">{h}<Trash2 className="h-4 w-4 text-gray-400" /></p>)}
            <Button size="sm" variant="outline" className="mt-2 w-full"><Plus className="h-4 w-4" />Add holiday</Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

// ======================= Offers =======================
export function PartnerOffers() {
  const db = useDb()
  const mine = db.offers.filter((o) => o.salonId === MY_SALON)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ code: 'LOOKS15', title: '15% OFF on hair spa', pct: 15, max: 300, min: 799 })
  return (
    <div>
      <PageHeader title="Offers & promotions" subtitle="Salon-funded offers shown on your page and in search" actions={<Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Create offer</Button>} />
      <div className="grid gap-4 md:grid-cols-2">
        {mine.map((o) => (
          <Card key={o.id} className="overflow-hidden">
            <div className={cn('bg-gradient-to-r p-5 text-white', o.gradient)}>
              <p className="text-xl font-extrabold">{o.title}</p>
              <p className="text-sm text-white/80">{o.subtitle}</p>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="text-sm"><p>Code <b>{o.code}</b> · Min {formatINR(o.minOrder)}</p><p className="text-xs text-gray-500">{o.uses} redemptions · valid till {o.validTill}</p></div>
              <Toggle checked={o.active} onChange={(v) => db.upsertOffer({ ...o, active: v })} />
            </div>
          </Card>
        ))}
        <Card className="flex items-center gap-4 border-2 border-dashed border-gray-200 p-5 shadow-none">
          <Megaphone className="h-10 w-10 rounded-xl bg-plum-50 p-2 text-plum-600" />
          <div className="flex-1"><p className="font-bold">Boost your listing</p><p className="text-sm text-gray-500">Appear at the top of search in your area. From ₹499/week.</p></div>
          <Button size="sm" variant="outline" onClick={() => toast('Ads manager coming soon')}>Learn more</Button>
        </Card>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Create offer" footer={<Button className="w-full" onClick={() => {
        const o: Offer = { id: `o${Date.now()}`, code: f.code, title: f.title, subtitle: `Up to ₹${f.max}`, discountPct: f.pct, maxDiscount: f.max, minOrder: f.min, gradient: 'from-brand-500 to-plum-600', scope: 'salon', salonId: MY_SALON, active: true, uses: 0, validTill: '2027-01-31' }
        db.upsertOffer(o); setOpen(false); toast('Offer is live!')
      }}>Publish offer</Button>}>
        <div className="space-y-4">
          <div><label className="label">Offer title</label><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Coupon code</label><input className="input uppercase" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></div>
            <div><label className="label">Discount %</label><input type="number" className="input" value={f.pct} onChange={(e) => setF({ ...f, pct: +e.target.value })} /></div>
            <div><label className="label">Max discount (₹)</label><input type="number" className="input" value={f.max} onChange={(e) => setF({ ...f, max: +e.target.value })} /></div>
            <div><label className="label">Min booking (₹)</label><input type="number" className="input" value={f.min} onChange={(e) => setF({ ...f, min: +e.target.value })} /></div>
          </div>
          <div className={cn('rounded-2xl bg-gradient-to-r from-brand-500 to-plum-600 p-4 text-white')}>
            <p className="text-xs text-white/70">Preview</p><p className="text-lg font-extrabold">{f.title}</p><p className="text-xs">Use {f.code} · Up to ₹{f.max}</p>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

// ======================= Reviews =======================
export function PartnerReviews() {
  const db = useDb()
  const salon = db.salons.find((s) => s.id === MY_SALON)!
  const rs = db.reviews.filter((r) => r.salonId === MY_SALON)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  return (
    <div>
      <PageHeader title="Reviews" subtitle="Replying to reviews improves your ranking" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit p-6 text-center">
          <p className="text-5xl font-extrabold">{salon.rating}</p>
          <div className="mt-2 flex justify-center"><Stars value={Math.round(salon.rating)} /></div>
          <p className="mt-1 text-sm text-gray-500">{salon.reviewCount.toLocaleString('en-IN')} ratings</p>
          <div className="mt-5 space-y-2 text-left text-sm">
            {[['Service quality', 4.8], ['Hygiene', 4.9], ['Value for money', 4.5], ['Punctuality', 4.4]].map(([l, v]) => (
              <div key={l as string}><div className="flex justify-between text-xs"><span>{l}</span><b>{v}</b></div><div className="mt-1 h-1.5 rounded-full bg-gray-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${((v as number) / 5) * 100}%` }} /></div></div>
            ))}
          </div>
        </Card>
        <div className="space-y-4 lg:col-span-2">
          {rs.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-center gap-3">
                <Avatar name={r.user} size="h-9 w-9" />
                <div className="flex-1"><p className="text-sm font-bold">{r.user}</p><p className="text-xs text-gray-400">{r.date} · Stylist: {allStylists.find((s) => s.id === r.stylistId)?.name ?? '-'}</p></div>
                <RatingPill value={r.rating} />
              </div>
              <p className="mt-3 text-sm text-gray-700">{r.text}</p>
              {r.reply ? (
                <div className="mt-3 rounded-xl bg-gray-50 p-3 text-sm"><p className="text-xs font-bold text-gray-500">Your reply</p><p className="mt-0.5">{r.reply}</p></div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <input className="input" placeholder="Write a public reply…" value={drafts[r.id] ?? ''} onChange={(e) => setDrafts({ ...drafts, [r.id]: e.target.value })} />
                  <Button disabled={!drafts[r.id]} onClick={() => { db.replyReview(r.id, drafts[r.id]); toast('Reply posted') }}>Reply</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

// ======================= Earnings =======================
export function Earnings() {
  const gross = weeklyRevenue.reduce((a, d) => a + d.revenue, 0)
  const online = Math.round(gross * 0.62)
  const commission = Math.round((online * brand.commissionPct) / 100)
  const payouts = [
    { id: 'PO-2291', period: '24 – 30 Nov', amount: 58240, status: 'completed', date: '2 Dec' },
    { id: 'PO-2244', period: '17 – 23 Nov', amount: 51890, status: 'completed', date: '25 Nov' },
    { id: 'PO-2198', period: '10 – 16 Nov', amount: 47620, status: 'completed', date: '18 Nov' },
    { id: 'PO-2150', period: '3 – 9 Nov', amount: 62310, status: 'completed', date: '11 Nov' },
  ]
  return (
    <div>
      <PageHeader title="Earnings & payouts" subtitle="Weekly settlements every Monday" actions={<Button size="sm" variant="outline"><Download className="h-4 w-4" />Download statement</Button>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Gross revenue (week)" value={formatINR(gross)} icon={<IndianRupee className="h-5 w-5" />} delta="+9%" />
        <Stat label="Online bookings" value={formatINR(online)} icon={<Wallet className="h-5 w-5" />} tone="blue" />
        <Stat label={`Commission (${brand.commissionPct}%)`} value={formatINR(commission)} icon={<Percent className="h-5 w-5" />} tone="amber" />
        <Stat label="Next payout · Mon" value={formatINR(online - commission)} icon={<Upload className="h-5 w-5" />} tone="green" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <p className="mb-4 font-bold">Bookings by day</p>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={weeklyRevenue} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f4" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 12 }} cursor={{ fill: '#fff1f2' }} />
                <Bar dataKey="bookings" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <p className="mb-3 font-bold">Settlement breakdown</p>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between"><span>Online collections</span><span>{formatINR(online)}</span></div>
            <div className="flex justify-between text-red-600"><span>Platform commission</span><span>−{formatINR(commission)}</span></div>
            <div className="flex justify-between text-red-600"><span>GST on commission (18%)</span><span>−{formatINR(commission * 0.18)}</span></div>
            <div className="flex justify-between text-emerald-600"><span>Coupon reimbursement</span><span>+{formatINR(2340)}</span></div>
            <div className="flex justify-between border-t border-gray-100 pt-2.5 font-bold"><span>Net payout</span><span>{formatINR(online - commission * 1.18 + 2340)}</span></div>
          </div>
          <p className="mt-4 rounded-xl bg-gray-50 p-3 text-xs text-gray-500">HDFC Bank •••• 7890 · Walk-in & cash payments are collected by you directly (0% commission).</p>
        </Card>
      </div>
      <Card className="mt-6">
        <p className="p-5 pb-2 font-bold">Payout history</p>
        <Table head={['Payout ID', 'Period', 'Paid on', 'Amount', 'Status', '']}>
          {payouts.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-mono text-xs">{p.id}</td><td className="px-4 py-3">{p.period}</td><td className="px-4 py-3 text-gray-600">{p.date}</td>
              <td className="px-4 py-3 font-semibold">{formatINR(p.amount)}</td><td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              <td className="px-4 py-3"><button className="text-xs font-bold text-brand-600">Invoice</button></td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}

// ======================= Salon profile =======================
export function SalonProfile() {
  const db = useDb()
  const s = db.salons.find((x) => x.id === MY_SALON)!
  return (
    <div>
      <PageHeader title="Salon profile" subtitle="This is how customers see you on the app" actions={<Button size="sm" onClick={() => toast('Profile updated')}><CheckCheck className="h-4 w-4" />Save</Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 p-5 lg:col-span-2">
          <div><label className="label">Salon name</label><input className="input" defaultValue={s.name} /></div>
          <div><label className="label">About</label><textarea className="input h-24" defaultValue={s.about} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Phone</label><input className="input" defaultValue={s.phone} /></div>
            <div><label className="label">Address</label><input className="input" defaultValue={s.address} /></div>
          </div>
          <div>
            <p className="label">Amenities</p>
            <div className="flex flex-wrap gap-2">{['AC', 'Wi-Fi', 'Card / UPI', 'Sanitised tools', 'Parking', 'Complimentary coffee', 'Wheelchair access', 'Kids friendly'].map((a) => <Chip key={a} active={s.amenities.includes(a)}>{a}</Chip>)}</div>
          </div>
          <div className="space-y-3 border-t border-gray-100 pt-4">
            <label className="flex items-center justify-between text-sm font-medium">Offer home services <Toggle checked={s.homeService} onChange={(v) => db.updateSalon(MY_SALON, { homeService: v })} /></label>
            <label className="flex items-center justify-between text-sm font-medium">Accept walk-in queue <Toggle checked={s.walkIn} onChange={(v) => db.updateSalon(MY_SALON, { walkIn: v })} /></label>
            <label className="flex items-center justify-between text-sm font-medium">Temporarily close salon <Toggle checked={!s.isOpen} onChange={(v) => db.updateSalon(MY_SALON, { isOpen: !v })} /></label>
          </div>
        </Card>
        <Card className="p-5">
          <p className="mb-3 font-bold">Photos</p>
          <div className="grid grid-cols-2 gap-2">
            {s.images.map((img, i) => <Img key={i} src={img} alt="salon" seed={i} className="aspect-square rounded-xl" />)}
            <button className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 text-xs text-gray-500"><Plus className="h-5 w-5" />Add photo</button>
          </div>
          <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">✅ <b>Hygiene verified</b> badge awarded on 12 Mar 2025 after audit.</div>
        </Card>
      </div>
    </div>
  )
}
