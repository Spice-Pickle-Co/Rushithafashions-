import { STORE } from '../config';
import { withVariant, inr } from '../data/products';
import { keyOf } from '../context/CartContext';

/** Cart items -> display lines with the product resolved to the chosen colour. */
export const cartLines = (items, products) =>
  items
    .map((i) => ({ ...i, key: keyOf(i), p: withVariant(products.find((p) => p.id === i.id), i.colour) }))
    .filter((l) => l.p);

/** All money for an order, in rupees. */
export function totals(lines, payment = 'cod') {
  const mrp = lines.reduce((s, l) => s + l.p.mrp * l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= STORE.freeShippingAbove ? 0 : STORE.shippingFee;
  const cod = payment === 'cod' && subtotal > 0 ? STORE.codFee : 0;
  return { mrp, discount: mrp - subtotal, subtotal, shipping, cod, total: subtotal + shipping + cod, count: lines.reduce((s, l) => s + l.qty, 0) };
}

/** Short, readable order id, e.g. RF-261207-4821. */
export function newOrderId(date = new Date()) {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '');
  return `RF-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/** Snapshot of the cart so later price/catalogue changes don't alter a placed order. */
export function buildOrder({ lines, customer, payment, notes }) {
  const t = totals(lines, payment);
  return {
    id: newOrderId(),
    placedAt: new Date().toISOString(),
    status: 'Sent on WhatsApp',
    payment,
    notes: notes?.trim() || '',
    customer,
    items: lines.map(({ p, qty }) => ({ id: p.id, name: p.name, colour: p.colourLabel || p.colour, qty, price: p.price, mrp: p.mrp, amount: p.price * qty, image: p.image })),
    ...t,
  };
}

export function whatsappText(o) {
  const pay = STORE.paymentMethods.find((m) => m.id === o.payment)?.label ?? o.payment;
  const c = o.customer;
  const lines = [
    `*New Order – ${STORE.name}*`,
    `Order ID: ${o.id}`,
    `Date: ${new Date(o.placedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
    '',
    `*Items (${o.count})*`,
    ...o.items.map((it, i) => `${i + 1}. ${it.name} – ${it.colour}\n    ${it.qty} × ${inr(it.price)} = ${inr(it.amount)}`),
    '',
    '*Bill*',
    `Total MRP: ${inr(o.mrp)}`,
    `Discount: −${inr(o.discount)}`,
    `Subtotal: ${inr(o.subtotal)}`,
    `Shipping: ${o.shipping ? inr(o.shipping) : 'FREE'}`,
    ...(o.cod ? [`COD charges: ${inr(o.cod)}`] : []),
    `*Grand Total: ${inr(o.total)}*`,
    `Payment: ${pay}`,
    '',
    '*Deliver to*',
    c.name,
    c.phone,
    [c.address, c.landmark].filter(Boolean).join(', '),
    `${c.city}, ${c.state} – ${c.pincode}`,
    ...(o.notes ? ['', `Note: ${o.notes}`] : []),
    '',
    'Please confirm my order. Thank you!',
  ];
  return lines.join('\n');
}

export const whatsappUrl = (text) =>
  `https://wa.me/${STORE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
