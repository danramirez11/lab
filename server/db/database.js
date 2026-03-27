const path = require('path');
const Database = require('better-sqlite3');

function initDatabase() {
  const dbPath = path.join(__dirname, '..', 'data', 'rappi.sqlite');
  const db = new Database(dbPath);

  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('consumer', 'store_admin', 'rider'))
    );

    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      owner_id INTEGER NOT NULL,
      is_open INTEGER DEFAULT 0,
      FOREIGN KEY (owner_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      store_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      FOREIGN KEY (store_id) REFERENCES stores(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      consumer_id INTEGER NOT NULL,
      store_id INTEGER NOT NULL,
      rider_id INTEGER,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'delivered')),
      payment_method TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (consumer_id) REFERENCES users(id),
      FOREIGN KEY (store_id) REFERENCES stores(id),
      FOREIGN KEY (rider_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  return db;
}

function seedInitialData(db) {
  const usersCount = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;
  if (usersCount > 0) {
    return;
  }

  const seedTx = db.transaction(() => {
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
    );

    const consumerResult = insertUser.run('Cliente Demo', 'consumer@demo.com', '123456', 'consumer');
    const storeAdminResult = insertUser.run(
      'Tienda Admin Demo',
      'store@demo.com',
      '123456',
      'store_admin'
    );
    const riderResult = insertUser.run('Rider Demo', 'rider@demo.com', '123456', 'rider');

    const consumerId = Number(consumerResult.lastInsertRowid);
    const storeAdminId = Number(storeAdminResult.lastInsertRowid);
    const riderId = Number(riderResult.lastInsertRowid);

    const storeResult = db
      .prepare('INSERT INTO stores (name, description, owner_id, is_open) VALUES (?, ?, ?, ?)')
      .run('Burgers Express', 'Hamburguesas y combos rápidos', storeAdminId, 1);

    const storeId = Number(storeResult.lastInsertRowid);

    const insertProduct = db.prepare(
      'INSERT INTO products (store_id, name, price, description) VALUES (?, ?, ?, ?)'
    );

    const burger = insertProduct.run(storeId, 'Hamburguesa Clásica', 18.5, 'Carne, queso y papas');
    const fries = insertProduct.run(storeId, 'Papas Medianas', 8.0, 'Papas fritas crocantes');
    insertProduct.run(storeId, 'Gaseosa 500ml', 5.5, 'Bebida fría');

    const orderResult = db
      .prepare(
        `INSERT INTO orders (consumer_id, store_id, rider_id, status, payment_method, address)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(consumerId, storeId, riderId, 'accepted', 'cash', 'Av. Demo 123, Ciudad');

    const orderId = Number(orderResult.lastInsertRowid);

    const insertOrderItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)'
    );

    insertOrderItem.run(orderId, Number(burger.lastInsertRowid), 1);
    insertOrderItem.run(orderId, Number(fries.lastInsertRowid), 2);
  });

  seedTx();
}

module.exports = {
  initDatabase,
  seedInitialData,
};
