// Store settings — edit these for your shop.
export const STORE = {
  name: 'Rushitha Fashions',
  // WhatsApp number that receives orders: country code + number, digits only (e.g. '91' + 10-digit mobile).
  // Left empty, WhatsApp opens and lets the customer pick the contact.
  whatsapp: '',
  freeShippingAbove: 999,
  shippingFee: 79,
  codFee: 0,
  paymentMethods: [
    { id: 'cod', label: 'Cash on Delivery', note: 'Pay in cash when the saree arrives.' },
    { id: 'upi', label: 'UPI / Bank transfer', note: 'We will share UPI details on WhatsApp after confirming your order.' },
  ],
};
