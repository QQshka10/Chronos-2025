import React, { useState, useEffect } from 'react';
import moment from 'moment';
import '../css/event-form.css'; 

const formatDateTimeLocal = (date) => {
  return moment(date).format('YYYY-MM-DDTHH:mm');
};

const EventForm = ({ initialData, onSubmit, onCancel, availableCalendars = [], onDelete, currentUserId }) => {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('arrangement');
  const [calendarId, setCalendarId] = useState(availableCalendars[0]?.id || '');
  const [inviteEmail, setInviteEmail] = useState('');
  const [location, setLocation] = useState('');
  
  const [eventColor, setEventColor] = useState('#3788d8');

  const [reminderValue, setReminderValue] = useState(15);
  const [reminderUnit, setReminderUnit] = useState('minutes');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setStart(formatDateTimeLocal(initialData.start));
      setEnd(formatDateTimeLocal(initialData.end));
      setCategory(initialData.category || 'arrangement');
      const calId = initialData.calendarId || (typeof initialData.calendar === 'object' ? initialData.calendar._id : initialData.calendar);
      setCalendarId(calId || availableCalendars[0]?.id || '');
      
      setDescription(initialData.description || '');
      setLocation(initialData.location || '');
      setEventColor(initialData.color || '#3788d8');
    } else {
      setLocation('');
      setEventColor('#3788d8');
    }
  }, [initialData, availableCalendars]);

  const handleReminderValueChange = (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val) || val < 0) val = 0;
    if (reminderUnit === 'minutes' && val > 59) val = 59;
    if (reminderUnit === 'hours' && val > 23) val = 23;
    if (reminderUnit === 'days' && val > 3) val = 3;
    setReminderValue(val);
  };

  const handleReminderUnitChange = (e) => {
    const newUnit = e.target.value;
    setReminderUnit(newUnit);
    if (newUnit === 'minutes' && reminderValue > 59) setReminderValue(59);
    if (newUnit === 'hours' && reminderValue > 23) setReminderValue(23);
    if (newUnit === 'days' && reminderValue > 3) setReminderValue(3);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const startDateObj = new Date(start);
    let endDateObj = new Date(end);

    if (category === 'task') {
        endDateObj = new Date(startDateObj.getTime() + 30 * 60000); 
    }

    let calculatedReminderTime = null;
    if (category === 'reminder') {
        const reminderTimeDate = new Date(startDateObj.getTime());
        if (reminderUnit === 'minutes') {
            reminderTimeDate.setMinutes(reminderTimeDate.getMinutes() - reminderValue);
        } else if (reminderUnit === 'hours') {
            reminderTimeDate.setHours(reminderTimeDate.getHours() - reminderValue);
        } else if (reminderUnit === 'days') {
            reminderTimeDate.setDate(reminderTimeDate.getDate() - reminderValue);
        }
        calculatedReminderTime = reminderTimeDate;
    }

    const eventData = {
      title,
      start: startDateObj,
      end: endDateObj, 
      description,
      category,
      calendarId,
      inviteEmail,
      location: category === 'arrangement' ? location : null,
      reminderTime: calculatedReminderTime,
      color: eventColor, 
    };
    
    onSubmit(eventData); 
  };

  const currentCalendar = availableCalendars.find(c => (c.id || c._id) === calendarId);
  const creatorId = initialData?.creator?._id || initialData?.creator;
  const ownerId = currentCalendar?.owner?._id || currentCalendar?.owner;

  const canDelete = initialData?.id && currentUserId && (
      creatorId === currentUserId || ownerId === currentUserId
  );

  return (
    <form onSubmit={handleSubmit} className="event-form-container">
      <div className="form-group">
        <label className="form-label" htmlFor="title">Title</label>
        <input 
          className="form-control" 
          type="text" 
          id="title" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          required 
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="start">Start</label>
        <input 
          className="form-control" 
          type="datetime-local" 
          id="start" 
          value={start} 
          onChange={(e) => setStart(e.target.value)} 
          required 
        />
      </div>

      {category !== 'task' && (
        <div className="form-group">
            <label className="form-label" htmlFor="end">End</label>
            <input 
              className="form-control" 
              type="datetime-local" 
              id="end" 
              value={end} 
              onChange={(e) => setEnd(e.target.value)} 
              required 
            />
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="description">Description</label>
        <textarea 
            className="form-control form-textarea"
            id="description" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
        />
      </div>
  
      {category === 'arrangement' && (
        <div className="form-group">
          <label className="form-label" htmlFor="location">Location</label>
          <input 
            className="form-control"
            type="text" 
            id="location" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Zoom, Office..."
          />
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="category">Category</label>
        <select 
          className="form-control" 
          id="category" 
          value={category} 
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="arrangement">Arrangement</option>
          <option value="reminder">Reminder</option>
          <option value="task">Task</option>
        </select>
      </div>

      {category === 'reminder' && (
        <div className="form-group">
            <label className="form-label">Remind before:</label>
            <div className="reminder-row">
                <input 
                    type="number" 
                    className="form-control flex-1" 
                    value={reminderValue} 
                    onChange={handleReminderValueChange}
                    min="1"
                    required
                />
                <select 
                    className="form-control flex-1" 
                    value={reminderUnit} 
                    onChange={handleReminderUnitChange}
                >
                    <option value="minutes">Minutes (max 59)</option>
                    <option value="hours">Hours (max 23)</option>
                    <option value="days">Days (max 3)</option>
                </select>
            </div>
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="calendar">Calendar</label>
        <select 
          className="form-control" 
          id="calendar" 
          value={calendarId} 
          onChange={(e) => setCalendarId(e.target.value)}
        >
          {availableCalendars.map(cal => (
            <option key={cal.id || cal._id} value={cal.id || cal._id}>
              {cal.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="invite">Invite (Email)</label>
        <input 
            className="form-control"
            type="email" 
            id="invite"
            placeholder="friend@example.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
        />
      </div>
      
      <div className="form-actions">
          <div>
              {canDelete && onDelete && (
                  <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={() => onDelete(initialData.id)}
                  >
                    Delete
                  </button>
              )}
          </div>

          <div>
              {onCancel && (
              <button type="button" onClick={onCancel} className="btn btn-secondary">
                  Cancel
              </button>
              )}
              <button type="submit" className="btn btn-primary">
                  {initialData?.id ? 'Save' : 'Create'}
              </button>
          </div>
      </div>
    </form>
  );
};

export default EventForm;