import { useEffect, useState } from 'react';
import Login from './components/Login';
import StoreDashboard from './components/StoreDashboard';
import AddProduct from './components/AddProduct';

const API_URL = 'http://localhost:3000';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('store_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [storeId, setStoreId] = useState(user?.store_id || null);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [refreshFlag, setRefreshFlag] = useState(0);

  useEffect(() => {
    if (user) {
      setPage('dashboard');
    }
  }, [user]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'new_order') {
          setNotification(`Nuevo pedido #${message.order.id}`);
        }
      } catch (_err) {
        setNotification('Nueva notificación');
      }
    };

    return () => ws.close();
  }, []);

  const toggleStore = async () => {
    if (!storeId) {
      setError('No se encontró tienda para este usuario');
      return;
    }

    setError('');
    try {
      const response = await fetch(`${API_URL}/api/stores/${storeId}/toggle`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'No se pudo cambiar estado');
      }

      await response.json();
      setRefreshFlag((value) => value + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('store_user');
    setUser(null);
    setStoreId(null);
    setPage('login');
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Store App</h1>
        {user ? (
          <div className="actions">
            <button onClick={() => setPage('dashboard')}>Dashboard</button>
            <button onClick={toggleStore}>Toggle Open/Close</button>
            <button onClick={() => setPage('add-product')}>Add Product</button>
            <button onClick={logout}>Salir</button>
          </div>
        ) : null}
      </header>

      {error ? <p className="error">{error}</p> : null}
      {notification ? <p className="notification">{notification}</p> : null}

      {page === 'login' ? <Login setUser={setUser} setPage={setPage} setError={setError} /> : null}
      {page === 'dashboard' && user ? (
        <StoreDashboard
          user={user}
          storeId={storeId}
          setStoreId={setStoreId}
          refreshFlag={refreshFlag}
          setError={setError}
        />
      ) : null}
      {page === 'add-product' ? (
        <AddProduct
          storeId={storeId}
          setError={setError}
          onCreated={() => {
            setRefreshFlag((value) => value + 1);
            setPage('dashboard');
          }}
        />
      ) : null}
    </div>
  );
}
