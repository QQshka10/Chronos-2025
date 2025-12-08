import React from 'react';
import moment from 'moment';
import { useTheme } from '../context/ThemeContext'; 
import '../css/EventPreviewModal.css'; 

const EventPreviewModal = ({ event, onClose, onEdit, onToggleStatus }) => {
  const { t } = useTheme();
  
  if (!event) return null; 

  const format = 'D MMMM YYYY, HH:mm';
  const startTime = moment(event.start).format(format);
  const endTime = moment(event.end).format(format);

  return (
    <div className="event-preview-overlay" onClick={onClose}>
      <div className="event-preview-content" onClick={(e) => e.stopPropagation()}>
        
        <div className="event-preview-header">
          <h2>{event.title}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="event-info">
          
          {event.category === 'reminder' ? (
            <p><strong>{t('time')}:</strong> {startTime}</p>
          ) : (
            <>
              <p><strong>{t('start')}:</strong> {startTime}</p>
              <p><strong>{t('end')}:</strong> {endTime}</p>
            </>
          )}

          {event.category === 'arrangement' && event.location && (
            <p><strong>{t('location')}:</strong> {event.location}</p>
          )}

          {event.category === 'task' && (
            <p><strong>{t('status')}:</strong> {event.isDone ? t('complete') : t('inProgress')}</p>
          )}

          {event.description && (
            <p><strong>{t('description')}:</strong> {event.description}</p>
          )}
        </div>

        <div className="event-preview-footer">
          
          {event.category === 'task' && (
            <button
              onClick={() => onToggleStatus(event.id, event.isDone)}
              className={`btn ${event.isDone ? 'btn-revert' : 'btn-complete'}`}
            >
              {event.isDone ? t('inProgress') : t('complete')}
            </button>
          )}

          {!(event.category === 'task' && event.isDone) && (
            <button 
              onClick={onEdit}
              className="btn btn-edit"
            >
              {t('edit')}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default EventPreviewModal;