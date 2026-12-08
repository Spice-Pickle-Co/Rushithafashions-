# Rushitha Fashions — React Storefront

Saree e-commerce frontend (Vite + React 18 + React Router).

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure
- `src/data/products.js` — sample catalogue (replace with your API)
- `src/components/` — Header (mega menu, search), AnnouncementBar, ProductCard, CartDrawer, Footer, SareeArt (SVG placeholder art)
- `src/pages/` — Home, Shop (filters/sort via URL), Product, Cart, Wishlist, About, Contact
- `src/context/CartContext.jsx` — cart + wishlist (persisted to localStorage)
- `public/logo.jpg` — brand logo

## Next steps
- Replace `<SareeArt>` with real product photos (`<img src={p.image} />`).
- Wire checkout to a payment gateway, and fill in contact details / social links.

## Backend (Supabase)

The catalogue, orders, contact messages and newsletter signups live in Supabase. Without the two env vars below the
site still runs on the bundled sample catalogue (orders then stay in the browser only).

1. Create a project at supabase.com.
2. SQL Editor → paste and run `supabase/schema.sql`, then `supabase/seed.sql` (once).
3. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (Project Settings → API → *anon public* key). Restart `npm run dev`.
4. Manage products in Table Editor → `products`; see incoming orders in `orders` / `order_items`.

Security notes
- Only the **anon** key goes in the frontend. Never put the `service_role` key in `.env` or in code.
- Row Level Security is on: the browser can read active products and insert contact messages / subscribers.
  It cannot read or write orders directly — orders are created by the `place_order()` function, which recomputes
  prices on the server. Shipping rules in that function mirror `src/config.js`; change both together.
- Orders contain customer names, phone numbers and addresses — keep dashboard access limited.
