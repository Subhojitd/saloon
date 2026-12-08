// Single place to rename / rebrand the platform.
export const brand = {
  name: 'Glamr',
  tagline: 'Look good. Book in seconds.',
  partnerName: 'Glamr Partner',
  adminName: 'Glamr Admin',
  passName: 'Glamr Pass',
  currency: '₹',
  supportPhone: '+91 80 4000 1234',
  commissionPct: 12,
}

export const formatINR = (n: number) =>
  `${brand.currency}${Math.round(n).toLocaleString('en-IN')}`
