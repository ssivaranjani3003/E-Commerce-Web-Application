const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

// Place order
router.post('/', auth, async (req, res) => {
  const { items } = req.body; // [{ product_id, quantity }]
  if (!items?.length) return res.status(400).json({ message: 'No items provided' });

  try {
    // Calculate total and validate stock
    let total = 0;
    const enriched = [];
    for (const item of items) {
      const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [item.product_id]);
      if (!rows.length) return res.status(404).json({ message: `Product ${item.product_id} not found` });
      if (rows[0].stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${rows[0].name}` });
      total += rows[0].price * item.quantity;
      enriched.push({ ...item, price: rows[0].price });
    }

    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total) VALUES (?, ?)',
      [req.user.id, total]
    );
    const orderId = orderResult.insertId;

    for (const item of enriched) {
      await db.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await db.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    res.status(201).json({ message: 'Order placed', orderId, total });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's orders
router.get('/my', auth, async (req, res) => {
  const [orders] = await db.execute(
    'SELECT o.*, GROUP_CONCAT(p.name) as products FROM orders o JOIN order_items oi ON o.id=oi.order_id JOIN products p ON oi.product_id=p.id WHERE o.user_id=? GROUP BY o.id ORDER BY o.created_at DESC',
    [req.user.id]
  );
  res.json(orders);
});

// Get order details
router.get('/:id', auth, async (req, res) => {
  const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!orders.length) return res.status(404).json({ message: 'Order not found' });
  if (orders[0].user_id !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden' });

  const [items] = await db.execute(
    'SELECT oi.*, p.name, p.image_url FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?',
    [req.params.id]
  );
  res.json({ ...orders[0], items });
});

// Admin: get all orders
router.get('/', auth, adminOnly, async (req, res) => {
  const [orders] = await db.execute(
    'SELECT o.*, u.name as user_name, u.email FROM orders o JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC'
  );
  res.json(orders);
});

// Admin: update order status
router.patch('/:id/status', auth, adminOnly, async (req, res) => {
  const { status } = req.body;
  await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Status updated' });
});

module.exports = router;
