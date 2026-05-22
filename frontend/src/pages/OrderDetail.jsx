import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI } from '../api';
import toast from 'react-hot-toast';

const statusConfig = {
  pending:    { color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
  processing: { color: '#3b82f6', bg: '#eff6ff', icon: '⚙️' },
  shipped:    { color: '#8b5cf6', bg: '#f5f3ff', icon: '🚚' },
  delivered:  { color: '#10b981', bg: '#ecfdf5', icon: '✅' },
  cancelled:  { color: '#ef4444', bg: '#fef2f2', icon: '❌' },
};

const timeline = ['pending', 'processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    ordersAPI.getOne(id).then((r) => setOrder(r.data)).catch(() => toast.error('Failed to load order'));
  }, [id]);

  if (!order) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div style={{ width: '40px', height: '40px', border: '4px solid #eee', borderTop: '4px solid #e94560', borderRadius: '50%' }} />
    </div>
  );

  const cfg = statusConfig[order.status] || statusConfig.pending;
  const currentStep = timeline.indexOf(order.status);
  const shipping = 0;
  const tax = order.total * 0.08 / 1.08;

  return (
    <div style={styles.page}>
      <Link to="/orders" style={styles.back}>← Back to Orders</Link>

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Order #{order.id}</h2>
          <p style={styles.date}>Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <span style={{ ...styles.badge, color: cfg.color, background: cfg.bg }}>
          {cfg.icon} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>
      </div>

      {/* Status Timeline */}
      {order.status !== 'cancelled' && (
        <div style={styles.timeline}>
          {timeline.map((step, i) => (
            <div key={step} style={styles.timelineItem}>
              <div style={{ ...styles.timelineDot, background: i <= currentStep ? '#e94560' : '#e0e0e0' }}>
                {i <= currentStep ? '✓' : i + 1}
              </div>
              {i < timeline.length - 1 && <div style={{ ...styles.timelineLine, background: i < currentStep ? '#e94560' : '#e0e0e0' }} />}
              <span style={{ ...styles.timelineLabel, color: i <= currentStep ? '#1a1a2e' : '#aaa' }}>
                {step.charAt(0).toUpperCase() + step.slice(1)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Items Ordered</h3>
        {order.items?.map((item) => (
          <div key={item.id} style={styles.itemRow}>
            <img src={item.image_url} alt={item.name} style={styles.img}
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=80&h=80&fit=crop'; }} />
            <div style={styles.itemInfo}>
              <strong style={styles.itemName}>{item.name}</strong>
              <span style={styles.itemQty}>Qty: {item.quantity}</span>
            </div>
            <div style={styles.itemPrices}>
              <span style={styles.itemUnit}>${parseFloat(item.price).toFixed(2)} each</span>
              <span style={styles.itemSubtotal}>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div style={styles.summaryCard}>
        <h3 style={styles.cardTitle}>Order Summary</h3>
        <div style={styles.summaryRow}><span>Subtotal</span><span>${parseFloat(order.total).toFixed(2)}</span></div>
        <div style={styles.summaryRow}><span>Shipping</span><span style={{ color: '#10b981' }}>FREE</span></div>
        <div style={styles.divider} />
        <div style={{ ...styles.summaryRow, fontWeight: '700', fontSize: '1.1rem' }}>
          <span>Total</span><span style={{ color: '#e94560' }}>${parseFloat(order.total).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 24px', maxWidth: '760px', margin: '0 auto' },
  back: { fontSize: '0.9rem', color: '#666', display: 'inline-block', marginBottom: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  title: { fontSize: '1.6rem', fontWeight: '700' },
  date: { color: '#888', fontSize: '0.85rem', marginTop: '4px' },
  badge: { padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', whiteSpace: 'nowrap' },
  timeline: { display: 'flex', alignItems: 'center', background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  timelineItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', flex: 1 },
  timelineDot: { width: '32px', height: '32px', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', zIndex: 1 },
  timelineLine: { position: 'absolute', top: '16px', left: '50%', width: '100%', height: '3px', zIndex: 0 },
  timelineLabel: { fontSize: '0.75rem', marginTop: '8px', fontWeight: '500' },
  card: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '1rem', fontWeight: '700', marginBottom: '16px', color: '#1a1a2e' },
  itemRow: { display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0', borderBottom: '1px solid #f0f0f0' },
  img: { width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 },
  itemInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
  itemName: { fontSize: '0.95rem' },
  itemQty: { fontSize: '0.82rem', color: '#888' },
  itemPrices: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' },
  itemUnit: { fontSize: '0.8rem', color: '#aaa' },
  itemSubtotal: { fontWeight: '700', color: '#e94560' },
  summaryCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem', color: '#555' },
  divider: { borderTop: '1px solid #eee', margin: '12px 0' },
};
