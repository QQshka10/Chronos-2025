// src/pages/CreateEventPage.js

import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom'; // 👈 Додаємо useOutletContext
import EventForm from '../components/EventForm';
import moment from 'moment';

const CreateEventPage = () => {
  const navigate = useNavigate();
  
  // 1. Отримуємо дані та функції з Layout
  const { calendars, onCreateEvent } = useOutletContext();

  const handleSubmit = async (eventData) => {
    // 2. Викликаємо функцію з Layout (вона вже має всю логіку API)
    await onCreateEvent(eventData);
    // 3. Повертаємося на календар
    navigate('/');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <h2>Add Event</h2>
      <p>Fill out the form below to add an event to the calendar</p>
      
      <EventForm
        // Початкові дані (наприклад, найближча година)
        initialData={{ 
          start: new Date(), 
          end: moment().add(1, 'hour').toDate() 
        }}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/')}
        
        // 4. ВАЖЛИВО: Передаємо список календарів у форму
        availableCalendars={calendars} 
      />
    </div>
  );
};

export default CreateEventPage;