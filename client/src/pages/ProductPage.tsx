import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ProductService } from '../services/product.service';
import { ReviewService } from '../services/review.service';
import type { Product, Review } from '../types';
import { useCart } from '../contexts/CartContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { ShoppingCart, Heart, ArrowLeft, Star, Send, Settings, Truck, CreditCard, RefreshCw, Box, Scale } from 'lucide-react';

import '@google/model-viewer';
import CompatibleProductsModal from '../components/common/CompatibleProductsModal';
import CompareModal from '../components/common/CompareModal';
import BanerTovari from '../assets/banertovari.png';

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'description' | 'characteristics' | 'reviews'>('description');
  
  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  
  // 3D Model Modal State
  const [show3DModal, setShow3DModal] = useState(false);

  // Compare Modal State
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Configurator Modal State
  const [showConfigurator, setShowConfigurator] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const { addToCart, addMultipleToCart } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();

  const handleAddToCart = () => {
    if (product?.sizes && product.sizes.length > 0 && !selectedSize) {
      alert("Будь ласка, оберіть розмір перед додаванням у кошик!");
      return;
    }
    if (product) addToCart(product, selectedSize || undefined, 1);
  };

  const handleAddWholesale = (qty: number) => {
    if (product?.sizes && product.sizes.length > 0 && !selectedSize) {
      alert("Будь ласка, оберіть розмір перед додаванням оптової партії у кошик!");
      return;
    }
    if (product) addToCart(product, selectedSize || undefined, qty);
  };

  const fetchProductAndReviews = async () => {
    if (!id) return;
    try {
      const productData = await ProductService.getById(Number(id));
      setProduct(productData);
      
      const reviewsData = await ReviewService.getAllByProduct(Number(id));
      setReviews(reviewsData);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductAndReviews();
  }, [id]);

  useEffect(() => {
    if (product) {
      try {
        const stored = localStorage.getItem('RECENTLY_VIEWED_PRODUCTS');
        // Extract only necessary fields to reduce size in localStorage
        const minimalProduct = {
          id: product.id,
          name: product.name,
          price: product.price,
          oldPrice: product.oldPrice,
          imageUrl: product.imageUrl,
          categoryId: product.categoryId,
        };
        
        let viewedProducts = stored ? JSON.parse(stored) : [];
        // Remove if already exists
        viewedProducts = viewedProducts.filter((p: any) => p.id !== product.id);
        // Add to beginning
        viewedProducts.unshift(minimalProduct);
        // Keep max 4
        viewedProducts = viewedProducts.slice(0, 4);
        
        localStorage.setItem('RECENTLY_VIEWED_PRODUCTS', JSON.stringify(viewedProducts));
      } catch (e) {
        console.error('Failed to save recently viewed products', e);
      }
    }
  }, [product]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    
    setSubmittingReview(true);
    try {
      await ReviewService.create({
        productId: product.id,
        rating,
        comment
      });
      setComment('');
      setRating(5);
      // Refresh reviews
      const updatedReviews = await ReviewService.getAllByProduct(product.id);
      setReviews(updatedReviews);
    } catch (error) {
      console.error('Failed to submit review', error);
      alert('Помилка при відправці відгуку. Можливо, ви не авторизовані.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    if (product) {
      setActiveImage(product.imageUrl);
    }
  }, [product]);

  const handleBuyConfigured = (selectedProducts: Product[]) => {
    addMultipleToCart(selectedProducts);
    setShowConfigurator(false);
    alert('Всі обрані товари успішно додані в кошик!');
  };

  if (loading) return <div className="container" style={{padding: '40px'}}>Завантаження...</div>;
  if (!product) return <div className="container" style={{padding: '40px'}}>Товар не знайдено</div>;

  const isFav = isFavorite(product.id);

  const toggleFavorite = () => {
    if (isFav) {
      removeFromFavorites(product.id);
    } else {
      addToFavorites(product);
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const renderStars = (count: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} size={16} fill={i < count ? "#f39c12" : "none"} color={i < count ? "#f39c12" : "#ccc"} />
    ));
  };

  return (
    <div className="container" style={{padding: '40px 0'}}>
      <Link to="/" style={{display: 'inline-flex', alignItems: 'center', marginBottom: '20px', color: 'var(--color-text-secondary)'}}>
        <ArrowLeft size={20} style={{marginRight: '5px'}} /> Назад до магазину
      </Link>
      
      <div className="product-details" style={{display: 'flex', gap: '40px', flexWrap: 'wrap', marginBottom: '60px'}}>
        {/* Left Column: Gallery */}
        <div className="product-image-gallery" style={{flex: '1', minWidth: '350px', maxWidth: '600px'}}>
             <div className="main-image" style={{
               backgroundColor: 'white', borderRadius: 'var(--border-radius)', overflow: 'hidden', marginBottom: '15px', border: '1px solid #eee',
               height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center'
             }}>
                <img src={(activeImage || product?.imageUrl)?.startsWith('/') ? `http://localhost:3000${activeImage || product?.imageUrl}` : (activeImage || product?.imageUrl)} alt={product?.name} style={{maxWidth: '100%', maxHeight: '100%', objectFit: 'contain'}} />
             </div>
             
             <div className="thumbnails" style={{display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px'}}>
                <img 
                    src={product?.imageUrl?.startsWith('/') ? `http://localhost:3000${product.imageUrl}` : product?.imageUrl} 
                    alt="Main" 
                    onClick={() => setActiveImage(product?.imageUrl || '')}
                    style={{
                        width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer',
                        border: activeImage === product?.imageUrl ? '2px solid var(--color-primary)' : '2px solid transparent',
                        opacity: activeImage === product?.imageUrl ? 1 : 0.7
                    }} 
                />
                {product?.images?.map(img => (
                    <img 
                        key={img.id}
                        src={img.url?.startsWith('/') ? `http://localhost:3000${img.url}` : img.url} 
                        alt="Gallery" 
                        onClick={() => setActiveImage(img.url)}
                        style={{
                            width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer',
                            border: activeImage === img.url ? '2px solid var(--color-primary)' : '2px solid transparent',
                            opacity: activeImage === img.url ? 1 : 0.7
                        }} 
                    />
                ))}
             </div>
             
             {/* Configurator Banner */}
             <div style={{ marginTop: '20px' }}>
                <Link to="/configurator" style={{ display: 'block', width: '100%' }}>
                   <img 
                     src={BanerTovari} 
                     alt="Конфігуратор спорядження" 
                     style={{ 
                       width: '100%', 
                       height: 'auto', 
                       borderRadius: 'var(--border-radius)', 
                       boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                       transition: 'transform 0.2s',
                       cursor: 'pointer'
                     }} 
                     onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                     onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                   />
                </Link>
             </div>
        </div>
        
        {/* Right Column: Info & Actions */}
        <div className="product-info-large" style={{flex: '1', minWidth: '350px'}}>
          <div className="product-category-label" style={{color: 'var(--color-text-secondary)', textTransform: 'uppercase', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold', letterSpacing: '1px'}}>
            {product.category?.name || 'Категорія'}
          </div>
          
          <h1 style={{fontSize: '2.5rem', marginBottom: '15px', color: 'var(--color-text-main)', lineHeight: '1.2'}}>{product.name}</h1>
          
          <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px'}}>
             <div style={{display: 'flex'}}>{renderStars(Math.round(averageRating))}</div> 
             <span style={{color: 'var(--color-text-secondary)', fontSize: '0.9rem'}}>
               {averageRating > 0 ? averageRating.toFixed(1) : 'Немає оцінок'} ({reviews.length} відгуків)
             </span>
          </div>

          <div className="product-price-large" style={{fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-primary)', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '15px'}}>
            {product.oldPrice && Number(product.oldPrice) > 0 ? (
              <>
                <span style={{ color: '#e74c3c' }}>{product.price} ₴</span>
                <span style={{ color: '#999', textDecoration: 'line-through', fontSize: '1.5rem', fontWeight: 'normal' }}>{product.oldPrice} ₴</span>
                <span style={{
                  backgroundColor: '#e74c3c',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  marginLeft: '10px',
                  textTransform: 'uppercase',
                  boxShadow: '0 2px 8px rgba(231,76,60,0.4)'
                }}>
                  Акція
                </span>
              </>
            ) : (
              <span>{product.price} ₴</span>
            )}
          </div>

          {product.sizes && product.sizes.length > 0 && (
             <div style={{ marginBottom: '25px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                 <strong style={{ fontSize: '1.1rem' }}>Розмір:</strong>
               </div>
               <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                 {product.sizes.map((sz, idx) => (
                   <button
                     key={idx}
                     disabled={!sz.available}
                     onClick={() => setSelectedSize(sz.name)}
                     style={{
                       padding: '10px 16px',
                       border: selectedSize === sz.name ? '2px solid var(--color-primary)' : '1px solid #ddd',
                       borderRadius: '6px',
                       backgroundColor: selectedSize === sz.name ? '#f0f5ff' : '#fff',
                       cursor: sz.available ? 'pointer' : 'not-allowed',
                       opacity: sz.available ? 1 : 0.5,
                       position: 'relative',
                       minWidth: '50px',
                       fontWeight: selectedSize === sz.name ? 'bold' : 'normal'
                     }}
                   >
                     {sz.name}
                     {!sz.available && (
                       <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', backgroundColor: '#e74c3c', transform: 'rotate(-25deg)', transformOrigin: 'center' }}></div>
                     )}
                   </button>
                 ))}
               </div>
             </div>
           )}
          
          <div className="product-actions" style={{display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '40px'}}>
            <div style={{display: 'flex', gap: '15px'}}>
              <button 
                className="btn btn-primary" 
                style={{flex: '2', padding: '18px', fontSize: '1.2rem'}}
                onClick={handleAddToCart}
              >
                <ShoppingCart style={{marginRight: '10px'}} /> Купити
              </button>
              
              <button 
                className="btn btn-secondary" 
                style={{
                  flex: '0 0 60px', 
                  border: '1px solid #ddd', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: isFav ? 'var(--color-accent)' : 'inherit'
                }}
                onClick={toggleFavorite}
                title="В улюблені"
              >
                <Heart fill={isFav ? "currentColor" : "none"} size={24} />
              </button>

              <button 
                className="btn btn-secondary" 
                style={{
                  flex: '0 0 60px', 
                  border: '1px solid #ddd', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#555',
                  transition: '0.2s',
                  backgroundColor: 'white'
                }}
                onClick={() => setShowCompareModal(true)}
                title="Порівняти товар"
              >
                <Scale size={24} />
              </button>
            </div>

            <button 
                className="btn btn-configurator" 
                disabled={!product.compatibleProducts || product.compatibleProducts.length === 0}
                onClick={() => setShowConfigurator(true)}
                style={{
                  padding: '15px', fontSize: '1rem', 
                  backgroundColor: (!product.compatibleProducts || product.compatibleProducts.length === 0) ? '#f8f9fa' : 'white', 
                  color: (!product.compatibleProducts || product.compatibleProducts.length === 0) ? '#95a5a6' : 'var(--color-primary)', 
                  border: (!product.compatibleProducts || product.compatibleProducts.length === 0) ? '1px solid #ddd' : '2px solid var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  cursor: (!product.compatibleProducts || product.compatibleProducts.length === 0) ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
            >
              <Settings style={{marginRight: '10px'}} /> 
              {(!product.compatibleProducts || product.compatibleProducts.length === 0) ? 'Конфігуратор (Недоступно)' : 'Відкрити Конфігуратор'}
            </button>
            
            {product.modelUrl && (
              <button 
                  className="btn" 
                  onClick={() => setShow3DModal(true)}
                  style={{
                    padding: '15px', fontSize: '1rem', 
                    backgroundColor: 'var(--color-primary)', color: 'white', border: '1px solid var(--color-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    marginTop: '15px'
                  }}
              >
                <Box style={{marginRight: '10px'}} /> 3D Перегляд
              </button>
            )}
          </div>

          <div className="wholesale-pricing-block" style={{ marginBottom: '30px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '12px' }}>
            <h4 style={{ fontSize: '1.05rem', marginBottom: '12px', color: '#333' }}>Оптова ціна:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <button 
                onClick={() => handleAddWholesale(10)}
                style={{ cursor: 'pointer', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = '#ddd'}
              >
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '6px' }}>10 одиниць</div>
                <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', fontSize: '1.1rem' }}>{(Number(product.price) * 0.97).toFixed(2)} ₴</div>
                <div style={{ fontSize: '0.7rem', color: '#888', marginTop: '4px' }}>У кошик +</div>
              </button>
              <button 
                onClick={() => handleAddWholesale(20)}
                style={{ cursor: 'pointer', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = '#ddd'}
              >
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '6px' }}>20 одиниць</div>
                <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', fontSize: '1.1rem' }}>{(Number(product.price) * 0.95).toFixed(2)} ₴</div>
                <div style={{ fontSize: '0.7rem', color: '#888', marginTop: '4px' }}>У кошик +</div>
              </button>
              <button 
                onClick={() => handleAddWholesale(50)}
                style={{ cursor: 'pointer', padding: '12px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = '#ddd'}
              >
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '6px' }}>50 одиниць</div>
                <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', fontSize: '1.1rem' }}>{(Number(product.price) * 0.93).toFixed(2)} ₴</div>
                <div style={{ fontSize: '0.7rem', color: '#888', marginTop: '4px' }}>У кошик +</div>
              </button>
            </div>
          </div>
          
          <div className="product-info-sections" style={{marginTop: '10px', borderTop: '1px solid #eee', paddingTop: '20px'}}>
            {/* Delivery */}
            <div className="info-section" style={{marginBottom: '25px'}}>
              <h3 style={{fontSize: '1.1rem', marginBottom: '10px', display: 'flex', alignItems: 'center', color: 'var(--color-text-main)'}}>
                <Truck size={20} style={{marginRight: '10px', color: 'var(--color-primary)'}} /> Доставка
              </h3>
              <div style={{fontSize: '0.9rem', color: 'var(--color-text-main)', paddingLeft: '30px'}}>
                <div style={{marginBottom: '10px'}}>
                  <p style={{marginBottom: '3px', fontWeight: '500'}}>Доставка до відділення Нової пошти.</p>
                  <p style={{margin: 0, color: 'var(--color-text-secondary)'}}>Терміни 1-3 дні. Вартість - від 85 грн.</p>
                </div>
                
                <div>
                  <p style={{marginBottom: '3px', fontWeight: '500'}}>Адресна доставка кур'єром</p>
                  <p style={{margin: 0, color: 'var(--color-text-secondary)'}}>До дверей по всій Україні. Терміни 1-3 дні. Вартість - від 85 грн.</p>
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="info-section" style={{marginBottom: '25px'}}>
              <h3 style={{fontSize: '1.1rem', marginBottom: '10px', display: 'flex', alignItems: 'center', color: 'var(--color-text-main)'}}>
                <CreditCard size={20} style={{marginRight: '10px', color: 'var(--color-primary)'}} /> Оплата
              </h3>
              <ul style={{fontSize: '0.9rem', color: 'var(--color-text-main)', paddingLeft: '45px', margin: 0, listStyleType: 'disc'}}>
                <li style={{marginBottom: '5px'}}>Онлайн-оплата банківською карткою (Liqpay)</li>
                <li style={{marginBottom: '5px'}}>Оплата на розрахунковий рахунок</li>
                <li>Післяоплата (Накладений платіж)</li>
              </ul>
            </div>

            {/* Return */}
            <div className="info-section">
              <h3 style={{fontSize: '1.1rem', marginBottom: '10px', display: 'flex', alignItems: 'center', color: 'var(--color-text-main)'}}>
                <RefreshCw size={20} style={{marginRight: '10px', color: 'var(--color-primary)'}} /> Повернення
              </h3>
              <div style={{fontSize: '0.9rem', color: 'var(--color-text-main)', paddingLeft: '30px'}}>
                <p style={{margin: 0}}>Обмін та повернення товару протягом 14 днів</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Tabs */}
      <div className="product-tabs-section">
        <div className="tabs-header" style={{display: 'flex', borderBottom: '2px solid #eee', marginBottom: '30px'}}>
          <button 
            onClick={() => setActiveTab('description')}
            style={{
              padding: '15px 30px', background: 'none', border: 'none', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer',
              color: activeTab === 'description' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              borderBottom: activeTab === 'description' ? '3px solid var(--color-primary)' : '3px solid transparent',
              marginBottom: '-2px'
            }}
          >
            Опис
          </button>
          <button 
            onClick={() => setActiveTab('characteristics')}
            style={{
              padding: '15px 30px', background: 'none', border: 'none', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer',
              color: activeTab === 'characteristics' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              borderBottom: activeTab === 'characteristics' ? '3px solid var(--color-primary)' : '3px solid transparent',
              marginBottom: '-2px'
            }}
          >
            Характеристики
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            style={{
              padding: '15px 30px', background: 'none', border: 'none', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer',
              color: activeTab === 'reviews' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              borderBottom: activeTab === 'reviews' ? '3px solid var(--color-primary)' : '3px solid transparent',
              marginBottom: '-2px'
            }}
          >
            Відгуки ({reviews.length})
          </button>
        </div>

        <div className="tab-content" style={{minHeight: '300px'}}>
          {activeTab === 'description' && (
            <div style={{lineHeight: '1.8', color: 'var(--color-text-main)', fontSize: '1.05rem', maxWidth: '800px', whiteSpace: 'pre-wrap'}}>
              <p>{product.description}</p>
              
              {product.videoUrl && (
                <div className="product-video-container" style={{ marginTop: '30px' }}>
                  <h3 style={{ marginBottom: '15px', fontSize: '1.2rem' }}>Відео на товар</h3>
                  <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                    <iframe
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                      src={product.videoUrl.includes('youtube.com/watch?v=') 
                        ? product.videoUrl.replace('youtube.com/watch?v=', 'youtube.com/embed/') 
                        : product.videoUrl.includes('youtu.be/') 
                          ? product.videoUrl.replace('youtu.be/', 'youtube.com/embed/') 
                          : product.videoUrl}
                      title="YouTube video player"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'characteristics' && (
            <div style={{maxWidth: '800px'}}>
              {product.characteristics && product.characteristics.length > 0 ? (
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                  <tbody>
                    {product.characteristics.map((char, index) => {
                      if (char.value === '__SECTION_HEADER__') {
                        return (
                          <tr key={index}>
                            <td colSpan={2} style={{
                              padding: '15px 10px',
                              backgroundColor: 'rgba(74, 108, 47, 0.08)',
                              color: 'var(--color-primary)',
                              fontWeight: 'bold',
                              fontSize: '1.1rem',
                              textAlign: 'left',
                              borderLeft: '4px solid var(--color-primary)',
                              marginTop: index > 0 ? '15px' : '0'
                            }}>
                              {char.name}
                            </td>
                          </tr>
                        );
                      }
                      return (
                        <tr key={index} style={{borderBottom: '1px solid #eee'}}>
                          <td style={{padding: '15px 10px', color: 'var(--color-text-secondary)', width: '40%', fontWeight: '500'}}>{char.name}</td>
                          <td style={{padding: '15px 10px', fontWeight: 'bold'}}>{char.value}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p>Характеристики відсутні</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{maxWidth: '800px'}}>
              {/* Reviews List */}
              <div className="reviews-list" style={{marginBottom: '40px'}}>
                {reviews.length > 0 ? (
                  reviews.map(review => (
                    <div key={review.id} style={{padding: '20px', borderBottom: '1px solid #eee', marginBottom: '20px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
                        <div style={{fontWeight: 'bold', fontSize: '1.1rem'}}>{review.user?.name || 'Користувач'}</div>
                        <div style={{color: '#888', fontSize: '0.9rem'}}>{new Date(review.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div style={{marginBottom: '10px', display: 'flex'}}>{renderStars(review.rating)}</div>
                      <p style={{lineHeight: '1.6'}}>{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p style={{color: '#888', fontStyle: 'italic'}}>Поки що немає відгуків. Будьте першим!</p>
                )}
              </div>

              {/* Add Review Form */}
              <div className="add-review-form" style={{
                backgroundColor: 'white', 
                padding: '30px', 
                borderRadius: '12px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                border: '1px solid #f0f0f0',
                marginTop: '30px'
              }}>
                <h3 style={{marginBottom: '20px', color: 'var(--color-text-main)', fontSize: '1.3rem'}}>Залишити відгук</h3>
                <form onSubmit={handleSubmitReview}>
                  <div style={{marginBottom: '20px'}}>
                    <label style={{display: 'block', marginBottom: '12px', fontWeight: '600', color: 'var(--color-text-secondary)'}}>Ваша оцінка</label>
                    <div style={{display: 'flex', gap: '8px'}}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          style={{
                            background: 'none', 
                            border: 'none', 
                            cursor: 'pointer', 
                            padding: '5px',
                            transition: 'transform 0.2s',
                            transform: star <= rating ? 'scale(1.1)' : 'scale(1)'
                          }}
                        >
                          <Star size={28} fill={star <= rating ? "#f39c12" : "none"} color={star <= rating ? "#f39c12" : "#ccc"} />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{marginBottom: '25px'}}>
                    <label style={{display: 'block', marginBottom: '12px', fontWeight: '600', color: 'var(--color-text-secondary)'}}>Коментар</label>
                    <textarea 
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Поділіться своїми враженнями про товар..."
                      style={{
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '1px solid #e0e0e0', 
                        minHeight: '120px',
                        fontSize: '1rem',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                        outline: 'none',
                        transition: 'border-color 0.3s, box-shadow 0.3s',
                        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.02)'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--color-primary)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(74, 108, 47, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e0e0e0';
                        e.target.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.02)';
                      }}
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submittingReview}
                    style={{
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      padding: '12px 24px',
                      fontSize: '1rem',
                      fontWeight: '600',
                      borderRadius: '8px',
                      width: '100%',
                      maxWidth: '250px'
                    }}
                  >
                    <Send size={18} style={{marginRight: '8px'}} />
                    {submittingReview ? 'Відправка...' : 'Надіслати відгук'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3D Model Modal */}
      {show3DModal && product.modelUrl && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{
            backgroundColor: 'white', padding: '20px', borderRadius: '8px',
            width: '90%', maxWidth: '1000px', height: '90%', position: 'relative',
            display: 'flex', flexDirection: 'column'
          }}>
            <button 
              onClick={() => setShow3DModal(false)}
              style={{
                position: 'absolute', top: '10px', right: '10px', 
                background: 'var(--color-accent)', color: 'white', border: 'none', 
                width: '40px', height: '40px', borderRadius: '50%',
                fontSize: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 10
              }}
              title="Закрити"
            >
              &times;
            </button>
            <h2 style={{marginTop: 0, marginBottom: '20px'}}>3D Модель: {product.name}</h2>
            <div style={{flex: 1, backgroundColor: '#f5f5f5', borderRadius: '8px', overflow: 'hidden'}}>
              {/* @ts-ignore */}
              <model-viewer
                src={product.modelUrl?.startsWith('/') ? `http://localhost:3000${product.modelUrl}` : product.modelUrl}
                camera-controls="true"
                auto-rotate="true"
                ar="true"
                style={{ width: '100%', height: '100%' }}
              ></model-viewer>
            </div>
          </div>
        </div>
      )}

      {/* Product Configurator Modal */}
      {product && (
        <CompatibleProductsModal
          mainProduct={product}
          isOpen={showConfigurator}
          onClose={() => setShowConfigurator(false)}
          onConfirm={handleBuyConfigured}
          confirmButtonText="Додати все в кошик"
        />
      )}

      {/* Compare Modal */}
      {product && (
        <CompareModal
          isOpen={showCompareModal}
          onClose={() => setShowCompareModal(false)}
          mainProduct={product}
        />
      )}
    </div>
  );
};

export default ProductPage;
