import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, AuthService } from '../contexts/AuthContext';
import { Mail, Lock, Check } from 'lucide-react';
import './Auth.css';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await AuthService.login(email, password);
      // Pass rememberMe to login function
      login(data.access_token, data.user, rememberMe);
      navigate('/');
    } catch (err: any) {
        console.error(err);
        setError('Невірний email або пароль');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page container" style={{
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '80vh'
    }}>
      <div className="auth-card" style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
        width: '100%',
        maxWidth: '450px'
      }}>
        <div style={{textAlign: 'center', marginBottom: '30px'}}>
           <h2 style={{fontSize: '2rem', color: 'var(--color-primary)', marginBottom: '10px'}}>Вхід</h2>
           <p style={{color: 'var(--color-text-secondary)'}}>З поверненням!</p>
        </div>

        {error && (
          <div className="message error" style={{
            backgroundColor: '#fee2e2', 
            color: '#ef4444', 
            padding: '12px', 
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{marginBottom: '20px'}}>
            <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--color-text-main)'}}>Email</label>
            <div style={{position: 'relative'}}>
              <div style={{
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }}>
                <Mail size={18} />
              </div>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                placeholder="ваш@email.com"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
          </div>

          <div className="form-group" style={{marginBottom: '20px'}}>
            <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--color-text-main)'}}>Пароль</label>
            <div style={{position: 'relative'}}>
              <div style={{
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }}>
                <Lock size={18} />
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
          </div>

          <div style={{display: 'flex', alignItems: 'center', marginBottom: '25px'}}>
            <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '0.95rem', color: 'var(--color-text-secondary)'}}>
              <div style={{
                width: '20px', 
                height: '20px', 
                border: rememberMe ? 'none' : '2px solid #d1d5db',
                borderRadius: '6px',
                marginRight: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: rememberMe ? 'var(--color-primary)' : 'white',
                transition: 'all 0.2s'
              }}>
                {rememberMe && <Check size={14} color="white" strokeWidth={3} />}
              </div>
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{display: 'none'}}
              />
              Запам'ятати мене
            </label>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block" 
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1.1rem',
              fontWeight: '600',
              borderRadius: '8px',
              cursor: loading ? 'wait' : 'pointer'
            }}
          >
            {loading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>

        <div className="auth-footer" style={{marginTop: '25px', textAlign: 'center', color: 'var(--color-text-secondary)'}}>
          <p>Ще не маєте акаунту? <Link to="/register" style={{color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none'}}>Зареєструватися</Link></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
