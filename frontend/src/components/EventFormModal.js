import React from 'react';
import EventForm from './EventForm';
import { useTheme } from '../context/ThemeContext'; 
import '../css/EventFormModal.css';

const EventFormModal = ({ isOpen, onClose, onSubmit, initialData, calendars, onDelete, currentUserId }) => {
  const { t } = useTheme(); 

  const handleFormSubmit = (data) => {
    console.log('📦 EventFormModal received data:', data); 
    onSubmit(data);
  };

  if (!isOpen) return null;

  return (
    <div className="event-form-modal-overlay" onClick={onClose}>
      <div className="event-form-modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Хедер */}
        <div className="event-form-modal-header">
          <h2>
            {initialData?.id ? t('editEvent') : t('addEventTitle')}
          </h2>
          <button 
            className="event-form-modal-close"
            onClick={onClose}
          >
            &times;
          </button>
        </div>
        
        {/* Тіло з прокруткою */}
        <div className="event-form-modal-body"> 
          <EventForm
            initialData={initialData}
            onSubmit={handleFormSubmit}
            onCancel={onClose} 
            availableCalendars={calendars}
            onDelete={onDelete}
            currentUserId={currentUserId}
          />
        </div>
        
      </div>
    </div>
  );
};

export default EventFormModal;