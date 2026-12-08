import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LocateFixed, MapPin, Search } from 'lucide-react'
import { Button, Img, cn } from '../../components/ui'
import { Logo } from '../../components/common'
import { IMG } from '../../data/mock'
import { useAuth } from '../../store'
import { brand } from '../../config/brand'

const slides = [
  { img: IMG.salon1, title: 'Discover top salons near you', text: 'Explore 2,000+ verified salons, spas and stylists with real ratings and photos.' },
  { img: IMG.hair, title: 'Book a slot. Skip the wait.', text: 'Pick your service, your stylist and a time that suits you, all in a few taps.' },
  { img: IMG.makeup, title: 'Or get pampered at home', text: 'Certified professionals at your doorstep with sanitised, single-use kits.' },
]

export function Welcome() {
  const [i, setI] = useState(0)
  const nav = useNavigate()
  const next = () => (i < slides.length - 1 ? setI(i + 1) : nav('/app/login'))
  return (
    <div className="flex min-h-screen flex-col bg-white md:min-h-[calc(100vh-3rem)]">
      <div className="relative h-[55vh] overflow-hidden">
        <Img key={i} src={slides[i].img} alt={slides[i].title} className="h-full w-full animate-fade" seed={i} />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/0 to-black/20" />
        <div className="absolute left-5 top-5"><Logo light /></div>
        <button onClick={() => nav('/app/login')} className="absolute right-5 top-6 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white backdrop-blur">Skip</button>
      </div>
      <div className="flex flex-1 flex-col px-6 pb-8">
        <div className="mb-5 flex gap-1.5">
          {slides.map((_, k) => <span key={k} className={cn('h-1.5 rounded-full transition-all', k === i ? 'w-6 bg-brand-600' : 'w-1.5 bg-gray-200')} />)}
        </div>
        <h1 key={`t${i}`} className="animate-fade text-3xl font-extrabold leading-tight tracking-tight">{slides[i].title}</h1>
        <p key={`p${i}`} className="mt-3 animate-fade text-gray-500">{slides[i].text}</p>
        <div className="mt-auto pt-8">
          <Button size="lg" className="w-full" onClick={next}>{i < slides.length - 1 ? 'Next' : 'Get started'} <ArrowRight className="h-5 w-5" /></Button>
        </div>
      </div>
    </div>
  )
}

