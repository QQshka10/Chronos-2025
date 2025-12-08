import React, { useState } from 'react';
import '../css/WeekdaySelector.css';

const WeekdaySelector = ({ selectedDays = [], onChange, disabled = false }) => {
  const weekdays = [
    { id: 1, short: 'M', full: 'Monday', label: 'Пн' },
    { id: 2, short: 'T', full: 'Tuesday', label: 'Вт' },
    { id: 3, short: 'W', full: 'Wednesday', label: 'Ср' },
    { id: 4, short: 'T', full: 'Thursday', label: 'Чт' },
    { id: 5, short: 'F', full: 'Friday', label: 'Пт' },
    { id: 6, short: 'S', full: 'Saturday', label: 'Сб' },
    { id: 0, short: 'S', full: 'Sunday', label: 'Нд' }
  ];

  const toggleDay = (dayId) => {
    if (disabled) return;
    
    const newDays = selectedDays.includes(dayId)
      ? selectedDays.filter(id => id !== dayId)
      : [...selectedDays, dayId].sort((a, b) => a - b);
    
    onChange(newDays);
  };

  const selectAll = () => {
    if (disabled) return;
    onChange([0, 1, 2, 3, 4, 5, 6]);
  };

  const clearAll = () => {
    if (disabled) return;
    onChange([]);
  };

  return (
    <div className="weekday-selector">
      <div className="weekday-header">
        <label>Repeat on days:</label>
        <div className="weekday-actions">
          <button type="button" onClick={selectAll} className="action-btn">
            All
          </button>
          <button type="button" onClick={clearAll} className="action-btn">
            Clear
          </button>
        </div>
      </div>
      
      <div className="weekday-buttons">
        {weekdays.map(day => (
          <button
            key={day.id}
            type="button"
            className={`weekday-btn ${selectedDays.includes(day.id) ? 'selected' : ''}`}
            onClick={() => toggleDay(day.id)}
            disabled={disabled}
            title={day.full}
          >
            {day.label}
          </button>
        ))}
      </div>
      
      {selectedDays.length > 0 && (
        <div className="selected-days-info">
          Selected: {selectedDays.length} day{selectedDays.length !== 1 ? 's' : ''}
          {selectedDays.length === 7 && ' (Every day)'}
        </div>
      )}
    </div>
  );
};

export default WeekdaySelector;