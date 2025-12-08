import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import CategoryModal from './CategoryModal';
import '../css/CategoryFilter.css';

const CategoryFilter = ({ 
  selectedCategories, 
  onCategoryToggle, 
  onAddCategory,
  onDeleteCategory,
  userCategories = []
}) => {
  const { t } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  
  const systemCategories = [
    { 
      id: 'arrangement', 
      label: t('arrangement'), 
      isCustom: false 
    },
    { 
      id: 'reminder', 
      label: t('reminder'), 
      isCustom: false 
    },
    { 
      id: 'task', 
      label: t('task'), 
      isCustom: false 
    }
  ];
  
  const allCategories = [...systemCategories, ...userCategories];

  const handleAddCategory = async (categoryData) => {
    if (onAddCategory) {
      await onAddCategory(categoryData);
    }
  };

  const handleDeleteClick = (e, categoryId) => {
    e.stopPropagation();
    setConfirmDeleteId(categoryId);
  };

  const confirmDelete = () => {
    if (onDeleteCategory && confirmDeleteId) {
      onDeleteCategory(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const cancelDelete = () => {
    setConfirmDeleteId(null);
  };

  return (
    <div className="category-filter-container">
      <div className="category-filter-header">
        <h4>{t('eventCategories')}</h4>
        <button 
          className="add-category-btn"
          onClick={() => setIsModalOpen(true)}
          title={t('addNewCategory')}
        >
          +
        </button>
      </div>
      
      {allCategories.map(category => {
        const isChecked = selectedCategories[category.id] || false;
        const isSystem = !category.isCustom;
        const isCustomCategory = category.isCustom;

        return (
          <div 
            key={category.id || category._id} 
            className="category-filter-item"
            onClick={() => onCategoryToggle(category.id)}
            style={category.color ? { 
              borderLeft: `4px solid ${category.color}`,
              paddingLeft: '12px'
            } : {}}
          >
            <input
              type="checkbox"
              checked={isChecked}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onCategoryToggle(category.id)}
              disabled={isSystem}
            />
            <span className="category-label">
              {category.icon && <span className="category-icon">{category.icon}</span>}
              {category.label || category.name}
              {isCustomCategory && (
                <span className="custom-badge">{t('custom')}</span>
              )}
            </span>
            
            {isCustomCategory && onDeleteCategory && (
              <button 
                className="delete-category-btn"
                onClick={(e) => handleDeleteClick(e, category.id || category._id)}
                title={t('deleteCategory')}
              >
                🗑️
              </button>
            )}
          </div>
        );
      })}

      {confirmDeleteId && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal">
            <p>{t('deleteCategoryConfirm')}</p>
            <div className="delete-confirm-actions">
              <button onClick={cancelDelete} className="btn-cancel">{t('cancel')}</button>
              <button onClick={confirmDelete} className="btn-delete">{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddCategory}
      />
    </div>
  );
};

export default CategoryFilter;