
import axios from 'axios';

const api = axios.create({

  baseURL: 'http://localhost:5000/api',
});


api.interceptors.request.use(
  (config) => {
    const userString = localStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString); // 👈 1. Потрібно розпарсити рядок!
      if (user?.token) { // 👈 2. Потрібно взяти ключ 'token'
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

export const getCalendars = () => api.get('/calendars');
export const createCalendar = (data) => api.post('/calendars', data);
export const updateCalendar = (id, data) => api.put(`/calendars/${id}`, data);
export const deleteCalendar = (id) => api.delete(`/calendars/${id}`);

export const shareCalendar = (id, email, role = 'viewer') => 
  api.post(`/calendars/${id}/share`, { email, role });

export const getEvents = (params) => api.get('/events', { params }); 
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);


export const getHolidays = (country = 'UA', year = 2025) => 
  api.get('/holidays', { params: { country, year } });

export const createHolidayCalendar = (country, year) => 
  api.post('/holidays/calendar', { country, year });

export default api;