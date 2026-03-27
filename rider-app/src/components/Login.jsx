import { useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function Login({ setUser, setPage, setError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (event) => {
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
      if (data.role !== 'rider') {
        throw new Error('Solo riders pueden entrar aquí');
      }

      localStorage.setItem('rider_user', JSON.stringify(data));
      setUser(data);
      setPage('available-orders');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Rider Login</h2>
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit">Entrar</button>
    </form>
  );
}
