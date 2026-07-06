import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryService } from '../../services/product.service';
import type { Category } from '../../types';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await CategoryService.getAll();
        setCategories(data);
      } catch (error) {
        console.error('Failed to fetch categories', error);
      }
    };
    fetchCategories();
  }, []);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Категорії</h3>
      </div>
      <ul className="category-list">
        {categories.length > 0 ? (
          categories.map((category) => (
            <li key={category.id}>
              <Link to={`/category/${category.id}`} className="category-link">
                {category.name}
              </Link>
            </li>
          ))
        ) : (
          <li>Завантаження...</li>
        )}
      </ul>
    </aside>
  );
};

export default Sidebar;
