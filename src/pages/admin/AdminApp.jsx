import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabaseEnabled } from '../../lib/supabase';
import { deleteProduct, getSession, isAdmin, listProducts, onAuthChange, removeImages, setActive, signOut } from '../../lib/adminApi';
import { CRAFTS, inr } from '../../data/products';
import Login from './Login';
import ProductEditor from './ProductEditor';
import './admin.css';

const thumb = (p) => p.variants?.[0]?.image || p.image_url || '';

/** Keeps search engines away from /admin and restores the page title on exit. */
function useAdminHead() {
  useEffect(() => {
    const title = document.title;
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    document.title = 'Admin · Rushitha Fashions';
    return () => { document.head.removeChild(meta); document.title = title; };
  }, []);
}

export default function AdminApp() {
  useAdminHead();
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [admin, setAdmin] = useState(null);          // null = still checking

  useEffect(() => {
    if (!supabaseEnabled) return undefined;
    getSession().then(setSession);
    const sub = onAuthChange(setSession);
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    setAdmin(null);
    if (!session) return;
    isAdmin(session.user.id).then(setAdmin).catch(() => setAdmin(false));
  }, [session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!supabaseEnabled) return <Centered title="Supabase is not connected">Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to the build settings first (see the README).</Centered>;
  if (session === undefined) return <Centered title="Loading…" />;
  if (!session) return <Login />;
  if (admin === null) return <Centered title="Checking access…" />;
  if (!admin) return <Centered title="This login is not an admin"><p>Ask the shop owner to add you (see <code>supabase/admin.sql</code>, step 2).</p><button className="btn-sm" onClick={signOut}>Sign out</button></Centered>;
  return <Dashboard email={session.user.email} />;
}

const Centered = ({ title, children }) => (
  <div className="login-wrap"><div className="login"><h1>{title}</h1><div className="muted">{children}</div></div></div>
);

function Dashboard({ email }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all'); // all | visible | hidden
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | { product?: row }
  const [toast, setToast] = useState('');

  const flash = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); }, []);
  const load = useCallback(() => listProducts().then((d) => { setProducts(d); setError(''); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const categories = useMemo(() => {
    const extra = [...new Set((products || []).map((p) => p.craft))].filter((c) => !CRAFTS.includes(c)).sort();
    return [...CRAFTS, ...extra];
  }, [products]);
  const fabrics = useMemo(() => [...new Set((products || []).map((p) => p.fabric))].sort(), [products]);
  const counts = useMemo(() => {
    const m = {};
    (products || []).forEach((p) => { m[p.craft] = (m[p.craft] || 0) + 1; });
    return m;
  }, [products]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (products || []).filter((p) =>
      (category === 'All' || p.craft === category) &&
      (status === 'all' || (status === 'visible' ? p.active : !p.active)) &&
      (!q || `${p.name} ${p.fabric} ${p.occasion} ${p.craft}`.toLowerCase().includes(q)));
  }, [products, category, status, query]);

  const toggle = async (p) => {
    try { const row = await setActive(p.id, !p.active); setProducts((cur) => cur.map((x) => (x.id === p.id ? row : x))); flash(row.active ? 'Now visible in the shop' : 'Hidden from the shop'); }
    catch (e) { flash(e.message); }
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}” permanently?\n\nTip: use Hide if you might want it back.`)) return;
    try {
      await deleteProduct(p.id);
      await removeImages([p.image_url, p.alt_image_url, ...(p.variants || []).map((v) => v.image)].filter(Boolean));
      setProducts((cur) => cur.filter((x) => x.id !== p.id));
      flash('Deleted');
    } catch (e) { flash(e.message); }
  };
  const saved = (row, isNew) => {
    setProducts((cur) => (isNew ? [row, ...cur] : cur.map((x) => (x.id === row.id ? row : x))));
    setEditing(null);
    flash(isNew ? 'Saree added' : 'Changes saved');
  };

  const visibleCount = (products || []).filter((p) => p.active).length;

  return (
    <div className="admin">
      <header className="admin-top">
        <b>Rushitha Fashions <span>Admin</span></b>
        <div className="admin-top-right">
          <Link to="/" target="_blank">View shop ↗</Link>
          <span className="muted who">{email}</span>
          <button className="btn-sm" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="admin-body">
        <nav className="admin-side" aria-label="Categories">
          <h4>Categories</h4>
          <button className={category === 'All' ? 'sel' : ''} onClick={() => setCategory('All')}>All sarees <em>{products?.length ?? '–'}</em></button>
          {categories.map((c) => <button key={c} className={category === c ? 'sel' : ''} onClick={() => setCategory(c)}>{c} <em>{counts[c] || 0}</em></button>)}
          <select className="side-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option>All</option>{categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </nav>

        <main className="admin-main">
          <div className="admin-head">
            <div>
              <h1>{category === 'All' ? 'All sarees' : category}</h1>
              <p className="muted">{products ? `${shown.length} shown · ${visibleCount} of ${products.length} visible in the shop` : 'Loading…'}</p>
            </div>
            <button className="btn-main" onClick={() => setEditing({})}>＋ Add saree{category !== 'All' ? ` to ${category}` : ''}</button>
          </div>

          <div className="admin-tools">
            <input type="search" placeholder="Search name, fabric, occasion…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="seg">{[['all', 'All'], ['visible', 'Visible'], ['hidden', 'Hidden']].map(([k, l]) => <button key={k} className={status === k ? 'sel' : ''} onClick={() => setStatus(k)}>{l}</button>)}</div>
          </div>

          {error && <div className="banner err">{error} <button className="link" onClick={load}>Retry</button></div>}
          {products && !shown.length && (
            <div className="empty-admin">
              <p>{products.length ? 'Nothing matches these filters.' : 'No sarees yet.'}</p>
              {category !== 'All' && !query && <button className="btn-main" onClick={() => setEditing({})}>Add the first {category} saree</button>}
            </div>
          )}

          <div className="admin-grid">
            {shown.map((p) => (
              <article key={p.id} className={`acard ${p.active ? '' : 'off'}`}>
                <button className="acard-img" onClick={() => setEditing({ product: p })} aria-label={`Edit ${p.name}`}>
                  {thumb(p) ? <img src={thumb(p)} alt="" loading="lazy" /> : <span>No photo</span>}
                  {!p.active && <i>Hidden</i>}
                  {p.variants?.length > 1 && <u>{p.variants.length} colours</u>}
                </button>
                <div className="acard-body">
                  <b title={p.name}>{p.name}</b>
                  <small className="muted">{p.craft} · {p.fabric}</small>
                  <div className="aprice"><b>{inr(p.price)}</b> <s>{inr(p.mrp)}</s></div>
                  <div className="acard-actions">
                    <button onClick={() => setEditing({ product: p })}>Edit</button>
                    <button onClick={() => toggle(p)}>{p.active ? 'Hide' : 'Show'}</button>
                    <button className="danger" onClick={() => remove(p)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>

      {editing && <ProductEditor product={editing.product} category={category === 'All' ? '' : category} categories={categories} fabrics={fabrics} onClose={() => setEditing(null)} onSaved={saved} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
