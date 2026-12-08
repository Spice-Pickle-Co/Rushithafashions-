import { supabase, supabaseEnabled } from './supabase';

/**
 * Saves an order in Supabase through the place_order() function, which recomputes every price on the server.
 * Returns { ref, subtotal, shipping, cod, total }, or null when Supabase isn't configured (local-only mode).
 * Throws an Error with a customer-friendly message if the server rejects the order.
 */
export async function saveOrder({ lines, customer, payment, notes }) {
  if (!supabaseEnabled) return null;
  const { data, error } = await supabase.rpc('place_order', {
    p_items: lines.map((l) => ({ id: Number(l.id), colour: l.colour || null, qty: l.qty })),
    p_customer: customer,
    p_payment: payment,
    p_notes: notes || null,
  });
  if (error) throw new Error(error.message || 'Could not save your order. Please try again.');
  return data;
}

/** Contact form. Resolves on success, throws on failure. */
export async function sendMessage({ name, email, orderRef, message }) {
  if (!supabaseEnabled) return;
  const { error } = await supabase.from('contact_messages').insert({ name, email, order_ref: orderRef || null, message });
  if (error) throw new Error('Could not send your message. Please try again.');
}

/** Newsletter. A duplicate email counts as success. */
export async function subscribe(email) {
  if (!supabaseEnabled) return;
  const { error } = await supabase.from('subscribers').insert({ email });
  if (error && error.code !== '23505') throw new Error('Could not subscribe. Please try again.');
}
