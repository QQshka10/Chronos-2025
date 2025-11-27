import React from 'react';
import { CATEGORIES } from '../constants';
import '../css/CategoryFilter.css';

const categoryList = Object.values(CATEGORIES);

const CategoryFilter = ({ selectedCategories, onCategoryToggle }) => {
  return (
    <div className="category-filter-container">
      <h4>Event Categories</h4>
      {categoryList.map(category => {
        const isChecked = selectedCategories[category.id] || false;

        return (
          <div 
            key={category.id} 
            className="category-filter-item"
            onClick={() => onCategoryToggle(category.id)}
          >
            <input
              type="checkbox"
              checked={isChecked}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onCategoryToggle(category.id)}
            />
            <span>{category.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryFilter;