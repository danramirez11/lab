const express = require('express');

module.exports = function createAuthRoutes(db) {
  const router = express.Router();

  router.post('/register', async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password || !role) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const insertUser = db.prepare(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
      );
      const result = insertUser.run(name, email, password, role);

      const createdUser = db
        .prepare('SELECT id, name, email, role FROM users WHERE id = ?')
        .get(result.lastInsertRowid);

      res.status(201).json(createdUser);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = db
        .prepare('SELECT id, name, email, role FROM users WHERE email = ? AND password = ?')
        .get(email, password);

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      if (user.role === 'store_admin') {
        const store = db.prepare('SELECT id FROM stores WHERE owner_id = ?').get(user.id);
        if (store) {
          user.store_id = store.id;
        }
      }

      res.json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
