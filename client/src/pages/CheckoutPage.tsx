import React, { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { OrderService } from '../services/order.service';
import { DeliveryService } from '../services/delivery.service';
import { CreditCard, Truck, User, CheckCircle } from 'lucide-react'; // Added CheckCircle

const CheckoutPage: React.FC = () => {
  const { items, total, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    deliveryMethod: 'nova_poshta_dept',
    city: '',
    warehouse: '',
    paymentMethod: 'card'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Nova Poshta States
  const [cities, setCities] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [citySearchTerm, setCitySearchTerm] = useState('');
  const [selectedCityRef, setSelectedCityRef] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'deliveryMethod' && (value === 'nova_poshta_dept' || value === 'nova_poshta_courier')) {
       setFormData(prev => ({ ...prev, city: '', warehouse: '' }));
       setCitySearchTerm('');
       setSelectedCityRef('');
       setWarehouses([]);
    }
  };

  const handleCitySearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCitySearchTerm(value);
    setFormData(prev => ({ ...prev, city: value }));
    
    if (value.length >= 2) {
      try {
        const fetchCities = await DeliveryService.getNpCities(value);
        setCities(fetchCities);
        setShowCityDropdown(true);
      } catch (err) {
        console.error('NP Cities fetch err', err);
      }
    } else {
      setShowCityDropdown(false);
    }
  };

  const handleCitySelect = async (city: any) => {
    setCitySearchTerm(city.name);
    setFormData(prev => ({ ...prev, city: city.name, warehouse: '' }));
    setSelectedCityRef(city.ref);
    setShowCityDropdown(false);
    
    // Fetch warehouses directly
    try {
      const wh = await DeliveryService.getNpWarehouses(city.ref);
      setWarehouses(wh);
    } catch (err) {
      console.error('NP Warehouses fetch err', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Prepare order items
      const orderItems = items.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }));

      await OrderService.create(orderItems, formData);
      
      // Success!
      setShowSuccess(true);
      clearCart();
    } catch (error) {
      console.error('Failed to create order:', error);
      alert('Помилка при оформленні замовлення. Спробуйте ще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
      setShowSuccess(false);
      navigate('/profile'); // Redirect to profile history
  };

  if (showSuccess) {
    return (
      <div className="checkout-page container" style={{ padding: '40px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '40px', 
          borderRadius: '16px', 
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)', 
          textAlign: 'center',
          maxWidth: '500px',
          width: '100%'
        }}>
          <div style={{ marginBottom: '20px', color: '#2ecc71' }}>
            <CheckCircle size={80} />
          </div>
          <h2 style={{ marginBottom: '15px', color: 'var(--color-primary)' }}>Замовлення успішне!</h2>
          <p style={{ marginBottom: '30px', color: 'var(--color-text-secondary)' }}>
            Дякуємо за ваше замовлення. Ми надіслали деталі на вашу електронну пошту.
            Ви можете слідкувати за статусом замовлення у своєму профілі.
          </p>
          <button onClick={handleSuccessClose} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Перейти до історії замовлень
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="container" style={{ padding: '40px', textAlign: 'center' }}>Ваш кошик порожній</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/checkout' }} />;
  }

  return (
    <div className="checkout-page container" style={{ padding: '40px 0' }}>
      <h2 style={{ marginBottom: '30px', color: 'var(--color-primary)' }}>Оформлення замовлення</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '40px' }}>
        
        {/* Left Column - Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Buyer Info */}
          <section style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.2rem' }}>
              <User size={20} color="var(--color-accent)" /> Контактні дані
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Ім'я</label>
                <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
              </div>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Прізвище</label>
                <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
              </div>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Телефон</label>
                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
              </div>
              <div className="form-group">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
              </div>
            </div>
          </section>

          {/* Delivery Method */}
          <section style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.2rem' }}>
              <Truck size={20} color="var(--color-accent)" /> Спосіб доставки
            </h3>
            <div className="form-group">
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Оберіть спосіб доставки</label>
                <select name="deliveryMethod" value={formData.deliveryMethod} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd', backgroundColor: '#fff', fontSize: '1rem' }}>
                  <option value="nova_poshta_dept">Відділення Нової Пошти (1-3 дні)</option>
                  <option value="nova_poshta_courier">Кур'єр Нової Пошти (1-3 дні)</option>
                  <option value="rozetka">Відділення ROZETKA Delivery (1-3 дні)</option>
                  <option value="ukrposhta">Укрпошта (2-5 днів)</option>
                </select>
            </div>

            {/* Conditional Delivery Fields */}
            {(formData.deliveryMethod === 'nova_poshta_dept' || formData.deliveryMethod === 'nova_poshta_courier') ? (
              <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                <div className="form-group" style={{ position: 'relative' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Місто/Населений пункт (Нова Пошта)</label>
                  <input required type="text" name="city" value={citySearchTerm} onChange={handleCitySearch} onFocus={() => setCitySearchTerm('')} placeholder="Почніть вводити назву..." className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} autoComplete="off" />
                  
                  {showCityDropdown && cities.length > 0 && (
                    <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '6px', maxHeight: '200px', overflowY: 'auto', zIndex: 10, listStyle: 'none', padding: 0, margin: '5px 0 0 0', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                      {cities.map(c => (
                        <li key={c.ref} onClick={() => handleCitySelect(c)} style={{ padding: '10px 15px', cursor: 'pointer', borderBottom: '1px solid #eee' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f5f5f5'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'white'}>
                          {c.name} <span style={{fontSize: '0.8rem', color: '#888'}}>({c.area})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {formData.deliveryMethod === 'nova_poshta_dept' && (
                  <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Відділення / Поштомат (Оберіть місто спочатку)</label>
                    <select required name="warehouse" value={formData.warehouse} onChange={handleChange} disabled={!selectedCityRef} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd', backgroundColor: '#fff', fontSize: '1rem', opacity: !selectedCityRef ? 0.6 : 1 }}>
                      <option value="">{warehouses.length > 0 ? '-- Оберіть відділення --' : (selectedCityRef ? 'Завантаження...' : 'Спочатку оберіть місто')}</option>
                      {warehouses.map(w => (
                        <option key={w.ref} value={w.name}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                
                {formData.deliveryMethod === 'nova_poshta_courier' && (
                  <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Адреса доставки (Вулиця, Будинок, Квартира)</label>
                    <input required type="text" name="warehouse" value={formData.warehouse || ''} onChange={handleChange} placeholder="вул. Хрещатик 1, кв. 10" disabled={!selectedCityRef} className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', opacity: !selectedCityRef ? 0.6 : 1 }} />
                  </div>
                )}
              </div>
            ) : formData.deliveryMethod === 'ukrposhta' ? (
              <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Місто/Населений пункт (Укрпошта)</label>
                  <input required type="text" name="city" value={formData.city || ''} onChange={handleChange} placeholder="напр. Київ" className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
                </div>
                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Відділення / Індекс</label>
                  <input required type="text" name="warehouse" value={formData.warehouse || ''} onChange={handleChange} placeholder="Індекс або адреса відділення" className="form-input" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
                </div>
              </div>
            ) : null}
            
            <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                {formData.deliveryMethod === 'nova_poshta_dept' && 'Доставка до відділення Нової Пошти. Вартість від 70 грн.'}
                {formData.deliveryMethod === 'nova_poshta_courier' && `Кур'єрська доставка до дверей. Вартість від 100 грн.`}
                {formData.deliveryMethod === 'rozetka' && 'Безкоштовна доставка до точок видачі Rozetka.'}
                {formData.deliveryMethod === 'ukrposhta' && 'Доставка до відділення Укрпошти. Вартість від 40 грн.'}
             </div>
          </section>

          {/* Payment Method */}
          <section style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '1.2rem' }}>
              <CreditCard size={20} color="var(--color-accent)" /> Оплата
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '15px', border: `1px solid ${formData.paymentMethod === 'card' ? 'var(--color-accent)' : '#ddd'}`, borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', backgroundColor: formData.paymentMethod === 'card' ? '#fff9f2' : 'white' }}>
                <input type="radio" name="paymentMethod" value="card" checked={formData.paymentMethod === 'card'} onChange={handleChange} style={{ accentColor: 'var(--color-accent)' }} />
                <span>Оплата картою, Google Pay або Apple Pay</span>
              </label>

              {/* Card Details (Conditional) */}
              {formData.paymentMethod === 'card' && (
                <div style={{ marginLeft: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #eee' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Номер карти</label>
                    <input type="text" placeholder="0000 0000 0000 0000" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Термін дії</label>
                      <input type="text" placeholder="MM/YY" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>CVV</label>
                      <input type="text" placeholder="123" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }} />
                    </div>
                  </div>
                </div>
              )}

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '15px', border: `1px solid ${formData.paymentMethod === 'cod' ? 'var(--color-accent)' : '#ddd'}`, borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', backgroundColor: formData.paymentMethod === 'cod' ? '#fff9f2' : 'white' }}>
                <input type="radio" name="paymentMethod" value="cod" checked={formData.paymentMethod === 'cod'} onChange={handleChange} style={{ accentColor: 'var(--color-accent)' }} />
                <span>Накладений платіж (Оплата при отриманні)</span>
              </label>
            </div>
          </section>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ padding: '15px', fontSize: '1.1rem', marginTop: '10px', opacity: isSubmitting ? 0.7 : 1 }}>
            {isSubmitting ? 'Обробка...' : 'Підтвердити замовлення'}
          </button>
        </form>

        {/* Right Column - Summary */}
        <aside>
          <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', position: 'sticky', top: '100px' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>Ваше замовлення</h3>
            
            <div className="order-items" style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
              {items.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                   <div style={{ width: '60px', height: '60px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                     <img src={item.imageUrl.startsWith('/') ? `http://localhost:3000${item.imageUrl}` : item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                   </div>
                   <div style={{ flex: 1 }}>
                     <div style={{ fontSize: '0.9rem', fontWeight: '500', marginBottom: '4px', lineHeight: '1.3' }}>{item.name}</div>
                     <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                       {item.quantity} x {item.price} ₴
                     </div>
                   </div>
                   <div style={{ fontWeight: '600' }}>
                     {item.quantity * Number(item.price)} ₴
                   </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #eee', paddingTop: '15px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                 <span style={{ color: 'var(--color-text-secondary)' }}>Сума товарів</span>
                 <span>{total} ₴</span>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                 <span style={{ color: 'var(--color-text-secondary)' }}>Доставка</span>
                 <span>За тарифами перевізника</span>
               </div>
               <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                 <span>Всього до сплати</span>
                 <span>{total} ₴</span>
               </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default CheckoutPage;
