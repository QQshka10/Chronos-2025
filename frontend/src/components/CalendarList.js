import React from 'react';
import '../css/CalendarList.css';

const CalendarList = ({ 
  calendars, 
  selectedCalendars, 
  onCalendarToggle, 
  onSettingsClick, 
  onDeleteClick 
}) => {
  return (
    <div className="calendar-list-container">
      <h4>My calendars</h4>
      {calendars.map(calendar => {
        const calendarId = calendar.id || calendar._id || ''; 
        
        const isChecked = selectedCalendars[calendarId] || false;
        const isSystemCalendar = calendar.isDefault || calendarId === 'cal-holidays' || calendar.name === 'My calendar';

        return (
          <div 
            key={calendarId || Math.random()} 
            className="calendar-list-item" 
           onClick={() => !isSystemCalendar && onCalendarToggle(calendarId)}
            style={{ cursor: isSystemCalendar ? 'default' : 'pointer' }}          
            >
            <input
              type="checkbox"
              checked={isChecked}
              onClick={(e) => e.stopPropagation()} 
              disabled={isSystemCalendar} 
              onChange={() => !isSystemCalendar && onCalendarToggle(calendarId)}
            />
            
            <span 
              className="calendar-color-swatch"
              style={{ backgroundColor: calendar.color }}
            ></span>
            
            <span className="calendar-name">
              {calendar.name} {calendar.isDefault && "(Default)"}
            </span>
            
            <div className="calendar-list-actions">
               {calendarId !== 'cal-holidays' && (
                  <button 
                    title="Settings"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSettingsClick(calendar);
                    }}
                  >
                    ⚙️
                  </button>
               )}

               {!isSystemCalendar && (
                  <button 
                    title="Delete"
                    className="btn-delete"
                    onClick={(e) => {
                      e.stopPropagation(); 
                      onDeleteClick(calendarId, calendar.name);
                    }}
                  >
                    🗑️
                  </button>
               )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CalendarList;