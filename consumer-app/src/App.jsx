import { useEffect, useMemo, useState } from 'react';
import Login from './components/Login';
import StoreList from './components/StoreList';
import StoreDetail from './components/StoreDetail';
import Cart from './components/Cart';
import MyOrders from './components/MyOrders';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('consumer_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    if (user) {
      setPage('stores');
    }
  }, [user]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'order_accepted') {
          setNotification(`Tu orden #${message.order.id} fue aceptada por un rider`);
        }
      } catch (_err) {
        setNotification('Llego una notificación');
      }
    };

    return () => ws.close();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const pageTitle = useMemo(() => {
    if (page === 'stores') return 'Tiendas';
    if (page === 'store-detail') return 'Detalle de tienda';
    if (page === 'cart') return 'Carrito';
    if (page === 'orders') return 'Mis órdenes';
    return 'Login';
  }, [page]);

  const logout = () => {
    localStorage.removeItem('consumer_user');
    setUser(null);
    setCart([]);
    setSelectedStoreId(null);
    setPage('login');
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Consumer App</h1>
        <p>{pageTitle}</p>
        {user ? (
          <div className="actions">
            <button onClick={() => setPage('stores')}>Tiendas</button>
            <button onClick={() => setPage('cart')}>Carrito ({cart.length})</button>
            <button onClick={() => setPage('orders')}>Mis órdenes</button>
            <button onClick={logout}>Salir</button>
          </div>
        ) : null}
      </header>

      {error ? <p className="error">{error}</p> : null}
      {notification ? <p className="notification">{notification}</p> : null}

      {page === 'login' ? <Login setUser={setUser} setPage={setPage} setError={setError} /> : null}
      {page === 'stores' ? (
        <StoreList setPage={setPage} setSelectedStoreId={setSelectedStoreId} setError={setError} />
      ) : null}
      {page === 'store-detail' ? (
        <StoreDetail
          storeId={selectedStoreId}
          setPage={setPage}
          addToCart={addToCart}
          setError={setError}
        />
      ) : null}
      {page === 'cart' ? (
        <Cart
          user={user}
          cart={cart}
          setCart={setCart}
          setPage={setPage}
          selectedStoreId={selectedStoreId}
          setError={setError}
        />
      ) : null}
      {page === 'orders' && user ? <MyOrders user={user} setError={setError} /> : null}
    </div>
  );
}
