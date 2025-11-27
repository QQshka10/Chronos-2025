import React from 'react';
import { Routes, Route } from 'react-router-dom';

import CalendarPage from './pages/CalendarPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Layout from './layout/Layout';
import CreateEventPage from './pages/CreateEventPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/" element={<Layout />}>
        <Route index element={<CalendarPage />} />
        <Route path="create-event" element={<CreateEventPage />} />
      </Route>
      
    </Routes>
  );
}

export default App;