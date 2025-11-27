import React, { useState, useEffect, useRef } from 'react'; // 👈 Додайте useRef
import { Outlet } from 'react-router-dom'; 
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import CalendarSettingsModal from '../components/CalendarSettingsModal';
import { CATEGORIES } from '../constants';
import '../css/Layout.css';

import { 
  getCalendars, createCalendar, updateCalendar, deleteCalendar,
  getEvents, createEvent, updateEvent, deleteEvent,
  shareCalendar, getHolidays, createHolidayCalendar
} from '../services/apiService';

const initializeCategories = () => {
  return Object.values(CATEGORIES).reduce((acc, cat) => {
    acc[cat.id] = true; 
    return acc;
  }, {});
};

const Layout = () => {
  const [calendars, setCalendars] = useState([]);
  const [selectedCalendars, setSelectedCalendars] = useState({}); 
  const [selectedCategories, setSelectedCategories] = useState(initializeCategories);
  
  const [events, setEvents] = useState([]); 
  const [holidayEvents, setHolidayEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date()); 
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, calendar: null });

  // 👇 ОТРИМУЄМО ID ПОТОЧНОГО КОРИСТУВАЧА
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        const user = JSON.parse(userStr);
        setCurrentUser(user.user || user); 
    }
  }, []);
  const currentUserId = currentUser?.id || currentUser?._id;

  // 👇 ЗАХИСТ ВІД ДУБЛЮВАННЯ (Ref не викликає ре-рендер)
  const isInitializingRef = useRef(false);

  // --- 1. ЗАВАНТАЖЕННЯ КАЛЕНДАРІВ ---
  useEffect(() => {
    const initCalendars = async () => {
      // Якщо вже ініціалізуємо, зупиняємось (захист від React Strict Mode)
      if (isInitializingRef.current) return;
      isInitializingRef.current = true;

      try {
        const response = await getCalendars();
        let data = response.data.data || response.data;
        
        let calendarList = Array.isArray(data) ? data : [];

        // 👇 ЛОГІКА АВТО-СТВОРЕННЯ (ПОВЕРНУЛИ НАЗАД)
        if (calendarList.length === 0) {
            console.log("Календарів немає. Створюємо головний...");
            try {
                const createResponse = await createCalendar({
                    name: "Мій календар",
                    description: "Основний календар",
                    color: "#3174ad",
                    isDefault: true // Пробуємо передати, навіть якщо бек не обробить
                });
                
                const newCalData = createResponse.data.data || createResponse.data;
                if (newCalData) {
                    // Додаємо створений календар у список
                    calendarList = [newCalData];
                }
            } catch (createError) {
                console.error("Не вдалося створити календар:", createError);
            }
        }

        // Нормалізація
        const formattedCalendars = calendarList.map(cal => ({
          ...cal,
          id: cal._id || cal.id
        }));

        setCalendars(formattedCalendars);
        
        // Вибираємо всі
        const initialSelected = formattedCalendars.reduce((acc, cal) => {
          if (cal.id) acc[cal.id] = true; 
          return acc;
        }, {});
        
        // Вмикаємо свята (важливо зробити це тут)
        initialSelected['cal-holidays'] = true;
        
        setSelectedCalendars(initialSelected);
      } catch (err) {
        console.error("Failed to fetch calendars", err);
      } finally {
        // Знімаємо блокування через невелику затримку
        setTimeout(() => { isInitializingRef.current = false; }, 1000);
      }
    };

    initCalendars();
  }, []);

  // --- 2. ЗАВАНТАЖЕННЯ ПОДІЙ ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getEvents();
        const responseBody = response.data;
        
        console.log("Events Response Raw:", responseBody); // Для перевірки в консолі

        // 👇 ВИПРАВЛЕННЯ: Шукаємо масив у полі 'events' або 'data'
        let eventsList = [];
        if (Array.isArray(responseBody)) {
            eventsList = responseBody;
        } else if (Array.isArray(responseBody.events)) {
            eventsList = responseBody.events; // 👈 Для вашого поточного бекенду
        } else if (Array.isArray(responseBody.data)) {
            eventsList = responseBody.data;
        }

        // Якщо не знайшли масив - виходимо
        if (!Array.isArray(eventsList)) {
             console.error("API did not return an array for events. Got:", responseBody);
             return;
        }
        
        const formattedEvents = eventsList.map(event => ({
          ...event,
          id: event._id || event.id,
          start: new Date(event.start),
          end: new Date(event.end),
          // Обробка calendarId
          calendarId: (event.calendar && typeof event.calendar === 'object') 
            ? (event.calendar._id || event.calendar.id)
            : (event.calendar || event.calendarId),
          // Обробка category
          category: event.type || event.category,
          // Обробка статусу
          isDone: event.isCompleted || false
        }));
        
        console.log("Formatted Events:", formattedEvents); // Перевірка оброблених даних
        setEvents(formattedEvents);
      } catch (err) {
        console.error("Failed to fetch events", err);
      }
    };
    fetchData();
  }, []); 

  // --- 3. ЗАВАНТАЖЕННЯ СВЯТ ---
  const currentYear = currentDate.getFullYear();
  // Перевіряємо наявність ключа, тільки якщо selectedCalendars вже заповнено
  const isHolidaysSelected = Object.keys(selectedCalendars).length > 0 ? selectedCalendars['cal-holidays'] : false;

  useEffect(() => {
    const fetchHolidaysData = async () => {
      try {
        const response = await getHolidays('UA', currentYear);
        let holidaysList = response.data.data || response.data;

        if (!Array.isArray(holidaysList) || holidaysList.length === 0) {
          try {
            await createHolidayCalendar('UA', currentYear);
            const retryResponse = await getHolidays('UA', currentYear);
            holidaysList = retryResponse.data.data || retryResponse.data || [];
          } catch (e) { console.error(e); }
        }

        if (!Array.isArray(holidaysList)) holidaysList = [];

        const formattedHolidays = holidaysList.map(holiday => ({
          id: holiday._id || `holiday-${holiday.date}`,
          title: holiday.name || holiday.localName,
          start: new Date(holiday.date),
          end: new Date(holiday.date),
          allDay: true,
          calendarId: 'cal-holidays',
          category: 'holiday'
        }));
        
        setHolidayEvents(formattedHolidays);
      } catch (err) {
        setHolidayEvents([]); 
      }
    };

    // Запускаємо, тільки якщо прапорець увімкнено (або за замовчуванням при старті)
    if (isHolidaysSelected) {
      fetchHolidaysData();
    } else {
      setHolidayEvents([]);
    }
  }, [isHolidaysSelected, currentYear]);


  // --- ОБРОБНИКИ ---
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleCategoryToggle = (categoryId) => {
    setSelectedCategories(prev => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };
  
  const handleCalendarToggle = (calendarId) => {
    setSelectedCalendars(prev => ({ ...prev, [calendarId]: !prev[calendarId] }));
  };

  const handleShareCalendar = async (calendarId, email, role = 'viewer') => {
    try {
      await shareCalendar(calendarId, email, role);
      alert(`Запрошення надіслано ${email}!`);
      handleCloseModal();
    } catch (error) {
      console.error("Share failed", error);
      alert("Failed to share");
    }
  };

  const handleSettingsClick = (cal) => setModalConfig({ isOpen: true, calendar: cal });
  const handleCreateNewCalendar = () => setModalConfig({ isOpen: true, calendar: null });
  const handleCloseModal = () => setModalConfig({ isOpen: false, calendar: null });

  const handleSaveCalendar = async (calendarData) => {
    try {
      if (calendarData.id) {
        const { data } = await updateCalendar(calendarData.id, calendarData);
        const updatedData = data.data || data;
        const updatedCal = { ...updatedData, id: updatedData._id || updatedData.id };
        setCalendars(prev => prev.map(cal => cal.id === calendarData.id ? updatedCal : cal));
      } else {
        const { data } = await createCalendar(calendarData);
        const createdData = data.data || data;
        const newCal = { ...createdData, id: createdData._id || createdData.id };
        setCalendars(prev => [...prev, newCal]);
        setSelectedCalendars(prev => ({ ...prev, [newCal.id]: true }));
      }
      handleCloseModal();
    } catch (error) {
      alert("Failed to save calendar");
    }
  };

  const handleDeleteCalendar = async (calendarId, calendarName) => {
    if (!window.confirm(`Delete "${calendarName}"?`)) return;
    try {
      await deleteCalendar(calendarId);
      setCalendars(prev => prev.filter(cal => cal.id !== calendarId));
      setEvents(prev => prev.filter(e => e.calendarId !== calendarId));
    } catch (error) {
      alert("Failed to delete");
    }
  };

  const handleCreateEvent = async (eventData) => {
    try {
      let finalStart = new Date(eventData.start);
      let finalEnd = new Date(eventData.end);
      if (finalEnd <= finalStart) finalEnd = new Date(finalStart.getTime() + 60000);

      const apiPayload = {
        title: eventData.title,
        start: finalStart,
        end: finalEnd,
        description: eventData.description,
        calendar: eventData.calendarId, 
        type: eventData.category,
        color: eventData.color,
        ...(eventData.location && { location: eventData.location }),
        ...(eventData.isDone !== undefined && { isCompleted: eventData.isDone }),
        ...(eventData.inviteEmail && { invitedEmails: [eventData.inviteEmail] })
      };

      const { data } = await createEvent(apiPayload);
      const responseData = data.data || data;

      const newEvent = {
        ...responseData,
        id: responseData._id || responseData.id,
        start: new Date(responseData.start),
        end: new Date(responseData.end),
        calendarId: responseData.calendar?._id || responseData.calendar || apiPayload.calendar,
        category: responseData.type || apiPayload.type,
        isDone: responseData.isCompleted || false,
        color: responseData.color
      };
      
      setEvents(prev => [...prev, newEvent]);
    } catch (error) {
      alert(`Failed: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleUpdateEvent = async (updatedFormData, eventId) => {
    try {
      let finalStart = new Date(updatedFormData.start);
      let finalEnd = new Date(updatedFormData.end);
      if (finalEnd <= finalStart) finalEnd = new Date(finalStart.getTime() + 60000);

      const apiPayload = {
        title: updatedFormData.title,
        start: finalStart,
        end: finalEnd,
        description: updatedFormData.description,
        calendar: updatedFormData.calendarId,
        type: updatedFormData.category,
        color: updatedFormData.color,
        ...(updatedFormData.location && { location: updatedFormData.location }),
        ...(updatedFormData.isDone !== undefined && { isCompleted: updatedFormData.isDone }),
      };

      const { data } = await updateEvent(eventId, apiPayload);
      const responseData = data.data || data;
      
      const updatedEvent = {
        ...responseData,
        id: responseData._id || responseData.id,
        start: new Date(responseData.start),
        end: new Date(responseData.end),
        calendarId: responseData.calendar?._id || responseData.calendar,
        category: responseData.type,
        isDone: responseData.isCompleted,
        color: responseData.color
      };

      setEvents(prev => prev.map(e => (e.id === eventId ? updatedEvent : e)));
    } catch (error) {
      alert("Failed to update");
    }
  };

  const handleToggleTaskStatus = async (eventId, currentStatus) => {
     const eventToUpdate = events.find(e => e.id === eventId);
     if (!eventToUpdate) return;
     await handleUpdateEvent({ ...eventToUpdate, isDone: !currentStatus }, eventId);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Delete event?")) return;
    try {
      await deleteEvent(eventId);
      setEvents(prev => prev.filter(e => e.id !== eventId));
    } catch (error) {
      alert("Failed to delete");
    }
  };

  const allEvents = [...events, ...holidayEvents];

  return (
    <div className="layout-container">
      <Header onToggleMobileMenu={toggleMobileMenu} />
      <div className="main-container">
        <Sidebar
          calendars={calendars}
          selectedCalendars={selectedCalendars}
          onCalendarToggle={handleCalendarToggle}
          onSettingsClick={handleSettingsClick}
          onCreateNew={handleCreateNewCalendar}
          selectedCategories={selectedCategories}
          onCategoryToggle={handleCategoryToggle}
          isMobileMenuOpen={isMobileMenuOpen}
          onDeleteClick={handleDeleteCalendar}
        />
        
        <main className="page-content">
          <Outlet context={{ 
            selectedCalendars, 
            calendars, 
            selectedCategories,
            allEvents,
            onToggleTaskStatus: handleToggleTaskStatus,
            onDateChange: setCurrentDate,
            onCreateEvent: handleCreateEvent,
            onUpdateEvent: handleUpdateEvent,
            onDeleteEvent: handleDeleteEvent,
            currentUserId
          }} />
        </main>
      </div>
      <CalendarSettingsModal 
        isOpen={modalConfig.isOpen}
        calendarToEdit={modalConfig.calendar}
        onClose={handleCloseModal}
        onSave={handleSaveCalendar}
        onShare={handleShareCalendar}
      />
    </div>
  );
};

export default Layout;