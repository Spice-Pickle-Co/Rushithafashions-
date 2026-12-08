import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

import { useProducts } from '../context/ProductsContext';
import ProductCard from '../components/ProductCard';
export default function Wishlist() {
  const { products } = useProducts();
  const { wishlist } = useCart();
  const list = products.filter((p) => wishlist.includes(p.id));
  return (
    <div className="container section">
      <h1 className="page-title">My Wishlist</h1>
      {list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <div className="empty"><p>No favourites yet.</p><Link className="btn" to="/shop">Discover Sarees</Link></div>}
    </div>
  );
}
