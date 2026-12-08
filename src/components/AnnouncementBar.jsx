import { useEffect, useState } from 'react';
const msgs = ['✦ Free shipping on orders above ₹999 ✦', '✦ Cash on Delivery available across India ✦', '✦ Easy returns within 48 hours of delivery ✦'];
export default function AnnouncementBar() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % msgs.length), 3500); return () => clearInterval(t); }, []);
  return <div className="announce"><span key={i} className="fade">{msgs[i]}</span></div>;
}
