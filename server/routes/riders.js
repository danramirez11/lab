const express = require('express');

module.exports = function createRidersRoutes(db) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const riders = db
        .prepare("SELECT id, name, email, role FROM users WHERE role = 'rider'")
        .all();

      res.json(riders);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
