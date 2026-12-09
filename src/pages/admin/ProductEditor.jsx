import { useEffect, useMemo, useRef, useState } from 'react';
import { COLOURS, OCCASIONS } from '../../data/products';
import { removeImages, saveProduct } from '../../lib/adminApi';
import ImageUpload from './ImageUpload';

const COLOUR_NAMES = Object.keys(COLOURS);
const BADGES = ['New', 'Trending', 'Best Seller', 'Fast Selling', 'Handpicked', 'Only 2 left', 'Under 999'];

const blank = (category) => ({
  name: '', craft: category || '', occasion: 'Festive', fabric: '', colour: 'Maroon', accent: 'Golden',
  price: '', mrp: '', badge: '', rating: '4.5', reviews: '0', description: '',
  image_url: '', alt_image_url: '', multi: false, variants: [], active: true,
});

const fromProduct = (p) => ({
  name: p.name, craft: p.craft, occasion: p.occasion, fabric: p.fabric, colour: p.colour, accent: p.accent,
  price: String(p.price), mrp: String(p.mrp), badge: p.badge || '', rating: String(p.rating), reviews: String(p.reviews),
  description: p.description || '', image_url: p.image_url || '', alt_image_url: p.alt_image_url || '',
  multi: Array.isArray(p.variants) && p.variants.length > 0, variants: Array.isArray(p.variants) ? p.variants : [], active: p.active,
});

/** Form → database row. With colour variants, the first colour drives the main colour and photos (same rule as the shop). */
function toRow(f) {
  const v = f.multi ? f.variants : [];
  return {
    name: f.name.trim(), craft: f.craft.trim(), occasion: f.occasion, fabric: f.fabric.trim(),
    colour: v[0]?.colour ?? f.colour, accent: v[0]?.accent ?? f.accent,
    price: Number(f.price), mrp: Number(f.mrp), badge: f.badge.trim() || null,
    rating: Number(f.rating), reviews: Number(f.reviews), description: f.description.trim() || null,
    image_url: (v.length ? v[0].image : f.image_url) || null,
    alt_image_url: (v.length ? v[1]?.image : f.alt_image_url) || null,
    variants: v.length ? v : null, active: f.active,
  };
}

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Enter the saree name';
  if (!f.craft.trim()) e.craft = 'Choose or type a category';
  if (!f.fabric.trim()) e.fabric = 'Enter the fabric';
  const price = Number(f.price), mrp = Number(f.mrp);
  if (!Number.isInteger(price) || price <= 0) e.price = 'Enter the selling price in ₹';
  if (!Number.isInteger(mrp) || mrp < price || mrp <= 0) e.mrp = 'MRP must be the same as or more than the price';
  const rating = Number(f.rating);
  if (f.rating === '' || Number.isNaN(rating) || rating < 0 || rating > 5) e.rating = '0 to 5';
  if (!Number.isInteger(Number(f.reviews)) || Number(f.reviews) < 0) e.reviews = '0 or more';
  if (f.multi) {
    if (!f.variants.length) e.photos = 'Add at least one colour';
    else if (f.variants.some((v) => !v.image)) e.photos = 'Every colour needs a photo';
    else if (new Set(f.variants.map((v) => v.colour)).size !== f.variants.length) e.photos = 'Each colour can be used only once';
  } else if (!f.image_url) e.photos = 'Add the main photo';
  return e;
}

