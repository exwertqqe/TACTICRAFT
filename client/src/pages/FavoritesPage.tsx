import React, { useState } from 'react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAuth } from '../contexts/AuthContext';
import ProductCard from '../components/ui/ProductCard';
import { Link } from 'react-router-dom';
import { Heart, Share2, Check } from 'lucide-react';

const FavoritesPage: React.FC = () => {
  const { favorites } = useFavorites();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (user) {
      const link = `${window.location.origin}/shared-wishlist/${user.id}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (favorites.length === 0) {
     return (
        <div className="container" style={{padding: '40px 0', textAlign: 'center'}}>
          <Heart size={64} style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }} />
          <h2>Ваш список бажань порожній</h2>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Перейти до покупок
          </Link>
        </div>
     );
  }

  return (
    <div className="container" style={{padding: '40px 0'}}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{margin: 0, color: 'var(--color-primary)'}}>Обране</h2>
        
        {user ? (
          <button 
            onClick={handleShare}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: 'white', border: '1px solid #ddd' }}
          >
            {copied ? <Check size={18} color="green" /> : <Share2 size={18} />}
            {copied ? 'Посилання скопійовано!' : 'Поділитися списком'}
          </button>
        ) : (
          <Link 
            to="/login"
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: 'white', border: '1px solid #ddd', color: '#666', textDecoration: 'none' }}
            title="Авторизуйтесь, щоб поділитися списком"
          >
            <Share2 size={18} />
            Увійдіть, щоб поділитися
          </Link>
        )}
      </div>

      <div className="product-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px'
      }}>
        {favorites.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default FavoritesPage;
