import { Link } from 'react-router-dom';
import { useCart, keyOf } from '../context/CartContext';
import { inr, withVariant } from '../data/products';
import { useProducts } from '../context/ProductsContext';
import SareeArt from '../components/SareeArt';

export default function Cart() {
  const { products } = useProducts();
  const { items, setQty, remove } = useCart();
  const lines = items.map((i) => ({ ...i, key: keyOf(i), p: withVariant(products.find((p) => p.id === i.id), i.colour) })).filter((l) => l.p);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const mrp = lines.reduce((s, l) => s + l.p.mrp * l.qty, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;

  if (!lines.length) return <div className="container empty"><h2>Your bag is empty</h2><Link to="/shop" className="btn">Shop Sarees</Link></div>;

  return (
    <div className="container cart-page">
      <h1 className="page-title">Shopping Bag</h1>
      <div className="cart-layout">
        <div>{lines.map(({ p, qty, key }) => (
          <div className="line big" key={key}>
            <Link to={`/product/${p.id}`} className="line-img"><SareeArt p={p} /></Link>
            <div className="line-info">
              <Link to={`/product/${p.id}`} className="line-name">{p.name}</Link>
              {p.colourLabel && <small className="muted">Colour: {p.colourLabel}</small>}
              <small className="muted">{p.fabric} · {p.craft}</small>
              <div className="price"><b>{inr(p.price)}</b> <s>{inr(p.mrp)}</s></div>
              <div className="qty"><button onClick={() => setQty(key, qty - 1)}>−</button><span>{qty}</span><button onClick={() => setQty(key, qty + 1)}>+</button><button className="link" onClick={() => remove(key)}>Remove</button></div>
            </div>
          </div>
        ))}</div>
        <aside className="summary">
          <h3>Order Summary</h3>
          <div className="row"><span>Total MRP</span><span>{inr(mrp)}</span></div>
          <div className="row green"><span>Discount</span><span>−{inr(mrp - subtotal)}</span></div>
          <div className="row"><span>Shipping</span><span>{shipping ? inr(shipping) : 'FREE'}</span></div>
          <div className="row total"><span>Total</span><b>{inr(subtotal + shipping)}</b></div>
          <Link className="btn block" to="/checkout">Proceed to Checkout</Link>
          <small className="muted">Next: delivery details, then send your order on WhatsApp.</small>
        </aside>
      </div>
    </div>
  );
}
