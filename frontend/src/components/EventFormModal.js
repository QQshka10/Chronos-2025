import React from 'react';
import EventForm from './EventForm';

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundColor: 'rgba(0, 0, 0, 0.7)', // Трохи темніший фон
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
  backdropFilter: 'blur(2px)' // Розмиття фону
};

const modalContentStyle = {
  backgroundColor: '#0f172a', // slate-900 (Темний фон для модалки)
  color: '#e2e8f0', // Світлий текст
  padding: '20px',
  borderRadius: '12px',
  width: '600px', // Трохи ширше
  maxWidth: '95%',
  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  
  /* --- ВЛАСТИВОСТІ ДЛЯ ПРОКРУТКИ --- */
  maxHeight: '90vh',  /* Максимальна висота 90% екрану */
  display: 'flex',
  flexDirection: 'column',
};

const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  paddingBottom: '15px',
  marginBottom: '15px',
  flexShrink: 0, 
};

const modalBodyStyle = {
  overflowY: 'auto',  /* Прокрутка ТІЛЬКИ для тіла модалки */
  paddingRight: '5px', /* Відступ для скролбару */
};

const closeButtonStyle = {
  background: 'none',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  color: '#94a3b8',
  transition: 'color 0.2s',
};

const EventFormModal = ({ isOpen, onClose, onSubmit, initialData, calendars, onDelete, currentUserId }) => {
  if (!isOpen) return null;

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
        
        {/* Хедер (фіксований) */}
        <div style={modalHeaderStyle}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            {initialData?.id ? 'Edit event' : 'Add event'}
          </h2>
          <button 
            style={closeButtonStyle} 
            onClick={onClose}
            onMouseEnter={(e) => e.target.style.color = '#fff'}
            onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
          >
            &times;
          </button>
        </div>
        
        {/* Тіло з прокруткою */}
        <div style={modalBodyStyle}> 
          <EventForm
            initialData={initialData}
            onSubmit={onSubmit}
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