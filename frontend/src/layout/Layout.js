import React, { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import CalendarSettingsModal from '../components/CalendarSettingsModal';
import { CATEGORIES } from '../constants';
import '../css/Layout.css';
import { useTheme } from '../context/ThemeContext';

import { 
  getCalendars, createCalendar, updateCalendar, deleteCalendar,
  getEvents, createEvent, updateEvent, deleteEvent,
  shareCalendar, getHolidays, createHolidayCalendar,
  getCategories, createCategory, deleteCategory, sendEventInvites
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

  const [userCategories, setUserCategories] = useState([]);

  const { holidayCountry } = useTheme();
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        const user = JSON.parse(userStr);
        setCurrentUser(user.user || user); 
    }
  }, []);
  const currentUserId = currentUser?.id || currentUser?._id;

  const isInitializingRef = useRef(false);

  useEffect(() => {
    const initCalendars = async () => {
      if (isInitializingRef.current) return;
      isInitializingRef.current = true;

      try {
        const response = await getCalendars();
        let data = response.data.data || response.data;
        
        let calendarList = Array.isArray(data) ? data : [];

        if (calendarList.length === 0) {
            console.log("No calendars found. Creating main calendar...");
            try {
                const createResponse = await createCalendar({
                    name: "My Calendar",
                    description: "Main calendar",
                    color: "#3174ad",
                    isDefault: true
                });
                
                const newCalData = createResponse.data.data || createResponse.data;
                if (newCalData) {
                    calendarList = [newCalData];
                }
            } catch (createError) {
                console.error("Failed to create calendar:", createError);
            }
        }

        const formattedCalendars = calendarList.map(cal => ({
          ...cal,
          id: cal._id || cal.id
        }));

        setCalendars(formattedCalendars);
        
        const initialSelected = formattedCalendars.reduce((acc, cal) => {
          if (cal.id) acc[cal.id] = true; 
          return acc;
        }, {});
        
        initialSelected['cal-holidays'] = true;
        
        setSelectedCalendars(initialSelected);
      } catch (err) {
        console.error("Failed to fetch calendars", err);
      } finally {
        setTimeout(() => { isInitializingRef.current = false; }, 1000);
      }
    };

    initCalendars();
  }, []);

  useEffect(() => {
    const loadUserCategories = async () => {
      if (!currentUser) return;
      
      try {
        const response = await getCategories();
        const userCategoriesData = response.data.data || response.data || [];
        setUserCategories(userCategoriesData);
      } catch (err) {
        console.error('Failed to load user categories', err);
      }
    };
    
    loadUserCategories();
  }, [currentUser]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getEvents();
        const responseBody = response.data;
        
        console.log("Events Response Raw:", responseBody);

        let eventsList = [];
        if (Array.isArray(responseBody)) {
            eventsList = responseBody;
        } else if (Array.isArray(responseBody.events)) {
            eventsList = responseBody.events;
        } else if (Array.isArray(responseBody.data)) {
            eventsList = responseBody.data;
        }

        if (!Array.isArray(eventsList)) {
             console.error("API did not return an array for events. Got:", responseBody);
             return;
        }
        
        const formattedEvents = eventsList.map(event => ({
          ...event,
          id: event._id || event.id,
          start: new Date(event.start),
          end: new Date(event.end),
          calendarId: (event.calendar && typeof event.calendar === 'object') 
            ? (event.calendar._id || event.calendar.id)
            : (event.calendar || event.calendarId),
          category: event.type || event.category,
          isDone: event.isCompleted || false
        }));
        
        console.log("Formatted Events:", formattedEvents);
        setEvents(formattedEvents);
      } catch (err) {
        console.error("Failed to fetch events", err);
      }
    };
    fetchData();
  }, []); 

  const currentYear = currentDate.getFullYear();
  const isHolidaysSelected = Object.keys(selectedCalendars).length > 0 ? selectedCalendars['cal-holidays'] : false;

  useEffect(() => {
    const fetchHolidaysData = async () => {
      try {
        const response = await getHolidays(holidayCountry, currentYear);
        let holidaysList = response.data.data || response.data;

        if (!Array.isArray(holidaysList) || holidaysList.length === 0) {
          try {
            await createHolidayCalendar(holidayCountry, currentYear);
            const retryResponse = await getHolidays(holidayCountry, currentYear);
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

    if (isHolidaysSelected) {
      fetchHolidaysData();
    } else {
      setHolidayEvents([]);
    }
  }, [isHolidaysSelected, currentYear]);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleCategoryToggle = (categoryId) => {
    setSelectedCategories(prev => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };
  
  const handleCalendarToggle = (calendarId) => {
    setSelectedCalendars(prev => ({ ...prev, [calendarId]: !prev[calendarId] }));
  };

  const handleAddCategory = async (categoryData) => {
    try {
      const response = await createCategory(categoryData);
      const newCategory = response.data.data || response.data;
      setUserCategories(prev => [...prev, newCategory]);
    } catch (error) {
      console.error('Failed to create category', error);
      alert(error.response?.data?.message || 'Failed to create category');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Delete this category? Events will keep this category.')) {
      return;
    }
    
    try {
      await deleteCategory(categoryId);
      setUserCategories(prev => prev.filter(cat => cat.id !== categoryId));
    } catch (error) {
      console.error('Failed to delete category', error);
      alert(error.response?.data?.message || 'Failed to delete category');
    }
  };

  const handleShareCalendar = async (calendarId, email, role = 'viewer') => {
    try {
      await shareCalendar(calendarId, email, role);
      alert(`Invitation sent to ${email}!`);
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
        calendar: eventData.calendar, 
        type: eventData.type, 
        color: eventData.color,
        invitedEmails: eventData.invitedEmails || [],
        ...(eventData.location && { location: eventData.location }),
        ...(eventData.isDone !== undefined && { isCompleted: eventData.isDone }),
        ...(eventData.inviteEmail && { invitedEmails: [eventData.inviteEmail] })
      };

      if (eventData.recurring && eventData.recurring.days && eventData.recurring.days.length > 0) {
        apiPayload.recurring = {
          days: eventData.recurring.days,
          endDate: eventData.recurring.endDate || null
        };
      }      
      const { data } = await createEvent(apiPayload);
      const responseData = data.data || data;
      const newEventId = responseData._id || responseData.id;

      if (eventData.inviteEmail) {
          try {
              console.log(`Sending invite to ${eventData.inviteEmail} for event ${newEventId}...`);
              await sendEventInvites(newEventId, [eventData.inviteEmail]);
              alert(`Подію створено та запрошення надіслано на ${eventData.inviteEmail}!`);
          } catch (inviteError) {
              console.error("Failed to send invite:", inviteError);
              alert("Подію створено, але не вдалося надіслати email-запрошення.");
          }
      }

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
      console.error('Full error:', error.response?.data);
      alert(`Failed: ${error.response?.data?.message || error.message}`);
      if (error.response?.data?.errors) {
        console.log('Validation errors:', error.response.data.errors);
      }
    }
  };

  const handleUpdateEvent = async (updatedFormData, eventId) => {
    console.log('UPDATE EVENT - INPUT:', { 
      updatedFormData, 
      eventId,
      keys: Object.keys(updatedFormData)
    });
    
    try {
      let finalStart = new Date(updatedFormData.start);
      let finalEnd = new Date(updatedFormData.end);
      if (finalEnd <= finalStart) finalEnd = new Date(finalStart.getTime() + 60000);

      const isRecurringUpdate = updatedFormData.recurring && 
                                updatedFormData.recurring.days && 
                                updatedFormData.recurring.days.length > 0;

      const apiPayload = {
        title: updatedFormData.title,
        start: finalStart,
        end: finalEnd,
        description: updatedFormData.description || '',
        calendar: updatedFormData.calendar || updatedFormData.calendarId,
        type: updatedFormData.type || updatedFormData.category || 'arrangement',
        color: updatedFormData.color,
        ...(updatedFormData.location && { location: updatedFormData.location }),
        ...(updatedFormData.isDone !== undefined && { isCompleted: updatedFormData.isDone }),
        ...(updatedFormData.recurring && { recurring: updatedFormData.recurring }),
        updateAllRecurring: isRecurringUpdate
      };

      console.log('Sending update payload:', JSON.stringify(apiPayload, null, 2));

      const response = await updateEvent(eventId, apiPayload);
      console.log('Update response:', response.data);

      if (response.data.success) {
        try {
          const eventsResponse = await getEvents();
          const eventsList = eventsResponse.data.events || eventsResponse.data.data || eventsResponse.data;
          
          if (Array.isArray(eventsList)) {
            const formattedEvents = eventsList.map(event => ({
              ...event,
              id: event._id || event.id,
              start: new Date(event.start),
              end: new Date(event.end),
              calendarId: (event.calendar && typeof event.calendar === 'object') 
                ? (event.calendar._id || event.calendar.id)
                : (event.calendar || event.calendarId),
              category: event.type || event.category,
              isDone: event.isCompleted || false
            }));
            
            setEvents(formattedEvents);
            console.log('Calendar refreshed:', formattedEvents.length, 'events');
          }
        } catch (refreshError) {
          console.error('Refresh error:', refreshError);
        }
        
      }

      const responseData = response.data.data || response.data;
      
      const updatedEvent = {
        ...responseData,
        id: responseData._id || responseData.id,
        start: new Date(responseData.start),
        end: new Date(responseData.end),
        calendarId: responseData.calendar?._id || responseData.calendar,
        category: responseData.type || updatedFormData.category,
        isDone: responseData.isCompleted,
        color: responseData.color
      };

      console.log('Updated event object:', updatedEvent);

      setEvents(prev => prev.map(e => e.id === eventId ? updatedEvent : e));
      
      return { success: true };
    } catch (error) {
      console.error('Update error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      
      alert(`Failed to update: ${error.response?.data?.message || error.message}`);
      return { success: false, error };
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
          userCategories={userCategories}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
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
            currentUserId,
            onCreateCalendar: handleCreateNewCalendar,
            userCategories,
            onAddCategory: handleAddCategory
          }} />
        </main>
      </div>
      <Footer />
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