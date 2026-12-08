import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { inr } from '../data/products';
import { STORE } from '../config';
import { whatsappText, whatsappUrl } from '../lib/order';
import { WaIcon } from './Checkout';

export default function OrderPlaced() {
  const { id } = useParams();
  const { orders } = useCart();
  const o = orders.find((x) => x.id === id);
  if (!o) return <div className="container empty"><h2>Order not found</h2><Link to="/profile" className="btn">My Orders</Link></div>;
  const pay = STORE.paymentMethods.find((m) => m.id === o.payment)?.label;

  return (
    <div className="container order-done">
      <div className="tick">✓</div>
      <h1 className="page-title">Thank you, {o.customer.name.split(' ')[0]}!</h1>
      <p className="center muted">Your order <b>{o.id}</b> is ready. Send the WhatsApp message to confirm it — we'll reply with availability and delivery details.</p>
      <div className="center"><a className="btn wa-btn" href={whatsappUrl(whatsappText(o))} target="_blank" rel="noopener noreferrer"><WaIcon /> Didn't open? Send on WhatsApp</a></div>

      <div className="panel receipt">
        <h3>Order details</h3>
        <table className="receipt-table">
          <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
          <tbody>
            {o.items.map((it, i) => (
              <tr key={i}><td>{it.name}<small className="muted">{it.colour}</small></td><td>{it.qty}</td><td>{inr(it.price)}</td><td>{inr(it.amount)}</td></tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3}>Total MRP</td><td>{inr(o.mrp)}</td></tr>
            <tr className="green"><td colSpan={3}>Discount</td><td>−{inr(o.discount)}</td></tr>
            <tr><td colSpan={3}>Shipping</td><td>{o.shipping ? inr(o.shipping) : 'FREE'}</td></tr>
            {o.cod > 0 && <tr><td colSpan={3}>COD charges</td><td>{inr(o.cod)}</td></tr>}
            <tr className="total"><td colSpan={3}>Grand Total</td><td>{inr(o.total)}</td></tr>
          </tfoot>
        </table>
        <div className="receipt-meta">
          <div><h4>Deliver to</h4><p>{o.customer.name}<br />{o.customer.address}{o.customer.landmark && `, ${o.customer.landmark}`}<br />{o.customer.city}, {o.customer.state} – {o.customer.pincode}<br />{o.customer.phone}</p></div>
          <div><h4>Payment</h4><p>{pay}</p>{o.notes && <><h4>Note</h4><p>{o.notes}</p></>}</div>
        </div>
      </div>
      <div className="center"><Link to="/shop" className="btn outline">Continue Shopping</Link> <Link to="/profile" className="btn outline">My Orders</Link></div>
    </div>
  );
}
