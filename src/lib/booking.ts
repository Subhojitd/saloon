import { addDays, format } from 'date-fns'
import type { Offer, Salon, Service } from '../data/types'

export interface Slot { time: string; label: string; available: boolean; period: 'Morning' | 'Afternoon' | 'Evening' }

export const to12h = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  const ap = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ap}`
}

/** Deterministic pseudo-availability so the demo looks realistic but stable. */
export function slotsFor(salon: Salon, dateIso: string, stylistId: string | null): Slot[] {
  const [oh] = salon.openTime.split(':').map(Number)
  const [ch] = salon.closeTime.split(':').map(Number)
  const seed = dateIso.split('-').reduce((a, x) => a + Number(x), 0) + (stylistId?.length ?? 0) + salon.id.charCodeAt(1)
  const now = new Date()
  const isToday = dateIso === format(now, 'yyyy-MM-dd')
  const out: Slot[] = []
  for (let h = oh; h < ch; h++) {
    for (const m of [0, 30]) {
      const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
      const past = isToday && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()))
      const busy = (h * 7 + m + seed) % 5 === 0 || (h * 3 + seed) % 7 === 0
      out.push({ time, label: to12h(time), available: !past && !busy, period: h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening' })
    }
  }
  return out
}

export const nextDays = (n = 7) =>
  Array.from({ length: n }, (_, i) => {
    const d = addDays(new Date(), i)
    return { iso: format(d, 'yyyy-MM-dd'), day: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : format(d, 'EEE'), date: format(d, 'd'), month: format(d, 'MMM') }
  })

export function offerDiscount(o: Offer | undefined, subtotal: number) {
  if (!o || subtotal < o.minOrder) return 0
  if (o.flat) return o.flat
  const d = Math.round((subtotal * (o.discountPct ?? 0)) / 100)
  return o.maxDiscount ? Math.min(d, o.maxDiscount) : d
}

export function priceBreakdown(svcs: Service[], opts: { offer?: Offer; usePoints: boolean; points: number; mode: 'salon' | 'home'; pass: boolean }) {
  const subtotal = svcs.reduce((a, s) => a + s.price, 0)
  const mrpTotal = svcs.reduce((a, s) => a + (s.mrp ?? s.price), 0)
  const coupon = offerDiscount(opts.offer, subtotal)
  const passDiscount = opts.pass ? Math.round(subtotal * 0.1) : 0
  const homeFee = opts.mode === 'home' ? (opts.pass ? 0 : 99) : 0
  const afterDisc = Math.max(0, subtotal - coupon - passDiscount)
  const pointsUsed = opts.usePoints ? Math.min(opts.points, Math.floor(afterDisc * 0.2)) : 0
  const taxes = Math.round((afterDisc - pointsUsed + homeFee) * 0.18 * 0.1) * 10 / 10 // demo GST on platform fee
  const platformFee = 19
  const total = afterDisc - pointsUsed + homeFee + platformFee + taxes
  const duration = svcs.reduce((a, s) => a + s.durationMin, 0)
  return { subtotal, mrpTotal, coupon, passDiscount, homeFee, pointsUsed, taxes, platformFee, total, duration, earnPoints: Math.floor(total / 20) }
}

export const priceLevelLabel = (l: 1 | 2 | 3) => '₹'.repeat(l) + '·'.repeat(3 - l)
export const fmtDuration = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m} min`)
