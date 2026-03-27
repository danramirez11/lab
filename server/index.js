const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { WebSocketServer } = require('ws');
const { initDatabase, seedInitialData } = require('./db/database');

const createAuthRoutes = require('./routes/auth');
const createStoresRoutes = require('./routes/stores');
const createProductsRoutes = require('./routes/products');
const createOrdersRoutes = require('./routes/orders');
const createRidersRoutes = require('./routes/riders');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const db = initDatabase();
seedInitialData(db);

app.use(
  cors({
    origin: ['http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
    credentials: true,
  })
);
app.use(express.json());

function broadcast(payload) {
  const message = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));
});

app.use('/api/auth', createAuthRoutes(db));
app.use('/api/stores', createStoresRoutes(db));
app.use('/api/products', createProductsRoutes(db));
app.use('/api/orders', createOrdersRoutes(db, broadcast));
app.use('/api/riders', createRidersRoutes(db));

const staticApps = [
  { route: '/consumer', folder: path.join(__dirname, '..', 'consumer-app', 'dist') },
  { route: '/store', folder: path.join(__dirname, '..', 'store-app', 'dist') },
  { route: '/rider', folder: path.join(__dirname, '..', 'rider-app', 'dist') },
];

staticApps.forEach(({ route, folder }) => {
  app.use(route, express.static(folder));
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
