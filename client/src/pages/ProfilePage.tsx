import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { User, Shield, Package, LogOut } from 'lucide-react';
import { OrderService } from '../services/order.service';
import type { Order } from '../types';

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await OrderService.getAll();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container" style={{padding: '40px 0', textAlign: 'center'}}>
        <p>Будь ласка, увійдіть у систему.</p>
        <Link to="/login" className="btn btn-primary" style={{marginTop: '20px'}}>Вхід</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{padding: '40px 0'}}>
      <h2 style={{marginBottom: '30px', color: 'var(--color-primary)'}}>Особистий кабінет</h2>
      
      <div className="profile-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px'
      }}>
        <div className="profile-card" style={{
          backgroundColor: 'var(--color-bg-card)',
          padding: '30px',
          borderRadius: 'var(--border-radius)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <div style={{display: 'flex', alignItems: 'center', marginBottom: '20px'}}>
            <div style={{
              width: '60px', 
              height: '60px', 
              borderRadius: '50%', 
              backgroundColor: 'var(--color-bg-sidebar)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '20px'
            }}>
              <User size={30} color="var(--color-primary)" />
            </div>
            <div>
              <h3 style={{marginBottom: '5px'}}>{user.name || 'Користувач'}</h3>
              <p style={{color: 'var(--color-text-secondary)', fontSize: '0.9rem'}}>{user.email}</p>
            </div>
          </div>
          
          <div style={{marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px'}}>
            {user.role === 'ADMIN' && (
              <Link to="/admin" className="btn btn-accent" style={{width: '100%', marginBottom: '15px', justifyContent: 'center'}}>
                <Shield size={18} style={{marginRight: '10px'}} /> Адмін Панель
              </Link>
            )}
            <button 
              onClick={logout} 
              className="btn" 
              style={{
                width: '100%', 
                border: '1px solid #ddd', 
                color: 'var(--color-text-secondary)',
                justifyContent: 'center'
              }}
            >
              <LogOut size={18} style={{marginRight: '10px'}} /> Вийти
            </button>
          </div>
        </div>

        <div className="profile-card" style={{
          backgroundColor: 'var(--color-bg-card)',
          padding: '30px',
          borderRadius: 'var(--border-radius)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <h3 style={{marginBottom: '20px', display: 'flex', alignItems: 'center'}}>
            <Package size={20} style={{marginRight: '10px', color: 'var(--color-primary)'}} />
            Історія замовлень
          </h3>
          
          {loading ? (
            <div style={{display: 'flex', justifyContent: 'center', padding: '40px 0'}}>
              <span className="loader" style={{border: '3px solid #f3f3f3', borderTop: '3px solid var(--color-primary)', borderRadius: '50%', width: '30px', height: '30px', animation: 'spin 1s linear infinite'}}></span>
              <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
          ) : orders.length > 0 ? (
            <div style={{display: 'flex', flexDirection: 'column', gap: '25px'}}>
              {orders.map(order => {
                const statusColorMap: Record<string, string> = {
                  'PENDING': '#f39c12',
                  'PROCESSING': '#3498db',
                  'SHIPPED': '#9b59b6',
                  'DELIVERED': '#2ecc71',
                  'COMPLETED': '#27ae60',
                  'CANCELLED': '#e74c3c'
                };
                const statusNameMap: Record<string, string> = {
                  'PENDING': 'Очікує',
                  'PROCESSING': 'Підтверджено',
                  'SHIPPED': 'Відправлено',
                  'DELIVERED': 'Завершено',
                  'CANCELLED': 'Скасовано'
                };
                const statusColor = statusColorMap[order.status] || '#95a5a6';
                const statusName = statusNameMap[order.status] || order.status;

                return (
                  <div key={order.id} style={{
                    border: '1px solid #eaeaea',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    backgroundColor: '#fff',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}>
                    {/* Header */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '16px 20px',
                      backgroundColor: '#fafafa',
                      borderBottom: '1px solid #eaeaea'
                    }}>
                      <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
                        <span style={{fontWeight: '700', fontSize: '1.1rem', color: '#2c3e50'}}>
                          Замовлення #{order.id}
                        </span>
                        <span style={{fontSize: '0.85rem', color: '#7f8c8d'}}>
                          {new Date(order.createdAt).toLocaleDateString('uk-UA', { 
                            day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                          })}
                        </span>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <div style={{
                          display: 'inline-block',
                          padding: '6px 14px',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: '600',
                          backgroundColor: `${statusColor}15`,
                          color: statusColor,
                          border: `1px solid ${statusColor}30`
                        }}>
                          {statusName}
                        </div>
                      </div>
                    </div>
                    
                    {/* Items */}
                    <div style={{padding: '20px'}}>
                      <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                        {order.items.map(item => (
                          <div key={item.id} style={{
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '15px'
                          }}>
                            <div style={{
                              width: '64px',
                              height: '64px',
                              borderRadius: '8px',
                              backgroundColor: '#f8f9fa',
                              border: '1px solid #eee',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              overflow: 'hidden',
                              flexShrink: 0
                            }}>
                              {item.product?.imageUrl ? (
                                <img src={item.product.imageUrl.startsWith('/') ? `http://localhost:3000${item.product.imageUrl}` : item.product.imageUrl} alt={item.product.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                              ) : (
                                <Package size={24} color="#bdc3c7" />
                              )}
                            </div>
                            <div style={{flex: 1}}>
                              <h4 style={{margin: '0 0 5px 0', fontSize: '0.95rem', color: '#34495e'}}>
                                {item.product?.name || 'Видалений товар'}
                              </h4>
                              <div style={{fontSize: '0.85rem', color: '#7f8c8d'}}>
                                {item.quantity} шт. &times; {Number(item.price).toFixed(2)} ₴
                              </div>
                            </div>
                            <div style={{fontWeight: '600', color: '#2c3e50'}}>
                              {(item.quantity * Number(item.price)).toFixed(2)} ₴
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer */}
                    <div style={{
                      padding: '16px 20px',
                      backgroundColor: '#fcfcfc',
                      borderTop: '1px solid #eaeaea',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{fontSize: '0.9rem', color: '#7f8c8d'}}>
                        Всього товарів: {order.items.reduce((acc, item) => acc + item.quantity, 0)}
                      </span>
                      <div style={{fontSize: '1.2rem'}}>
                        <span style={{fontWeight: '500', color: '#7f8c8d', marginRight: '8px'}}>Разом:</span>
                        <span style={{fontWeight: '800', color: 'var(--color-primary)'}}>{Number(order.total).toFixed(2)} ₴</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{textAlign: 'center', padding: '40px 20px'}}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#f8f9fa',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto'
              }}>
                <Package size={40} color="#bdc3c7" />
              </div>
              <h4 style={{marginBottom: '10px', color: '#2c3e50'}}>Немає замовлень</h4>
              <p style={{color: '#7f8c8d', marginBottom: '25px'}}>
                Ви ще не робили замовлень. Перегляньте наш каталог та оберіть щось для себе!
              </p>
              <Link to="/" className="btn btn-primary" style={{display: 'inline-flex', padding: '12px 30px', borderRadius: '30px'}}>
                Перейти до каталогу
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
