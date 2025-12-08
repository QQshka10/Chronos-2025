import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../css/CalendarPage.css'; 

import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import EventPreviewModal from '../components/EventPreviewModal';
import EventFormModal from '../components/EventFormModal';
import { useOutletContext } from 'react-router-dom';
import React, { useState, useMemo, useEffect } from 'react'; 
import YearView from '../components/YearView'; 
import { useTheme } from '../context/ThemeContext';
import 'moment/locale/uk';
const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [view, setView] = useState(Views.MONTH);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [modalState, setModalState] = useState({ 
    isOpen: false, 
    initialData: null,
    mode: 'create'
  });

  const { language, t } = useTheme();
  
  useEffect(() => {
    if (language === 'uk') {
      moment.locale('uk');
    } else {
      moment.locale('en');
    }
    
    if (window.moment) {
      window.moment.locale(language === 'uk' ? 'uk' : 'en');
    }
    
    setDate(new Date(date.getTime()));
  }, [language]);
  
  const { selectedCalendars,
    calendars,
    selectedCategories, 
    allEvents,         
    onDateChange,    
    onCreateEvent,   
    onToggleTaskStatus,
    onDeleteEvent,
    onUpdateEvent, 
    currentUserId,
    currentUserEmail,
    onCreateCalendar
  } = useOutletContext();

  const userEmail = currentUserEmail || JSON.parse(localStorage.getItem('user'))?.user?.email || '';

  const hasUserCalendars = calendars && calendars.some(cal => 
    !cal.isDefault && cal.id !== 'cal-holidays'
  );

  const filteredEvents = useMemo(() => {
    if (!allEvents) return [];
    
    let eventsToFilter = allEvents;

    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      eventsToFilter = eventsToFilter.filter(event => {
        const titleMatch = event.title.toLowerCase().includes(lowerCaseQuery);
        const descMatch = event.description ? event.description.toLowerCase().includes(lowerCaseQuery) : false;
        return titleMatch || descMatch;
      });
    }
    return eventsToFilter.filter(event => {
      
      const isCategoryMatch = !event.category || event.category === 'holiday' || selectedCategories?.[event.category] === true;
      
      if (!isCategoryMatch) return false; 

      const isCalendarSelected = selectedCalendars?.[event.calendarId] === true;

      const isInvited = event.invitedEmails && (
          event.invitedEmails.includes(userEmail) || 
          event.invitedEmails.includes(currentUserId)
      );
      return isCalendarSelected || isInvited;
    });

  }, [allEvents, selectedCalendars, searchQuery, selectedCategories, userEmail, currentUserId]);

  const isHolidaysSelected = selectedCalendars['cal-holidays'];

  const calendarColorMap = useMemo(() => {
    if (!calendars) return {}; 

    return calendars.reduce((acc, cal) => {
      acc[cal.id] = cal.color;
      return acc;
    }, {});
  }, [calendars]);

  if (!hasUserCalendars) {
    return (
      <div className="calendar-page-container">
        <div className="calendar-card">
          <div className="no-calendars-center">
            <div className="empty-state">
              <h2>{t('welcome')}</h2>
              <p>{t('welcomeDescription')}</p>
              <button 
                className="big-create-button"
                onClick={onCreateCalendar}
              >
                {t('createFirstCalendar')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleEventDeleteWrapper = async (eventId) => {
    await onDeleteEvent(eventId);
    setModalState({ isOpen: false, initialData: null, mode: 'create' });
  };

  const eventPropGetter = (event, start, end, isSelected) => {
    const backgroundColor = calendarColorMap[event.calendarId];
    
    let style = {
      backgroundColor: backgroundColor, 
      borderRadius: '4px',
      opacity: 0.9,
      color: 'white', 
      border: 'none',
    };

    if (event.category === 'task' && event.isDone) {
        style.backgroundColor = '#64748b';
        style.textDecoration = 'line-through'; 
        style.opacity = 0.6; 
    }

    if (isSelected) {
      style.opacity = 1;
      style.boxShadow = '0 0 0 2px #fff, 0 0 0 4px #4f46e5';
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
  };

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
      <div className="calendar-card">
        
        <div className="custom-toolbar">
          
          <div className="nav-group">
            <button className="nav-btn" onClick={navigateBack}>
              {t('prev')}
            </button>
            <button className="nav-btn" onClick={navigateToday}>
              {t('today')}
            </button>
            <button className="nav-btn" onClick={navigateForward}>
              {t('next')}
            </button>
          </div>

          <div>
            <h3 className="calendar-title">{formatToolbarTitle()}</h3>
          </div>

          <input
            type="search"
            className="search-input"
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="view-switcher">
            <button 
              onClick={() => handleViewChange('year')}
              className={`view-btn ${view === 'year' ? 'active' : ''}`}
            >
              {t('year')}
            </button>
            <button 
              onClick={() => handleViewChange(Views.MONTH)}
              className={`view-btn ${view === Views.MONTH ? 'active' : ''}`}
            >
              {t('month')}
            </button>
            <button 
              onClick={() => handleViewChange(Views.WEEK)}
              className={`view-btn ${view === Views.WEEK ? 'active' : ''}`}
            >
              {t('week')}
            </button>
            <button 
              onClick={() => handleViewChange(Views.DAY)}
              className={`view-btn ${view === Views.DAY ? 'active' : ''}`}
            >
              {t('day')}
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
            messages={{
              today: t('today'),
              previous: t('prev'),
              next: t('next'),
              month: t('month'),
              week: t('week'),
              day: t('day'),
              agenda: 'Agenda',
              date: 'Date',
              time: 'Time',
              event: 'Event',
              noEventsInRange: language === 'uk' ? 'Немає подій у цьому діапазоні' : 'No events in this range',
              showMore: total => `+${total} more`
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