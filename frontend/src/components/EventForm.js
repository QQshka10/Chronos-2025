import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { useTheme } from '../context/ThemeContext';
import WeekdaySelector from './WeekdaySelector';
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
  const [recurringDays, setRecurringDays] = useState([]); 
  const [recurringEndDate, setRecurringEndDate] = useState(''); 
  
  const [eventColor, setEventColor] = useState('#3788d8');
  const [reminderValue, setReminderValue] = useState(15);
  const [reminderUnit, setReminderUnit] = useState('minutes');

  const { t } = useTheme();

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

      if (initialData.invitedEmails && initialData.invitedEmails.length > 0) {
        setInviteEmail(initialData.invitedEmails.join(', '));
      }      
      if (initialData.recurring && initialData.recurring.days) {
        setRecurringDays(initialData.recurring.days);
        if (initialData.recurring.endDate) {
          setRecurringEndDate(moment(initialData.recurring.endDate).format('YYYY-MM-DD'));
        }
      }
    } else {
      setLocation('');
      setEventColor('#3788d8');
      setRecurringDays([]);
      setRecurringEndDate('');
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
    console.log('🎯 FORM DATA:', {
      title,
      start,
      end,
      category,
      calendarId,
      recurringDays,
      recurringEndDate
    });

    const startDateObj = new Date(start);
    let endDateObj = new Date(end);

    const emailList = inviteEmail
      ? inviteEmail.split(',')
          .map(email => email.trim())
          .filter(email => email.length > 0)
      : [];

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
      type: category,  
      calendar: calendarId, 
      location: category === 'arrangement' ? location : null,
      reminderTime: calculatedReminderTime,
      invitedEmails: inviteEmail ? [inviteEmail] : [],
    };

    if (recurringDays.length > 0) {
      eventData.recurring = {
        days: recurringDays,
        endDate: recurringEndDate || null
      };
    } else {
      delete eventData.recurring;
    }
    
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
        <label className="form-label" htmlFor="title">{t('title')}</label>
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
        <label className="form-label" htmlFor="start">{t('start')}</label>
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
            <label className="form-label" htmlFor="end">{t('end')}</label>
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
        <label className="form-label" htmlFor="description">{t('description')}</label>
        <textarea 
            className="form-control form-textarea"
            id="description" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
        />
      </div>
  
      {category === 'arrangement' && (
        <div className="form-group">
          <label className="form-label" htmlFor="location">{t('location')}</label>
          <input 
            className="form-control"
            type="text" 
            id="location" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('locationPlaceholder')}
          />
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="category">{t('category')}</label>
        <select 
          className="form-control" 
          id="category" 
          value={category} 
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="arrangement">{t('arrangement')}</option>
          <option value="reminder">{t('reminder')}</option>
          <option value="task">{t('task')}</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Repeat Event</label>
        <WeekdaySelector 
          selectedDays={recurringDays}
          onChange={setRecurringDays}
        />
        
        {recurringDays.length > 0 && (
          <div className="recurring-end-date" style={{ marginTop: '1rem' }}>
            <label className="form-label" htmlFor="recurringEndDate">
              Repeat until (optional)
            </label>
            <input
              className="form-control"
              type="date"
              id="recurringEndDate"
              value={recurringEndDate}
              onChange={(e) => setRecurringEndDate(e.target.value)}
              min={start.split('T')[0]}
            />
            <small className="form-text" style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
              Leave empty to repeat for 1 month
            </small>
          </div>
        )}
      </div>

      {category === 'reminder' && (
        <div className="form-group">
            <label className="form-label">{t('remindBefore')}</label>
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
                    <option value="minutes">{t('max59')}</option>
                    <option value="hours">{t('max23')}</option>
                    <option value="days">{t('max3')}</option>
                </select>
            </div>
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="calendar">{t('calendar')}</label>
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
        <label className="form-label" htmlFor="invite">{t('inviteEmail')}</label>
        <input 
            className="form-control"
            type="text"
            id="invite"
            placeholder="user1@example.com, user2@example.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
        />
        <small style={{color: '#888', fontSize: '12px'}}></small>
      </div>
      
      <div className="form-actions">
          <div>
              {canDelete && onDelete && (
                  <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={() => onDelete(initialData.id)}
                  >
                    {t('delete')}
                  </button>
              )}
          </div>

          <div>
              {onCancel && (
              <button type="button" onClick={onCancel} className="btn btn-secondary">
                  {t('cancel')}
              </button>
              )}
              <button type="submit" className="btn btn-primary">
                  {initialData?.id ? t('save') : t('create')}
              </button>
          </div>
      </div>
    </form>
  );
};

export default EventForm;