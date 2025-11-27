import React from 'react';
import moment from 'moment'; // Розкоментуйте у вашому проекті
import '../css/YearView.css'; // Розкоментуйте у вашому проекті

// Helpers (Заміна moment.js для Preview)
const getMonthName = (date) => date.toLocaleString('default', { month: 'long' });
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getStartDayOfWeek = (year, month) => {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Mon=0 ... Sun=6
};
const isSameDay = (d1, d2) => {
  if (!d1 || !d2) return false;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return date1.getDate() === date2.getDate() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear();
};

const YearView = ({ date, events, onView, onNavigate }) => {
  const year = date.getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => i);

  const hasEvents = (dayDate) => {
    return events.some(event => {
      // У проекті: return moment(event.start).isSame(dayDate, 'day');
      return isSameDay(event.start, dayDate);
    });
  };

  const handleMonthClick = (monthIndex) => {
    const newDate = new Date(year, monthIndex, 1);
    onNavigate(newDate); 
    onView('month');     
  };

  return (
    <>
      <div className="year-view">
        {months.map(monthIndex => {
          const daysInMonth = getDaysInMonth(year, monthIndex);
          const startDayOfWeek = getStartDayOfWeek(year, monthIndex);
          const monthDate = new Date(year, monthIndex, 1);

          // Розрахунок порожніх клітинок в кінці, щоб завжди було 42 клітинки (6 тижнів * 7 днів)
          // Це гарантує однакову висоту всіх місяців
          const totalCells = 42; 
          const filledCells = startDayOfWeek + daysInMonth;
          const emptyEndCells = totalCells - filledCells;

          return (
            <div key={monthIndex} className="year-month" onClick={() => handleMonthClick(monthIndex)}>
              <div className="year-month-title">
                {/* У проекті: {moment(new Date(year, monthIndex)).format('MMMM')} */}
                {getMonthName(monthDate)}
              </div>
              
              <div className="mini-calendar-grid">
                {/* Пусті клітинки на початку (зсув першого дня) */}
                {Array.from({ length: startDayOfWeek }).map((_, i) => (
                  <div key={`empty-start-${i}`} className="mini-day empty" />
                ))}

                {/* Дні місяця */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const currentDayDate = new Date(year, monthIndex, day);
                  
                  // У проекті: const isToday = moment().isSame(currentDayDate, 'day');
                  const isToday = isSameDay(new Date(), currentDayDate);
                  const dayHasEvent = hasEvents(currentDayDate);

                  return (
                    <div 
                      key={day} 
                      className={`mini-day ${isToday ? 'today' : ''} ${dayHasEvent ? 'has-event' : ''}`}
                    >
                      {day}
                    </div>
                  );
                })}

                {/* Пусті клітинки в кінці (для вирівнювання сітки) */}
                {Array.from({ length: emptyEndCells > 0 ? emptyEndCells : 0 }).map((_, i) => (
                  <div key={`empty-end-${i}`} className="mini-day empty" />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// React-Big-Calendar static methods
YearView.range = (date) => {
  const start = new Date(date.getFullYear(), 0, 1);
  const end = new Date(date.getFullYear(), 11, 31);
  return [start, end];
};

YearView.navigate = (date, action) => {
  const newDate = new Date(date);
  // У проекті використовувати moment().add/subtract
  if (action === 'PREV') newDate.setFullYear(date.getFullYear() - 1);
  if (action === 'NEXT') newDate.setFullYear(date.getFullYear() + 1);
  return newDate;
};

YearView.title = (date) => {
  return `${date.getFullYear()}`;
};

export default YearView;