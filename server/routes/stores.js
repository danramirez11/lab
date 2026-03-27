const express = require('express');

module.exports = function createStoresRoutes(db) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const stores = db
        .prepare(
          `
          SELECT s.id, s.name, s.description, s.owner_id, s.is_open,
                 u.name AS owner_name
          FROM stores s
          JOIN users u ON u.id = s.owner_id
          ORDER BY s.id DESC
        `
        )
        .all();

      res.json(stores);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const storeId = Number(req.params.id);
      const store = db
        .prepare('SELECT id, name, description, owner_id, is_open FROM stores WHERE id = ?')
        .get(storeId);

      if (!store) {
        return res.status(404).json({ error: 'Store not found' });
      }

      const products = db
        .prepare('SELECT id, store_id, name, price, description FROM products WHERE store_id = ?')
        .all(storeId);

      res.json({ ...store, products });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.patch('/:id/toggle', async (req, res) => {
    try {
      const storeId = Number(req.params.id);
      const store = db.prepare('SELECT id, is_open FROM stores WHERE id = ?').get(storeId);

      if (!store) {
        return res.status(404).json({ error: 'Store not found' });
      }

      const newState = store.is_open ? 0 : 1;
      db.prepare('UPDATE stores SET is_open = ? WHERE id = ?').run(newState, storeId);

      const updatedStore = db
        .prepare('SELECT id, name, description, owner_id, is_open FROM stores WHERE id = ?')
        .get(storeId);

      res.json(updatedStore);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
