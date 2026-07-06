import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, AuthService } from '../contexts/AuthContext';
import { Mail, Lock, User, UserPlus } from 'lucide-react';
import './Auth.css';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await AuthService.register(email, password, name);
      login(data.access_token, data.user);
      navigate('/');
    } catch (err: any) {
        console.error(err);
        setError('Помилка реєстрації. Можливо, такий email вже існує.');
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
           <h2 style={{fontSize: '2rem', color: 'var(--color-primary)', marginBottom: '10px'}}>Реєстрація</h2>
           <p style={{color: 'var(--color-text-secondary)'}}>Створіть свій профіль</p>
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
            <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--color-text-main)'}}>Ім'я</label>
            <div style={{position: 'relative'}}>
              <div style={{
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }}>
                <User size={18} />
              </div>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Ваше ім'я"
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

          <div className="form-group" style={{marginBottom: '25px'}}>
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
                minLength={6}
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
              <p style={{fontSize: '0.8rem', color: '#9ca3af', marginTop: '5px'}}>Мінімум 6 символів</p>
            </div>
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
              cursor: loading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {loading ? 'Реєстрація...' : (
              <>
                <UserPlus size={20} style={{marginRight: '8px'}} />
                Зареєструватися
              </>
            )}
          </button>
        </form>

        <div className="auth-footer" style={{marginTop: '25px', textAlign: 'center', color: 'var(--color-text-secondary)'}}>
          <p>Вже маєте акаунт? <Link to="/login" style={{color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none'}}>Увійти</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
