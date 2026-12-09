import Logo from '../components/Logo';
import { Link } from 'react-router-dom';
import { COLOURS } from '../data/products';
import { useProducts, useCategories } from '../context/ProductsContext';
import ProductCard from '../components/ProductCard';
import SareeArt from '../components/SareeArt';

const Section = ({ title, sub, link, children }) => (
  <section className="section container">
    <div className="section-head">
      <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
      {link && <Link to={link} className="view-all">View All →</Link>}
    </div>
    <div className="divider">❖</div>
    {children}
  </section>
);

const OCCASION_TILES = [
  ['Wedding', 'Bridal & wedding guest', '#8b1030', '#b08a4a'],
  ['Festive', 'Pujas & celebrations', '#8b5a3c', '#e3cfa3'],
  ['Party', 'Evening glamour', '#2b1a3a', '#b08a4a'],
  ['Office', 'Elegant everyday work', '#6f6248', '#f3eee6'],
  ['Daily Wear', 'Light & comfortable', '#a67b5b', '#efe2cc'],
];

export default function Home() {
  const { products } = useProducts();
  const CRAFTS = useCategories();
  const byBadge = (b) => products.filter((p) => p.badge === b);
  const newest = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">The Festive Edit 2026</span>
          <h1>Draped in <span className="script">Grace</span>,<br />Woven with Love</h1>
          <p>Handpicked silk, cotton & handloom sarees from India's finest weavers — delivered to your doorstep.</p>
          <div className="hero-cta"><Link to="/shop" className="btn">Shop Sarees</Link><Link to="/shop?occasion=Wedding" className="btn outline">Bridal Collection</Link></div>
        </div>
        <div className="hero-art">
          {products.slice(0, 3).map((p, i) => <div key={p.id} className={`hero-card h${i}`}><SareeArt p={p} /></div>)}
        </div>
      </section>

      <div className="usp container">
        {[['🚚', 'Free Shipping', 'On orders above ₹999'], ['💵', 'Cash on Delivery', 'Across India'], ['↺', 'Easy Returns', 'Within 48 hours'], ['🔒', 'Secure Payments', '100% protected checkout']].map(([i, t, s]) => (
          <div key={t}><span>{i}</span><div><b>{t}</b><small>{s}</small></div></div>
        ))}
      </div>

      <Section title="New Arrivals" sub="Fresh off the loom" link="/shop?sort=new"><div className="grid">{newest.map((p) => <ProductCard key={p.id} p={p} />)}</div></Section>

      <Section title="Shop by Craft" sub="Celebrate India's weaving heritage">
        <div className="craft-row">
          {CRAFTS.map((c, i) => {
            const p = products.find((x) => x.craft === c) || products[i];
            if (!p) return null;
            return <Link key={c} to={`/shop?craft=${c}`} className="craft"><div className="craft-img"><SareeArt p={p} alt /></div><span>{c}</span></Link>;
          })}
        </div>
      </Section>

      <Section title="Best Sellers" sub="Loved by thousands of women" link="/shop?badge=Best Seller">
        <div className="grid">{[...byBadge('Best Seller'), ...byBadge('Trending')].slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </Section>

      <section className="promo container">
        <div className="promo-card">
          <span className="eyebrow">Limited Time</span>
          <h2>Wedding Season Sale</h2>
          <p>Up to <b>50% off</b> on Banarasi & Kanjivaram silks</p>
          <Link to="/shop?occasion=Wedding" className="btn gold">Explore Now</Link>
        </div>
        <div className="promo-card light">
          <span className="eyebrow">Everyday Elegance</span>
          <h2>Under ₹999</h2>
          <p>Beautiful sarees that don't break the bank</p>
          <Link to="/shop?price=0-999" className="btn">Shop the Edit</Link>
        </div>
      </section>

      <Section title="Shop by Occasion" sub="A saree for every moment">
        <div className="occasion-row">
          {OCCASION_TILES.map(([o, s, a, b]) => (
            <Link key={o} to={`/shop?occasion=${o}`} className="occasion" style={{ background: `linear-gradient(135deg, ${a}, ${a}cc), ${b}` }}>
              <h3>{o}</h3><small>{s}</small>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Handpicked For You" sub="Curated by our stylists" link="/shop?badge=Handpicked">
        <div className="grid">{products.filter((p) => ['Handpicked', 'New', 'Only 2 left'].includes(p.badge)).slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </Section>

      <Section title="Shop by Colour">
        <div className="colour-row">
          {Object.entries(COLOURS).map(([n, hex]) => <Link key={n} to={`/shop?colour=${n}`} className="colour"><span style={{ background: hex }} />{n}</Link>)}
        </div>
      </Section>

      <section className="story">
        <div className="container story-inner">
          <Logo className="story-logo" />
          <div>
            <h2>The Soul of <span className="script">Rushitha</span></h2>
            <p>Every saree at Rushitha Fashions is chosen for its weave, its drape and its story. We work directly with weavers and artisans so you get authentic craftsmanship at honest prices — an infinite bond between tradition and today.</p>
            <Link to="/about" className="btn outline">Know More About Us</Link>
          </div>
        </div>
      </section>

      <Section title="Happy Customers" sub="What our family says">
        <div className="reviews">
          {[['Priya S.', 'The Banarasi I ordered for my sister’s wedding was stunning. The zari work is even better in person!'],
            ['Lakshmi R.', 'Soft silk, beautiful colour and super fast delivery. Will definitely shop again.'],
            ['Anjali M.', 'Loved the packaging and the personal touch. My go-to store for festive sarees now.']].map(([n, t]) => (
            <div key={n} className="review"><div className="stars">★★★★★</div><p>“{t}”</p><b>— {n}</b></div>
          ))}
        </div>
      </Section>
    </>
  );
}
