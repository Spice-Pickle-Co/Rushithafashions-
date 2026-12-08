import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { inr } from '../data/products';
import { whatsappText, whatsappUrl } from '../lib/order';
import AddressForm, { validateAddress } from '../components/AddressForm';

export default function Profile() {
  const { profile, setProfile, orders, wishlist, clearProfile } = useCart();
  const [tab, setTab] = useState(orders.length ? 'orders' : 'details');
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const initials = (profile.name || 'Guest').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const save = (e) => {
    e.preventDefault();
    const errs = validateAddress(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setProfile({ ...form, phone: form.phone.replace(/\D/g, '').slice(-10) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="container profile">
      <div className="profile-head">
        <div className="avatar">{initials}</div>
        <div>
          <h1>{profile.name ? `Hello, ${profile.name.split(' ')[0]}` : 'My Profile'}</h1>
          <p className="muted">{orders.length} order{orders.length === 1 ? '' : 's'} · {wishlist.length} in wishlist</p>
        </div>
      </div>
      <div className="tabs">
        {[['orders', 'My Orders'], ['details', 'Profile & Address']].map(([k, l]) => <button key={k} className={tab === k ? 'sel' : ''} onClick={() => setTab(k)}>{l}</button>)}
        <Link to="/wishlist" className="tab-link">Wishlist</Link>
      </div>

      {tab === 'orders' && (
        orders.length === 0 ? (
          <div className="empty"><p>No orders yet.</p><Link className="btn" to="/shop">Start Shopping</Link></div>
        ) : (
          <div className="order-list">
            {orders.map((o) => (
              <div className="panel order-card" key={o.id}>
                <div className="order-top">
                  <div><b>{o.id}</b><small className="muted">{new Date(o.placedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
                  <span className="status">{o.status}</span>
                </div>
                <div className="order-thumbs">
                  {o.items.map((it, i) => it.image && <img key={i} src={it.image} alt={it.name} loading="lazy" />)}
                  <div className="order-names">{o.items.map((it) => `${it.name} (${it.colour}) × ${it.qty}`).join(', ')}</div>
                </div>
                <div className="order-bottom">
                  <span>Total <b>{inr(o.total)}</b></span>
                  <span>
                    <Link to={`/order/${o.id}`} className="link">View details</Link>
                    <a className="link" href={whatsappUrl(whatsappText(o))} target="_blank" rel="noopener noreferrer">Resend on WhatsApp</a>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'details' && (
        <form className="panel" onSubmit={save} noValidate>
          <h3>Profile & delivery address</h3>
          <p className="muted small">Saved only in this browser and used to fill checkout automatically.</p>
          <AddressForm value={form} onChange={setForm} errors={errors} />
          <div className="form-actions">
            <button className="btn">Save Profile</button>
            {saved && <span className="saved">✓ Saved</span>}
            <button type="button" className="link danger" onClick={() => { if (confirm('Remove your saved details and order history from this browser?')) { clearProfile(); setForm({ ...form, name: '', phone: '', email: '', address: '', landmark: '', city: '', state: '', pincode: '' }); } }}>Clear my data</button>
          </div>
        </form>
      )}
    </div>
  );
}
