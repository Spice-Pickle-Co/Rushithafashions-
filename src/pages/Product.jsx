import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { discount, inr, withVariant, COLOURS } from '../data/products';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import SareeArt from '../components/SareeArt';
import ProductCard from '../components/ProductCard';

export default function Product() {
  const { products } = useProducts();
  const { id } = useParams();
  const base = products.find((x) => x.id === id);
  const [colour, setColour] = useState(base?.colour);
  useEffect(() => { setColour(base?.colour); }, [id]); // reset when navigating to another product
  const p = withVariant(base, colour);
  const views = p?.variants ? p.variants.map((v) => withVariant(p, v.colour)) : [p, { ...p, alt: true }];
  const { add, wishlist, toggleWish } = useCart();
  const [view, setView] = useState(0);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [tab, setTab] = useState('desc');
  if (!p) return <div className="container empty"><p>Product not found.</p><Link className="btn" to="/shop">Back to shop</Link></div>;
  const related = products.filter((x) => x.id !== p.id && (x.craft === p.craft || x.occasion === p.occasion)).slice(0, 4);

  return (
    <div className="container">
      <div className="breadcrumb"><Link to="/">Home</Link> / <Link to={`/shop?craft=${p.craft}`}>{p.craft}</Link> / {p.name}</div>
      <div className="pdp">
        <div className="gallery">
          {p.variants ? (
            <div className="thumbs">{views.map((v) => <button key={v.colour} title={v.colourLabel} className={colour === v.colour ? 'sel' : ''} onClick={() => setColour(v.colour)}><SareeArt p={v} /></button>)}</div>
          ) : (
            <div className="thumbs">{[0, 1].map((v) => <button key={v} className={view === v ? 'sel' : ''} onClick={() => setView(v)}><SareeArt p={p} alt={v === 1} /></button>)}</div>
          )}
          <div className="main-img"><SareeArt p={p} alt={!p.variants && view === 1} eager />{p.badge && <span className="badge">{p.badge}</span>}</div>
        </div>
        <div className="pdp-info">
          <h1>{p.name}</h1>
          <div className="rating">★ {p.rating.toFixed(1)} <span>| {p.reviews} reviews</span></div>
          <div className="price big"><b>{inr(p.price)}</b> <s>MRP {inr(p.mrp)}</s> <em>{discount(p)}% off</em></div>
          <small className="muted">Inclusive of all taxes</small>
          {p.variants && (
            <div className="variant-picker">
              <div className="muted">Colour: <b>{p.colourLabel}</b></div>
              <div className="swatches">{p.variants.map((v) => (
                <button key={v.colour} title={v.label} aria-label={v.label} className={colour === v.colour ? 'sel' : ''}
                  style={{ background: `linear-gradient(135deg, ${COLOURS[v.colour]} 60%, ${COLOURS[v.accent]} 60%)` }}
                  onClick={() => setColour(v.colour)} />
              ))}</div>
            </div>
          )}
          <table className="specs"><tbody>
            <tr><td>Fabric</td><td>{p.fabric}</td></tr><tr><td>Craft</td><td>{p.craft}</td></tr>
            <tr><td>Occasion</td><td>{p.occasion}</td></tr><tr><td>Colour</td><td>{p.colourLabel || `${p.colour} with ${p.accent} border`}</td></tr>
          </tbody></table>
          <div className="buy-row">
            <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(qty + 1)}>+</button></div>
            <button className="btn" onClick={() => add(p, qty, p.variants ? colour : undefined)}>Add to Bag</button>
            <button className="btn outline" onClick={() => toggleWish(p.id)}>{wishlist.includes(p.id) ? '♥ Wishlisted' : '♡ Wishlist'}</button>
          </div>
          <form className="pincode" onSubmit={(e) => { e.preventDefault(); setPinMsg(/^\d{6}$/.test(pin) ? '✓ Delivery in 4–7 days. COD available.' : 'Please enter a valid 6-digit pincode.'); }}>
            <input value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Enter pincode" maxLength={6} />
            <button className="btn outline">Check</button>
          </form>
          {pinMsg && <p className="muted">{pinMsg}</p>}
          <div className="perks"><span>🚚 Free shipping over ₹999</span><span>💵 COD available</span><span>↺ 48-hr returns</span></div>
          <div className="tabs">
            {[['desc', 'Description'], ['care', 'Care'], ['ship', 'Shipping']].map(([k, l]) => <button key={k} className={tab === k ? 'sel' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <p className="tab-body">
            {tab === 'desc' && p.description}
            {tab === 'care' && 'Dry clean only for the first wash. Store wrapped in a muslin cloth, away from direct sunlight. Iron on low heat.'}
            {tab === 'ship' && 'Dispatched within 24–48 hours. Delivered across India in 4–7 business days. Returns accepted within 48 hours of delivery.'}
          </p>
        </div>
      </div>
      {related.length > 0 && <section className="section"><div className="section-head"><h2>You May Also Like</h2></div><div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>}
    </div>
  );
}
