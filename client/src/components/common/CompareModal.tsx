import React, { useEffect, useState } from 'react';
import { ProductService } from '../../services/product.service';
import type { Product } from '../../types';
import { X, Check } from 'lucide-react';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  mainProduct: Product;
}

const CompareModal: React.FC<CompareModalProps> = ({ isOpen, onClose, mainProduct }) => {
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');
  const [compareProduct, setCompareProduct] = useState<Product | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingCompare, setLoadingCompare] = useState(false);

  useEffect(() => {
    if (isOpen && mainProduct.categoryId) {
      const fetchProducts = async () => {
        setLoadingList(true);
        try {
          const data = await ProductService.getPaginated({ categoryId: mainProduct.categoryId, limit: 100 });
          // Filter out the main product
          setCategoryProducts(data.products.filter(p => p.id !== mainProduct.id));
        } catch (error) {
          console.error("Failed to fetch category products", error);
        } finally {
          setLoadingList(false);
        }
      };
      fetchProducts();
    }
  }, [isOpen, mainProduct.categoryId, mainProduct.id]);

  useEffect(() => {
    if (selectedProductId) {
      const fetchCompareProduct = async () => {
        setLoadingCompare(true);
        try {
          const detailedProduct = await ProductService.getById(Number(selectedProductId));
          setCompareProduct(detailedProduct);
        } catch (error) {
          console.error("Failed to fetch compare product", error);
        } finally {
          setLoadingCompare(false);
        }
      };
      fetchCompareProduct();
    } else {
      setCompareProduct(null);
    }
  }, [selectedProductId]);

  if (!isOpen) return null;

  // Extract all unique characteristic names from both products
  const allCharNames = new Set<string>();
  
  const collectChars = (prod: Product | null) => {
    if (!prod || !prod.characteristics) return;
    prod.characteristics.forEach(char => {
      if (char.value !== '__SECTION_HEADER__') {
        allCharNames.add(char.name);
      }
    });
  };

  collectChars(mainProduct);
  collectChars(compareProduct);

  const characteristicNames = Array.from(allCharNames);

  const getCharValue = (prod: Product | null, charName: string) => {
    if (!prod || !prod.characteristics) return '-';
    const char = prod.characteristics.find(c => c.name === charName);
    return char ? char.value : '-';
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 9999, padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white', borderRadius: '12px', width: '100%', maxWidth: '900px',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
      }}>
        <div style={{
          padding: '20px', borderBottom: '1px solid #eee', display: 'flex', 
          justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8f9fa',
          borderTopLeftRadius: '12px', borderTopRightRadius: '12px'
        }}>
          <h2 style={{margin: 0, fontSize: '1.4rem', color: 'var(--color-text-main)'}}>Порівняння товарів</h2>
          <button 
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#888', display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '8px', borderRadius: '50%', transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e0e0e0'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{padding: '20px', flex: 1, overflowY: 'auto'}}>
          <div style={{display: 'flex', gap: '20px', marginBottom: '20px'}}>
            <div style={{flex: 1, padding: '15px', border: '2px solid var(--color-primary)', borderRadius: '8px', backgroundColor: '#f0f5ff'}}>
              <div style={{fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase'}}>Поточний товар</div>
              <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                <img 
                  src={mainProduct.imageUrl?.startsWith('/') ? `http://localhost:3000${mainProduct.imageUrl}` : mainProduct.imageUrl} 
                  alt={mainProduct.name}
                  style={{width: '70px', height: '70px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'white', border: '1px solid #ddd'}}
                />
                <div>
                  <h3 style={{fontSize: '1.1rem', margin: '0 0 5px 0'}}>{mainProduct.name}</h3>
                  <div style={{fontWeight: 'bold', fontSize: '1.2rem'}}>{mainProduct.price} ₴</div>
                </div>
              </div>
            </div>

            <div style={{display: 'flex', alignItems: 'center', fontSize: '1.5rem', color: '#ccc', fontWeight: 'bold'}}>
              VS
            </div>

            <div style={{flex: 1, padding: '15px', border: '1px solid #ddd', borderRadius: '8px', display: 'flex', flexDirection: 'column'}}>
              <div style={{fontSize: '0.8rem', color: '#666', fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase'}}>
                {compareProduct ? 'Обраний товар для порівняння' : 'Оберіть товар для порівняння'}
              </div>
              
              {!compareProduct ? (
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '10px', maxHeight: '200px', overflowY: 'auto', paddingRight: '5px' }}>
                    {loadingList ? (
                      <div style={{gridColumn: '1/-1'}}>Завантаження...</div>
                    ) : categoryProducts.length === 0 ? (
                      <div style={{gridColumn: '1/-1', color: '#888'}}>В цій категорії більше немає товарів.</div>
                    ) : (
                      categoryProducts.map(p => (
                        <div 
                           key={p.id} 
                           onClick={() => setSelectedProductId(p.id)}
                           style={{
                             border: '1px solid #eee', borderRadius: '6px', padding: '8px', cursor: 'pointer',
                             display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
                             transition: 'all 0.2s', backgroundColor: 'white'
                           }}
                           onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.05)'; }}
                           onMouseOut={(e) => { e.currentTarget.style.borderColor = '#eee'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                          <img src={p.imageUrl?.startsWith('/') ? `http://localhost:3000${p.imageUrl}` : p.imageUrl} alt={p.name} style={{width: '60px', height: '60px', objectFit: 'contain', borderRadius: '4px', marginBottom: '8px'}} />
                          <div style={{fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', width: '100%', marginBottom: '4px', color: '#333'}}>{p.name}</div>
                          <div style={{fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--color-primary)'}}>{p.price} ₴</div>
                        </div>
                      ))
                    )}
                 </div>
              ) : (
                 <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                      <img 
                        src={compareProduct.imageUrl?.startsWith('/') ? `http://localhost:3000${compareProduct.imageUrl}` : compareProduct.imageUrl} 
                        alt={compareProduct.name}
                        style={{width: '70px', height: '70px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'white', border: '1px solid #ddd'}}
                      />
                      <div>
                        <h3 style={{fontSize: '1.1rem', margin: '0 0 5px 0'}}>{compareProduct.name}</h3>
                        <div style={{fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--color-primary)'}}>{compareProduct.price} ₴</div>
                      </div>
                    </div>
                    <button 
                       onClick={() => setSelectedProductId('')}
                       style={{
                         background: 'none', border: '1px solid #ddd', borderRadius: '6px', 
                         padding: '6px 12px', fontSize: '0.85rem', cursor: 'pointer', transition: '0.2s'
                       }}
                       onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f0f0f0'; e.currentTarget.style.borderColor = '#ccc'; }}
                       onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = '#ddd'; }}
                    >
                       Змінити
                    </button>
                 </div>
              )}
            </div>
          </div>

          {loadingCompare && <div style={{textAlign: 'center', padding: '20px'}}>Завантаження характеристик...</div>}

          {compareProduct && !loadingCompare && (
            <div style={{border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden'}}>
              <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
                <thead>
                  <tr style={{backgroundColor: '#f8f9fa'}}>
                    <th style={{padding: '12px 15px', borderBottom: '2px solid #ddd', width: '30%', color: '#666'}}>Характеристика</th>
                    <th style={{padding: '12px 15px', borderBottom: '2px solid #ddd', width: '35%', color: 'var(--color-primary)'}}>{mainProduct.name}</th>
                    <th style={{padding: '12px 15px', borderBottom: '2px solid #ddd', width: '35%', color: '#333'}}>{compareProduct.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {characteristicNames.length > 0 ? (
                    characteristicNames.map((charName, index) => {
                      const val1 = getCharValue(mainProduct, charName);
                      const val2 = getCharValue(compareProduct, charName);
                      const isDifferent = val1 !== val2 && val1 !== '-' && val2 !== '-';
                      
                      return (
                        <tr key={index} style={{borderBottom: '1px solid #eee', backgroundColor: isDifferent ? '#fffcf0' : 'white'}}>
                          <td style={{padding: '12px 15px', fontWeight: '500', color: '#555'}}>{charName}</td>
                          <td style={{padding: '12px 15px', color: val1 === '-' ? '#aaa' : '#333'}}>
                            {val1 === 'Так' ? <Check size={16} color="green" /> : val1 === 'Ні' ? <X size={16} color="red" /> : val1}
                          </td>
                          <td style={{padding: '12px 15px', color: val2 === '-' ? '#aaa' : '#333', fontWeight: isDifferent ? 'bold' : 'normal'}}>
                            {val2 === 'Так' ? <Check size={16} color="green" /> : val2 === 'Ні' ? <X size={16} color="red" /> : val2}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} style={{padding: '20px', textAlign: 'center', color: '#888'}}>
                        У цих товарів відсутні характеристики для порівняння.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompareModal;
