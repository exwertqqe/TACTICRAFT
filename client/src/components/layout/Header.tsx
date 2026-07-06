import React, { useState, useEffect } from 'react';
import { ShoppingCart, Heart, User, Search, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import { ProductService } from '../../services/product.service';
import type { Product } from '../../types';
import './Header.css';

import Logo from '../../assets/Logo.png';

const Header: React.FC = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { favorites } = useFavorites();
  const favoritesCount = favorites.length;
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.trim().length > 1) {
        try {
          const results = await ProductService.getAll(searchQuery);
          setSuggestions(results.slice(0, 5)); // Limit to 5 suggestions
          setShowSuggestions(true);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300); // 300ms debounce
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo-section" style={{display: 'flex', alignItems: 'center'}}>
          <Link to="/" className="logo" style={{display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none'}}>
            <img src={Logo} alt="TACTICRAFT" style={{height: '65px', width: 'auto'}} />
            <span className="logo-text">TACTICRAFT</span>
          </Link>
          
          {/* Main Navigation inside Logo Section */}
          <nav className="main-nav">
            <Link to="/kits" className="nav-item">Готові комплекти</Link>
            <Link to="/3d-models" className="nav-item">Товари з 3D моделями</Link>
            <Link to="/configurator" className="nav-item">Конфігуратор</Link>
            <Link to="/blog" className="nav-item">Блог</Link>
          </nav>
        </div>

        <div className="search-section">
          <form onSubmit={handleSearch} className="search-bar" style={{position: 'relative'}}>
            <input 
              type="text" 
              placeholder="Пошук спорядження..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} // Delay to allow click
            />
            <button type="submit" className="search-btn">
              <Search size={20} />
            </button>

            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions" style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                borderRadius: '0 0 8px 8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                zIndex: 1000,
                marginTop: '5px',
                overflow: 'hidden',
                border: '1px solid #eee'
              }}>
                {suggestions.map(product => (
                  <div 
                    key={product.id}
                    onClick={() => {
                      navigate(`/product/${product.id}`);
                      setSearchQuery('');
                      setShowSuggestions(false);
                    }}
                    style={{
                      padding: '10px 15px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f5f5f5',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <div style={{width: '40px', height: '40px', borderRadius: '44px', overflow: 'hidden', flexShrink: 0, backgroundColor: '#eee'}}>
                       {product.imageUrl ? (
                         <img src={product.imageUrl} alt={product.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                       ) : (
                         <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem'}}>No Img</div>
                       )}
                    </div>
                    <div>
                      <div style={{fontWeight: '500', fontSize: '0.9rem', color: '#333'}}>{product.name}</div>
                      <div style={{fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 'bold'}}>{Number(product.price).toFixed(2)} ₴</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>

        <nav className="nav-actions">
          <Link to="/favorites" className="nav-item">
            <div style={{position: 'relative'}}>
              <Heart size={24} />
              {favoritesCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  backgroundColor: 'var(--color-accent)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 'bold'
                }}>
                  {favoritesCount}
                </span>
              )}
            </div>
            <span className="nav-label">Обране</span>
          </Link>
          <Link to="/cart" className="nav-item">
            <div style={{position: 'relative'}}>
              <ShoppingCart size={24} />
              {itemCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  backgroundColor: 'var(--color-accent)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 'bold'
                }}>
                  {itemCount}
                </span>
              )}
            </div>
            <span className="nav-label">Кошик</span>
          </Link>
          
          {user ? (
            <div className="user-menu" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
              <Link to="/profile" className="nav-item" style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                <User size={20}/> 
                <span>{user.name || user.email}</span>
              </Link>
            </div>
          ) : (
            <Link to="/login" className="nav-item btn-primary auth-btn">
              <User size={20} />
              <span>Вхід</span>
            </Link>
          )}
        </nav>

        <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay">
          <nav className="mobile-nav">
            <Link to="/kits" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Готові комплекти</Link>
            <Link to="/3d-models" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Товари з 3D моделями</Link>
            <Link to="/configurator" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Конфігуратор</Link>
            <Link to="/blog" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Блог</Link>
            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '10px 0' }} />
            <div className="mobile-search">
                <form onSubmit={(e) => { handleSearch(e); setIsMobileMenuOpen(false); }} className="search-bar" style={{width: '100%'}}>
                  <input 
                    type="text" 
                    placeholder="Пошук спорядження..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="search-btn"><Search size={20} /></button>
                </form>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