export default function ProductEditor({ product, category, categories, fabrics, onClose, onSaved }) {
  const initial = useMemo(() => (product ? fromProduct(product) : blank(category)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const fresh = useRef(new Set()); // uploaded in this session (deleted again if the form is cancelled)
  const stale = useRef(new Set()); // replaced/removed originals (deleted after a successful save)
  const dirty = JSON.stringify(f) !== JSON.stringify(initial) || fresh.current.size > 0;

  const set = (k) => (e) => setF((cur) => ({ ...cur, [k]: e.target.value }));
  const setVariant = (i, patch) => setF((cur) => ({ ...cur, variants: cur.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));
  const photo = { category: f.craft, nameHint: f.name, onUploaded: (u) => fresh.current.add(u),
    onDiscard: (old) => { if (fresh.current.delete(old)) removeImages([old]); else stale.current.add(old); } };

  const close = async () => {
    if (saving) return;
    if (dirty && !window.confirm('Discard your changes?')) return;
    await removeImages([...fresh.current]);
    onClose();
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  });

  const save = async (e) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs); setSaveError('');
    if (Object.keys(errs).length) { document.querySelector('.editor .invalid, .editor .photo-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    setSaving(true);
    try {
      const row = toRow(f);
      const saved = await saveProduct(product?.id, row);
      const used = new Set([row.image_url, row.alt_image_url, ...(row.variants || []).map((v) => v.image)]);
      await removeImages([...stale.current, ...fresh.current].filter((u) => !used.has(u)));
      onSaved(saved, !product);
    } catch (err) {
      setSaveError(err.message);
      setSaving(false);
    }
  };

  const field = (k, label, input, extra = '') => (
    <label className={`f ${errors[k] ? 'invalid' : ''} ${extra}`}><span>{label}</span>{input}{errors[k] && <small className="err">{errors[k]}</small>}</label>
  );
  const discount = Number(f.mrp) > 0 && Number(f.price) > 0 && Number(f.mrp) >= Number(f.price) ? Math.round((1 - Number(f.price) / Number(f.mrp)) * 100) : null;
  const unusedColour = COLOUR_NAMES.find((c) => !f.variants.some((v) => v.colour === c)) || COLOUR_NAMES[0];

  return (
    <div className="editor-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <form className="editor" onSubmit={save} noValidate>
        <header><h2>{product ? 'Edit saree' : 'Add a saree'}</h2><button type="button" className="x" onClick={close} aria-label="Close">✕</button></header>

        <div className="editor-body">
          <section>
            <h3>1 · Category &amp; name</h3>
            <div className="grid2">
              {field('craft', 'Category *', <><input list="cats" value={f.craft} onChange={set('craft')} placeholder="e.g. Banarasi" /><datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></>)}
              {field('occasion', 'Occasion *', <select value={f.occasion} onChange={set('occasion')}>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select>)}
              {field('name', 'Saree name *', <input value={f.name} onChange={set('name')} placeholder="e.g. Rani Pink Pure Silk Banarasi Saree" maxLength={200} />, 'wide')}
              {field('fabric', 'Fabric *', <><input list="fabrics" value={f.fabric} onChange={set('fabric')} placeholder="e.g. Pure Silk" /><datalist id="fabrics">{fabrics.map((x) => <option key={x} value={x} />)}</datalist></>)}
              {field('badge', 'Badge (optional)', <><input list="badges" value={f.badge} onChange={set('badge')} placeholder="None" /><datalist id="badges">{BADGES.map((b) => <option key={b} value={b} />)}</datalist></>)}
            </div>
            <small className="muted">Typing a new category name creates it — it appears in the shop menu and filters automatically.</small>
          </section>

          <section>
            <h3>2 · Photos</h3>
            <label className="check"><input type="checkbox" checked={f.multi} onChange={(e) => setF({ ...f, multi: e.target.checked, variants: e.target.checked && !f.variants.length ? [{ colour: f.colour, label: '', accent: f.accent, image: f.image_url }] : f.variants })} /> This saree comes in several colours</label>
            {!f.multi ? (
              <div className="photos">
                <ImageUpload label="Main photo *" hint="Portrait (3:4) looks best." value={f.image_url} onChange={(u) => setF((c) => ({ ...c, image_url: u }))} {...photo} />
                <ImageUpload label="Second photo (shown on hover)" hint="Optional — e.g. a close-up of the border." value={f.alt_image_url} onChange={(u) => setF((c) => ({ ...c, alt_image_url: u }))} {...photo} />
              </div>
            ) : (
              <div className="variants">
                {f.variants.map((v, i) => (
                  <div className="variant" key={i}>
                    <ImageUpload label={`Colour ${i + 1}${i === 0 ? ' (shown first)' : ''}`} value={v.image} onChange={(u) => setVariant(i, { image: u })} {...photo} />
                    <div className="variant-fields">
                      <label className="f"><span>Colour</span><select value={v.colour} onChange={(e) => setVariant(i, { colour: e.target.value })}>{COLOUR_NAMES.map((c) => <option key={c}>{c}</option>)}</select></label>
                      <label className="f"><span>Border / accent</span><select value={v.accent} onChange={(e) => setVariant(i, { accent: e.target.value })}>{COLOUR_NAMES.map((c) => <option key={c}>{c}</option>)}</select></label>
                      <label className="f"><span>Name shown to customers</span><input value={v.label || ''} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder={`e.g. ${v.colour} with ${v.accent} border`} /></label>
                      <button type="button" className="link danger" onClick={() => { if (v.image) photo.onDiscard(v.image); setF((c) => ({ ...c, variants: c.variants.filter((_, j) => j !== i) })); }}>Remove this colour</button>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn-sm" onClick={() => setF((c) => ({ ...c, variants: [...c.variants, { colour: unusedColour, label: '', accent: 'Golden', image: '' }] }))}>＋ Add another colour</button>
              </div>
            )}
            {errors.photos && <small className="err photo-error">{errors.photos}</small>}
          </section>

          {!f.multi && (
            <section>
              <h3>3 · Colour</h3>
              <div className="grid2">
                {field('colour', 'Main colour', <select value={f.colour} onChange={set('colour')}>{COLOUR_NAMES.map((c) => <option key={c}>{c}</option>)}</select>)}
                {field('accent', 'Border / accent', <select value={f.accent} onChange={set('accent')}>{COLOUR_NAMES.map((c) => <option key={c}>{c}</option>)}</select>)}
              </div>
            </section>
          )}

          <section>
            <h3>{f.multi ? '3' : '4'} · Price</h3>
            <div className="grid3">
              {field('price', 'Selling price ₹ *', <input inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} />)}
              {field('mrp', 'MRP ₹ *', <input inputMode="numeric" value={f.mrp} onChange={(e) => setF({ ...f, mrp: e.target.value.replace(/\D/g, '') })} />)}
              <div className="f"><span>Discount</span><div className="static">{discount === null ? '—' : `${discount}% off`}</div></div>
            </div>
          </section>

          <section>
            <h3>{f.multi ? '4' : '5'} · Details</h3>
            {field('description', 'Description', <textarea rows={4} value={f.description} onChange={set('description')} placeholder="Weave, border, blouse piece, length, care…" />, 'wide')}
            <div className="grid3">
              {field('rating', 'Rating (0–5)', <input inputMode="decimal" value={f.rating} onChange={set('rating')} />)}
              {field('reviews', 'Number of reviews', <input inputMode="numeric" value={f.reviews} onChange={(e) => setF({ ...f, reviews: e.target.value.replace(/\D/g, '') })} />)}
            </div>
            <label className="switch"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /><span>{f.active ? 'Visible in the shop' : 'Hidden — customers cannot see it'}</span></label>
          </section>
        </div>

        <footer>
          {saveError && <div className="banner err">{saveError}</div>}
          <button type="button" className="btn-sm" onClick={close} disabled={saving}>Cancel</button>
          <button className="btn-main" disabled={saving}>{saving ? 'Saving…' : product ? 'Save changes' : 'Add saree'}</button>
        </footer>
      </form>
    </div>
  );
}
