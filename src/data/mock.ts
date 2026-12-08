import { format } from 'date-fns'
import type {
  Booking, Category, Customer, Offer, Review, Salon, Service, Stylist, Ticket, CategoryId,
} from './types'

const u = (id: string, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`

export const IMG = {
  salon1: u('photo-1560066984-138dadb4c035'),
  salon2: u('photo-1521590832167-7bcbfaa6381f'),
  salon3: u('photo-1522337360788-8b13dee7a37e'),
  barber1: u('photo-1503951914875-452162b0f3f1'),
  barber2: u('photo-1585747860715-2ba37e788b70'),
  salon4: u('photo-1600948836101-f9ffda59d250'),
  hair: u('photo-1562322140-8baeececf3df'),
  spa: u('photo-1544161515-4ab6ce6db874'),
  facial: u('photo-1570172619644-dfd03ed5d881'),
  nails: u('photo-1604654894610-df63bc536371'),
  makeup: u('photo-1487412947147-5cebf100ffc2'),
  chair: u('photo-1595476108010-b4d1f102b1b1'),
}

export const categories: Category[] = [
  { id: 'men', name: 'Men', image: u('photo-1503951914875-452162b0f3f1', 320), tint: 'bg-sky-50 text-sky-600', color: 'from-sky-100 to-sky-50' },
  { id: 'women', name: 'Women', image: u('photo-1562322140-8baeececf3df', 320), tint: 'bg-pink-50 text-pink-600', color: 'from-pink-100 to-pink-50' },
  { id: 'spa', name: 'Spa', image: u('photo-1544161515-4ab6ce6db874', 320), tint: 'bg-emerald-50 text-emerald-600', color: 'from-emerald-100 to-emerald-50' },
  { id: 'bridal', name: 'Bridal', image: u('photo-1519741497674-611481863552', 320), tint: 'bg-amber-50 text-amber-600', color: 'from-amber-100 to-amber-50' },
  { id: 'nails', name: 'Nails', image: u('photo-1604654894610-df63bc536371', 320), tint: 'bg-fuchsia-50 text-fuchsia-600', color: 'from-fuchsia-100 to-fuchsia-50' },
  { id: 'makeup', name: 'Makeup', image: u('photo-1487412947147-5cebf100ffc2', 320), tint: 'bg-rose-50 text-rose-600', color: 'from-rose-100 to-rose-50' },
]

type SalonSeed = Omit<Salon, 'amenities' | 'about' | 'phone' | 'commissionPct' | 'address'> & { amenities?: string[] }

const seeds: SalonSeed[] = [
  { id: 's1', name: 'Looks Studio', area: 'Salt Lake Sector V', city: 'Kolkata', rating: 4.7, reviewCount: 1284, distanceKm: 1.2, priceLevel: 2, gender: 'unisex', categories: ['men', 'women', 'spa', 'makeup'], images: [IMG.salon1, IMG.hair, IMG.chair], openTime: '09:00', closeTime: '21:00', isOpen: true, homeService: true, walkIn: true, queueCount: 3, waitMin: 15, hygieneVerified: true, offer: '30% OFF up to ₹200', owner: 'Ritika Sen', status: 'active', joined: '2025-03-12' },
  { id: 's2', name: 'The Barber Room', area: 'Park Street', city: 'Kolkata', rating: 4.8, reviewCount: 2210, distanceKm: 2.4, priceLevel: 2, gender: 'men', categories: ['men'], images: [IMG.barber1, IMG.barber2, IMG.chair], openTime: '10:00', closeTime: '22:00', isOpen: true, homeService: false, walkIn: true, queueCount: 1, waitMin: 5, hygieneVerified: true, offer: 'Flat ₹100 OFF', owner: 'Arjun Mehta', status: 'active', joined: '2025-01-20' },
  { id: 's3', name: 'Blush & Bloom', area: 'New Town', city: 'Kolkata', rating: 4.5, reviewCount: 640, distanceKm: 3.1, priceLevel: 3, gender: 'women', categories: ['women', 'bridal', 'makeup', 'nails'], images: [IMG.makeup, IMG.salon3, IMG.nails], openTime: '10:00', closeTime: '20:00', isOpen: true, homeService: true, walkIn: false, queueCount: 0, waitMin: 0, hygieneVerified: true, offer: 'Bridal packages from ₹14,999', owner: 'Priya Agarwal', status: 'active', joined: '2025-05-02' },
  { id: 's4', name: 'Zen Spa & Wellness', area: 'Ballygunge', city: 'Kolkata', rating: 4.6, reviewCount: 512, distanceKm: 4.0, priceLevel: 3, gender: 'unisex', categories: ['spa'], images: [IMG.spa, IMG.facial, IMG.salon4], openTime: '09:00', closeTime: '21:00', isOpen: true, homeService: true, walkIn: false, queueCount: 0, waitMin: 0, hygieneVerified: true, offer: '20% OFF on massages', owner: 'Kunal Bose', status: 'active', joined: '2025-02-14' },
  { id: 's5', name: 'Fade Factory', area: 'Gariahat', city: 'Kolkata', rating: 4.4, reviewCount: 890, distanceKm: 1.8, priceLevel: 1, gender: 'men', categories: ['men'], images: [IMG.barber2, IMG.barber1], openTime: '08:00', closeTime: '21:00', isOpen: true, homeService: false, walkIn: true, queueCount: 6, waitMin: 35, hygieneVerified: false, owner: 'Imran Khan', status: 'active', joined: '2025-06-18' },
  { id: 's6', name: 'Polished Nail Bar', area: 'Camac Street', city: 'Kolkata', rating: 4.7, reviewCount: 430, distanceKm: 2.9, priceLevel: 2, gender: 'women', categories: ['nails', 'makeup'], images: [IMG.nails, IMG.makeup], openTime: '11:00', closeTime: '21:00', isOpen: true, homeService: true, walkIn: true, queueCount: 2, waitMin: 20, hygieneVerified: true, offer: 'Buy 1 Get 1 on nail art', owner: 'Sneha Roy', status: 'active', joined: '2025-07-01' },
  { id: 's7', name: 'Mane Street Salon', area: 'Indiranagar', city: 'Bangalore', rating: 4.6, reviewCount: 1530, distanceKm: 0.9, priceLevel: 2, gender: 'unisex', categories: ['men', 'women', 'nails'], images: [IMG.salon2, IMG.hair, IMG.salon1], openTime: '09:00', closeTime: '21:00', isOpen: true, homeService: true, walkIn: true, queueCount: 2, waitMin: 10, hygieneVerified: true, offer: '25% OFF first visit', owner: 'Vikram Rao', status: 'active', joined: '2025-04-09' },
  { id: 's8', name: 'Aura Bridal Lounge', area: 'Koramangala', city: 'Bangalore', rating: 4.9, reviewCount: 380, distanceKm: 5.2, priceLevel: 3, gender: 'women', categories: ['bridal', 'makeup', 'women'], images: [IMG.makeup, IMG.salon3], openTime: '10:00', closeTime: '19:00', isOpen: false, homeService: true, walkIn: false, queueCount: 0, waitMin: 0, hygieneVerified: true, offer: 'Free pre-bridal consult', owner: 'Divya Nair', status: 'active', joined: '2025-08-22' },
  { id: 's9', name: 'Gentleman’s Cut Co.', area: 'HSR Layout', city: 'Bangalore', rating: 4.3, reviewCount: 610, distanceKm: 3.6, priceLevel: 1, gender: 'men', categories: ['men'], images: [IMG.barber1, IMG.chair], openTime: '09:00', closeTime: '22:00', isOpen: true, homeService: false, walkIn: true, queueCount: 4, waitMin: 25, hygieneVerified: false, owner: 'Rahul Shetty', status: 'active', joined: '2025-09-10' },
  { id: 's10', name: 'Serenity Thai Spa', area: 'Whitefield', city: 'Bangalore', rating: 4.5, reviewCount: 275, distanceKm: 8.4, priceLevel: 3, gender: 'unisex', categories: ['spa'], images: [IMG.spa, IMG.facial], openTime: '10:00', closeTime: '22:00', isOpen: true, homeService: false, walkIn: false, queueCount: 0, waitMin: 0, hygieneVerified: true, owner: 'Anita Thomas', status: 'active', joined: '2025-10-05' },
  { id: 's11', name: 'Curl Up Studio', area: 'Behala', city: 'Kolkata', rating: 4.2, reviewCount: 64, distanceKm: 6.3, priceLevel: 1, gender: 'unisex', categories: ['men', 'women'], images: [IMG.salon4, IMG.hair], openTime: '10:00', closeTime: '20:00', isOpen: true, homeService: false, walkIn: true, queueCount: 0, waitMin: 0, hygieneVerified: false, owner: 'Sourav Das', status: 'pending', joined: '2026-12-05', gst: '19ABCDE1234F1Z5' },
  { id: 's12', name: 'Velvet Glow Makeovers', area: 'Jayanagar', city: 'Bangalore', rating: 0, reviewCount: 0, distanceKm: 4.7, priceLevel: 2, gender: 'women', categories: ['makeup', 'bridal', 'nails'], images: [IMG.makeup, IMG.nails], openTime: '10:00', closeTime: '20:00', isOpen: true, homeService: true, walkIn: false, queueCount: 0, waitMin: 0, hygieneVerified: false, owner: 'Meera Iyer', status: 'pending', joined: '2026-12-07', gst: '29PQRSX6789K1Z2' },
]

export const salons: Salon[] = seeds.map((s, i) => ({
  amenities: ['AC', 'Wi-Fi', 'Card / UPI', 'Sanitised tools', ...(i % 2 ? ['Parking'] : ['Complimentary coffee'])],
  about: `${s.name} is a ${s.gender === 'unisex' ? 'unisex' : s.gender === 'men' ? "men's grooming" : "women's beauty"} studio in ${s.area} with trained, certified professionals, premium products and single-use hygiene kits.`,
  phone: `+91 98${(30000000 + i * 1234567).toString().slice(0, 8)}`,
  commissionPct: s.priceLevel === 3 ? 15 : 12,
  address: `${12 + i * 7}, ${s.area}, ${s.city}`,
  ...s,
}))

// ---------- Services ----------
type SvcTpl = [string, CategoryId, number, number, boolean, string?]
const svcTemplates: Record<CategoryId, SvcTpl[]> = {
  men: [
    ['Haircut & Styling', 'men', 30, 299, true, 'Consultation, wash, precision cut and styling'],
    ['Beard Trim & Shape', 'men', 20, 149, true],
    ['Hair + Beard Combo', 'men', 45, 399, true],
    ['Clean Shave', 'men', 20, 129, true],
    ['Hair Colour (Global)', 'men', 60, 899, false],
    ['De-tan Face Pack', 'men', 30, 499, true],
  ],
  women: [
    ['Haircut & Blow-dry', 'women', 45, 699, true, 'Wash, cut and bouncy blow-dry'],
    ['Hair Spa', 'women', 60, 1199, true],
    ['Global Hair Colour', 'women', 120, 2999, false],
    ['Keratin Treatment', 'women', 150, 4999, false],
    ['Full Arms + Legs Waxing', 'women', 45, 799, true],
    ['Eyebrow Threading', 'women', 10, 60, true],
  ],
  spa: [
    ['Swedish Massage (60 min)', 'spa', 60, 2199, true, 'Relaxing full-body massage with aroma oils'],
    ['Deep Tissue Massage', 'spa', 75, 2799, true],
    ['Hydra Facial', 'spa', 60, 2499, false],
    ['Foot Reflexology', 'spa', 45, 999, true],
  ],
  bridal: [
    ['Bridal HD Makeup', 'bridal', 180, 14999, true, 'HD makeup, hairstyling, draping and touch-up kit'],
    ['Pre-bridal Package', 'bridal', 240, 8999, false],
    ['Engagement Look', 'bridal', 120, 6999, true],
  ],
  nails: [
    ['Gel Manicure', 'nails', 45, 899, true],
    ['Nail Art (per hand)', 'nails', 40, 699, false],
    ['Spa Pedicure', 'nails', 50, 799, true],
    ['Acrylic Extensions', 'nails', 90, 1999, false],
  ],
  makeup: [
    ['Party Makeup', 'makeup', 60, 2499, true],
    ['Airbrush Makeup', 'makeup', 90, 4499, true],
    ['Saree Draping', 'makeup', 20, 499, true],
  ],
}

const priceMul = { 1: 0.75, 2: 1, 3: 1.45 } as const

export const services: Service[] = salons.flatMap((s) =>
  s.categories.flatMap((c) =>
    svcTemplates[c].map(([name, category, durationMin, price, home, description], j) => {
      const p = Math.round((price * priceMul[s.priceLevel]) / 10) * 10 - 1
      return {
        id: `${s.id}-${c}-${j}`,
        salonId: s.id,
        name,
        category,
        durationMin,
        price: p,
        mrp: j % 2 === 0 ? Math.round(p * 1.25 / 10) * 10 - 1 : undefined,
        gender: c === 'men' ? 'men' : c === 'spa' ? 'unisex' : 'women',
        homeService: s.homeService && home,
        popular: j === 0 || j === 2,
        description,
      } satisfies Service
    }),
  ),
)

// ---------- Stylists ----------
const names = ['Rahul', 'Ayesha', 'Sameer', 'Tanya', 'Rohan', 'Neha', 'Karan', 'Pooja', 'Vivek', 'Sana', 'Aditya', 'Ishita', 'Farhan', 'Riya', 'Dev']
const roles = ['Senior Stylist', 'Master Barber', 'Colour Expert', 'Makeup Artist', 'Therapist', 'Nail Technician']
const portfolioPool = [IMG.hair, IMG.salon3, IMG.makeup, IMG.nails, IMG.barber1, IMG.facial]
const slotsNext = ['4:30 PM', '5:00 PM', '6:15 PM', '11:00 AM', '7:00 PM']

export const stylists: Stylist[] = salons.flatMap((s, si) =>
  Array.from({ length: s.priceLevel === 1 ? 2 : 3 }, (_, k) => {
    const n = names[(si * 3 + k) % names.length]
    return {
      id: `${s.id}-st${k}`,
      salonId: s.id,
      name: n,
      role: s.categories.includes('spa') && s.categories.length === 1 ? 'Therapist'
        : s.gender === 'men' ? (k === 0 ? 'Master Barber' : 'Barber')
        : roles[(si + k) % roles.length],
      rating: +(4.3 + ((si + k) % 7) / 10).toFixed(1),
      experienceYrs: 3 + ((si + k * 2) % 9),
      specialties: s.categories.slice(0, 2).map((c) => categories.find((x) => x.id === c)!.name + ' styling'),
      avatar: '',
      portfolio: [portfolioPool[(si + k) % 6], portfolioPool[(si + k + 2) % 6], portfolioPool[(si + k + 4) % 6]],
      nextFree: slotsNext[(si + k) % slotsNext.length],
    }
  }),
)

// ---------- Reviews ----------
const reviewTexts = [
  'Absolutely loved the experience! The stylist understood exactly what I wanted.',
  'Clean place, on-time service and very polite staff. Will book again.',
  'Booking through the app was super smooth, no waiting at all.',
  'Good haircut but had to wait 10 mins beyond my slot.',
  'Best facial I have had in the city. Highly recommend the hydra facial!',
  'Value for money. The combo offer was great.',
  'Home service was punctual and they brought their own sanitised kit.',
  'Decent service, ambience could be better.',
]
const reviewers = ['Ananya G.', 'Sourav M.', 'Kavya R.', 'Nikhil P.', 'Shreya D.', 'Aman K.', 'Tina B.', 'Rohit S.']

export const reviews: Review[] = salons.filter((s) => s.status === 'active').flatMap((s, si) =>
  Array.from({ length: 5 }, (_, k) => ({
    id: `${s.id}-r${k}`,
    salonId: s.id,
    user: reviewers[(si + k) % reviewers.length],
    rating: [5, 5, 4, 3, 5, 4, 5, 4][(si + k) % 8],
    text: reviewTexts[(si * 2 + k) % reviewTexts.length],
    date: `2026-1${(k % 2) + 1}-0${(k % 8) + 1}`,
    stylistId: `${s.id}-st${k % 2}`,
    photos: k === 0 ? [s.images[0]] : undefined,
    reply: k === 3 ? 'Sorry about the delay! We have added more staff on weekends. Hope to see you again 🙏' : undefined,
  })),
)

// ---------- Offers ----------
export const offers: Offer[] = [
  { id: 'o1', code: 'GLAMFIRST', title: '50% OFF on first booking', subtitle: 'Up to ₹250 · New users', discountPct: 50, maxDiscount: 250, minOrder: 299, gradient: 'from-brand-500 to-plum-600', scope: 'platform', active: true, uses: 12840, validTill: '2026-12-31' },
  { id: 'o2', code: 'WEEKEND20', title: '20% OFF this weekend', subtitle: 'On all spa services', discountPct: 20, maxDiscount: 400, minOrder: 999, gradient: 'from-emerald-500 to-teal-600', scope: 'platform', active: true, uses: 3420, validTill: '2026-12-14' },
  { id: 'o3', code: 'HOME100', title: 'Flat ₹100 OFF at home', subtitle: 'Home-service bookings', flat: 100, minOrder: 599, gradient: 'from-amber-500 to-orange-600', scope: 'platform', active: true, uses: 2210, validTill: '2026-12-31' },
  { id: 'o4', code: 'BRIDE15', title: '15% OFF bridal packages', subtitle: 'Wedding season special', discountPct: 15, maxDiscount: 3000, minOrder: 5999, gradient: 'from-fuchsia-500 to-pink-600', scope: 'platform', active: true, uses: 412, validTill: '2027-02-28' },
  { id: 'o5', code: 'PASS30', title: 'Extra 30% OFF with Glamr Pass', subtitle: 'For Pass members', discountPct: 30, maxDiscount: 300, minOrder: 499, gradient: 'from-plum-700 to-plum-900', scope: 'platform', active: true, uses: 980, validTill: '2026-12-31' },
  { id: 'o6', code: 'LOOKS30', title: '30% OFF at Looks Studio', subtitle: 'Up to ₹200', discountPct: 30, maxDiscount: 200, minOrder: 399, gradient: 'from-sky-500 to-indigo-600', scope: 'salon', salonId: 's1', active: true, uses: 310, validTill: '2026-12-20' },
  { id: 'o7', code: 'DIWALI25', title: 'Diwali Glow 25% OFF', subtitle: 'Expired campaign', discountPct: 25, maxDiscount: 500, minOrder: 999, gradient: 'from-yellow-500 to-orange-600', scope: 'platform', active: false, uses: 8750, validTill: '2026-11-05' },
]

// ---------- Bookings ----------
const today = new Date()
const iso = (offset: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() + offset)
  return format(d, 'yyyy-MM-dd') // local date, not UTC (IST is ahead of UTC)
}

const custNames = ['Ananya Ghosh', 'Sourav Mitra', 'Kavya Reddy', 'Nikhil Paul', 'Shreya Dutta', 'Aman Kapoor', 'Tina Banerjee', 'Rohit Singh', 'Megha Jain', 'Arnab Chatterjee']
const times = ['10:00', '10:30', '11:30', '12:00', '13:00', '14:30', '15:00', '16:30', '17:00', '18:30', '19:00']
const statuses: Booking['status'][] = ['upcoming', 'upcoming', 'completed', 'pending', 'completed', 'cancelled', 'in-progress', 'upcoming', 'completed', 'no-show']

export const bookings: Booking[] = Array.from({ length: 36 }, (_, i) => {
  const salon = salons[i % 10]
  const svc = services.filter((s) => s.salonId === salon.id)
  const picked = [svc[i % svc.length], ...(i % 3 === 0 ? [svc[(i + 1) % svc.length]] : [])]
  const amount = picked.reduce((a, s) => a + s.price, 0)
  const status = statuses[i % statuses.length]
  const offset = status === 'completed' || status === 'no-show' ? -((i % 9) + 1) : status === 'cancelled' ? -(i % 4) : i % 4 === 0 ? 0 : (i % 5)
  return {
    id: `GL${(84210 + i * 37).toString()}`,
    salonId: i < 14 ? 's1' : salon.id, // concentrate on s1 so the partner panel looks busy
    customer: custNames[i % custNames.length],
    customerPhone: `+91 9${(830000000 + i * 7919).toString().slice(0, 9)}`,
    serviceIds: i < 14 ? services.filter((s) => s.salonId === 's1').slice(i % 6, (i % 6) + (i % 3 === 0 ? 2 : 1)).map((s) => s.id) : picked.map((s) => s.id),
    stylistId: `${i < 14 ? 's1' : salon.id}-st${i % 3 === 2 && salon.priceLevel === 1 ? 0 : i % 3}`,
    date: iso(offset),
    time: times[i % times.length],
    status,
    mode: i % 5 === 0 ? 'home' : 'salon',
    amount,
    discount: i % 4 === 0 ? Math.round(amount * 0.2) : 0,
    payment: (['upi', 'card', 'cash'] as const)[i % 3],
    reviewed: status === 'completed' && i % 2 === 0,
  }
})

// A full "today" for the demo partner salon (s1) spread across all stylists.
const s1Svcs = services.filter((s) => s.salonId === 's1')
const todayPlan: [string, number, string, Booking['status'], number][] = [
  ['Megha Jain', 2, '09:30', 'completed', 0],
  ['Arnab Chatterjee', 1, '10:00', 'completed', 2],
  ['Kavya Reddy', 2, '11:30', 'in-progress', 6],
  ['Nikhil Paul', 1, '13:00', 'upcoming', 1],
  ['Shreya Dutta', 0, '14:30', 'pending', 7],
  ['Aman Kapoor', 2, '16:00', 'upcoming', 3],
  ['Tina Banerjee', 1, '18:00', 'pending', 8],
  ['Rohit Singh', 0, '19:00', 'upcoming', 4],
]
bookings.push(
  ...todayPlan.map(([customer, st, time, status, svc], k): Booking => {
    const s = s1Svcs[svc % s1Svcs.length]
    return {
      id: `GL${77100 + k * 13}`, salonId: 's1', customer, customerPhone: `+91 98${(31000000 + k * 45127).toString().slice(0, 8)}`,
      serviceIds: [s.id], stylistId: `s1-st${st}`, date: iso(0), time, status, mode: k === 5 ? 'home' : 'salon',
      amount: s.price, discount: 0, payment: (['upi', 'card', 'cash'] as const)[k % 3],
    }
  }),
)

// ---------- Customers ----------
export const customers: Customer[] = custNames.map((name, i) => ({
  id: `c${i + 1}`,
  name,
  phone: `+91 9${(830000000 + i * 7919).toString().slice(0, 9)}`,
  city: i % 3 === 0 ? 'Bangalore' : 'Kolkata',
  bookings: 3 + ((i * 7) % 24),
  spent: 1200 + ((i * 3517) % 22000),
  joined: `2025-${String((i % 12) + 1).padStart(2, '0')}-1${i % 9}`,
  status: i === 7 ? 'blocked' : 'active',
  tier: i % 4 === 0 ? 'Gold' : i % 5 === 0 ? 'Platinum' : 'Silver',
}))

// ---------- Tickets ----------
export const tickets: Ticket[] = [
  { id: 'T-1042', from: 'Ananya Ghosh', type: 'customer', subject: 'Refund not received for cancelled booking GL84247', status: 'open', priority: 'high', created: '2026-12-08' },
  { id: 'T-1041', from: 'Fade Factory', type: 'partner', subject: 'Payout for last week is delayed', status: 'in-progress', priority: 'medium', created: '2026-12-07' },
  { id: 'T-1040', from: 'Rohit Singh', type: 'customer', subject: 'Stylist arrived 40 minutes late for home service', status: 'open', priority: 'medium', created: '2026-12-07' },
  { id: 'T-1039', from: 'Looks Studio', type: 'partner', subject: 'Want to add a new branch under same account', status: 'resolved', priority: 'low', created: '2026-12-05' },
  { id: 'T-1038', from: 'Kavya Reddy', type: 'customer', subject: 'Coupon GLAMFIRST not applying', status: 'resolved', priority: 'low', created: '2026-12-04' },
]

// ---------- Analytics ----------
export const weeklyRevenue = [
  { day: 'Mon', revenue: 8400, bookings: 14 },
  { day: 'Tue', revenue: 7200, bookings: 12 },
  { day: 'Wed', revenue: 9800, bookings: 17 },
  { day: 'Thu', revenue: 11200, bookings: 19 },
  { day: 'Fri', revenue: 14600, bookings: 24 },
  { day: 'Sat', revenue: 21300, bookings: 35 },
  { day: 'Sun', revenue: 18900, bookings: 31 },
]

export const platformMonthly = [
  { month: 'Jul', gmv: 18.2, bookings: 6200, commission: 2.2 },
  { month: 'Aug', gmv: 22.6, bookings: 7650, commission: 2.7 },
  { month: 'Sep', gmv: 26.1, bookings: 8840, commission: 3.1 },
  { month: 'Oct', gmv: 34.8, bookings: 11200, commission: 4.2 },
  { month: 'Nov', gmv: 41.5, bookings: 13480, commission: 5.0 },
  { month: 'Dec', gmv: 47.9, bookings: 15320, commission: 5.8 },
]

export const categoryShare = [
  { name: 'Men', value: 34 },
  { name: 'Women', value: 29 },
  { name: 'Spa', value: 14 },
  { name: 'Bridal', value: 9 },
  { name: 'Nails', value: 8 },
  { name: 'Makeup', value: 6 },
]

// ---------- helpers ----------
export const getSalon = (id: string) => salons.find((s) => s.id === id)
export const getService = (id: string) => services.find((s) => s.id === id)
export const getStylist = (id?: string) => stylists.find((s) => s.id === id)
export const salonServices = (id: string) => services.filter((s) => s.salonId === id)
export const salonStylists = (id: string) => stylists.filter((s) => s.salonId === id)
export const salonReviews = (id: string) => reviews.filter((r) => r.salonId === id)
