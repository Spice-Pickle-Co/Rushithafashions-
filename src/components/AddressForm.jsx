const STATES = ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Tamil Nadu', 'Kerala', 'Maharashtra', 'Gujarat', 'Delhi', 'West Bengal', 'Odisha', 'Uttar Pradesh', 'Rajasthan', 'Madhya Pradesh', 'Punjab', 'Haryana', 'Bihar', 'Assam', 'Goa', 'Other'];

/** Returns { field: message } for anything missing or malformed. */
export function validateAddress(v, { requireEmail = false } = {}) {
  const e = {};
  if (!v.name.trim()) e.name = 'Please enter your full name';
  const digits = v.phone.replace(/\D/g, '');
  const okLength = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
  if (!okLength || !/^[6-9]\d{9}$/.test(digits.slice(-10))) e.phone = 'Enter a valid 10-digit mobile number';
  if ((requireEmail || v.email) && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email';
  if (!v.address.trim()) e.address = 'Please enter your address';
  if (!v.city.trim()) e.city = 'Required';
  if (!v.state) e.state = 'Required';
  if (!/^\d{6}$/.test(v.pincode)) e.pincode = 'Enter a 6-digit pincode';
  return e;
}

export default function AddressForm({ value, onChange, errors = {} }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const field = (k, label, props = {}) => (
    <label className={`field ${errors[k] ? 'invalid' : ''} ${props.wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {props.as === 'select' ? (
        <select value={value[k]} onChange={set(k)}><option value="">Select…</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
      ) : (
        <input value={value[k]} onChange={set(k)} {...props.input} />
      )}
      {errors[k] && <small className="err">{errors[k]}</small>}
    </label>
  );
  return (
    <div className="form-grid">
      {field('name', 'Full name *', { input: { autoComplete: 'name', placeholder: 'e.g. Priya Sharma' } })}
      {field('phone', 'Mobile number *', { input: { autoComplete: 'tel', inputMode: 'numeric', maxLength: 13, placeholder: '10-digit mobile' } })}
      {field('email', 'Email (optional)', { wide: true, input: { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' } })}
      {field('address', 'House no., street, area *', { wide: true, input: { autoComplete: 'street-address' } })}
      {field('landmark', 'Landmark', { input: { placeholder: 'Optional' } })}
      {field('city', 'City *', { input: { autoComplete: 'address-level2' } })}
      {field('state', 'State *', { as: 'select' })}
      {field('pincode', 'Pincode *', { input: { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' } })}
    </div>
  );
}
