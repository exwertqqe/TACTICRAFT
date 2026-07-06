import React, { useEffect, useState } from 'react';
import { ProductService } from '../services/product.service';
import type { Product } from '../types';
import ProductCard from '../components/ui/ProductCard';

const Models3DPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const allProducts = await ProductService.getAll();
        const modelsProducts = allProducts.filter((p: Product) => !!p.modelUrl);
        setProducts(modelsProducts);
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="container" style={{ padding: '40px 0' }}>
      <h2 style={{ marginBottom: '20px', color: 'var(--color-primary)' }}>
        Товари з 3D моделями
      </h2>

      {loading ? (
        <p>Завантаження...</p>
      ) : (
        <div className="product-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p>Наразі товарів з 3D моделями немає.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Models3DPage;
