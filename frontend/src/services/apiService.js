import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use(
  (config) => {
    const userString = localStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// Calendars
export const getCalendars = () => api.get('/calendars');
export const createCalendar = (data) => api.post('/calendars', data);
export const updateCalendar = (id, data) => api.put(`/calendars/${id}`, data);
export const deleteCalendar = (id) => api.delete(`/calendars/${id}`);
export const shareCalendar = (id, email, role = 'viewer') => 
  api.post(`/calendars/${id}/share`, { email, role });

// Events
export const getEvents = (params) => api.get('/events', { params }); 
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);
export const sendEventInvites = (eventId, emails) => api.post(`/events/${eventId}/invite`, { emails });

// Categories
export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// Holidays
export const getHolidays = (country = 'UA', year = 2025) => 
  api.get('/holidays', { params: { country, year } });
export const createHolidayCalendar = (country, year) => 
  api.post('/holidays/calendar', { country, year });

// Notifications
export const getNotifications = (limit = 20) => 
  api.get('/notifications', { params: { limit } }); 

export const markNotificationAsRead = (notificationId) => 
  api.patch(`/notifications/${notificationId}/read`);

export const markAllNotificationsAsRead = () => 
  api.patch('/notifications/read-all');

export const deleteNotification = (notificationId) => 
  api.delete(`/notifications/${notificationId}`);

export default api;