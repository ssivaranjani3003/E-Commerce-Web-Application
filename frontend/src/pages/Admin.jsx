import { useEffect, useState } from 'react';
import { productsAPI, ordersAPI } from '../api';
import toast from 'react-hot-toast';

const emptyForm = { name: '', description: '', price: '', stock: '', image_url: '' };
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusColors = { pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [tab, setTab] = useState('products');

  const loadProducts = () => productsAPI.getAll().then((r) => setProducts(r.data));
  const loadOrders = () => ordersAPI.getAll().then((r) => setOrders(r.data));

  useEffect(() => { loadProducts(); loadOrders(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await productsAPI.update(editId, form); toast.success('Product updated ✅'); }
      else { await productsAPI.create(form); toast.success('Product created ✅'); }
      setForm(emptyForm); setEditId(null); loadProducts();
    } catch { toast.error('Failed to save product'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await productsAPI.delete(id); toast.success('Product deleted'); loadProducts();
  };

  const handleStatusChange = async (id, status) => {
    await ordersAPI.updateStatus(id, status); toast.success('Status updated'); loadOrders();
  };

  const totalRevenue = orders.reduce((s, o) => s + parseFloat(o.total), 0);

  return (
    <div style={styles.page}>
      <h2 style={styles.pageTitle}>⚙️ Admin Dashboard</h2>

      {/* Stats */}
      <div style={styles.stats}>
        {[
          { label: 'Total Products', value: products.length, icon: '📦', color: '#3b82f6' },
          { label: 'Total Orders', value: orders.length, icon: '🛒', color: '#8b5cf6' },
          { label: 'Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: '💰', color: '#10b981' },
          { label: 'Pending Orders', value: orders.filter((o) => o.status === 'pending').length, icon: '⏳', color: '#f59e0b' },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.color + '20', color: s.color }}>{s.icon}</div>
            <div>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button onClick={() => setTab('products')} style={{ ...styles.tab, ...(tab === 'products' ? styles.activeTab : {}) }}>📦 Products</button>
        <button onClick={() => setTab('orders')} style={{ ...styles.tab, ...(tab === 'orders' ? styles.activeTab : {}) }}>🛒 Orders</button>
      </div>

      {tab === 'products' && (
        <>
          {/* Product Form */}
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editId ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              {[
                { key: 'name', placeholder: 'Product Name', type: 'text' },
                { key: 'description', placeholder: 'Description', type: 'text' },
                { key: 'price', placeholder: 'Price (e.g. 99.99)', type: 'number' },
                { key: 'stock', placeholder: 'Stock Quantity', type: 'number' },
                { key: 'image_url', placeholder: 'Image URL (optional)', type: 'text', required: false },
              ].map(({ key, placeholder, type, required = true }) => (
                <input key={key} style={styles.input} type={type} placeholder={placeholder}
                  value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required={required} />
              ))}
              {form.image_url && <img src={form.image_url} alt="preview" style={styles.imgPreview} onError={(e) => e.target.style.display = 'none'} />}
              <div style={{ display: 'flex', gap: '8px', gridColumn: '1 / -1' }}>
                <button type="submit" style={styles.btn}>{editId ? 'Update Product' : 'Add Product'}</button>
                {editId && <button type="button" onClick={() => { setForm(emptyForm); setEditId(null); }} style={styles.cancelBtn}>Cancel</button>}
              </div>
            </form>
          </div>

          {/* Products Table */}
          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr>{['Image', 'Name', 'Price', 'Stock', 'Actions'].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={styles.tr}>
                    <td style={styles.td}><img src={p.image_url} alt={p.name} style={styles.tableImg} onError={(e) => e.target.style.display = 'none'} /></td>
                    <td style={styles.td}><strong>{p.name}</strong><br /><span style={{ fontSize: '0.78rem', color: '#888' }}>{p.description?.slice(0, 50)}...</span></td>
                    <td style={styles.td}><strong style={{ color: '#e94560' }}>${parseFloat(p.price).toFixed(2)}</strong></td>
                    <td style={styles.td}>
                      <span style={{ ...styles.stockBadge, background: p.stock > 10 ? '#ecfdf5' : p.stock > 0 ? '#fffbeb' : '#fef2f2', color: p.stock > 10 ? '#10b981' : p.stock > 0 ? '#f59e0b' : '#ef4444' }}>
                        {p.stock}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => { setForm({ name: p.name, description: p.description, price: p.price, stock: p.stock, image_url: p.image_url }); setEditId(p.id); setTab('products'); }} style={styles.editBtn}>✏️ Edit</button>
                      <button onClick={() => handleDelete(p.id)} style={styles.deleteBtn}>🗑️ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>{['Order ID', 'Customer', 'Email', 'Total', 'Status', 'Date'].map((h) => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} style={styles.tr}>
                  <td style={styles.td}><strong>#{o.id}</strong></td>
                  <td style={styles.td}>{o.user_name}</td>
                  <td style={styles.td}><span style={{ color: '#888', fontSize: '0.85rem' }}>{o.email}</span></td>
                  <td style={styles.td}><strong style={{ color: '#e94560' }}>${parseFloat(o.total).toFixed(2)}</strong></td>
                  <td style={styles.td}>
                    <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      style={{ ...styles.select, color: statusColors[o.status], borderColor: statusColors[o.status] }}>
                      {statuses.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                  <td style={styles.td}><span style={{ fontSize: '0.85rem', color: '#888' }}>{new Date(o.created_at).toLocaleDateString()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: '32px 24px', maxWidth: '1200px', margin: '0 auto' },
  pageTitle: { fontSize: '1.6rem', fontWeight: '700', marginBottom: '24px' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 },
  statValue: { fontSize: '1.4rem', fontWeight: '700' },
  statLabel: { fontSize: '0.8rem', color: '#888', marginTop: '2px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
  tab: { padding: '10px 24px', border: '1.5px solid #e0e0e0', borderRadius: '8px', cursor: 'pointer', background: '#fff', fontWeight: '500', fontSize: '0.9rem' },
  activeTab: { background: '#1a1a2e', color: '#fff', border: '1.5px solid #1a1a2e' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '1rem', fontWeight: '700', marginBottom: '16px' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' },
  input: { padding: '10px 14px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' },
  imgPreview: { width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #eee' },
  btn: { background: 'linear-gradient(135deg, #1a1a2e, #0f3460)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  cancelBtn: { background: '#f4f6f8', color: '#555', border: '1px solid #e0e0e0', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  tableCard: { background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#1a1a2e', color: '#fff', padding: '12px 16px', textAlign: 'left', fontSize: '0.85rem', fontWeight: '600' },
  tr: { transition: 'background 0.15s' },
  td: { padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '0.9rem', verticalAlign: 'middle' },
  tableImg: { width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px' },
  stockBadge: { padding: '3px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' },
  editBtn: { background: '#eff6ff', color: '#3b82f6', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontSize: '0.82rem', fontWeight: '600' },
  deleteBtn: { background: '#fef2f2', color: '#ef4444', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600' },
  select: { padding: '5px 10px', borderRadius: '6px', border: '1.5px solid', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer', background: '#fff' },
};
