import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ProductService } from '../services/product.service';
import { useCart } from '../contexts/CartContext';
import type { Product } from '../types';
import { X, Check, ShoppingCart, Settings } from 'lucide-react';
import CompatibleProductsModal from '../components/common/CompatibleProductsModal';
import './ConfiguratorPage.css';

// Import images
import SoldierImage from '../assets/soldier.png';

interface Hotspot {
  id: string;
  x: number; // percentage from left
  y: number; // percentage from top
  categoryId: number;
  label: string;
  direction: 'left' | 'right';
  description: string;
  lineLength: number; // dynamic line length
  angle?: number; // rotation offset in degrees
}

const hotspots: Hotspot[] = [
  {
    id: "helmets",
    x: 53.5,
    y: 6.5,
    categoryId: 3,
    label: "Шолом",
    direction: "left",
    description: "Обрати шолом",
    lineLength: 205,
    angle: 18
  },
  {
    id: "glasses",
    x: 52.5,
    y: 12.2,
    categoryId: 18,
    label: "Тактичні окуляри",
    direction: "right",
    description: "Обрати окуляри",
    lineLength: 201,
    angle: -30
  },
  {
    id: "vests",
    x: 52.8,
    y: 25.7,
    categoryId: 12,
    label: "Бронежилет",
    direction: "left",
    description: "Обрати бронежилет",
    lineLength: 281,
    angle: 3
  },
  {
    id: "plates",
    x: 51.8,
    y: 31.7,
    categoryId: 6,
    label: "Бронеплити",
    direction: "right",
    description: "Обрати бронеплити",
    lineLength: 247,
    angle: -7
  },
  {
    id: "pouches",
    x: 39.5,
    y: 60.5,
    categoryId: 15, // Подсумки
    label: "Підсумки",
    direction: "left",
    description: "Обрати підсунок",
    lineLength: 178,
    angle: 6
  },
  {
    id: "clothing",
    x: 55.4,
    y: 57.8,
    categoryId: 9, // Тактичний одяг
    label: "Тактичний одяг",
    direction: "right",
    description: "Обрати одяг",
    lineLength: 204,
    angle: 7
  },
  {
    id: "kneepads",
    x: 42.1,
    y: 75.1,
    categoryId: 19,
    label: "Наколінники",
    direction: "left",
    description: "Обрати наколінники",
    lineLength: 188,
    angle: -23
  },
  {
    id: "shoes",
    x: 59.9,
    y: 91.4,
    categoryId: 8,
    label: "Тактичне взуття",
    direction: "right",
    description: "Обрати взуття",
    lineLength: 215,
    angle: -2
  }
];

const ConfiguratorPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<Record<string, Product[]>>({});

  // State for compatible products modal within the global configurator
  const [activeConfiguratorProduct, setActiveConfiguratorProduct] = useState<Product | null>(null);
  const [activeConfiguratorHotspotId, setActiveConfiguratorHotspotId] = useState<string | null>(null);
  const [selectedSubProducts, setSelectedSubProducts] = useState<Record<string, Product[]>>({}); // Indexed by `${hotspotId}_${productId}`

  const { addMultipleToCart } = useCart();
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await ProductService.getAll();
        setProducts(data);
      } catch (error) {
        console.error('Failed to parse products', error);
      }
    };
    fetchProducts();
  }, []);

  // Close popup if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setActiveHotspotId(null);
      }
    };
    if (activeHotspotId) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeHotspotId]);

  const handleHotspotClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveHotspotId(id === activeHotspotId ? null : id);
  };

  const handleSelectProduct = (hotspotId: string, product: Product) => {
    setSelectedProducts(prev => {
      const currentArr = prev[hotspotId] || [];
      const isSelected = currentArr.some(p => p.id === product.id);
      
      if (isSelected) {
        return {
          ...prev,
          [hotspotId]: currentArr.filter(p => p.id !== product.id)
        };
      } else {
        return {
          ...prev,
          [hotspotId]: [...currentArr, product]
        };
      }
    });
  };

  const handleClearSelection = (hotspotId: string, productId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProducts(prev => {
      const currentArr = prev[hotspotId] || [];
      const newArr = currentArr.filter(p => p.id !== productId);
      if (newArr.length === 0) {
        const newObj = { ...prev };
        delete newObj[hotspotId];
        return newObj;
      }
      return { ...prev, [hotspotId]: newArr };
    });
    setSelectedSubProducts(prev => {
      const newObj = { ...prev };
      delete newObj[`${hotspotId}_${productId}`];
      return newObj;
    });
  };

  const handleBuy = () => {
    // Collect main selected products
    const mainItems = Object.values(selectedProducts).flat();
    // Collect all selected sub-products
    const subItems = Object.values(selectedSubProducts).flat();
    
    const allItems = [...mainItems, ...subItems];
    
    if (allItems.length > 0) {
      addMultipleToCart(allItems);
    }
  };

  const totalPrice = useMemo(() => {
    const mainTotal = Object.values(selectedProducts).flat().reduce((sum, item) => sum + Number(item.price), 0);
    const subTotal = Object.values(selectedSubProducts).flat().reduce((sum, item) => sum + Number(item.price), 0);
    return mainTotal + subTotal;
  }, [selectedProducts, selectedSubProducts]);
  
  const selectedCount = Object.values(selectedProducts).flat().length;
  const subSelectedCount = Object.values(selectedSubProducts).flat().length;
  const totalCount = selectedCount + subSelectedCount;

  const handleConfiguratorSave = (items: Product[]) => {
    if (!activeConfiguratorProduct || !activeConfiguratorHotspotId) return;
    
    // Filter out the main product itself, keep only the addons
    const addonsOnly = items.filter(item => item.id !== activeConfiguratorProduct.id);
    const key = `${activeConfiguratorHotspotId}_${activeConfiguratorProduct.id}`;
    
    setSelectedSubProducts(prev => ({
      ...prev,
      [key]: addonsOnly
    }));
    
    setActiveConfiguratorProduct(null);
    setActiveConfiguratorHotspotId(null);
  };

  return (
    <div className="configurator-page container">
      <h2 className="configurator-title">Сконфігуруй свого бійця</h2>
      
      <div className="configurator-container">
        <div className="soldier-wrapper">
          <img src={SoldierImage} alt="Солдат" className="soldier-image" />
          
          {hotspots.map((spot) => {
            const selectedItems = selectedProducts[spot.id];
            const hasSelection = selectedItems && selectedItems.length > 0;
            const isActive = activeHotspotId === spot.id;
            const categoryProducts = products.filter(p => p.categoryId === spot.categoryId);

            return (
              <div 
                key={spot.id} 
                className={`hotspot hotspot-${spot.direction} ${isActive ? 'active' : ''}`}
                style={{ 
                  left: `${spot.x}%`, 
                  top: `${spot.y}%`, 
                  zIndex: isActive ? 500 : (hasSelection ? 40 : 10)
                } as React.CSSProperties}
              >
                <div 
                  className="hotspot-dot"
                  onClick={(e) => handleHotspotClick(spot.id, e)}
                ></div>
                
                <div 
                  className="hotspot-line-wrapper"
                  style={{ 
                    width: `${spot.lineLength}px`,
                    transform: `translateY(-50%) rotate(${spot.angle || 0}deg)`
                  }}
                >
                  <div className="hotspot-line"></div>
                  
                  <div 
                    className="hotspot-card-anchor"
                    style={{ transform: `rotate(${-(spot.angle || 0)}deg)` }}
                  >
                    <div 
                      className={`hotspot-card ${hasSelection ? 'has-selection' : ''}`}
                      onClick={(e) => {
                        handleHotspotClick(spot.id, e);
                      }}
                    >
                      {/* Empty State */}
                      {!hasSelection && (
                        <>
                          <div className="hotspot-label">{spot.label}</div>
                          <div className="hotspot-action">{spot.description}</div>
                        </>
                      )}

                      {/* Selected State */}
                      {hasSelection && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 60, position: 'relative' }}>
                          <div className="hotspot-selections-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {selectedItems.map(selectedProduct => {
                              const subKey = `${spot.id}_${selectedProduct.id}`;
                              const subs = selectedSubProducts[subKey];
                              
                              return (
                                <div key={selectedProduct.id} className="hotspot-selection" style={{ background: 'white', padding: '8px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                  <img src={selectedProduct.imageUrl?.startsWith('/') ? `http://localhost:3000${selectedProduct.imageUrl}` : selectedProduct.imageUrl} alt={selectedProduct.name} className="hotspot-thumb" />
                                  <div className="hotspot-selection-info" style={{ flex: 1 }}>
                                    <span className="hotspot-selection-name" title={selectedProduct.name}>{selectedProduct.name}</span>
                                    <span className="hotspot-selection-price">{selectedProduct.price} ₴</span>
                                    
                                    {subs && subs.length > 0 && (
                                       <div style={{fontSize: '0.75rem', color: 'var(--color-primary)', marginTop: '2px', fontWeight: '500'}}>
                                         + {subs.length} додатків
                                       </div>
                                    )}
                                    
                                    {selectedProduct.compatibleProducts && selectedProduct.compatibleProducts.length > 0 && (
                                      <button 
                                        className="btn btn-configurator-small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveConfiguratorHotspotId(spot.id);
                                          setActiveConfiguratorProduct(selectedProduct);
                                        }}
                                        style={{
                                          marginTop: '5px', padding: '4px 8px', fontSize: '0.8rem',
                                          backgroundColor: '#f8fafc', color: 'var(--color-text-main)', border: '1px solid #e2e8f0',
                                          borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', transition: 'background-color 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                      >
                                        <Settings size={12} /> Конфігурувати
                                      </button>
                                    )}
                                  </div>
                                  <button 
                                    className="hotspot-clear" 
                                    onClick={(e) => handleClearSelection(spot.id, selectedProduct.id, e)}
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          
                          <button 
                            className="btn-add-more"
                            onClick={(e) => {
                               e.stopPropagation();
                               setActiveHotspotId(spot.id);
                            }}
                            style={{
                               marginTop: '5px', padding: '6px', fontSize: '0.85rem', width: '100%',
                               backgroundColor: 'transparent', color: 'var(--color-primary)', border: '1px dashed var(--color-primary)',
                               borderRadius: '4px', cursor: 'pointer', textAlign: 'center', fontWeight: '500', transition: 'all 0.2s ease'
                            }}
                          >
                             + Додати ще {spot.label.toLowerCase()}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isActive && (
                  <div 
                    className="hotspot-popup-overlay"
                    onClick={() => setActiveHotspotId(null)}
                  >
                    <div 
                      className="hotspot-popup-container"
                      ref={popupRef}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="hotspot-popup-header">
                        <h4>Оберіть {spot.label.toLowerCase()}</h4>
                        <button className="hotspot-popup-close" onClick={() => setActiveHotspotId(null)}><X size={24} /></button>
                      </div>
                      <div className="hotspot-popup-grid">
                        {categoryProducts.length > 0 ? (
                          categoryProducts.map(product => {
                            const isSelected = selectedItems?.some(p => p.id === product.id);
                            return (
                              <div 
                                key={product.id} 
                                className={`hotspot-popup-item ${isSelected ? 'selected' : ''}`}
                                onClick={() => handleSelectProduct(spot.id, product)}
                              >
                                <img src={product.imageUrl?.startsWith('/') ? `http://localhost:3000${product.imageUrl}` : product.imageUrl} alt={product.name} />
                                <div className="hotspot-popup-item-info">
                                  <span className="hotspot-popup-item-name" title={product.name}>{product.name}</span>
                                  <span className="hotspot-popup-item-price">{product.price} ₴</span>
                                </div>
                                {isSelected && (
                                  <div className="hotspot-popup-item-check"><Check size={16} /></div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <p className="no-products">Немає товарів в цій категорії</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Bar for adding to cart */}
      <div className={`configurator-action-bar ${totalCount > 0 ? 'visible' : ''}`}>
        <div className="configurator-action-content container">
          <div className="configurator-action-info">
            <span className="configurator-action-count">Вибрано товарів: <strong>{totalCount}</strong></span>
            <span className="configurator-action-total">Загальна сума: <strong>{totalPrice} ₴</strong></span>
          </div>
          <button className="btn btn-primary configurator-action-btn" onClick={handleBuy}>
            <ShoppingCart size={20} />
            Додати в кошик
          </button>
        </div>
      </div>

      {/* Reusable Compatible Products Modal */}
      {activeConfiguratorProduct && (
        <CompatibleProductsModal
          mainProduct={activeConfiguratorProduct}
          isOpen={!!activeConfiguratorProduct}
          onClose={() => setActiveConfiguratorProduct(null)}
          onConfirm={handleConfiguratorSave}
          confirmButtonText="Зберегти конфігурацію"
        />
      )}
    </div>
  );
};

export default ConfiguratorPage;
