import { useEffect, useState } from 'react';
import { ordersAPI } from '../api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const statusConfig = {
  pending:    { color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
  processing: { color: '#3b82f6', bg: '#eff6ff', icon: '⚙️' },
  shipped:    { color: '#8b5cf6', bg: '#f5f3ff', icon: '🚚' },
  delivered:  { color: '#10b981', bg: '#ecfdf5', icon: '✅' },
  cancelled:  { color: '#ef4444', bg: '#fef2f2', icon: '❌' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersAPI.getMy()
      .then((r) => setOrders(r.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.center}><div style={styles.spinner} /></div>;

  if (!orders.length) return (
    <div style={styles.empty}>
      <div style={{ fontSize: '4rem' }}>📦</div>
      <h2>No orders yet</h2>
      <p style={{ color: '#888' }}>You haven't placed any orders yet</p>
      <Link to="/" style={styles.shopBtn}>Start Shopping</Link>
    </div>
  );

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>My Orders <span style={styles.count}>({orders.length})</span></h2>
      <div style={styles.list}>
        {orders.map((o) => {
          const cfg = statusConfig[o.status] || statusConfig.pending;
          return (
            <div key={o.id} style={styles.card}>
              <div style={styles.cardLeft}>
                <div style={styles.orderId}>Order #{o.id}</div>
                <div style={styles.products}>{o.products}</div>
                <div style={styles.date}>📅 {new Date(o.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div style={styles.cardRight}>
                <span style={{ ...styles.badge, color: cfg.color, background: cfg.bg }}>
                  {cfg.icon} {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
                </span>
                <div style={styles.total}>${parseFloat(o.total).toFixed(2)}</div>
                <Link to={`/orders/${o.id}`} style={styles.viewBtn}>View Details →</Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 24px', maxWidth: '900px', margin: '0 auto' },
  title: { fontSize: '1.6rem', fontWeight: '700', marginBottom: '24px' },
  count: { fontSize: '1rem', color: '#888', fontWeight: '400' },
  list: { display: 'flex', flexDirection: 'column', gap: '16px' },
  card: {
    background: '#fff', borderRadius: '12px', padding: '20px 24px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', gap: '16px',
  },
  cardLeft: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  orderId: { fontWeight: '700', fontSize: '1rem', color: '#1a1a2e' },
  products: { fontSize: '0.85rem', color: '#666', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  date: { fontSize: '0.8rem', color: '#aaa' },
  cardRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' },
  badge: { padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' },
  total: { fontWeight: '700', fontSize: '1.1rem', color: '#e94560' },
  viewBtn: { fontSize: '0.85rem', color: '#3b82f6', fontWeight: '500' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '12px' },
  shopBtn: { marginTop: '8px', background: '#e94560', color: '#fff', padding: '12px 28px', borderRadius: '8px', fontWeight: '600' },
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' },
  spinner: { width: '40px', height: '40px', border: '4px solid #eee', borderTop: '4px solid #e94560', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
};
