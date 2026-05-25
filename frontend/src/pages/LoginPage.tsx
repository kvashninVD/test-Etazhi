import React, { useState } from 'react';
import { authApi } from '../services/api';
import { User } from '../types';

interface Props {
  onLogin: (token: string, user: User) => void;
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0a0a0f 0%, #12121a 50%, #0f0f1a 100%)',
    padding: '20px',
  } as React.CSSProperties,
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
    animation: 'scaleIn 0.4s ease',
  } as React.CSSProperties,
  logo: {
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    color: 'var(--accent)',
    letterSpacing: '3px',
    textTransform: 'uppercase' as const,
    marginBottom: '8px',
  } as React.CSSProperties,
  title: {
    fontSize: '28px',
    fontWeight: 800,
    color: 'var(--text-primary)',
    marginBottom: '8px',
    letterSpacing: '-0.5px',
  } as React.CSSProperties,
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '14px',
    marginBottom: '32px',
    lineHeight: 1.5,
  } as React.CSSProperties,
  field: {
    marginBottom: '20px',
  } as React.CSSProperties,
  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '6px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.8px',
  } as React.CSSProperties,
  input: {
    width: '100%',
    padding: '12px 16px',
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontSize: '15px',
    fontFamily: 'var(--font-body)',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  } as React.CSSProperties,
  button: {
    width: '100%',
    padding: '14px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '15px',
    fontWeight: 700,
    fontFamily: 'var(--font-body)',
    cursor: 'pointer',
    transition: 'background 0.2s, transform 0.1s',
    marginTop: '8px',
  } as React.CSSProperties,
  error: {
    background: 'var(--danger-subtle)',
    color: 'var(--danger)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    marginBottom: '20px',
    border: '1px solid rgba(239,68,68,0.2)',
  } as React.CSSProperties,
};

export const LoginPage: React.FC<Props> = ({ onLogin }) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.login(login, password);
      onLogin(res.accessToken, res.user as User);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(msg || 'Ошибка авторизации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleSubmit}>
        <div style={styles.logo}>todo.sys</div>
        <h1 style={styles.title}>Вход в систему</h1>
        <p style={styles.subtitle}>
          Управление задачами и контроль подчинённых
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.field}>
          <label style={styles.label}>Логин</label>
          <input
            style={styles.input}
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="Введите логин"
            autoFocus
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--border-focus)';
              e.target.style.boxShadow = '0 0 0 3px var(--accent-subtle)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--border)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Пароль</label>
          <input
            style={styles.input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--border-focus)';
              e.target.style.boxShadow = '0 0 0 3px var(--accent-subtle)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--border)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1,
          }}
          disabled={loading}
          onMouseOver={(e) => {
            if (!loading) (e.target as HTMLElement).style.background = 'var(--accent-hover)';
          }}
          onMouseOut={(e) => {
            (e.target as HTMLElement).style.background = 'var(--accent)';
          }}
        >
          {loading ? 'Вход...' : 'Войти'}
        </button>
      </form>
    </div>
  );
};
