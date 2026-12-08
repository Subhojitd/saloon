import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bookings as seedBookings, salons as seedSalons, customers as seedCustomers, offers as seedOffers, tickets as seedTickets, services as seedServices, reviews as seedReviews } from '../data/mock'
import type { Booking, Customer, Offer, Review, Salon, Service, Ticket } from '../data/types'

// ---------------- Customer session ----------------
interface AuthState {
  onboarded: boolean
  loggedIn: boolean
  name: string
  phone: string
  city: 'Kolkata' | 'Bangalore'
  area: string
  points: number
  passMember: boolean
  favourites: string[]
  addresses: { id: string; label: string; line: string }[]
  setOnboarded: () => void
  login: (phone: string) => void
  logout: () => void
  setLocation: (city: AuthState['city'], area: string) => void
  toggleFav: (id: string) => void
  addPoints: (n: number) => void
  setPass: (v: boolean) => void
  addAddress: (label: string, line: string) => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      onboarded: false,
      loggedIn: false,
      name: 'Ananya',
      phone: '',
      city: 'Kolkata',
      area: 'Salt Lake Sector V',
      points: 420,
      passMember: false,
      favourites: ['s2'],
      addresses: [
        { id: 'a1', label: 'Home', line: 'Flat 4B, Sunrise Apartments, Salt Lake Sector II, Kolkata' },
        { id: 'a2', label: 'Work', line: 'Tower 2, Infinity Benchmark, Sector V, Kolkata' },
      ],
      setOnboarded: () => set({ onboarded: true }),
      login: (phone) => set({ loggedIn: true, phone }),
      logout: () => set({ loggedIn: false, onboarded: false }),
      setLocation: (city, area) => set({ city, area }),
      toggleFav: (id) => set((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [...s.favourites, id] })),
      addPoints: (n) => set((s) => ({ points: Math.max(0, s.points + n) })),
      setPass: (v) => set({ passMember: v }),
      addAddress: (label, line) => set((s) => ({ addresses: [...s.addresses, { id: `a${Date.now()}`, label, line }] })),
    }),
    { name: 'glamr-auth' },
  ),
)

// ---------------- Cart / booking draft ----------------
export interface CartState {
  salonId: string | null
  serviceIds: string[]
  stylistId: string | null // null = any
  date: string | null
  time: string | null
  mode: 'salon' | 'home'
  addressId: string | null
  coupon: string | null
  usePoints: boolean
  reminders: boolean
  toggleService: (salonId: string, serviceId: string) => void
  set: (p: Partial<CartState>) => void
  clear: () => void
}

const emptyCart = { salonId: null, serviceIds: [], stylistId: null, date: null, time: null, mode: 'salon' as const, addressId: null, coupon: null, usePoints: false, reminders: true }

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      ...emptyCart,
      toggleService: (salonId, serviceId) =>
        set((s) => {
          if (s.salonId && s.salonId !== salonId) return { ...emptyCart, salonId, serviceIds: [serviceId] }
          const has = s.serviceIds.includes(serviceId)
          return { salonId, serviceIds: has ? s.serviceIds.filter((x) => x !== serviceId) : [...s.serviceIds, serviceId] }
        }),
      set: (p) => set(p),
      clear: () => set(emptyCart),
    }),
    { name: 'glamr-cart' },
  ),
)

// ---------------- Shared "backend" (mock DB) ----------------
interface QueueEntry { token: number; name: string; service: string; joinedAt: string; status: 'waiting' | 'serving' }

interface DbState {
  salons: Salon[]
  services: Service[]
  bookings: Booking[]
  customers: Customer[]
  offers: Offer[]
  tickets: Ticket[]
  reviews: Review[]
  queue: QueueEntry[]
  myQueueToken: { salonId: string; token: number; joinedAt: number } | null
  addBooking: (b: Booking) => void
  updateBooking: (id: string, p: Partial<Booking>) => void
  updateSalon: (id: string, p: Partial<Salon>) => void
  addSalon: (s: Salon) => void
  upsertService: (s: Service) => void
  deleteService: (id: string) => void
  upsertOffer: (o: Offer) => void
  updateCustomer: (id: string, p: Partial<Customer>) => void
  updateTicket: (id: string, p: Partial<Ticket>) => void
  replyReview: (id: string, reply: string) => void
  addReview: (r: Review) => void
  queueCallNext: () => void
  queueAdd: (name: string, service: string) => void
  joinQueue: (salonId: string) => number
  leaveQueue: () => void
  reset: () => void
}

const seedQueue: QueueEntry[] = [
  { token: 41, name: 'Sourav M.', service: 'Haircut & Styling', joinedAt: '15:52', status: 'serving' },
  { token: 42, name: 'Walk-in', service: 'Beard Trim & Shape', joinedAt: '15:58', status: 'waiting' },
  { token: 43, name: 'Kavya R.', service: 'Eyebrow Threading', joinedAt: '16:03', status: 'waiting' },
  { token: 44, name: 'Aman K.', service: 'Hair + Beard Combo', joinedAt: '16:10', status: 'waiting' },
]

const demoDay = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() }

const seed = () => ({
  salons: seedSalons,
  services: seedServices,
  bookings: seedBookings,
  customers: seedCustomers,
  offers: seedOffers,
  tickets: seedTickets,
  reviews: seedReviews,
  queue: seedQueue,
  myQueueToken: null,
})

export const useDb = create<DbState>()(
  persist(
    (set, get) => ({
      ...seed(),
      addBooking: (b) => set((s) => ({ bookings: [b, ...s.bookings] })),
      updateBooking: (id, p) => set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...p } : b)) })),
      updateSalon: (id, p) => set((s) => ({ salons: s.salons.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      addSalon: (salon) => set((s) => ({ salons: [...s.salons, salon] })),
      upsertService: (svc) =>
        set((s) => ({ services: s.services.some((x) => x.id === svc.id) ? s.services.map((x) => (x.id === svc.id ? svc : x)) : [...s.services, svc] })),
      deleteService: (id) => set((s) => ({ services: s.services.filter((x) => x.id !== id) })),
      upsertOffer: (o) => set((s) => ({ offers: s.offers.some((x) => x.id === o.id) ? s.offers.map((x) => (x.id === o.id ? o : x)) : [o, ...s.offers] })),
      updateCustomer: (id, p) => set((s) => ({ customers: s.customers.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      updateTicket: (id, p) => set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      replyReview: (id, reply) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, reply } : r)) })),
      addReview: (r) => set((s) => ({ reviews: [r, ...s.reviews] })),
      queueCallNext: () =>
        set((s) => {
          const rest = s.queue.filter((q) => q.status !== 'serving')
          if (!rest.length) return { queue: [] }
          return { queue: rest.map((q, i) => (i === 0 ? { ...q, status: 'serving' as const } : q)) }
        }),
      queueAdd: (name, service) =>
        set((s) => {
          const token = (s.queue[s.queue.length - 1]?.token ?? 40) + 1
          const now = new Date()
          return { queue: [...s.queue, { token, name, service, joinedAt: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, status: 'waiting' }] }
        }),
      joinQueue: (salonId) => {
        const salon = get().salons.find((x) => x.id === salonId)
        const token = 40 + (salon?.queueCount ?? 0) + 5
        set({ myQueueToken: { salonId, token, joinedAt: Date.now() } })
        return token
      },
      leaveQueue: () => set({ myQueueToken: null }),
      reset: () => set(seed()),
    }),
    // Version = local calendar day, so demo data ("today's" bookings, queue) reseeds fresh each day.
    { name: 'glamr-db', version: demoDay(), migrate: () => seed() as unknown as DbState },
  ),
)
