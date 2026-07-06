import React from 'react';
import { Headset, ShieldCheck, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FeaturesSection: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      id: 1,
      icon: <Headset size={48} strokeWidth={1.5} />,
      title: 'Підтримка 24/7',
      description: 'Ми працюємо 24 години 7 днів на тиждень',
      onClick: () => window.dispatchEvent(new CustomEvent('openChatWidget'))
    },
    {
      id: 2,
      icon: <ShieldCheck size={48} strokeWidth={1.5} />,
      title: '100% Безпечна',
      description: 'Ми гарантуємо безпечну оплату',
      onClick: () => navigate('/delivery')
    },
    {
      id: 3,
      icon: <RefreshCw size={48} strokeWidth={1.5} />,
      title: '14 днів на повернення',
      description: 'Якщо вам не подобається товар, у вас є 14 днів, щоб повернути його',
      onClick: () => navigate('/returns')
    }
  ];

  return (
    <div className="features-section" style={{ padding: '40px 0' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px'
      }}>
        {features.map(feature => (
          <div key={feature.id} 
            onClick={feature.onClick}
            style={{
            backgroundColor: 'var(--color-bg-card)',
            padding: '30px',
            borderRadius: 'var(--border-radius)', // Uses global border radius
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            border: '1px solid #eee', // Subtle border like in the screenshot
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
          }}>
            <div style={{ color: 'var(--color-text-primary)' }}>
              {feature.icon}
            </div>
            <div>
              <h3 style={{ marginBottom: '8px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                {feature.title}
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesSection;
