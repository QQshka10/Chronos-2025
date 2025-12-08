import React from 'react';
import { useTheme } from '../context/ThemeContext';
import '../css/CalendarList.css';

const CalendarList = ({ 
  calendars, 
  selectedCalendars, 
  onCalendarToggle, 
  onSettingsClick, 
  onDeleteClick 
}) => {
  const { t } = useTheme();
  
  if (!calendars || calendars.length === 0) {
    return (
      <div className="calendar-list-container">
        <h4>{t('myCalendars')}</h4>
        <div className="no-calendars-message">
          {t('noCalendarsMessage')}
        </div>
      </div>
    );
  }

  return (
    <div className="calendar-list-container">
      <h4>{t('myCalendars')}</h4>
      {calendars.map(calendar => {
        const calendarId = calendar.id || calendar._id || '';
        console.log(calendar.description)
        const isChecked = selectedCalendars[calendarId] || false;
        const isHolidayCalendar = calendarId === 'cal-holidays' || calendar.isHoliday;
        const isMainCalendar = calendar.name === 'My Calendar' && 
                               calendar.description === 'Main calendar';

        return (
          <div 
            key={calendarId || Math.random()} 
            className="calendar-list-item" 
            onClick={() => onCalendarToggle(calendarId)}
            style={{ cursor: 'pointer' }}
          >
            <input
              type="checkbox"
              checked={isChecked}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onCalendarToggle(calendarId)}
            />
            
            <span 
              className="calendar-color-swatch"
              style={{ backgroundColor: calendar.color }}
            ></span>
            
            <span className="calendar-name">
              {calendar.name} {calendar.isDefault && `(${t('default')})`}
            </span>
            
            {!isMainCalendar && !isHolidayCalendar && (
              <div className="calendar-list-actions">
                <button 
                  title={t('settings')}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSettingsClick(calendar);
                  }}
                >
                  ⚙️
                </button>

                <button 
                  title={t('delete')}
                  className="btn-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteClick(calendarId, calendar.name);
                  }}
                >
                  🗑️
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CalendarList;