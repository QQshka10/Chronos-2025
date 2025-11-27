import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../css/CalendarPage.css'; 

import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import EventPreviewModal from '../components/EventPreviewModal';
import EventFormModal from '../components/EventFormModal';
import { useOutletContext } from 'react-router-dom';
import React, { useState, useMemo } from 'react';
import YearView from '../components/YearView'; 

moment.locale('en');

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [view, setView] = useState(Views.MONTH);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [modalState, setModalState] = useState({ 
    isOpen: false, 
    initialData: null ,
    mode: 'create'
  });

  const { selectedCalendars,
    calendars,
    selectedCategories, 
    allEvents,         
    onDateChange,    
    onCreateEvent,   
    onToggleTaskStatus,
    onDeleteEvent,
    onUpdateEvent, currentUserId } = useOutletContext();

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    
    const filteredByCalendar = allEvents.filter(event => 
      selectedCalendars?.[event.calendarId] === true
    );

    let filteredBySearch = filteredByCalendar;
    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      filteredBySearch = filteredByCalendar.filter(event => {
        const titleMatch = event.title.toLowerCase().includes(lowerCaseQuery);
        const descMatch = event.description ? event.description.toLowerCase().includes(lowerCaseQuery) : false;
        return titleMatch || descMatch;
      });
    }

    return filteredBySearch.filter(event => {
      if (!event.category || event.category === 'holiday') { 
        return true;
      }
      return selectedCategories?.[event.category] === true;
    });

  }, [allEvents, selectedCalendars, searchQuery, selectedCategories]);

  const currentYear = date.getFullYear(); 
  const isHolidaysSelected = selectedCalendars['cal-holidays'];

  const calendarColorMap = useMemo(() => {
    if (!calendars) return {}; 

    return calendars.reduce((acc, cal) => {
      acc[cal.id] = cal.color;
      return acc;
    }, {});
  }, [calendars]);

  const handleEventDeleteWrapper = async (eventId) => {
    await onDeleteEvent(eventId);
    setModalState({ isOpen: false, initialData: null, mode: 'create' });
  };

  const eventPropGetter = (event, start, end, isSelected) => {
    const backgroundColor = calendarColorMap[event.calendarId];
    
    let style = {
      backgroundColor: backgroundColor, 
      borderRadius: '4px', // Slightly adjusted for design
      opacity: 0.9,
      color: 'white', 
      border: 'none',
    };

    if (event.category === 'task' && event.isDone) {
        style.backgroundColor = '#64748b'; // Slate-500 для выполненных задач (подходит под темную тему)
        style.textDecoration = 'line-through'; 
        style.opacity = 0.6; 
    }

    if (isSelected) {
      style.opacity = 1;
      style.boxShadow = '0 0 0 2px #fff, 0 0 0 4px #4f46e5'; // Indigo ring effect
      style.zIndex = 10;
    }

    return {
      style: style
    };
  };

  const handleDateChange = (newDate) => {
    setDate(newDate);    
    onDateChange(newDate);
  };

  const handleViewChange = (newView) => {
    setView(newView);
  };

  const handleSelectSlot = (slotInfo) => {
    let { start, end } = slotInfo;
    if (moment(start).isSame(end, 'minute')) {
      end = moment(start).add(1, 'hour').toDate();
    }
    setModalState({
      isOpen: true,
      initialData: { start, end },
      mode: 'create'
    });
  };

  const handleEditEvent = () => {
    const eventToEdit = selectedEvent; 
    setSelectedEvent(null);
    setModalState({
      isOpen: true,
      initialData: eventToEdit, 
      mode: 'edit'
    });
  } ;

  const handleUpdateEvent = (updatedFormData) => {
    onUpdateEvent(updatedFormData, modalState.initialData.id);
    setModalState({ isOpen: false, initialData: null, mode: 'create' });
  };

  const navigateBack = () => {
    let unit = 'month';
    if (view === Views.WEEK) unit = 'week';
    if (view === Views.DAY) unit = 'day';
    if (view === 'year') unit = 'year'; 

    const newDate = moment(date).subtract(1, unit).toDate();
    handleDateChange(newDate);
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  const navigateForward = () => {
    let unit = 'month';
    if (view === Views.WEEK) unit = 'week';
    if (view === Views.DAY) unit = 'day';
    if (view === 'year') unit = 'year'; 

    const newDate = moment(date).add(1, unit).toDate();
    handleDateChange(newDate);
  };

  const navigateToday = () => {
    handleDateChange(new Date());
  };

  const handleCreateEvent = (eventData) => {
    onCreateEvent(eventData); 
    setModalState({ isOpen: false, initialData: null });
  };

  const formatToolbarTitle = () => {
    if (view === 'year') {
        return moment(date).format('YYYY');
    }
    if (view === Views.MONTH) {
      return moment(date).format('MMMM YYYY');
    }
    if (view === Views.WEEK) {
      const start = moment(date).startOf('week').format('D MMMM');
      const end = moment(date).endOf('week').format('D MMMM YYYY');
      return `${start} - ${end}`; 
    }
    if (view === Views.DAY) {
      return moment(date).format('D MMMM YYYY');
    }
  };

  return (
    <div className="calendar-page-container">
      {/* Обертка "Карточка" для темного фона и границ */}
      <div className="calendar-card">
        
        {/* Тулбар с классами вместо inline-styles */}
        <div className="custom-toolbar">
          
          {/* Группа навигации (Prev/Today/Next) */}
          <div className="nav-group">
            <button className="nav-btn" onClick={navigateBack}>&lt; Prev</button>
            <button className="nav-btn" onClick={navigateToday}>Today</button>
            <button className="nav-btn" onClick={navigateForward}>Next &gt;</button>
          </div>

          {/* Заголовок */}
          <div>
            <h3 className="calendar-title">{formatToolbarTitle()}</h3>
          </div>

          {/* Поиск */}
          <input
            type="search"
            className="search-input"
            placeholder="Пошук за назвою чи описом..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {/* Переключатель видов */}
          <div className="view-switcher">
            <button 
               onClick={() => handleViewChange('year')}
               className={`view-btn ${view === 'year' ? 'active' : ''}`}
            >
               Year
            </button>
            <button 
              onClick={() => handleViewChange(Views.MONTH)}
              className={`view-btn ${view === Views.MONTH ? 'active' : ''}`}
            >
              Month
            </button>
            <button 
              onClick={() => handleViewChange(Views.WEEK)}
              className={`view-btn ${view === Views.WEEK ? 'active' : ''}`}
            >
              Week
            </button>
            <button 
              onClick={() => handleViewChange(Views.DAY)}
              className={`view-btn ${view === Views.DAY ? 'active' : ''}`}
            >
              Day
            </button>
          </div>
        </div>

        {selectedEvent && (
          <EventPreviewModal 
            event={selectedEvent} 
            onClose={() => setSelectedEvent(null)} 
            onEdit={handleEditEvent}
            onToggleStatus={onToggleTaskStatus}
          />
        )}

        {/* Контейнер календаря */}
        <div className="calendar-wrapper"> 
          <Calendar
            localizer={localizer}     
            startAccessor="start" 
            endAccessor="end"       
            titleAccessor="title"   
            toolbar={false} 
            view={view}      
            onView={setView}
            date={date}
            onSelectEvent={handleSelectEvent}
            showWeekNumbers={true}
            selectable={true}
            onSelectSlot={handleSelectSlot}
            events={filteredEvents}
            eventPropGetter={eventPropGetter}
            onNavigate={handleDateChange}
            style={{ height: '100%' }}
            views={{
              month: true,
              week: true,
              day: true,
              year: YearView 
            }}
          />
        </div>

        <EventFormModal
            isOpen={modalState.isOpen}
            initialData={modalState.initialData}
            onClose={() => setModalState({ isOpen: false, initialData: null })}
            calendars={calendars}
            onDelete={handleEventDeleteWrapper}
            currentUserId={currentUserId}
            onSubmit={
              modalState.mode === 'edit' 
              ? handleUpdateEvent 
              : handleCreateEvent 
            }
          />
      </div>
    </div>
  );
};

export default CalendarPage;