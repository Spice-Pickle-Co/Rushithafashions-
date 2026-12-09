// All admin ↔ Supabase calls live here, so the screens stay simple.
// Security is enforced by the database (supabase/admin.sql): these calls only succeed for a signed-in admin.
import { supabase } from './supabase';

export const BUCKET = 'product-images';
const PUBLIC_MARK = `/storage/v1/object/public/${BUCKET}/`;

// ── Auth ──
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
export const signOut = () => supabase.auth.signOut();
export const getSession = async () => (await supabase.auth.getSession()).data.session;
export const onAuthChange = (cb) => supabase.auth.onAuthStateChange((_event, session) => cb(session)).data.subscription;

export async function isAdmin(userId) {
  const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

// ── Products ──
const friendly = (error) => {
  if (!error) return null;
  if (error.code === '23503') return "This product is in customer orders, so it can't be deleted. Hide it instead.";
  if (error.code === '42501' || /row-level security/i.test(error.message)) return 'Not allowed. Check that this login is listed in the admins table (supabase/admin.sql).';
  if (error.code === '23514') return 'A value is out of range (check price, MRP and rating).';
  return error.message || 'Something went wrong. Please try again.';
};
const check = ({ data, error }) => { if (error) throw new Error(friendly(error)); return data; };

export const listProducts = async () =>
  check(await supabase.from('products').select('*').order('created_at', { ascending: false }));

export const saveProduct = async (id, row) =>
  check(await (id ? supabase.from('products').update(row).eq('id', id) : supabase.from('products').insert(row)).select().single());

export const setActive = async (id, active) => check(await supabase.from('products').update({ active }).eq('id', id).select().single());
export const deleteProduct = async (id) => check(await supabase.from('products').delete().eq('id', id));

// ── Photos ──
const slug = (s) => String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';

/** Uploads a compressed image into product-images/<category>/ and returns its public URL. */
export async function uploadImage(blob, category, nameHint) {
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const path = `${slug(category)}/${Date.now()}-${slug(nameHint)}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(friendly(error));
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Storage path of one of our uploaded photos, or null for site-bundled photos (/products/…) and other URLs. */
export const storagePath = (url) => {
  const i = typeof url === 'string' ? url.indexOf(PUBLIC_MARK) : -1;
  return i === -1 ? null : decodeURIComponent(url.slice(i + PUBLIC_MARK.length).split('?')[0]);
};

/** Best-effort cleanup of photos nobody uses any more. Never throws. */
export async function removeImages(urls) {
  const paths = [...new Set(urls.map(storagePath).filter(Boolean))];
  if (!paths.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) console.warn('Could not delete old photos:', error.message);
}
