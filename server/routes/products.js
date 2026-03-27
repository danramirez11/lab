const express = require('express');

module.exports = function createProductsRoutes(db) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { store_id, name, price, description } = req.body;

      if (!store_id || !name || price === undefined) {
        return res.status(400).json({ error: 'store_id, name and price are required' });
      }

      const store = db.prepare('SELECT id FROM stores WHERE id = ?').get(store_id);
      if (!store) {
        return res.status(404).json({ error: 'Store not found' });
      }

      const result = db
        .prepare('INSERT INTO products (store_id, name, price, description) VALUES (?, ?, ?, ?)')
        .run(store_id, name, price, description || null);

      const product = db
        .prepare('SELECT id, store_id, name, price, description FROM products WHERE id = ?')
        .get(result.lastInsertRowid);

      res.status(201).json(product);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
