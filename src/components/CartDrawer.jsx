import { Link } from 'react-router-dom';
import { useCart, keyOf } from '../context/CartContext';
import { inr, withVariant } from '../data/products';
import { useProducts } from '../context/ProductsContext';
import SareeArt from './SareeArt';

export default function CartDrawer() {
  const { products } = useProducts();
  const { items, drawerOpen, setDrawerOpen, setQty, remove } = useCart();
  const lines = items.map((i) => ({ ...i, key: keyOf(i), p: withVariant(products.find((p) => p.id === i.id), i.colour) })).filter((l) => l.p);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const toFree = Math.max(0, 999 - subtotal);
  return (
    <>
      <div className={`overlay ${drawerOpen ? 'show' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? 'open' : ''}`} aria-hidden={!drawerOpen}>
        <div className="drawer-head"><h3>Your Bag ({lines.length})</h3><button className="icon-btn" onClick={() => setDrawerOpen(false)}>✕</button></div>
        {lines.length === 0 ? (
          <div className="empty"><p>Your bag is empty.</p><Link className="btn" to="/shop" onClick={() => setDrawerOpen(false)}>Start Shopping</Link></div>
        ) : (
          <>
            <p className="free-note">{toFree > 0 ? `Add ${inr(toFree)} more for FREE shipping` : '🎉 You have unlocked FREE shipping'}</p>
            <div className="drawer-lines">
              {lines.map(({ p, qty, key }) => (
                <div className="line" key={key}>
                  <div className="line-img"><SareeArt p={p} /></div>
                  <div className="line-info">
                    <div className="line-name">{p.name}</div>
                    {p.colourLabel && <small className="muted">Colour: {p.colourLabel}</small>}
                    <div className="line-price">{inr(p.price)}</div>
                    <div className="qty">
                      <button onClick={() => setQty(key, qty - 1)}>−</button><span>{qty}</span><button onClick={() => setQty(key, qty + 1)}>+</button>
                      <button className="link" onClick={() => remove(key)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <div className="row"><span>Subtotal</span><b>{inr(subtotal)}</b></div>
              <Link className="btn block" to="/checkout" onClick={() => setDrawerOpen(false)}>Checkout</Link>
              <Link className="btn outline block" to="/cart" onClick={() => setDrawerOpen(false)}>View Bag</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
