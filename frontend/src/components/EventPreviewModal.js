import React from 'react';
import moment from 'moment';
import '../css/EventPreviewModal.css'; 

const EventPreviewModal = ({ event, onClose, onEdit, onToggleStatus }) => {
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
            <p><strong>Time:</strong> {startTime}</p>
          ) : (
            <>
              <p><strong>Start:</strong> {startTime}</p>
              <p><strong>End:</strong> {endTime}</p>
            </>
          )}

          {event.category === 'arrangement' && event.location && (
            <p><strong>Location:</strong> {event.location}</p>
          )}

          {event.category === 'task' && (
            <p><strong>Status:</strong> {event.isDone ? 'Complete' : 'In progress'}</p>
          )}

          {event.description && (
            <p><strong>Description:</strong> {event.description}</p>
          )}
        </div>

        <div className="event-preview-footer">
          
          {event.category === 'task' && (
            <button
              onClick={() => onToggleStatus(event.id, event.isDone)}
              className={`btn ${event.isDone ? 'btn-revert' : 'btn-complete'}`}
            >
              {event.isDone ? 'In progress' : 'Сomplete'}
            </button>
          )}

          {!(event.category === 'task' && event.isDone) && (
            <button 
              onClick={onEdit}
              className="btn btn-edit"
            >
              Edit
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default EventPreviewModal;