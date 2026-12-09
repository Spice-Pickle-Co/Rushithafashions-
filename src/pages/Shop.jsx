import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OCCASIONS, COLOURS, coloursOf } from '../data/products';
import { useProducts, useCategories } from '../context/ProductsContext';
import ProductCard from '../components/ProductCard';

const PRICES = [['Under ₹999', '0-999'], ['₹1,000 – ₹1,999', '1000-1999'], ['₹2,000 – ₹2,999', '2000-2999'], ['₹3,000+', '3000-99999']];

export default function Shop() {
  const { products } = useProducts();
  const CRAFTS = useCategories();
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || '';
  const set = (k, v) => { const n = new URLSearchParams(params); v && get(k) !== v ? n.set(k, v) : n.delete(k); setParams(n); };

  const list = useMemo(() => {
    const q = get('q').toLowerCase();
    let r = products.filter((p) =>
      (!q || [p.name, p.craft, p.occasion, p.colour, p.fabric].join(' ').toLowerCase().includes(q)) &&
      (!get('craft') || p.craft === get('craft')) &&
      (!get('occasion') || p.occasion === get('occasion')) &&
      (!get('colour') || coloursOf(p).includes(get('colour'))) &&
      (!get('badge') || p.badge === get('badge')) &&
      (!get('price') || (() => { const [a, b] = get('price').split('-').map(Number); return p.price >= a && p.price <= b; })())
    );
    const s = get('sort');
    if (s === 'low') r = [...r].sort((a, b) => a.price - b.price);
    if (s === 'high') r = [...r].sort((a, b) => b.price - a.price);
    if (s === 'new') r = [...r].sort((a, b) => b.createdAt - a.createdAt);
    if (s === 'rating') r = [...r].sort((a, b) => b.rating - a.rating);
    return r;
  }, [params, products]);

  const title = get('q') ? `Results for “${get('q')}”` : get('craft') || get('occasion') || get('colour') || get('badge') || 'All Sarees';
  const active = ['q', 'craft', 'occasion', 'colour', 'badge', 'price'].filter((k) => get(k));

  const Group = ({ k, label, opts }) => (
    <div className="filter-group"><h4>{label}</h4>
      {opts.map(([l, v]) => <label key={v}><input type="checkbox" checked={get(k) === v} onChange={() => set(k, v)} /> {l}</label>)}
    </div>
  );

  return (
    <div className="container shop">
      <div className="breadcrumb">Home / Sarees {get('craft') && `/ ${get('craft')}`}</div>
      <h1 className="page-title">{title}</h1>
      <div className="shop-layout">
        <aside className="filters">
          <Group k="craft" label="Craft" opts={CRAFTS.map((c) => [c, c])} />
          <Group k="occasion" label="Occasion" opts={OCCASIONS.map((c) => [c, c])} />
          <Group k="price" label="Price" opts={PRICES} />
          <div className="filter-group"><h4>Colour</h4>
            <div className="swatch-grid">{Object.entries(COLOURS).map(([n, hex]) => (
              <button key={n} title={n} className={get('colour') === n ? 'sel' : ''} style={{ background: hex }} onClick={() => set('colour', n)} />
            ))}</div>
          </div>
        </aside>
        <div>
          <div className="toolbar">
            <span>{list.length} products</span>
            <div className="chips">{active.map((k) => <button key={k} onClick={() => set(k, '')}>{get(k)} ✕</button>)}</div>
            <select value={get('sort')} onChange={(e) => { const n = new URLSearchParams(params); e.target.value ? n.set('sort', e.target.value) : n.delete('sort'); setParams(n); }}>
              <option value="">Sort: Featured</option><option value="new">Newest</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Top Rated</option>
            </select>
          </div>
          {list.length ? <div className="grid three">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
            : <div className="empty"><p>No sarees match these filters.</p><button className="btn" onClick={() => setParams({})}>Clear filters</button></div>}
        </div>
      </div>
    </div>
  );
}
