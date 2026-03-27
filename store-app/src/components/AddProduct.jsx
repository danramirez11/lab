import { useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function AddProduct({ storeId, onCreated, setError }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: storeId,
          name,
          price: Number(price),
          description,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'No se pudo crear producto');
      }

      await response.json();
      setName('');
      setPrice('');
      setDescription('');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Agregar Producto</h2>
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre" required />
      <input
        type="number"
        step="0.01"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        placeholder="Precio"
        required
      />
      <input
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Descripción"
      />
      <button type="submit" disabled={loading || !storeId}>
        {loading ? 'Guardando...' : 'Guardar'}
      </button>
    </form>
  );
}
