import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { CheckCircle, X, ArrowRight } from 'lucide-react';
import './AddToCartModal.css';

const AddToCartModal: React.FC = () => {
  const { showAddedModal, setShowAddedModal, lastAddedProduct } = useCart();
  const navigate = useNavigate();

  if (!showAddedModal || !lastAddedProduct) return null;

  const handleClose = () => setShowAddedModal(false);
  
  const handleGoToCart = () => {
    handleClose();
    navigate('/cart');
  };

  const imageUrl = lastAddedProduct.imageUrl?.startsWith('/') 
    ? `http://localhost:3000${lastAddedProduct.imageUrl}` 
    : lastAddedProduct.imageUrl;

  return (
    <div className="cart-modal-overlay" onClick={handleClose}>
      <div className="cart-modal-content" onClick={e => e.stopPropagation()}>
        <button className="cart-modal-close" onClick={handleClose}>
          <X size={24} />
        </button>
        
        <div className="cart-modal-header">
          <div className="success-icon-wrapper">
            <CheckCircle size={48} color="#4a6c2f" fill="rgba(74, 108, 47, 0.1)" />
          </div>
          <h3>Успішно додано до кошика!</h3>
        </div>

        <div className="cart-modal-product">
          <div className="cart-modal-image">
            <img src={imageUrl} alt={lastAddedProduct.name} />
          </div>
          <div className="cart-modal-info">
            <h4 className="product-name">{lastAddedProduct.name}</h4>
            <p className="product-price">{Number(lastAddedProduct.price).toFixed(2)} ₴</p>
            <div className="product-qty-badge">Кількість: 1</div>
          </div>
        </div>

        <div className="cart-modal-actions">
          <button className="btn btn-secondary" onClick={handleClose}>
            Продовжити покупки
          </button>
          <button className="btn btn-primary btn-orange" onClick={handleGoToCart}>
            Перейти в кошик <ArrowRight size={18} style={{marginLeft: '8px'}} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddToCartModal;
