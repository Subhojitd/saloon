# Glamr: salon booking marketplace (clickable prototype)

This is a frontend-only demo of a salon booking platform, similar to Swiggy or Zomato but for salons. It has a customer website, a customer mobile app, a salon partner panel and a platform admin panel. Everything runs on mock data, and every button works.

| Panel | URL | Who it's for |
|---|---|---|
| Demo landing | `/` | Client pitch: concept, panels, features, revenue model |
| Customer website | `/web` | Desktop site: search + filters, salon page with booking panel, checkout, account |
| Customer app | `/app` | Mobile-first. Shows in a phone frame on desktop |
| Salon partner | `/partner` and `/partner/onboarding` | Salon owners |
| Platform admin | `/admin` | Your ops team |

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
To deploy, push the repo to Netlify or Vercel. SPA rewrites are already set up in `public/_redirects` and `vercel.json`.

## Demo script (about 5 minutes)
1. Start at `/` and explain the concept, then click **Open customer app**.
2. Onboarding: any 10-digit number works, and **any 6-digit OTP** works. Then pick a location.
3. Home, then **Looks Studio**, then add 2 services, **Select slot**, use **Smart pick**, apply a coupon, and pay. The confirmation screen appears.
4. **My bookings**: reschedule, cancel, or rate a booking.
5. Use the floating **Demo views** button to jump to **Salon partner**. Today's calendar has bookings to accept, check in and complete. **Live queue**: tap Call next.
6. Open `/partner/onboarding` and register a salon. Then go to **Admin › Salon approvals** and approve it.
7. **Demo views › Reset demo data** restores everything.

## Where things live
- `src/config/brand.ts`: brand name, currency and commission. Rename the brand here.
- `src/data/types.ts`: data models (these double as the future API contract)
- `src/data/mock.ts`: salons, services, stylists, bookings, offers
- `src/store/index.ts`: Zustand stores (session, cart, mock DB), saved to localStorage
- `src/pages/customer | partner | admin`: screens
- `src/components/ui`: design-system primitives; `src/components/common`: domain components

Stack: Vite, React 18, TypeScript, Tailwind CSS, React Router, Zustand, Recharts, lucide-react, date-fns.
