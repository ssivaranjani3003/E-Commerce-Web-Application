import { useEffect, useState } from 'react';
import { productsAPI } from '../api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const ratings = [4.5, 4.8, 4.2, 4.6, 4.9, 4.3, 4.7, 4.4, 4.8, 4.5, 4.6, 4.3];

function StarRating({ rating }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <span style={{ color: '#f59e0b', fontSize: '0.85rem' }}>
        {'★'.repeat(Math.floor(rating))}{'☆'.repeat(5 - Math.floor(rating))}
      </span>
      <span style={{ fontSize: '0.75rem', color: '#888' }}>({rating})</span>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [hoveredId, setHoveredId] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    productsAPI.getAll().then((r) => setProducts(r.data)).catch(() => toast.error('Failed to load products'));
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.page}>
      {/* Hero Banner */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>🛒 Welcome to ShopApp</h1>
          <p style={styles.heroSub}>Discover the best tech products at unbeatable prices</p>
          <input
            style={styles.searchBar}
            placeholder="🔍  Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Stats Bar */}
      <div style={styles.statsBar}>
        <span>🚚 Free shipping on orders over $50</span>
        <span>🔒 Secure checkout</span>
        <span>↩️ 30-day returns</span>
        <span>⭐ 10,000+ happy customers</span>
      </div>

      {/* Product Grid */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          {search ? `Results for "${search}" (${filtered.length})` : `All Products (${products.length})`}
        </h2>
        <div style={styles.grid}>
          {filtered.map((p, i) => (
            <div
              key={p.id}
              style={{ ...styles.card, ...(hoveredId === p.id ? styles.cardHover : {}) }}
              onMouseEnter={() => setHoveredId(p.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {p.stock <= 10 && p.stock > 0 && <span style={styles.badgeLow}>Only {p.stock} left!</span>}
              {p.stock === 0 && <span style={styles.badgeOut}>Out of Stock</span>}
              {p.stock > 10 && <span style={styles.badgeNew}>In Stock</span>}

              <div style={styles.imgWrapper}>
                <img
                  src={p.image_url}
                  alt={p.name}
                  style={styles.img}
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop'; }}
                />
              </div>

              <div style={styles.cardBody}>
                <h3 style={styles.name}>{p.name}</h3>
                <p style={styles.desc}>{p.description}</p>
                <StarRating rating={ratings[i % ratings.length]} />
                <div style={styles.footer}>
                  <div>
                    <span style={styles.price}>${parseFloat(p.price).toFixed(2)}</span>
                    <span style={styles.originalPrice}>${(parseFloat(p.price) * 1.2).toFixed(2)}</span>
                  </div>
                  <span style={styles.stock}>Stock: {p.stock}</span>
                </div>
                <button
                  style={{ ...styles.btn, ...(p.stock === 0 ? styles.btnDisabled : {}) }}
                  disabled={p.stock === 0}
                  onClick={() => { addToCart(p); toast.success(`${p.name} added to cart! 🛒`); }}
                >
                  {p.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={styles.empty}>
            <p style={{ fontSize: '3rem' }}>🔍</p>
            <p>No products found for "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#f8f9fa', minHeight: '100vh' },
  hero: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '60px 24px',
    textAlign: 'center',
  },
  heroContent: { maxWidth: '600px', margin: '0 auto' },
  heroTitle: { color: '#fff', fontSize: '2.2rem', margin: '0 0 10px' },
  heroSub: { color: '#aaa', fontSize: '1rem', margin: '0 0 24px' },
  searchBar: {
    width: '100%', padding: '14px 20px', borderRadius: '30px', border: 'none',
    fontSize: '1rem', outline: 'none', boxSizing: 'border-box',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
  },
  statsBar: {
    display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap',
    background: '#e94560', color: '#fff', padding: '12px 24px', fontSize: '0.85rem', fontWeight: '500',
  },
  section: { padding: '32px 24px' },
  sectionTitle: { fontSize: '1.4rem', marginBottom: '20px', color: '#1a1a2e' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '24px',
  },
  card: {
    background: '#fff', borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'relative',
    transition: 'transform 0.2s, box-shadow 0.2s', display: 'flex', flexDirection: 'column',
  },
  cardHover: { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' },
  badgeLow: {
    position: 'absolute', top: '10px', left: '10px', background: '#f59e0b',
    color: '#fff', padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600', zIndex: 1,
  },
  badgeOut: {
    position: 'absolute', top: '10px', left: '10px', background: '#ef4444',
    color: '#fff', padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600', zIndex: 1,
  },
  badgeNew: {
    position: 'absolute', top: '10px', left: '10px', background: '#10b981',
    color: '#fff', padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600', zIndex: 1,
  },
  imgWrapper: { width: '100%', height: '200px', overflow: 'hidden', background: '#f3f4f6' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' },
  cardBody: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 },
  name: { margin: 0, fontSize: '1rem', fontWeight: '600', color: '#1a1a2e' },
  desc: { margin: 0, fontSize: '0.82rem', color: '#666', lineHeight: '1.4', flexGrow: 1 },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' },
  price: { fontWeight: 'bold', color: '#e94560', fontSize: '1.2rem' },
  originalPrice: { fontSize: '0.8rem', color: '#aaa', textDecoration: 'line-through', marginLeft: '6px' },
  stock: { fontSize: '0.75rem', color: '#888' },
  btn: {
    background: 'linear-gradient(135deg, #e94560, #c73652)',
    color: '#fff', border: 'none', padding: '10px', borderRadius: '8px',
    cursor: 'pointer', width: '100%', fontWeight: '600', fontSize: '0.9rem',
    transition: 'opacity 0.2s',
  },
  btnDisabled: { background: '#ccc', cursor: 'not-allowed' },
  empty: { textAlign: 'center', padding: '60px', color: '#888' },
};
