import { Link } from 'react-router-dom';
import SareeArt from './SareeArt';
import { useCart } from '../context/CartContext';
import { discount, inr, COLOURS } from '../data/products';

const warmed = new Set();
const prefetch = (p) => {
  const srcs = [p.image, p.altImage, ...(p.variants?.map((v) => v.image) ?? [])].filter(Boolean);
  srcs.forEach((src) => { if (!warmed.has(src)) { warmed.add(src); const i = new Image(); i.decoding = 'async'; i.src = src; } });
};

export default function ProductCard({ p }) {
  const { add, wishlist, toggleWish } = useCart();
  const wished = wishlist.includes(p.id);
  return (
    <div className="card">
      <Link to={`/product/${p.id}`} className="card-img" onMouseEnter={() => prefetch(p)} onFocus={() => prefetch(p)} onTouchStart={() => prefetch(p)}>
        <div className="img-a"><SareeArt p={p} /></div>
        <div className="img-b"><SareeArt p={p} alt /></div>
        {p.badge && <span className="badge">{p.badge}</span>}
      </Link>
      <button className={`wish ${wished ? 'on' : ''}`} onClick={() => toggleWish(p.id)} aria-label="Wishlist">{wished ? '♥' : '♡'}</button>
      <button className="quick-add" onClick={() => add(p, 1, p.variants ? p.colour : undefined)}>Add to Bag</button>
      <div className="card-body">
        <Link to={`/product/${p.id}`} className="card-title">{p.name}</Link>
        <div className="card-sub">{p.fabric} · {p.occasion}</div>
        {p.variants && <div className="card-colours">{p.variants.map((v) => <i key={v.colour} title={v.label} style={{ background: COLOURS[v.colour] }} />)}<span>{p.variants.length} colours</span></div>}
        <div className="rating">★ {p.rating.toFixed(1)} <span>| {p.reviews}</span></div>
        <div className="price"><b>{inr(p.price)}</b> <s>{inr(p.mrp)}</s> <em>{discount(p)}% off</em></div>
      </div>
    </div>
  );
}
