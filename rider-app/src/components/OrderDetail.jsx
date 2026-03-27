import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function OrderDetail({ orderId, riderId, onAccepted, setError }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/orders/${orderId}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudo cargar detalle');
        }

        const data = await response.json();
        setOrder(data);
      } catch (err) {
        setError(err.message);
      }
    };

    if (orderId) {
      loadOrder();
    }
  }, [orderId, setError]);

  const acceptOrder = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}/accept`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rider_id: riderId }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'No se pudo aceptar pedido');
      }

      const updatedOrder = await response.json();
      onAccepted(updatedOrder);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!order) {
    return <p>Cargando pedido...</p>;
  }

  return (
    <div className="card">
      <h2>Pedido #{order.id}</h2>
      <p>Tienda: {order.store_name}</p>
      <p>Dirección: {order.address}</p>
      <p>Estado: {order.status}</p>
      <h3>Items</h3>
      {order.items.map((item) => (
        <div key={item.id} className="item-card">
          <p>{item.name}</p>
          <p>Cantidad: {item.quantity}</p>
          <p>${Number(item.price).toFixed(2)}</p>
        </div>
      ))}
      {order.status === 'pending' ? (
        <button onClick={acceptOrder} disabled={loading}>
          {loading ? 'Aceptando...' : 'Aceptar pedido'}
        </button>
      ) : null}
    </div>
  );
}
