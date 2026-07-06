import React from 'react';
import { Truck, Clock } from 'lucide-react';

const DeliveryPage: React.FC = () => {
  return (
    <div className="container" style={{ padding: '40px 0', maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', marginBottom: '15px' }}>
          Оплата і доставка
        </h1>
        <div style={{ width: '60px', height: '4px', backgroundColor: 'var(--color-accent)', margin: '0 auto' }}></div>
      </div>

      <div style={{ marginBottom: '40px', backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', color: 'var(--color-text-main)', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
          Умови доставки та оплати
        </h2>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '15px', display: 'flex', alignItems: 'center' }}>
            <Truck style={{ marginRight: '10px', color: 'var(--color-primary)' }} /> Способи доставки:
          </h3>
          <ul style={{ listStyle: 'none', paddingLeft: '34px' }}>
            <li style={{ marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '6px', height: '6px', backgroundColor: 'var(--color-accent)', borderRadius: '50%', marginRight: '10px' }}></div>
              Доставка до відділення Нової Пошти
            </li>
            <li style={{ marginBottom: '10px', display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '6px', height: '6px', backgroundColor: 'var(--color-accent)', borderRadius: '50%', marginRight: '10px' }}></div>
              Адресна доставка кур'єром до дверей по всій Україні
            </li>
          </ul>
        </div>

        <div style={{ marginBottom: '30px', backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '15px', display: 'flex', alignItems: 'center' }}>
            <Clock style={{ marginRight: '10px', color: 'var(--color-primary)' }} /> Терміни відправки
          </h3>
          <p style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
            Відправка товару здійснюється <strong style={{ color: 'var(--color-text-main)' }}>в день замовлення</strong>, якщо замовлення було зроблено до 14:00, або <strong style={{ color: 'var(--color-text-main)' }}>на наступний день</strong>, якщо замовлення було зроблене після 14:00.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '20px' }}>
             <h4 style={{ fontSize: '1.1rem', marginBottom: '10px', color: 'var(--color-primary)', fontWeight: 'bold' }}>
               Доставка до відділення
             </h4>
             <p style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
               Здійснюється протягом 1-3 днів із дня відправки замовлення.
             </p>
             <div style={{ marginTop: '15px', fontWeight: 'bold', color: 'var(--color-text-main)' }}>
               Вартість: від 85 грн.
             </div>
          </div>

          <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '20px' }}>
             <h4 style={{ fontSize: '1.1rem', marginBottom: '10px', color: 'var(--color-primary)', fontWeight: 'bold' }}>
               Адресна доставка кур'єром
             </h4>
             <p style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
               До дверей по всій Україні. Здійснюється протягом 1-3 днів із дня відправки замовлення.
             </p>
             <div style={{ marginTop: '15px', fontWeight: 'bold', color: 'var(--color-text-main)' }}>
               Вартість: від 85 грн.
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryPage;
