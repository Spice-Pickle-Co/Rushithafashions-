import Logo from './Logo';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribe } from '../lib/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <footer className="footer">
      <div className="newsletter">
        <h3>Join the Rushitha Family</h3>
        <p>Be first to know about new arrivals, festive edits and exclusive offers.</p>
        {done ? <p className="thanks">Thank you for subscribing! 💗</p> : (
          <form onSubmit={async (e) => { e.preventDefault(); if (!email) return; setBusy(true); setError(''); try { await subscribe(email.trim()); setDone(true); } catch (err) { setError(err.message); } setBusy(false); }}>
            <input type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn gold" disabled={busy}>{busy ? 'Subscribing…' : 'Subscribe'}</button>
          </form>
        )}
        {error && <p className="err" role="alert">{error}</p>}
      </div>
      <div className="container footer-cols">
        <div>
          <Logo tone="light" className="footer-logo" />
          <p>Handpicked sarees woven with love — timeless elegance for every occasion.</p>
          <div className="socials"><a href="#" aria-label="Instagram">Instagram</a><a href="#" aria-label="Facebook">Facebook</a><a href="#" aria-label="YouTube">YouTube</a></div>
        </div>
        <div><h4>Shop</h4><Link to="/shop">All Sarees</Link><Link to="/shop?badge=Best Seller">Best Sellers</Link><Link to="/shop?sort=new">New Arrivals</Link><Link to="/shop?occasion=Wedding">Bridal Collection</Link><Link to="/shop?price=0-999">Under ₹999</Link></div>
        <div><h4>Help</h4><Link to="/contact">Contact Us</Link><Link to="/contact">Track Order</Link><Link to="/contact">Shipping Policy</Link><Link to="/contact">Returns & Exchange</Link><Link to="/contact">FAQs</Link></div>
        <div><h4>Company</h4><Link to="/about">Our Story</Link><Link to="/contact">Wholesale Enquiry</Link><Link to="/contact">Privacy Policy</Link><Link to="/contact">Terms & Conditions</Link></div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} Rushitha Fashions. All rights reserved.</div>
    </footer>
  );
}
