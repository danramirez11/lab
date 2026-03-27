import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function MyOrders({ user, setError }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/orders/consumer/${user.id}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudieron cargar órdenes');
        }

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [user.id, setError]);

  if (loading) {
    return <p>Cargando órdenes...</p>;
  }

  return (
    <div className="card">
      <h2>Mis Órdenes</h2>
      {orders.length === 0 ? <p>No tienes órdenes todavía.</p> : null}
      {orders.map((order) => (
        <div key={order.id} className="item-card">
          <p>Orden #{order.id}</p>
          <p>Tienda: {order.store_name}</p>
          <p>Estado: {order.status}</p>
          <p>Dirección: {order.address}</p>
          <p>Método pago: {order.payment_method}</p>
        </div>
      ))}
    </div>
  );
}
