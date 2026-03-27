import { useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function Login({ setUser, setPage, setError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Login inválido');
      }

      const data = await response.json();
      if (data.role !== 'store_admin') {
        throw new Error('Solo store_admin puede entrar');
      }

      localStorage.setItem('store_user', JSON.stringify(data));
      setUser(data);
      setPage('dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Store Admin Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <button type="submit">Entrar</button>
    </form>
  );
}
