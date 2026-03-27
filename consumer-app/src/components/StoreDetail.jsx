import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function StoreDetail({ storeId, setPage, addToCart, setError }) {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadStore = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/stores/${storeId}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudo cargar la tienda');
        }

        const data = await response.json();
        setStore(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (storeId) {
      loadStore();
    }
  }, [storeId, setError]);

  if (loading) {
    return <p>Cargando detalle...</p>;
  }

  if (!store) {
    return <p>Tienda no encontrada.</p>;
  }

  return (
    <div className="card">
      <h2>{store.name}</h2>
      <p>{store.description || 'Sin descripción'}</p>
      <div className="grid">
        {store.products.map((product) => (
          <div key={product.id} className="item-card">
            <h3>{product.name}</h3>
            <p>{product.description || 'Sin descripción'}</p>
            <p>${Number(product.price).toFixed(2)}</p>
            <button onClick={() => addToCart(product)}>Add to cart</button>
          </div>
        ))}
      </div>
      <div className="actions">
        <button onClick={() => setPage('stores')}>Volver</button>
        <button onClick={() => setPage('cart')}>Ir al carrito</button>
      </div>
    </div>
  );
}
