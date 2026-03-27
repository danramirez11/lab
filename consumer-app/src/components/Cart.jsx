import { useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function Cart({ user, cart, setCart, setPage, selectedStoreId, setError }) {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  const createOrder = async () => {
    if (!cart.length) {
      setError('El carrito está vacío');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        consumer_id: user.id,
        store_id: selectedStoreId,
        payment_method: paymentMethod,
        address,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      };

      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'No se pudo crear la orden');
      }

      await response.json();
      setCart([]);
      setPage('orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Carrito</h2>
      {cart.length === 0 ? <p>No hay productos.</p> : null}
      {cart.map((item) => (
        <div key={item.product.id} className="row">
          <span>
            {item.product.name} x {item.quantity}
          </span>
          <span>${(Number(item.product.price) * item.quantity).toFixed(2)}</span>
        </div>
      ))}
      <p>
        <strong>Total: ${total.toFixed(2)}</strong>
      </p>
      <input
        type="text"
        placeholder="Método de pago"
        value={paymentMethod}
        onChange={(event) => setPaymentMethod(event.target.value)}
      />
      <input
        type="text"
        placeholder="Dirección de entrega"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      <div className="actions">
        <button onClick={() => setPage('stores')}>Seguir comprando</button>
        <button onClick={createOrder} disabled={loading}>
          {loading ? 'Creando...' : 'Crear pedido'}
        </button>
      </div>
    </div>
  );
}
