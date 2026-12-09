import Logo from './Logo';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { OCCASIONS, COLOURS } from '../data/products';
import { useCategories } from '../context/ProductsContext';

const PRICES = [['Under ₹999', '0-999'], ['₹1,000 – ₹1,999', '1000-1999'], ['₹2,000 – ₹2,999', '2000-2999'], ['Premium ₹3,000+', '3000-99999']];
const POPULAR = ['Banarasi', 'Kanjivaram', 'Wedding', 'Kalamkari', 'Party'];

export default function Header() {
  const { count, wishlist, setDrawerOpen, profile } = useCart();
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaClosed, setMegaClosed] = useState(false); // hide mega menu after a pick until the pointer leaves
  const nav = useNavigate();
  const CRAFTS = useCategories();
  const go = (term) => { nav(`/shop?q=${encodeURIComponent(term)}`); setSearchOpen(false); setQ(''); setMenuOpen(false); };

  return (
    <header className="header">
      <div className="header-main container">
        <button className="icon-btn burger" aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>☰</button>
        <Link to="/" className="logo"><Logo tagline={false} /></Link>
        <div className="header-icons">
          <button className="icon-btn" aria-label="Search" onClick={() => setSearchOpen((o) => !o)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>
          <Link to="/profile" className="icon-btn" aria-label="My profile" title={profile.name || 'My profile'}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          </Link>
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7-4.4-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6C19 16.6 12 21 12 21z"/></svg>
            {wishlist.length > 0 && <span className="pill">{wishlist.length}</span>}
          </Link>
          <button className="icon-btn" aria-label="Cart" onClick={() => setDrawerOpen(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
            {count > 0 && <span className="pill">{count}</span>}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="search-panel container">
          <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q.trim()); }}>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sarees, crafts, colours…" />
            <button className="btn">Search</button>
          </form>
          <div className="popular">Popular: {POPULAR.map((p) => <button key={p} onClick={() => go(p)}>{p}</button>)}</div>
        </div>
      )}

      <nav className={`nav ${menuOpen ? 'open' : ''}`} onClick={(e) => e.target.closest('a') && setMenuOpen(false)}>
        <ul className="container">
          <li><NavLink to="/" end>Home</NavLink></li>
          <li className={`has-mega ${megaClosed ? 'closed' : ''}`} onMouseLeave={() => setMegaClosed(false)}>
            <NavLink to="/shop">Sarees ▾</NavLink>
            <div className="mega" onClick={(e) => { const a = e.target.closest('a'); if (a) { setMegaClosed(true); a.blur(); } }}>
              <div><h4>Shop by Craft</h4>{CRAFTS.map((c) => <Link key={c} to={`/shop?craft=${c}`}>{c}</Link>)}</div>
              <div><h4>Shop by Occasion</h4>{OCCASIONS.map((o) => <Link key={o} to={`/shop?occasion=${o}`}>{o}</Link>)}</div>
              <div><h4>Shop by Colour</h4><div className="swatches">{Object.entries(COLOURS).map(([n, hex]) => <Link key={n} to={`/shop?colour=${n}`} title={n}><span style={{ background: hex }} />{n}</Link>)}</div></div>
              <div><h4>Shop by Price</h4>{PRICES.map(([l, v]) => <Link key={v} to={`/shop?price=${v}`}>{l}</Link>)}</div>
            </div>
          </li>
          <li><NavLink to="/shop?badge=Best Seller">Best Sellers</NavLink></li>
          <li><NavLink to="/shop?sort=new">New Arrivals</NavLink></li>
          <li><NavLink to="/shop?occasion=Wedding">Bridal</NavLink></li>
          <li><NavLink to="/shop?price=0-999">Under ₹999</NavLink></li>
          <li><NavLink to="/about">Our Story</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
        </ul>
      </nav>
    </header>
  );
}
