import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { inr } from '../data/products';
import { STORE } from '../config';
import { cartLines, totals, buildOrder, whatsappText, whatsappUrl } from '../lib/order';
import { saveOrder } from '../lib/api';
import { useProducts } from '../context/ProductsContext';
import AddressForm, { validateAddress } from '../components/AddressForm';
import SareeArt from '../components/SareeArt';

export default function Checkout() {
  const { items, profile, setProfile, addOrder, clear } = useCart();
  const nav = useNavigate();
  const { products } = useProducts();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [customer, setCustomer] = useState(profile);
  const [save, setSave] = useState(true);
  const [payment, setPayment] = useState(STORE.paymentMethods[0].id);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const lines = cartLines(items, products);
  const t = totals(lines, payment);

  if (!lines.length) return <div className="container empty"><h2>Your bag is empty</h2><Link to="/shop" className="btn">Shop Sarees</Link></div>;

  const place = async (e) => {
    e.preventDefault();
    const errs = validateAddress(customer);
    setErrors(errs);
    if (Object.keys(errs).length) { document.querySelector('.field.invalid input, .field.invalid select')?.focus(); return; }
    const c = { ...customer, phone: customer.phone.replace(/\D/g, '').slice(-10) };
    setSaveError('');
    setSaving(true);
    let order = buildOrder({ lines, customer: c, payment, notes });
    try {
      // Saved on the server, which recomputes prices. Its reference and totals replace the browser's.
      const saved = await saveOrder({ lines, customer: c, payment, notes });
      if (saved) order = { ...order, id: saved.ref, subtotal: saved.subtotal, shipping: saved.shipping, cod: saved.cod, total: saved.total, discount: order.mrp - saved.subtotal };
    } catch (err) {
      setSaving(false);
      setSaveError(err.message);
      return;
    }
    if (save) setProfile(c);
    addOrder(order);
    window.open(whatsappUrl(whatsappText(order)), '_blank', 'noopener');
    clear();
    nav(`/order/${order.id}`, { replace: true });
  };

  return (
    <div className="container checkout">
      <div className="breadcrumb"><Link to="/cart">Bag</Link> / Checkout</div>
      <h1 className="page-title">Checkout</h1>
      <form className="checkout-layout" onSubmit={place} noValidate>
        <div>
          <section className="panel">
            <h3><span className="step">1</span> Delivery details</h3>
            <AddressForm value={customer} onChange={setCustomer} errors={errors} />
            <label className="check"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /> Save these details to my profile</label>
          </section>
          <section className="panel">
            <h3><span className="step">2</span> Payment</h3>
            {STORE.paymentMethods.map((m) => (
              <label key={m.id} className={`pay-option ${payment === m.id ? 'sel' : ''}`}>
                <input type="radio" name="pay" checked={payment === m.id} onChange={() => setPayment(m.id)} />
                <div><b>{m.label}</b><small className="muted">{m.note}</small></div>
              </label>
            ))}
            <label className="field wide"><span>Order note (optional)</span>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Blouse stitching, gift wrap, preferred delivery time…" />
            </label>
          </section>
        </div>

        <aside className="summary">
          <h3>Order Summary <small className="muted">({t.count} item{t.count > 1 ? 's' : ''})</small></h3>
          <div className="summary-items">
            {lines.map(({ p, qty, key }) => (
              <div className="sum-line" key={key}>
                <div className="line-img"><SareeArt p={p} /><span className="qty-dot">{qty}</span></div>
                <div className="sum-info">
                  <div className="line-name">{p.name}</div>
                  <small className="muted">{p.colourLabel || p.colour}</small>
                  <small className="muted">{qty} × {inr(p.price)}</small>
                </div>
                <b>{inr(p.price * qty)}</b>
              </div>
            ))}
          </div>
          <div className="row"><span>Total MRP</span><span>{inr(t.mrp)}</span></div>
          <div className="row green"><span>Discount</span><span>−{inr(t.discount)}</span></div>
          <div className="row"><span>Subtotal</span><span>{inr(t.subtotal)}</span></div>
          <div className="row"><span>Shipping</span><span>{t.shipping ? inr(t.shipping) : 'FREE'}</span></div>
          {t.cod > 0 && <div className="row"><span>COD charges</span><span>{inr(t.cod)}</span></div>}
          <div className="row total"><span>Grand Total</span><b>{inr(t.total)}</b></div>
          <div className="saving">You save {inr(t.discount)} on this order</div>
          {saveError && <p className="err" role="alert">{saveError}</p>}
          <button className="btn block wa-btn" type="submit" disabled={saving}>
            <WaIcon /> {saving ? 'Placing your order…' : 'Place Order on WhatsApp'}
          </button>
          <small className="muted center">WhatsApp opens with your order details filled in — just tap <b>Send</b>. We'll confirm availability and delivery there.</small>
        </aside>
      </form>
    </div>
  );
}

export const WaIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>
);
