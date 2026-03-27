import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function StoreList({ setPage, setSelectedStoreId, setError }) {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadStores = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/stores`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'No se pudieron cargar tiendas');
        }

        const data = await response.json();
        setStores(data.filter((store) => store.is_open === 1));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadStores();
  }, [setError]);

  if (loading) {
    return <p>Cargando tiendas...</p>;
  }

  return (
    <div className="card">
      <h2>Tiendas Abiertas</h2>
      {stores.length === 0 ? <p>No hay tiendas abiertas.</p> : null}
      <div className="grid">
        {stores.map((store) => (
          <div key={store.id} className="item-card">
            <h3>{store.name}</h3>
            <p>{store.description || 'Sin descripción'}</p>
            <button
              onClick={() => {
                setSelectedStoreId(store.id);
                setPage('store-detail');
              }}
            >
              Ver productos
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
