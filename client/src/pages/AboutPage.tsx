import React from 'react';
import AboutLogo from '../assets/logo pro-nas.jpg';

const AboutPage: React.FC = () => {
  return (
    <div className="container" style={{ padding: '40px 0', maxWidth: '900px' }}>
      {/* Header Section with Logo */}
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <img 
          src={AboutLogo} 
          alt="TactiCraft Team" 
          style={{ 
            maxWidth: '100%', 
            maxHeight: '400px', 
            borderRadius: '12px', 
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            marginBottom: '30px'
          }} 
        />
        <h1 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', marginBottom: '15px' }}>
          Про проєкт TactiCraft
        </h1>
        <div style={{ width: '60px', height: '4px', backgroundColor: 'var(--color-accent)', margin: '0 auto' }}></div>
      </div>

      {/* Mission Section */}
      <div style={{ marginBottom: '50px' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', color: 'var(--color-text-main)' }}>
          Наша місія
        </h2>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--color-text-secondary)' }}>
          TactiCraft — це не просто інтернет-магазин. Це інтерактивна платформа для професіоналів, де надійність зустрічається з інноваціями. Ми створили цей ресурс, щоб кожен захисник міг зібрати ідеальне спорядження під свої конкретні завдання, не виходячи з дому.
        </p>
      </div>

      {/* Why Us Section */}
      <div style={{ marginBottom: '50px', backgroundColor: '#f9f9f9', padding: '30px', borderRadius: '12px' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', color: 'var(--color-text-main)' }}>
          Чому ми?
        </h2>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--color-text-secondary)', marginBottom: '25px' }}>
          Ми розуміємо, що у військовій справі не буває дрібниць. Кожен зайвий грам чи незручне розташування підсумка може впливати на ефективність виконання бойового завдання. Тому ми зробили ставку на три ключові аспекти:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: 'var(--color-primary)', marginBottom: '10px' }}>Модульність</h3>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              Наш унікальний конфігуратор дозволяє віртуально зібрати бронежилет, підібравши сумісні підсумки та аксесуари. Ви бачите результат ще до моменту покупки.
            </p>
          </div>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: 'var(--color-primary)', marginBottom: '10px' }}>Технологічність</h3>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              Ми інтегруємо 3D-візуалізацію для ключових позицій каталогу, щоб ви могли роздивитися товар з кожного ракурсу, оцінити якість швів та ергономіку.
            </p>
          </div>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: 'var(--color-primary)', marginBottom: '10px' }}>Експертність</h3>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
              Кожна одиниця товару в нашому каталозі проходить ретельний відбір. Ми фокусуємося на стандартах міцності та функціональності.
            </p>
          </div>
        </div>
      </div>

      {/* Advantages Section */}
      <div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', color: 'var(--color-text-main)' }}>
          Наші переваги
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={{ 
              minWidth: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', marginTop: '10px' 
            }}></div>
            <div>
              <h3 style={{ marginBottom: '5px', fontSize: '1.2rem' }}>Конструктор спорядження</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Перший в Україні зручний 2D-конфігуратор, який враховує сумісність кріплень.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={{ 
              minWidth: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', marginTop: '10px' 
            }}></div>
            <div>
              <h3 style={{ marginBottom: '5px', fontSize: '1.2rem' }}>3D-Огляд</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Реалістичні моделі товарів для повного розуміння габаритів та функціоналу.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={{ 
              minWidth: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', marginTop: '10px' 
            }}></div>
            <div>
              <h3 style={{ marginBottom: '5px', fontSize: '1.2rem' }}>Ергономіка</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
                Ми допомагаємо розрахувати приблизну вагу та баланс вашого майбутнього комплекту.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
