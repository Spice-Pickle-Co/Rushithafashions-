import { useState } from 'react';
import { sendMessage } from '../lib/api';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try {
      await sendMessage({ name: f.get('name').trim(), email: f.get('email').trim(), orderRef: f.get('order').trim(), message: f.get('message').trim() });
      setSent(true);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };
  return (
    <div className="container section contact">
      <h1 className="page-title">Get in Touch</h1>
      <div className="contact-grid">
        <div>
          <h3>We'd love to hear from you</h3>
          <p>Questions about an order, a saree, or wholesale? Reach out and our team will get back within 24 hours.</p>
          <p><b>Phone / WhatsApp:</b> +91 XXXXX XXXXX</p>
          <p><b>Email:</b> hello@your-domain.com</p>
          <p><b>Hours:</b> Mon–Sat, 10 AM – 7 PM</p>
          <h3>Policies</h3>
          <p><b>Shipping:</b> Free above ₹999, dispatched in 24–48 hrs.<br /><b>Returns:</b> Within 48 hours of delivery, unused with tags.</p>
        </div>
        {sent ? <div className="empty"><h3>Thank you! 💗</h3><p>We'll be in touch soon.</p></div> : (
          <form className="contact-form" onSubmit={submit}>
            <input required name="name" maxLength={100} placeholder="Your name" />
            <input required name="email" type="email" maxLength={200} placeholder="Email" />
            <input name="order" maxLength={40} placeholder="Order ID (optional)" />
            <textarea required name="message" rows="5" maxLength={2000} placeholder="Your message" />
            {error && <p className="err" role="alert">{error}</p>}
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send Message'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
