import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🛒 ShopApp</Link>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Products</Link>
        {user ? (
          <>
            <Link to="/orders" style={styles.link}>My Orders</Link>
            {user.role === 'admin' && <Link to="/admin" style={styles.link}>⚙️ Admin</Link>}
            <Link to="/cart" style={styles.cartBtn}>
              🛒
              {cartCount > 0 && <span style={styles.badge}>{cartCount}</span>}
            </Link>
            <div style={styles.userChip}>
              <span style={styles.avatar}>{user.name.charAt(0).toUpperCase()}</span>
              <span style={styles.userName}>{user.name}</span>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} style={styles.logoutBtn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.registerBtn}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 32px', height: '64px', background: '#1a1a2e',
    position: 'sticky', top: 0, zIndex: 100,
    boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
  },
  brand: { color: '#e94560', fontWeight: '700', fontSize: '1.4rem', letterSpacing: '-0.5px' },
  links: { display: 'flex', gap: '8px', alignItems: 'center' },
  link: { color: '#ccc', fontSize: '0.9rem', padding: '6px 12px', borderRadius: '6px', transition: 'color 0.2s' },
  cartBtn: {
    position: 'relative', color: '#fff', fontSize: '1.2rem',
    padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.08)',
  },
  badge: {
    position: 'absolute', top: '-4px', right: '-4px',
    background: '#e94560', color: '#fff', borderRadius: '50%',
    width: '18px', height: '18px', fontSize: '0.65rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700',
  },
  userChip: { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 10px', background: 'rgba(255,255,255,0.08)', borderRadius: '20px' },
  avatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: '#e94560', color: '#fff', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.8rem',
  },
  userName: { color: '#ddd', fontSize: '0.85rem' },
  logoutBtn: { background: 'transparent', color: '#e94560', border: '1px solid #e94560', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  registerBtn: { background: '#e94560', color: '#fff', padding: '7px 16px', borderRadius: '6px', fontSize: '0.9rem', fontWeight: '600' },
};
