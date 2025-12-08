import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './layout/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CalendarPage from './pages/CalendarPage';
import CreateEventPage from './pages/CreateEventPage';
import './App.css';

function ThemeEnforcer({ children }) {
  const location = useLocation();
  
  useEffect(() => {
    if (location.pathname === '/login' || location.pathname === '/register') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      const savedTheme = localStorage.getItem('theme') || 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, [location]);

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemeEnforcer>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<CalendarPage />} />
              <Route path="create-event" element={<CreateEventPage />} />
            </Route>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Routes>
        </ThemeEnforcer>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;