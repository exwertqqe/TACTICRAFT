import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Trash, Minus, Plus, ShoppingBag } from 'lucide-react';
import './CartPage.css';

const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (items.length === 0) {
    return (
      <div className="cart-page empty-cart container">
        <ShoppingBag size={64} style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }} />
        <h2>Ваш кошик порожній</h2>
        <p>Але це ніколи не пізно виправити :)</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Перейти до покупок
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page container">
      <h2>Кошик</h2>
      
      <div className="cart-content">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.cartItemId} className="cart-item">
              <div className="cart-item-image">
                <img src={item.imageUrl?.startsWith('/') ? `http://localhost:3000${item.imageUrl}` : item.imageUrl} alt={item.name} />
              </div>
              <div className="cart-item-info">
                <Link to={`/product/${item.id}`} className="cart-item-title">{item.name}</Link>
                {item.selectedSize && (
                  <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>
                    Розмір: <strong>{item.selectedSize}</strong>
                  </div>
                )}
                <div className="cart-item-price">{item.price} ₴</div>
              </div>
              <div className="cart-item-actions">
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} disabled={item.quantity <= 1}>
                    <Minus size={16} />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>
                    <Plus size={16} />
                  </button>
                </div>
                <button className="remove-btn" onClick={() => removeFromCart(item.cartItemId)}>
                  <Trash size={20} />
                </button>
              </div>
              <div className="cart-item-total" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  {(
                    parseFloat(item.price) * item.quantity *
                    (item.quantity >= 50 ? 0.93 : item.quantity >= 20 ? 0.95 : item.quantity >= 10 ? 0.97 : 1)
                  ).toFixed(2)} ₴
                </div>
                {item.quantity >= 10 && (
                  <div style={{ fontSize: '0.75rem', color: 'green', display: 'inline-block', backgroundColor: '#e8f5e9', padding: '2px 6px', borderRadius: '4px', marginTop: '4px' }}>
                    Опт -{item.quantity >= 50 ? '7' : item.quantity >= 20 ? '5' : '3'}%
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="cart-summary">
          <h3>Підсумок</h3> 
          <div className="summary-row">
            <span>Всього товарів:</span>
            <span>{items.reduce((acc, item) => acc + item.quantity, 0)}</span>
          </div>
          <div className="summary-row total">
            <span>До сплати:</span>
            <span>{total} ₴</span>
          </div>
          
          {isAuthenticated ? (
            <Link to="/checkout" className="btn btn-primary btn-block checkout-btn">
              Оформити замовлення
            </Link>
          ) : (
            <div className="auth-prompt" style={{ textAlign: 'center', marginTop: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '15px', fontWeight: '500', color: 'var(--color-primary)' }}>
                Щоб оформити замовлення, потрібно авторизуватись
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to="/login" className="btn btn-primary" style={{ flex: 1, padding: '10px 0' }}>Увійти</Link>
                <Link to="/register" className="btn btn-secondary" style={{ flex: 1, padding: '10px 0' }}>Реєстрація</Link>
              </div>
            </div>
          )}
          
          <button className="btn btn-secondary btn-block clear-btn" onClick={clearCart}>
            Очистити кошик
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
