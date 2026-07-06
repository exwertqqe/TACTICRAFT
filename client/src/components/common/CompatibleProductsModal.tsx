import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import type { Product } from '../../types';
import './CompatibleProductsModal.css';

interface CompatibleProductsModalProps {
  mainProduct: Product;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedProducts: Product[]) => void;
  confirmButtonText?: string;
}

const CompatibleProductsModal: React.FC<CompatibleProductsModalProps> = ({
  mainProduct,
  isOpen,
  onClose,
  onConfirm,
  confirmButtonText = 'Додати все в кошик'
}) => {
  const [selectedCompatibleProducts, setSelectedCompatibleProducts] = useState<Record<number, Product>>({});

  if (!isOpen || !mainProduct.compatibleProducts) return null;

  const handleToggleCompatible = (compProduct: Product) => {
    setSelectedCompatibleProducts(prev => {
      const newState = { ...prev };
      if (newState[compProduct.id]) {
        delete newState[compProduct.id];
      } else {
        newState[compProduct.id] = compProduct;
      }
      return newState;
    });
  };

  const handleConfirm = () => {
    onConfirm([mainProduct, ...Object.values(selectedCompatibleProducts)]);
  };

  const configuratorTotal = (() => {
    const basePrice = Number(mainProduct.price);
    const addonsPrice = Object.values(selectedCompatibleProducts).reduce((sum, p) => sum + Number(p.price), 0);
    return basePrice + addonsPrice;
  })();

  return (
    <div className="configurator-modal-overlay">
      <div className="configurator-modal-container">
        <div className="configurator-modal-header">
          <h2>Конфігурація: {mainProduct.name}</h2>
          <button className="configurator-modal-close" onClick={onClose}>
            <X size={28} />
          </button>
        </div>
        
        <div className="configurator-modal-body">
          {/* Main Product Info (Fixed/Sticky on desktop) */}
          <div className="configurator-main-product">
            <img src={mainProduct.imageUrl?.startsWith('/') ? `http://localhost:3000${mainProduct.imageUrl}` : mainProduct.imageUrl} alt={mainProduct.name} className="configurator-main-img" />
            <h3 className="configurator-main-name">{mainProduct.name}</h3>
            <div className="configurator-main-price">{mainProduct.price} ₴</div>
            <div style={{marginTop: '15px', color: 'var(--color-text-secondary)', fontSize: '0.9rem'}}>
              Базовий товар
            </div>
          </div>

          {/* Compatible Products List */}
          <div className="configurator-compatible-list">
            <h3 style={{marginBottom: '20px', color: 'var(--color-text-main)'}}>Виберіть сумісні товари:</h3>
            
            {mainProduct.compatibleProducts.length > 0 ? (
              <div className="configurator-items-grid">
                {mainProduct.compatibleProducts.map(comp => {
                  const isSelected = !!selectedCompatibleProducts[comp.id];
                  return (
                    <div 
                      key={comp.id} 
                      className={`configurator-item-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleToggleCompatible(comp)}
                    >
                      <div className="configurator-item-img-wrap">
                        <img src={comp.imageUrl?.startsWith('/') ? `http://localhost:3000${comp.imageUrl}` : comp.imageUrl} alt={comp.name} />
                      </div>
                      <div className="configurator-item-details">
                        <h4 className="configurator-item-name">{comp.name}</h4>
                        <div className="configurator-item-price">+{comp.price} ₴</div>
                      </div>
                      <div className="configurator-item-checkbox">
                        {isSelected ? <Check size={18} /> : <div className="empty-checkbox" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p>Немає сумісних товарів.</p>
            )}
          </div>
        </div>

        <div className="configurator-modal-footer">
          <div className="configurator-total-wrap">
            <span className="configurator-total-label">Загальна вартість:</span>
            <span className="configurator-total-price">{configuratorTotal} ₴</span>
          </div>
          <button className="btn btn-primary configurator-buy-btn" onClick={handleConfirm}>
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompatibleProductsModal;
