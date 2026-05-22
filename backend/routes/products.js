const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM products ORDER BY created_at DESC');
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Product not found' });
  res.json(rows[0]);
});

router.post('/', auth, adminOnly, async (req, res) => {
  const { name, description, price, stock, image_url } = req.body;
  const [result] = await db.execute(
    'INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)',
    [name, description, price, stock, image_url]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  const { name, description, price, stock, image_url } = req.body;
  await db.execute(
    'UPDATE products SET name=?, description=?, price=?, stock=?, image_url=? WHERE id=?',
    [name, description, price, stock, image_url, req.params.id]
  );
  res.json({ message: 'Product updated' });
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  await db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ message: 'Product deleted' });
});

module.exports = router;
