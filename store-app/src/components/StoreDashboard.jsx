import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function StoreDashboard({ user, storeId, setStoreId, refreshFlag, setError }) {
  const [store, setStore] = useState(null);

  useEffect(() => {
    const loadStore = async () => {
      setError('');
      try {
        let id = storeId || user.store_id;

        if (!id) {
          const storesResponse = await fetch(`${API_URL}/api/stores`);
          if (!storesResponse.ok) {
            const err = await storesResponse.json();
            throw new Error(err.error || 'No se pudieron cargar tiendas');
          }

          const stores = await storesResponse.json();
          const ownStore = stores.find((item) => item.owner_id === user.id);
          if (!ownStore) {
            throw new Error('No existe tienda para este admin');
          }
          id = ownStore.id;
          setStoreId(id);
        }

        const response = await fetch(`${API_URL}/api/stores/${id}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudo cargar el dashboard');
        }

        const data = await response.json();
        setStore(data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadStore();
  }, [user, storeId, setStoreId, refreshFlag, setError]);

  if (!store) {
    return <p>Cargando dashboard...</p>;
  }

  return (
    <div className="card">
      <h2>{store.name}</h2>
      <p>{store.description || 'Sin descripción'}</p>
      <p>Estado: {store.is_open ? 'Abierto' : 'Cerrado'}</p>
      <h3>Productos</h3>
      {store.products.length === 0 ? <p>Sin productos.</p> : null}
      {store.products.map((product) => (
        <div key={product.id} className="item-card">
          <p>{product.name}</p>
          <p>${Number(product.price).toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
