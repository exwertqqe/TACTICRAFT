import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Product } from '../types';
import ProductCard from '../components/ui/ProductCard';
import { Heart, ArrowLeft } from 'lucide-react';
import api from '../services/api'; // Or ProductService if we added it there

const SharedWishlistPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSharedWishlist = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await api.get(`/users/shared-favorites/${id}`);
        setProducts(response.data);
      } catch (err) {
        console.error("Failed to fetch shared wishlist", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchSharedWishlist();
  }, [id]);

  if (loading) {
    return <div className="container" style={{padding: '40px 0'}}>Завантаження...</div>;
  }

  if (error || products.length === 0) {
    return (
      <div className="container" style={{padding: '40px 0', textAlign: 'center'}}>
        <Heart size={64} style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }} />
        <h2>Цей список бажань порожній або не існує</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Користувач ще не додав жодного товару до обраного або список недоступний.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Перейти на головну
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{padding: '40px 0'}}>
      <Link to="/" style={{display: 'inline-flex', alignItems: 'center', marginBottom: '20px', color: 'var(--color-text-secondary)', textDecoration: 'none'}}>
        <ArrowLeft size={20} style={{marginRight: '5px'}} /> Назад до магазину
      </Link>

      <h2 style={{marginBottom: '30px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '10px'}}>
        <Heart fill="var(--color-accent)" color="var(--color-accent)" size={28} />
        Спільний список бажань
      </h2>
      
      <div className="product-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px'
      }}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default SharedWishlistPage;
