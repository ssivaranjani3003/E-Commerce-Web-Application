import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../api';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.register(form);
      toast.success('Account created! Please sign in. 🎉');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <h1 style={styles.leftTitle}>🛒 ShopApp</h1>
          <p style={styles.leftSub}>Join thousands of happy shoppers today</p>
          <div style={styles.features}>
            {['🎁 Exclusive member deals', '📦 Order tracking', '💳 Secure checkout', '🌟 Loyalty rewards'].map((f) => (
              <div key={f} style={styles.feature}>{f}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={styles.right}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.title}>Create account</h2>
          <p style={styles.subtitle}>Start shopping in seconds</p>

          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input style={styles.input} placeholder="John Doe"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" placeholder="Min. 6 characters"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>

          <button type="submit" style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p style={styles.footer}>Already have an account? <Link to="/login">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  left: {
    flex: 1, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px',
  },
  leftContent: { maxWidth: '380px' },
  leftTitle: { color: '#e94560', fontSize: '2.5rem', fontWeight: '700', marginBottom: '12px' },
  leftSub: { color: '#aaa', fontSize: '1rem', marginBottom: '32px', lineHeight: '1.6' },
  features: { display: 'flex', flexDirection: 'column', gap: '12px' },
  feature: { color: '#ddd', fontSize: '0.95rem' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6f8', padding: '40px' },
  form: { background: '#fff', padding: '40px', borderRadius: '16px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  title: { fontSize: '1.8rem', fontWeight: '700', marginBottom: '6px' },
  subtitle: { color: '#888', marginBottom: '28px', fontSize: '0.95rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#444' },
  input: { padding: '12px 14px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' },
  btn: { width: '100%', padding: '13px', background: 'linear-gradient(135deg, #e94560, #c73652)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '8px' },
  footer: { textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#666' },
};
