import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, supabaseEnabled } from '../lib/supabase';
import { products as sample, COLOURS, CRAFTS } from '../data/products';

const ProductsContext = createContext({ products: sample, loading: false, error: null });

/** Database row -> the product shape the UI already uses (see src/data/products.js). */
const fromRow = (r) => {
  const variants = Array.isArray(r.variants) && r.variants.length ? r.variants : undefined;
  const v = variants?.[0];
  const colour = v?.colour ?? r.colour;
  const accent = v?.accent ?? r.accent;
  return {
    id: String(r.id),
    slug: r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: r.name, craft: r.craft, occasion: r.occasion, fabric: r.fabric,
    colour, accent, price: r.price, mrp: r.mrp, badge: r.badge,
    rating: Number(r.rating), reviews: r.reviews,
    description: r.description || '',
    image: v?.image ?? r.image_url ?? undefined,
    altImage: variants ? variants[1]?.image : r.alt_image_url ?? undefined,
    variants,
    base: COLOURS[colour] || '#8b5a3c', border: COLOURS[accent] || '#b08a4a',
    pattern: Number(r.id) % 4,
    createdAt: Date.parse(r.created_at),
  };
};

export function ProductsProvider({ children }) {
  const [state, setState] = useState({ products: supabaseEnabled ? [] : sample, loading: supabaseEnabled, error: null });

  useEffect(() => {
    if (!supabaseEnabled) return undefined;
    let cancelled = false;
    supabase.from('products').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        console.error('Could not load products from Supabase:', error.message);
        setState({ products: sample, loading: false, error: error.message });
      } else {
        setState({ products: data.map(fromRow), loading: false, error: null });
      }
    });
    return () => { cancelled = true; };
  }, []);

  return <ProductsContext.Provider value={state}>{children}</ProductsContext.Provider>;
}

export const useProducts = () => useContext(ProductsContext);

/** Shop categories: the standard crafts, plus any new category an admin has created. */
export function useCategories() {
  const { products } = useProducts();
  return useMemo(() => [...CRAFTS, ...[...new Set(products.map((p) => p.craft))].filter((c) => !CRAFTS.includes(c)).sort()], [products]);
}
