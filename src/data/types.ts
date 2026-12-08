// These shapes double as the future API contract.
export type Gender = 'men' | 'women' | 'unisex'
export type CategoryId = 'men' | 'women' | 'spa' | 'bridal' | 'nails' | 'makeup'

export interface Category {
  id: CategoryId
  name: string
  image: string
  tint: string // icon tint classes, e.g. 'bg-sky-50 text-sky-600'
  color: string
}

export interface Service {
  id: string
  salonId: string
  name: string
  category: CategoryId
  durationMin: number
  price: number
  mrp?: number
  gender: Gender
  homeService: boolean
  popular?: boolean
  description?: string
}

export interface Stylist {
  id: string
  salonId: string
  name: string
  role: string
  rating: number
  experienceYrs: number
  specialties: string[]
  avatar: string
  portfolio: string[]
  nextFree: string
}

export interface Review {
  id: string
  salonId: string
  user: string
  rating: number
  text: string
  date: string
  stylistId?: string
  photos?: string[]
  reply?: string
}

export type SalonStatus = 'active' | 'pending' | 'suspended' | 'rejected'

export interface Salon {
  id: string
  name: string
  area: string
  city: string
  address: string
  rating: number
  reviewCount: number
  distanceKm: number
  priceLevel: 1 | 2 | 3
  gender: Gender
  categories: CategoryId[]
  images: string[]
  openTime: string
  closeTime: string
  isOpen: boolean
  homeService: boolean
  walkIn: boolean
  queueCount: number
  waitMin: number
  hygieneVerified: boolean
  offer?: string
  amenities: string[]
  about: string
  owner: string
  phone: string
  status: SalonStatus
  commissionPct: number
  joined: string
  gst?: string
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled' | 'pending' | 'in-progress' | 'no-show'

export interface Booking {
  id: string
  salonId: string
  customer: string
  customerPhone: string
  serviceIds: string[]
  stylistId?: string
  date: string // ISO date
  time: string // "16:30"
  status: BookingStatus
  mode: 'salon' | 'home'
  amount: number
  discount: number
  payment: 'upi' | 'card' | 'cash'
  reviewed?: boolean
}

export interface Offer {
  id: string
  code: string
  title: string
  subtitle: string
  discountPct?: number
  flat?: number
  maxDiscount?: number
  minOrder: number
  gradient: string
  scope: 'platform' | 'salon'
  salonId?: string
  active: boolean
  uses: number
  validTill: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  city: string
  bookings: number
  spent: number
  joined: string
  status: 'active' | 'blocked'
  tier: 'Silver' | 'Gold' | 'Platinum'
}

export interface Ticket {
  id: string
  from: string
  type: 'customer' | 'partner'
  subject: string
  status: 'open' | 'in-progress' | 'resolved'
  priority: 'low' | 'medium' | 'high'
  created: string
}
