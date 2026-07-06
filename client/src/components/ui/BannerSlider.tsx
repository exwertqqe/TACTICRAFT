import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BannerSlide {
  id: number;
  image: string;
  link: string;
  title?: string;
  subtitle?: string;
}

interface BannerSliderProps {
  slides: BannerSlide[];
  autoPlayInterval?: number;
  height?: string;
  imageFit?: 'cover' | 'contain';
}

const BannerSlider: React.FC<BannerSliderProps> = ({ 
  slides, 
  autoPlayInterval = 5000, 
  height = '500px',
  imageFit = 'cover' 
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    if (autoPlayInterval > 0) {
      const interval = setInterval(nextSlide, autoPlayInterval);
      return () => clearInterval(interval);
    }
  }, [currentSlide, autoPlayInterval]);

  if (!slides.length) return null;

  return (
    <div className="banner-slider" style={{
      position: 'relative',
      height: height,
      width: '100%',
      overflow: 'hidden',
      borderRadius: 'var(--border-radius)',
      marginBottom: '30px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
    }}>
      {/* Slides */}
      <div style={{
        display: 'flex',
        height: '100%',
        transition: 'transform 0.5s ease-in-out',
        transform: `translateX(-${currentSlide * 100}%)`
      }}>
        {slides.map((slide) => (
          <Link 
            key={slide.id} 
            to={slide.link}
            style={{
              minWidth: '100%',
              height: height === 'auto' ? 'auto' : '100%',
              position: 'relative',
              display: 'block',
              textDecoration: 'none'
            }}
          >
            {height === 'auto' ? (
              <div style={{ width: '100%', position: 'relative' }}>
                <img 
                  src={slide.image} 
                  alt={slide.title || 'Banner'} 
                  style={{ width: '100%', height: 'auto', display: 'block' }} 
                />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '60px',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
                  pointerEvents: 'none'
                }}></div>
              </div>
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                backgroundImage: `url(${slide.image})`,
                backgroundSize: imageFit,
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundColor: imageFit === 'contain' ? '#111' : 'transparent',
              }}>
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '60px',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
                  pointerEvents: 'none'
                }}></div>
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={(e) => { e.preventDefault(); prevSlide(); }}
        className="slider-arrow prev"
        style={{
          position: 'absolute',
          top: '50%',
          left: '20px',
          transform: 'translateY(-50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          backdropFilter: 'blur(4px)',
          transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--color-primary)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
        }}
      >
        <ChevronLeft size={24} />
      </button>

      <button 
        onClick={(e) => { e.preventDefault(); nextSlide(); }}
        className="slider-arrow next"
        style={{
          position: 'absolute',
          top: '50%',
          right: '20px',
          transform: 'translateY(-50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          backdropFilter: 'blur(4px)',
          transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--color-primary)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
        }}
      >
        <ChevronRight size={24} />
      </button>

      {/* Dots Indicators */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '10px'
      }}>
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={(e) => { e.preventDefault(); goToSlide(index); }}
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: currentSlide === index ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.5)',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;
