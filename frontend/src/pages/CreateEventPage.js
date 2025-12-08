
import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import EventForm from '../components/EventForm';
import moment from 'moment';

const CreateEventPage = () => {
  const navigate = useNavigate();
  
  const { calendars, onCreateEvent } = useOutletContext();

  const handleSubmit = async (eventData) => {
    await onCreateEvent(eventData);
    navigate('/');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <EventForm
        initialData={{ 
          start: new Date(), 
          end: moment().add(1, 'hour').toDate() 
        }}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/')}
        
        availableCalendars={calendars} 
      />
    </div>
  );
};

export default CreateEventPage;