export function Login() {
  const [step, setStep] = useState<'phone' | 'otp' | 'location'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const { login, setLocation, setOnboarded } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    if (step !== 'otp') return
    refs.current[0]?.focus()
    const t = setInterval(() => setTimer((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [step])

  const setDigit = (k: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const n = [...otp]
    n[k] = d
    setOtp(n)
    if (d && k < 5) refs.current[k + 1]?.focus()
    if (n.every(Boolean)) setTimeout(() => { login(`+91 ${phone}`); setStep('location') }, 300)
  }

  const pickLocation = (city: 'Kolkata' | 'Bangalore', area: string) => {
    setLocation(city, area)
    setOnboarded()
    nav('/app', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-white px-6 py-6 md:min-h-[calc(100vh-3rem)]">
      <button onClick={() => (step === 'phone' ? nav('/app/welcome') : setStep(step === 'location' ? 'phone' : 'phone'))} className="-ml-2 mb-6 w-fit rounded-full p-2 hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></button>

      {step === 'phone' && (
        <div className="animate-fade">
          <Logo />
          <h1 className="mt-8 text-2xl font-extrabold">Login or sign up</h1>
          <p className="mt-1 text-sm text-gray-500">We’ll send you a one-time password (OTP)</p>
          <div className="mt-6 flex items-center gap-2 rounded-2xl border-2 border-gray-200 px-4 py-3 focus-within:border-brand-500">
            <span className="font-semibold text-gray-700">🇮🇳 +91</span>
            <span className="h-6 w-px bg-gray-200" />
            <input
              autoFocus
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Enter mobile number"
              className="flex-1 bg-transparent text-lg font-semibold tracking-wide outline-none placeholder:text-base placeholder:font-normal"
            />
          </div>
          <Button size="lg" className="mt-6 w-full" disabled={phone.length !== 10} onClick={() => { setStep('otp'); setTimer(30) }}>Continue</Button>
          <button onClick={() => setPhone('9830012345')} className="mt-3 w-full text-center text-xs font-semibold text-brand-600">Demo: fill sample number</button>
          <div className="my-6 flex items-center gap-3 text-xs text-gray-400"><span className="h-px flex-1 bg-gray-200" />or<span className="h-px flex-1 bg-gray-200" /></div>
          <Button variant="outline" size="lg" className="w-full" onClick={() => { login('+91 9830012345'); setStep('location') }}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </Button>
          <p className="mt-8 text-center text-[11px] text-gray-400">By continuing, you agree to {brand.name}’s Terms of Service & Privacy Policy</p>
        </div>
      )}

      {step === 'otp' && (
        <div className="animate-fade">
          <h1 className="text-2xl font-extrabold">Verify OTP</h1>
          <p className="mt-1 text-sm text-gray-500">Sent to <span className="font-semibold text-gray-800">+91 {phone}</span> · <button className="font-semibold text-brand-600" onClick={() => setStep('phone')}>Edit</button></p>
          <div className="mt-8 flex justify-between gap-2">
            {otp.map((d, k) => (
              <input
                key={k}
                ref={(el) => (refs.current[k] = el)}
                value={d}
                inputMode="numeric"
                onChange={(e) => setDigit(k, e.target.value)}
                onKeyDown={(e) => e.key === 'Backspace' && !d && k > 0 && refs.current[k - 1]?.focus()}
                className="h-14 w-12 rounded-xl border-2 border-gray-200 text-center text-xl font-bold outline-none focus:border-brand-500"
              />
            ))}
          </div>
          <p className="mt-5 text-sm text-gray-500">{timer > 0 ? <>Resend OTP in <b>00:{String(timer).padStart(2, '0')}</b></> : <button className="font-semibold text-brand-600" onClick={() => setTimer(30)}>Resend OTP</button>}</p>
          <button onClick={() => { setOtp(['1', '2', '3', '4', '5', '6']); setTimeout(() => { login(`+91 ${phone}`); setStep('location') }, 400) }} className="mt-6 text-xs font-semibold text-brand-600">Demo: any 6 digits work, so tap to auto-fill</button>
        </div>
      )}

      {step === 'location' && <LocationPicker onPick={pickLocation} />}
    </div>
  )
}

export function LocationPicker({ onPick }: { onPick: (city: 'Kolkata' | 'Bangalore', area: string) => void }) {
  const [q, setQ] = useState('')
  const areas: [('Kolkata' | 'Bangalore'), string][] = [
    ['Kolkata', 'Salt Lake Sector V'], ['Kolkata', 'Park Street'], ['Kolkata', 'New Town'], ['Kolkata', 'Ballygunge'], ['Kolkata', 'Gariahat'],
    ['Bangalore', 'Indiranagar'], ['Bangalore', 'Koramangala'], ['Bangalore', 'HSR Layout'], ['Bangalore', 'Whitefield'],
  ]
  const list = areas.filter(([c, a]) => `${a} ${c}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="animate-fade">
      <h1 className="text-2xl font-extrabold">Where are you?</h1>
      <p className="mt-1 text-sm text-gray-500">We’ll show salons and home-service experts near you</p>
      <Button variant="secondary" size="lg" className="mt-6 w-full" onClick={() => onPick('Kolkata', 'Salt Lake Sector V')}>
        <LocateFixed className="h-5 w-5" /> Use current location
      </Button>
      <div className="relative mt-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input py-3 pl-10" placeholder="Search area, locality…" />
      </div>
      <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-gray-400">Popular areas</p>
      <div className="divide-y divide-gray-100">
        {list.map(([c, a]) => (
          <button key={a} onClick={() => onPick(c, a)} className="flex w-full items-center gap-3 py-3 text-left">
            <MapPin className="h-4 w-4 text-gray-400" />
            <div><p className="text-sm font-semibold">{a}</p><p className="text-xs text-gray-500">{c}</p></div>
          </button>
        ))}
      </div>
    </div>
  )
}
