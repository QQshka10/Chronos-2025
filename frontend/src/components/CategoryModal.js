import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import '../css/CategoryModal.css';

const CategoryModal = ({ isOpen, onClose, onSave, editingCategory = null }) => {
  const [name, setName] = useState(editingCategory?.name || '');
  const [color, setColor] = useState(editingCategory?.color || '#4f46e5');
  const [icon, setIcon] = useState(editingCategory?.icon || '');

  const { t } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    const categoryData = {
      name: name.trim(),
      color,
      icon: icon || null,
      ...(editingCategory && { id: editingCategory.id })
    };
    
    onSave(categoryData);
    setName('');
    setColor('#4f46e5');
    setIcon('');
    onClose();
  };

  const commonIcons = ['🎂', '💼', '🛒', '🏥', '🎉', '📚', '🏋️', '🎵', '🎬', '🍔', '✈️', '🎨', '⚽', '💻', '📞'];

  if (!isOpen) return null;

  return (
    <div className="category-modal-overlay" onClick={onClose}>
      <div className="category-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="category-modal-header">
          <h3>{editingCategory ? t('editCategory') : t('addNewCategory')}</h3>
          <button className="category-modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('categoryName')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('enterCategoryName')}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>{t('color')}</label>
            <div className="color-picker-group">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="color-input"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="color-text-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label>{t('iconOptional')}</label>
            <div className="icon-selection">
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder={t('searchForEmoji')}
                className="icon-input"
              />
              <div className="icon-suggestions">
                {commonIcons.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    className={`icon-option ${icon === emoji ? 'selected' : ''}`}
                    onClick={() => setIcon(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="category-modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn-save">
              {editingCategory ? t('update') : t('create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;