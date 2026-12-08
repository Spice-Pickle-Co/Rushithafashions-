import Logo from '../components/Logo';
import { Link } from 'react-router-dom';
export default function About() {
  return (
    <div className="container section about">
      <Logo className="about-logo" />
      <h1 className="page-title">Our Story</h1>
      <p>Rushitha Fashions was born from a love for the six yards of grace. Our infinity symbol stands for the endless bond between India's weaving traditions and the modern woman who wears them.</p>
      <p>We handpick every saree — from Banarasi and Kanjivaram silks to Kalamkari and Jamdani cottons — working closely with weavers and artisans to bring you authentic craftsmanship at honest prices.</p>
      <div className="stats"><div><b>10K+</b><span>Happy Customers</span></div><div><b>500+</b><span>Unique Designs</span></div><div><b>50+</b><span>Weaver Partners</span></div></div>
      <Link to="/shop" className="btn">Explore the Collection</Link>
    </div>
  );
}
