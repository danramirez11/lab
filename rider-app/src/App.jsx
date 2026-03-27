import { useEffect, useState } from 'react';
import Login from './components/Login';
import AvailableOrders from './components/AvailableOrders';
import OrderDetail from './components/OrderDetail';
import MyAcceptedOrders from './components/MyAcceptedOrders';

const API_URL = 'http://localhost:3000';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rider_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [refreshFlag, setRefreshFlag] = useState(0);
  const [allOrders, setAllOrders] = useState([]);

  const loadAvailableOrders = async () => {
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/orders/available`);
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'No se pudieron cargar pedidos');
      }
      const data = await response.json();
      setAllOrders((prev) => {
        const pendingById = new Map(data.map((order) => [order.id, order]));
        const acceptedByRider = prev.filter(
          (order) => order.rider_id === user?.id && order.status === 'accepted'
        );
        acceptedByRider.forEach((order) => pendingById.set(order.id, order));
        return Array.from(pendingById.values());
      });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (user) {
      setPage('available-orders');
      loadAvailableOrders();
    }
  }, [user]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'new_order') {
          setNotification(`Nuevo pedido disponible #${message.order.id}`);
          setRefreshFlag((value) => value + 1);
          loadAvailableOrders();
        }
      } catch (_err) {
        setNotification('Nueva notificación');
      }
    };

    return () => ws.close();
  }, []);

  const logout = () => {
    localStorage.removeItem('rider_user');
    setUser(null);
    setSelectedOrderId(null);
    setPage('login');
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Rider App</h1>
        {user ? (
          <div className="actions">
            <button onClick={() => setPage('available-orders')}>Disponibles</button>
            <button
              onClick={() => setPage('my-accepted-orders')}
            >
              Mis aceptados
            </button>
            <button onClick={logout}>Salir</button>
          </div>
        ) : null}
      </header>

      {error ? <p className="error">{error}</p> : null}
      {notification ? <p className="notification">{notification}</p> : null}

      {page === 'login' ? <Login setUser={setUser} setPage={setPage} setError={setError} /> : null}
      {page === 'available-orders' ? (
        <AvailableOrders
          refreshFlag={refreshFlag}
          setSelectedOrderId={setSelectedOrderId}
          setPage={setPage}
          setError={setError}
        />
      ) : null}
      {page === 'order-detail' && selectedOrderId && user ? (
        <OrderDetail
          orderId={selectedOrderId}
          riderId={user.id}
          setError={setError}
          onAccepted={async (acceptedOrder) => {
            setAllOrders((prev) => {
              const exists = prev.find((order) => order.id === acceptedOrder.id);
              if (exists) {
                return prev.map((order) => (order.id === acceptedOrder.id ? acceptedOrder : order));
              }
              return [acceptedOrder, ...prev];
            });
            await loadAvailableOrders();
            setRefreshFlag((value) => value + 1);
            setPage('my-accepted-orders');
          }}
        />
      ) : null}
      {page === 'my-accepted-orders' && user ? (
        <MyAcceptedOrders orders={allOrders} riderId={user.id} />
      ) : null}
    </div>
  );
}
