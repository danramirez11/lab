import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function AvailableOrders({ refreshFlag, setSelectedOrderId, setPage, setError }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const loadOrders = async () => {
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/orders/available`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudieron cargar pedidos');
        }

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadOrders();
  }, [refreshFlag, setError]);

  return (
    <div className="card">
      <h2>Pedidos Disponibles</h2>
      {orders.length === 0 ? <p>No hay pendientes.</p> : null}
      {orders.map((order) => (
        <div key={order.id} className="item-card">
          <p>Pedido #{order.id}</p>
          <p>Tienda: {order.store_name}</p>
          <p>Dirección: {order.address}</p>
          <button
            onClick={() => {
              setSelectedOrderId(order.id);
              setPage('order-detail');
            }}
          >
            Ver detalle
          </button>
        </div>
      ))}
    </div>
  );
}
