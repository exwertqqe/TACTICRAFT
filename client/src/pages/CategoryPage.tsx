import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ProductService, CategoryService } from '../services/product.service';
import type { Product, Category } from '../types';
import ProductCard from '../components/ui/ProductCard';
import { ArrowLeft, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';

const CategoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  // Raw products from category
  const [products, setProducts] = useState<Product[]>([]);
  // Filtered products to display
  const [displayProducts, setDisplayProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [limit] = useState(20);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // Filter States
  const [priceRange, setPriceRange] = useState<{min: string, max: string}>({ min: '', max: '' });
  const [selectedChars, setSelectedChars] = useState<Record<string, string[]>>({});
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Derived Data for Filters
  const { availableChars, minPrice, maxPrice } = useMemo(() => {
    // charsMapping structure: { charName: { displayValue: Set<rawValues> } }
    const charsMapping: Record<string, Record<string, Set<string>>> = {};
    let min = Infinity;
    let max = -Infinity;

    products.forEach(p => {
      // Price
      const price = parseFloat(p.price);
      if (!isNaN(price)) {
        if (price < min) min = price;
        if (price > max) max = price;
      }

      // Characteristics
      if (p.characteristics) {
        p.characteristics.forEach(char => {
          if (char.name === '__section_header__' || char.value === '__section_header__') return;
          if (char.name === '_SECTION_HEADER_' || char.value === '_SECTION_HEADER_') return;
          
          const rawValue = char.value;
          // Ignore anomalous lengths (e.g. accidentally pasted full product names)
          if (!rawValue || rawValue.length > 50 || char.name.length > 50) return;

          // Normalize: trim, capitalize first letter, lowercase the rest
          const trimmed = rawValue.trim();
          const displayValue = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();

          if (!charsMapping[char.name]) {
            charsMapping[char.name] = {};
          }
          if (!charsMapping[char.name][displayValue]) {
            charsMapping[char.name][displayValue] = new Set();
          }
          charsMapping[char.name][displayValue].add(rawValue);
        });
      }
    });

    // Convert Sets to Arrays for easier consumption
    const charGroupArrays: Record<string, Record<string, string[]>> = {};
    Object.keys(charsMapping).sort().forEach(charName => {
      charGroupArrays[charName] = {};
      Object.keys(charsMapping[charName]).sort().forEach(displayValue => {
        charGroupArrays[charName][displayValue] = Array.from(charsMapping[charName][displayValue]);
      });
    });

    return { 
      availableChars: charGroupArrays, 
      minPrice: min === Infinity ? 0 : min, 
      maxPrice: max === -Infinity ? 0 : max 
    };
  }, [products]);

  useEffect(() => {
    const fetchCategoryMetadata = async () => {
      if (!id) return;
      try {
        // Fetch all products for THIS category to build filters
        const allProducts = await ProductService.getAll();
        const filteredAll = allProducts.filter((p: Product) => p.categoryId === Number(id) && !p.isKit);
        setProducts(filteredAll);

        const categories = await CategoryService.getAll();
        const foundCat = categories.find(c => c.id === Number(id));
        setCategory(foundCat || null);
      } catch (error) {
        console.error('Failed to fetch category metadata', error);
      }
    };

    fetchCategoryMetadata();
    // Reset states
    setPage(1);
    setPriceRange({ min: '', max: '' });
    setSelectedChars({});
  }, [id]);

  useEffect(() => {
    const fetchPaginatedProducts = async () => {
      setLoading(true);
      try {
        // Expand selected display values back into all their constituent raw values for the API
        const expandedSelectedChars: Record<string, string[]> = {};
        Object.keys(selectedChars).forEach(charName => {
          const selectedDisplayValues = selectedChars[charName];
          if (selectedDisplayValues && selectedDisplayValues.length > 0) {
            let allRawValues: string[] = [];
            selectedDisplayValues.forEach(displayVal => {
              if (availableChars[charName] && availableChars[charName][displayVal]) {
                allRawValues = [...allRawValues, ...availableChars[charName][displayVal]];
              }
            });
            if (allRawValues.length > 0) {
              expandedSelectedChars[charName] = allRawValues;
            }
          }
        });

        const data = await ProductService.getPaginated({
          page,
          limit,
          categoryId: Number(id),
          isKit: false,
          minPrice: priceRange.min ? parseFloat(priceRange.min) : undefined,
          maxPrice: priceRange.max ? parseFloat(priceRange.max) : undefined,
          characteristics: Object.keys(expandedSelectedChars).length > 0 ? expandedSelectedChars : undefined,
        });
        
        setDisplayProducts(data.products);
        setTotalPages(data.totalPages);
        setTotalCount(data.total);
      } catch (error) {
        console.error('Failed to fetch paginated products', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      // Debounce slightly to avoid rapid requests on typing price
      const timer = setTimeout(() => fetchPaginatedProducts(), 300);
      return () => clearTimeout(timer);
    }
  }, [id, page, limit, priceRange, selectedChars]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  };

  const handleCharToggle = (name: string, value: string) => {
    setSelectedChars(prev => {
      const currentValues = prev[name] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      
      return { ...prev, [name]: newValues };
    });
  };

  return (
    <div className="category-page container" style={{ padding: '20px 20px', minHeight: '80vh' }}>
      
      {/* Create a flex layout wrapper */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
        {/* Header Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h2 style={{ color: 'var(--color-primary)', fontSize: '2rem', margin: 0 }}>
            {category ? category.name : 'Категорія'}
          </h2>
          
          <Link to="/" style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            color: 'var(--color-text-secondary)',
            fontWeight: '500',
            width: 'fit-content'
          }}>
            <ArrowLeft size={20} />
            На головну
          </Link>
        </div>

        {/* Mobile Filter Toggle */}
        <button 
          className="btn-primary mobile-filter-btn" 
          onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
          style={{ display: 'none', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '10px' }}
        >
          <Filter size={20} /> Фільтри
        </button>

        {/* Main Content Grid */}
        <div className="content-grid" style={{ display: 'flex', gap: '30px', position: 'relative' }}>
          
          {/* Sidebar Filters */}
          <aside className={`filters-sidebar ${isMobileFilterOpen ? 'open' : ''}`} style={{ 
            width: '280px', 
            flexShrink: 0,
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
            height: 'fit-content',
            alignSelf: 'flex-start',
            position: 'sticky',
            top: '100px'
          }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
               <h3 style={{ fontSize: '1.2rem', color: 'var(--color-primary)' }}>Фільтри</h3>
               {/* Mobile Close Button */}
               {isMobileFilterOpen && <button onClick={() => setIsMobileFilterOpen(false)}><X size={24}/></button>}
             </div>

             {/* Price Filter */}
             <div style={{ marginBottom: '25px', paddingBottom: '20px', borderBottom: '1px solid #eee' }}>
               <h4 style={{ marginBottom: '15px', fontSize: '1rem', fontWeight: '600' }}>Ціна (грн)</h4>
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                 <input 
                   type="number" 
                   placeholder={minPrice.toString()} 
                   value={priceRange.min}
                   onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                   style={{ 
                     width: '100%', 
                     padding: '8px', 
                     borderRadius: '6px', 
                     border: '1px solid #ddd',
                     fontSize: '0.9rem'
                   }}
                 />
                 <span style={{ color: '#aaa' }}>-</span>
                 <input 
                   type="number" 
                   placeholder={maxPrice.toString()} 
                   value={priceRange.max}
                   onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                   style={{ 
                     width: '100%', 
                     padding: '8px', 
                     borderRadius: '6px', 
                     border: '1px solid #ddd',
                     fontSize: '0.9rem'
                   }}
                 />
               </div>
             </div>

             {/* Characteristics Filters */}
             {Object.keys(availableChars).map(charName => (
               <div key={charName} style={{ marginBottom: '20px' }}>
                 <h4 style={{ marginBottom: '10px', fontSize: '1rem', fontWeight: '600' }}>{charName}</h4>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   {Object.keys(availableChars[charName]).map(displayValue => (
                     <label key={displayValue} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', userSelect: 'none' }}>
                       <input 
                         type="checkbox" 
                         checked={selectedChars[charName]?.includes(displayValue) || false}
                         onChange={() => handleCharToggle(charName, displayValue)}
                         style={{ cursor: 'pointer', accentColor: 'var(--color-accent)' }}
                       />
                       <span style={{ color: 'var(--color-text-secondary)' }}>{displayValue}</span>
                     </label>
                   ))}
                 </div>
               </div>
             ))}

             {/* Reset Button */}
             <button 
               onClick={() => {
                 setPriceRange({ min: '', max: '' });
                 setSelectedChars({});
                 setPage(1);
               }}
               style={{
                 width: '100%',
                 padding: '10px',
                 marginTop: '10px',
                 backgroundColor: '#f0f0f0',
                 color: 'var(--color-text-main)',
                 border: 'none',
                 borderRadius: '6px',
                 cursor: 'pointer',
                 fontWeight: '500',
                 transition: 'background 0.2s'
               }}
             >
               Скинути фільтри
             </button>
          </aside>

          {/* Product Grid */}
          <div style={{ flex: 1 }}>
            {loading ? (
              <p>Завантаження...</p>
            ) : (
              <>
                <div style={{ marginBottom: '20px', color: 'var(--color-text-secondary)' }}>
                  Знайдено товарів: {totalCount}
                </div>
                
                <div className="product-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: '20px'
                }}>
                  {displayProducts.length > 0 ? (
                    displayProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))
                  ) : (
                    <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', backgroundColor: 'white', borderRadius: '12px' }}>
                      <p style={{ fontSize: '1.2rem', color: 'var(--color-text-secondary)' }}>
                        За вашими фільтрами нічого не знайдено 😔
                      </p>
                      <button 
                        onClick={() => {
                          setPriceRange({ min: '', max: '' });
                          setSelectedChars({});
                          setPage(1);
                        }}
                        style={{ marginTop: '15px', color: 'var(--color-accent)', fontWeight: 'bold' }}
                      >
                        Скинути всі фільтри
                      </button>
                    </div>
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="pagination" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '40px'
                  }}>
                    <button 
                      onClick={() => handlePageChange(page - 1)} 
                      disabled={page === 1}
                      className="btn"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px',
                        backgroundColor: page === 1 ? '#e5e7eb' : 'var(--color-primary)',
                        color: page === 1 ? '#9ca3af' : 'white',
                        borderRadius: '6px',
                        cursor: page === 1 ? 'not-allowed' : 'pointer',
                        border: 'none'
                      }}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    
                    <span style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>
                       Сторінка {page} з {totalPages}
                    </span>
                    
                    <button 
                      onClick={() => handlePageChange(page + 1)} 
                      disabled={page === totalPages}
                      className="btn"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px',
                        backgroundColor: page === totalPages ? '#e5e7eb' : 'var(--color-primary)',
                        color: page === totalPages ? '#9ca3af' : 'white',
                        borderRadius: '6px',
                        cursor: page === totalPages ? 'not-allowed' : 'pointer',
                        border: 'none'
                      }}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
