import { useState } from 'react'
import { format } from 'date-fns'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Store, MapPin, FileText, Landmark, Upload, Clock, ArrowLeft, Scissors, TrendingUp, Wallet, CalendarCheck } from 'lucide-react'
import { Button, Card, Chip, cn, toast } from '../../components/ui'
import { Logo, CategoryLabel } from '../../components/common'
import { categories, IMG } from '../../data/mock'
import { useDb } from '../../store'
import { brand } from '../../config/brand'
import type { CategoryId } from '../../data/types'

const steps = [
  { icon: Store, label: 'Business' },
  { icon: MapPin, label: 'Location' },
  { icon: FileText, label: 'Documents' },
  { icon: Landmark, label: 'Bank' },
]

export default function PartnerOnboarding() {
  const [step, setStep] = useState(-1)
  const [form, setForm] = useState({ name: 'Curl & Co Studio', owner: 'Rakesh Gupta', phone: '9876543210', email: 'rakesh@curlco.in', type: 'unisex', cats: ['men', 'women'] as CategoryId[], address: '45, Lake Road', area: 'Kasba', city: 'Kolkata', pin: '700042', pan: 'ABCPG1234K', gst: '19ABCPG1234K1Z9', acc: '50100234567890', ifsc: 'HDFC0001234', holder: 'Curl & Co Studio' })
  const [docs, setDocs] = useState<Record<string, boolean>>({})
  const addSalon = useDb((s) => s.addSalon)
  const nav = useNavigate()
  const up = (k: keyof typeof form, v: string) => setForm({ ...form, [k]: v })

  const submit = () => {
    addSalon({
      id: `s${Date.now()}`, name: form.name, area: form.area, city: form.city, address: `${form.address}, ${form.area}, ${form.city} ${form.pin}`,
      rating: 0, reviewCount: 0, distanceKm: 3.2, priceLevel: 2, gender: form.type as 'unisex', categories: form.cats, images: [IMG.salon4, IMG.hair],
      openTime: '10:00', closeTime: '21:00', isOpen: true, homeService: false, walkIn: true, queueCount: 0, waitMin: 0, hygieneVerified: false,
      amenities: ['AC', 'Wi-Fi'], about: 'Newly registered salon.', owner: form.owner, phone: `+91 ${form.phone}`, status: 'pending', commissionPct: brand.commissionPct, joined: format(new Date(), 'yyyy-MM-dd'), gst: form.gst,
    })
    setStep(4)
  }

  if (step === -1)
    return (
      <div className="min-h-screen bg-white">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Logo suffix="Partner" />
          <Link to="/partner" className="text-sm font-semibold text-gray-600 hover:text-gray-900">Already a partner? Log in</Link>
        </header>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">For salon & spa owners</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Fill every chair.<br /><span className="bg-gradient-to-r from-brand-600 to-plum-600 bg-clip-text text-transparent">Grow with {brand.name}.</span></h1>
            <p className="mt-4 max-w-md text-gray-600">Get discovered by thousands of customers nearby, manage bookings, staff and walk-in queues from one dashboard, and get paid weekly.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => setStep(0)}>Register your salon · free</Button>
              <Button size="lg" variant="outline" onClick={() => nav('/partner')}>View demo dashboard</Button>
            </div>
            <p className="mt-4 text-xs text-gray-500">Takes ~10 minutes · Only {brand.commissionPct}% commission on online bookings · Zero on walk-ins</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              [TrendingUp, '+38%', 'more monthly bookings on average'],
              [CalendarCheck, '24×7', 'online booking, even when you’re closed'],
              [Wallet, 'Weekly', 'payouts directly to your bank'],
              [Scissors, '2,000+', 'salons already growing with us'],
            ].map(([I, v, t], i) => {
              const Icon = I as typeof Wallet
              return (
                <Card key={i} className={cn('p-5', i % 2 === 1 && 'translate-y-6')}>
                  <Icon className="h-8 w-8 rounded-lg bg-brand-50 p-1.5 text-brand-600" />
                  <p className="mt-4 text-3xl font-extrabold">{v as string}</p>
                  <p className="text-sm text-gray-500">{t as string}</p>
                </Card>
              )
            })}
          </div>
        </section>
      </div>
    )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <button onClick={() => setStep(step > 0 && step < 4 ? step - 1 : -1)} className="flex items-center gap-1.5 text-sm font-semibold text-gray-600"><ArrowLeft className="h-4 w-4" />Back</button>
          <Logo suffix="Partner" />
          <span className="w-12" />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-8">
        {step < 4 && (
          <div className="mb-8 flex items-center">
            {steps.map((s, i) => (
              <div key={s.label} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-full border-2 transition', i < step ? 'border-emerald-500 bg-emerald-500 text-white' : i === step ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 bg-white text-gray-400')}>
                    {i < step ? <Check className="h-5 w-5" /> : <s.icon className="h-4.5 h-[18px] w-[18px]" />}
                  </span>
                  <span className={cn('text-xs font-semibold', i <= step ? 'text-gray-900' : 'text-gray-400')}>{s.label}</span>
                </div>
                {i < steps.length - 1 && <div className={cn('mx-2 mb-5 h-0.5 flex-1', i < step ? 'bg-emerald-500' : 'bg-gray-200')} />}
              </div>
            ))}
          </div>
        )}

        <Card className="p-6">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Tell us about your salon</h2>
              <F l="Salon name"><input className="input" value={form.name} onChange={(e) => up('name', e.target.value)} /></F>
              <div className="grid gap-4 sm:grid-cols-2">
                <F l="Owner name"><input className="input" value={form.owner} onChange={(e) => up('owner', e.target.value)} /></F>
                <F l="Mobile (OTP verified)"><input className="input" value={form.phone} onChange={(e) => up('phone', e.target.value)} /></F>
              </div>
              <F l="Email"><input className="input" value={form.email} onChange={(e) => up('email', e.target.value)} /></F>
              <F l="Salon type">
                <div className="flex gap-2">{['unisex', 'men', 'women'].map((t) => <Chip key={t} active={form.type === t} onClick={() => up('type', t)}><span className="capitalize">{t}</span></Chip>)}</div>
              </F>
              <F l="Services offered">
                <div className="flex flex-wrap gap-2">{categories.map((c) => <Chip key={c.id} active={form.cats.includes(c.id)} onClick={() => setForm({ ...form, cats: form.cats.includes(c.id) ? form.cats.filter((x) => x !== c.id) : [...form.cats, c.id] })}><CategoryLabel id={c.id} name={c.name} /></Chip>)}</div>
              </F>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Where is your salon?</h2>
              <div className="relative h-48 overflow-hidden rounded-2xl bg-[#e8efe6] ring-1 ring-gray-200">
                <MapPin className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-full fill-brand-600 text-white" />
                <p className="absolute bottom-2 left-2 rounded bg-white/90 px-2 py-0.5 text-[10px] text-gray-500">Drag pin to exact location</p>
              </div>
              <F l="Shop no. / building / street"><input className="input" value={form.address} onChange={(e) => up('address', e.target.value)} /></F>
              <div className="grid gap-4 sm:grid-cols-3">
                <F l="Area"><input className="input" value={form.area} onChange={(e) => up('area', e.target.value)} /></F>
                <F l="City"><input className="input" value={form.city} onChange={(e) => up('city', e.target.value)} /></F>
                <F l="PIN code"><input className="input" value={form.pin} onChange={(e) => up('pin', e.target.value)} /></F>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">KYC & documents</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <F l="PAN number"><input className="input uppercase" value={form.pan} onChange={(e) => up('pan', e.target.value)} /></F>
                <F l="GSTIN (optional)"><input className="input uppercase" value={form.gst} onChange={(e) => up('gst', e.target.value)} /></F>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {['PAN card', 'Shop & Establishment licence', 'Salon photos (min. 3)', 'Cancelled cheque'].map((d) => (
                  <button key={d} onClick={() => { setDocs({ ...docs, [d]: true }); toast(`${d} uploaded`) }} className={cn('flex items-center gap-3 rounded-xl border-2 border-dashed p-4 text-left', docs[d] ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 hover:border-brand-300')}>
                    {docs[d] ? <Check className="h-5 w-5 text-emerald-600" /> : <Upload className="h-5 w-5 text-gray-400" />}
                    <div><p className="text-sm font-semibold">{d}</p><p className="text-xs text-gray-500">{docs[d] ? 'Uploaded ✓' : 'PDF, JPG up to 5MB'}</p></div>
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Bank details for payouts</h2>
              <F l="Account holder name"><input className="input" value={form.holder} onChange={(e) => up('holder', e.target.value)} /></F>
              <div className="grid gap-4 sm:grid-cols-2">
                <F l="Account number"><input className="input" value={form.acc} onChange={(e) => up('acc', e.target.value)} /></F>
                <F l="IFSC"><input className="input uppercase" value={form.ifsc} onChange={(e) => up('ifsc', e.target.value)} /></F>
              </div>
              <div className="rounded-xl bg-gray-50 p-4 text-sm">
                <p className="font-bold">Commission & payouts</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-gray-600">
                  <li>{brand.commissionPct}% commission on online bookings only</li>
                  <li>0% on walk-ins and queue tokens</li>
                  <li>Weekly payouts every Monday</li>
                </ul>
              </div>
              <label className="flex items-start gap-2 text-sm text-gray-600"><input type="checkbox" defaultChecked className="mt-1 accent-brand-600" />I agree to the {brand.name} Partner Terms & Commission policy</label>
            </div>
          )}
          {step === 4 && (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-amber-100"><Clock className="h-10 w-10 text-amber-600" /></div>
              <h2 className="mt-5 text-2xl font-extrabold">Application submitted!</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500"><b>{form.name}</b> is under review. Our team will verify your documents within 24–48 hours. You’ll get an SMS once approved.</p>
              <div className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
                {[['Application received', true], ['Document verification', false], ['Salon goes live', false]].map(([l, d]) => (
                  <p key={l as string} className="flex items-center gap-2"><span className={cn('flex h-5 w-5 items-center justify-center rounded-full', d ? 'bg-emerald-500 text-white' : 'bg-gray-200')}>{d && <Check className="h-3 w-3" />}</span>{l as string}</p>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={() => nav('/admin/approvals')}>See it in Admin approvals →</Button>
                <Button onClick={() => nav('/partner')}>Explore demo dashboard</Button>
              </div>
            </div>
          )}
          {step < 4 && (
            <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-5">
              <Button onClick={() => (step === 3 ? submit() : setStep(step + 1))}>{step === 3 ? 'Submit for approval' : 'Continue'}</Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function F({ l, children }: { l: string; children: React.ReactNode }) {
  return <div><label className="label">{l}</label>{children}</div>
}
