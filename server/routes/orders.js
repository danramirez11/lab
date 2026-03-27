const express = require('express');

module.exports = function createOrdersRoutes(db, broadcast) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { consumer_id, store_id, items, payment_method, address } = req.body;

      if (!consumer_id || !store_id || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'consumer_id, store_id and items are required' });
      }

      const tx = db.transaction(() => {
        const orderResult = db
          .prepare(
            `INSERT INTO orders (consumer_id, store_id, payment_method, address)
             VALUES (?, ?, ?, ?)`
          )
          .run(consumer_id, store_id, payment_method || null, address || null);

        const orderId = Number(orderResult.lastInsertRowid);
        const insertItem = db.prepare(
          'INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)'
        );

        for (const item of items) {
          insertItem.run(orderId, item.product_id, item.quantity);
        }

        return orderId;
      });

      const orderId = tx();

      const order = db
        .prepare(
          `
          SELECT o.*, s.name AS store_name, u.name AS consumer_name
          FROM orders o
          JOIN stores s ON s.id = o.store_id
          JOIN users u ON u.id = o.consumer_id
          WHERE o.id = ?
        `
        )
        .get(orderId);

      const orderItems = db
        .prepare(
          `
          SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, p.name, p.price
          FROM order_items oi
          JOIN products p ON p.id = oi.product_id
          WHERE oi.order_id = ?
        `
        )
        .all(orderId);

      const payload = { ...order, items: orderItems };

      broadcast({ type: 'new_order', order: payload });

      res.status(201).json(payload);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/consumer/:consumer_id', async (req, res) => {
    try {
      const consumerId = Number(req.params.consumer_id);
      const orders = db
        .prepare(
          `
          SELECT o.*, s.name AS store_name
          FROM orders o
          JOIN stores s ON s.id = o.store_id
          WHERE o.consumer_id = ?
          ORDER BY o.created_at DESC
        `
        )
        .all(consumerId);

      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/available', async (req, res) => {
    try {
      const orders = db
        .prepare(
          `
          SELECT o.*, s.name AS store_name
          FROM orders o
          JOIN stores s ON s.id = o.store_id
          WHERE o.status = 'pending'
          ORDER BY o.created_at DESC
        `
        )
        .all();

      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      const order = db
        .prepare(
          `
          SELECT o.*, s.name AS store_name, u.name AS consumer_name
          FROM orders o
          JOIN stores s ON s.id = o.store_id
          JOIN users u ON u.id = o.consumer_id
          WHERE o.id = ?
        `
        )
        .get(orderId);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const items = db
        .prepare(
          `
          SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, p.name, p.price
          FROM order_items oi
          JOIN products p ON p.id = oi.product_id
          WHERE oi.order_id = ?
        `
        )
        .all(orderId);

      res.json({ ...order, items });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.patch('/:id/accept', async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      const { rider_id } = req.body;

      if (!rider_id) {
        return res.status(400).json({ error: 'rider_id is required' });
      }

      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      if (order.status !== 'pending') {
        return res.status(400).json({ error: 'Order is no longer available' });
      }

      db.prepare('UPDATE orders SET rider_id = ?, status = ? WHERE id = ?').run(rider_id, 'accepted', orderId);

      const updatedOrder = db
        .prepare(
          `
          SELECT o.*, s.name AS store_name, u.name AS consumer_name
          FROM orders o
          JOIN stores s ON s.id = o.store_id
          JOIN users u ON u.id = o.consumer_id
          WHERE o.id = ?
        `
        )
        .get(orderId);

      const items = db
        .prepare(
          `
          SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, p.name, p.price
          FROM order_items oi
          JOIN products p ON p.id = oi.product_id
          WHERE oi.order_id = ?
        `
        )
        .all(orderId);

      const payload = { ...updatedOrder, items };

      broadcast({ type: 'order_accepted', order: payload });

      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
