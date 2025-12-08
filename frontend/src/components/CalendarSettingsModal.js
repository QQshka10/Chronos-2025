import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import '../css/CalendarSettingsModal.css'; 

const CalendarSettingsModal = ({ isOpen, onClose, onSave, calendarToEdit, onShare }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#3174ad');
  const [inviteEmail, setInviteEmail] = useState('');
  const [canCreateEvents, setCanCreateEvents] = useState(false);

  const { t } = useTheme();
  const isEditMode = calendarToEdit != null;

  useEffect(() => {
    if (isOpen && isEditMode) {
      setName(calendarToEdit.name);
      setDescription(calendarToEdit.description || '');
      setColor(calendarToEdit.color || '#3174ad');
    } else if (isOpen && !isEditMode) {
      setName('');
      setDescription('');
      setColor('#3174ad');
    }
    setInviteEmail('');
    setCanCreateEvents(false);
  }, [isOpen, calendarToEdit, isEditMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const calendarData = {
      id: isEditMode ? calendarToEdit.id : null, 
      name,
      description,
      color,
    };
    onSave(calendarData); 
  };

  const handleInvite = () => {
    if (!inviteEmail) {
      alert(t('pleaseEnterEmail'));
      return;
    }
    const role = canCreateEvents ? 'editor' : 'viewer';
    onShare(calendarToEdit.id, inviteEmail, role);
    
    setInviteEmail(''); 
  };

  if (!isOpen) return null;

  return (
    <>
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        <div className="modal-header">
          <h2>{isEditMode ? t('editCalendar') : t('createCalendar')}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          
          <div className="modal-form-group">
            <label htmlFor="cal-name">{t('title')}</label>
            <input
              type="text"
              id="cal-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          <div className="modal-form-group">
            <label htmlFor="cal-desc">{t('description')}</label>
            <textarea
              id="cal-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          
          <div className="modal-form-group">
            <label>{t('color')}</label>
            <div className="color-picker">
              <input
                type="color"
                id="cal-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="#3174ad"
              />
            </div>
          </div>

          {isEditMode && (
            <div className="modal-sharing-section">
              <h3>{t('share')}</h3>
              <div className="share-input-group">
                <input
                  type="email"
                  placeholder={t('emailPlaceholder')}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={handleInvite}
                >
                  {t('invite')}
                </button>
              </div>
              
              <div className="checkbox-group">
                <input 
                  type="checkbox" 
                  id="canCreate"
                  checked={canCreateEvents}
                  onChange={(e) => setCanCreateEvents(e.target.checked)}
                />
                <label htmlFor="canCreate">
                  {t('allowCreateEvents')}
                </label>
              </div>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn-save">
              {isEditMode ? t('save') : t('create')}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  );
};

export default CalendarSettingsModal;