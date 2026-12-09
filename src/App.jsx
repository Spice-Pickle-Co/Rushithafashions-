import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import About from './pages/About';
import Contact from './pages/Contact';
import Checkout from './pages/Checkout';
import OrderPlaced from './pages/OrderPlaced';
import Profile from './pages/Profile';
import { useProducts } from './context/ProductsContext';
import { STORE } from './config';

// The admin panel is a separate chunk: shoppers never download it.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

export default function App() {
  const { loading } = useProducts();
  const location = useLocation();
  const { pathname, search } = location;
  const navType = useNavigationType();
  const positions = useRef({});
  const prevPath = useRef(pathname);

  // Remember where each history entry was scrolled to.
  useEffect(() => {
    const save = () => { positions.current[location.key] = window.scrollY; };
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [location.key]);

  // Back/forward: restore position. New page: jump to top. Filter change on same page: glide to top.
  useLayoutEffect(() => {
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    if (navType === 'POP' && positions.current[location.key] != null) {
      window.scrollTo({ top: positions.current[location.key], behavior: 'instant' });
    } else if (samePage) {
      if (window.scrollY > 300) window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; }, []);

  if (pathname.startsWith('/admin')) {
    return <Suspense fallback={<div className="container empty"><p>Loading…</p></div>}><AdminApp /></Suspense>;
  }
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <div className="page" key={pathname}>
        {loading ? <div className="container empty"><p>Loading the collection…</p></div> : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderPlaced />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<div className="container empty"><h2>Page not found</h2></div>} />
        </Routes>
        )}
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <a className="whatsapp" href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Hi ${STORE.name}, I have a question about a saree.`)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">💬</a>
    </>
  );
}
