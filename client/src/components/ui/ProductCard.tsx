import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import './ProductCard.css';

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const isFav = isFavorite(product.id);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation if wrapped
    e.stopPropagation();
    if (isFav) {
      removeFromFavorites(product.id);
    } else {
      addToFavorites(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      alert("Будь ласка, оберіть розмір товару!");
      return;
    }
    addToCart(product, selectedSize || undefined);
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} style={{textDecoration: 'none', color: 'inherit', flex: 1, display: 'flex', flexDirection: 'column'}}>
        <div className="product-image" style={{ position: 'relative' }}>
          {product.oldPrice && Number(product.oldPrice) > 0 && (
            <span style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#e74c3c',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '6px',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              zIndex: 2,
              boxShadow: '0 2px 5px rgba(231,76,60,0.3)'
            }}>
              Акція
            </span>
          )}
          <img src={product.imageUrl?.startsWith('/') ? `http://localhost:3000${product.imageUrl}` : product.imageUrl} alt={product.name} />
          <button 
            className={`favorite-btn ${isFav ? 'active' : ''}`}
            onClick={toggleFavorite}
            style={isFav ? { color: 'var(--color-accent)' } : undefined}
          >
            <Heart size={20} fill={isFav ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="product-info">
          <div className="product-category">{product.category?.name}</div>
          <h3 className="product-title">{product.name}</h3>

          {product.sizes && product.sizes.length > 0 && (
            <div className="product-card-sizes" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', margin: '8px 0', zIndex: 3, position: 'relative' }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
              {product.sizes.map((sz, idx) => (
                <button
                  key={idx}
                  disabled={!sz.available}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedSize(sz.name);
                  }}
                  style={{
                    padding: '2px 6px',
                    fontSize: '0.75rem',
                    border: selectedSize === sz.name ? '1px solid var(--color-primary)' : '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: selectedSize === sz.name ? '#f0f5ff' : '#fff',
                    color: selectedSize === sz.name ? 'var(--color-primary)' : '#333',
                    cursor: sz.available ? 'pointer' : 'not-allowed',
                    opacity: sz.available ? 1 : 0.5,
                    fontWeight: selectedSize === sz.name ? 'bold' : 'normal',
                    position: 'relative'
                  }}
                >
                  {sz.name}
                  {!sz.available && (
                    <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', backgroundColor: '#e74c3c', transform: 'rotate(-20deg)' }}></div>
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="product-price" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto' }}>
            {product.oldPrice && Number(product.oldPrice) > 0 ? (
              <>
                <span style={{ color: '#e74c3c', fontWeight: 'bold' }}>{product.price} ₴</span>
                <span style={{ color: '#999', textDecoration: 'line-through', fontSize: '0.9em', fontWeight: 'normal' }}>{product.oldPrice} ₴</span>
              </>
            ) : (
              <span>{product.price} ₴</span>
            )}
          </div>
          <button 
            className="btn btn-primary add-to-cart-btn"
            onClick={handleAddToCart}
          >
            <ShoppingCart size={18} style={{marginRight: '8px'}} />
            В кошик
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
