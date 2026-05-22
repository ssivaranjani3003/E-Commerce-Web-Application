import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const checkout = async () => {
    if (!user) return navigate('/login');
    setLoading(true);
    try {
      const items = cart.map((i) => ({ product_id: i.id, quantity: i.quantity }));
      const { data } = await ordersAPI.place(items);
      clearCart();
      toast.success(`Order #${data.orderId} placed successfully! 🎉`);
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) return (
    <div style={styles.empty}>
      <div style={styles.emptyIcon}>🛒</div>
      <h2 style={styles.emptyTitle}>Your cart is empty</h2>
      <p style={styles.emptySub}>Looks like you haven't added anything yet</p>
      <Link to="/" style={styles.shopBtn}>Start Shopping</Link>
    </div>
  );

  const shipping = total >= 50 ? 0 : 9.99;
  const tax = total * 0.08;

  return (
    <div style={styles.page}>
      <h2 style={styles.pageTitle}>Shopping Cart <span style={styles.itemCount}>({cart.length} items)</span></h2>
      <div style={styles.layout}>
        {/* Cart Items */}
        <div style={styles.items}>
          {cart.map((item) => (
            <div key={item.id} style={styles.row}>
              <img src={item.image_url} alt={item.name} style={styles.img}
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop'; }} />
              <div style={styles.info}>
                <strong style={styles.itemName}>{item.name}</strong>
                <span style={styles.itemPrice}>${parseFloat(item.price).toFixed(2)} each</span>
              </div>
              <div style={styles.qtyControl}>
                <button style={styles.qtyBtn} onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                <span style={styles.qtyNum}>{item.quantity}</span>
                <button style={styles.qtyBtn} onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
              </div>
              <span style={styles.subtotal}>${(item.price * item.quantity).toFixed(2)}</span>
              <button onClick={() => removeFromCart(item.id)} style={styles.remove} title="Remove">🗑️</button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div style={styles.summary}>
          <h3 style={styles.summaryTitle}>Order Summary</h3>
          <div style={styles.summaryRow}><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
          <div style={styles.summaryRow}>
            <span>Shipping</span>
            <span style={{ color: shipping === 0 ? '#10b981' : '#333' }}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
          </div>
          <div style={styles.summaryRow}><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
          {shipping > 0 && <p style={styles.freeShipNote}>Add ${(50 - total).toFixed(2)} more for free shipping!</p>}
          <div style={styles.divider} />
          <div style={{ ...styles.summaryRow, fontWeight: '700', fontSize: '1.1rem' }}>
            <span>Total</span><span>${(total + shipping + tax).toFixed(2)}</span>
          </div>
          <button onClick={checkout} style={{ ...styles.checkoutBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Placing Order...' : '🔒 Checkout'}
          </button>
          <Link to="/" style={styles.continueLink}>← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 24px', maxWidth: '1100px', margin: '0 auto' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '700', marginBottom: '24px' },
  itemCount: { fontSize: '1rem', color: '#888', fontWeight: '400' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' },
  items: { background: '#fff', borderRadius: '12px', padding: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  row: { display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderBottom: '1px solid #f0f0f0' },
  img: { width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 },
  info: { flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
  itemName: { fontSize: '0.95rem', color: '#1a1a2e' },
  itemPrice: { fontSize: '0.82rem', color: '#888' },
  qtyControl: { display: 'flex', alignItems: 'center', gap: '0', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' },
  qtyBtn: { background: '#f4f6f8', border: 'none', padding: '6px 12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600' },
  qtyNum: { padding: '6px 14px', fontSize: '0.9rem', fontWeight: '600', minWidth: '36px', textAlign: 'center' },
  subtotal: { fontWeight: '700', fontSize: '1rem', minWidth: '70px', textAlign: 'right', color: '#e94560' },
  remove: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', opacity: 0.6 },
  summary: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', position: 'sticky', top: '80px' },
  summaryTitle: { fontSize: '1.1rem', fontWeight: '700', marginBottom: '20px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem', color: '#555' },
  freeShipNote: { fontSize: '0.78rem', color: '#f59e0b', background: '#fffbeb', padding: '8px 10px', borderRadius: '6px', marginBottom: '8px' },
  divider: { borderTop: '1px solid #eee', margin: '16px 0' },
  checkoutBtn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #e94560, #c73652)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginBottom: '12px' },
  continueLink: { display: 'block', textAlign: 'center', fontSize: '0.85rem', color: '#888' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '12px' },
  emptyIcon: { fontSize: '5rem' },
  emptyTitle: { fontSize: '1.5rem', fontWeight: '700' },
  emptySub: { color: '#888', fontSize: '0.95rem' },
  shopBtn: { marginTop: '8px', background: '#e94560', color: '#fff', padding: '12px 28px', borderRadius: '8px', fontWeight: '600', fontSize: '0.95rem' },
};
