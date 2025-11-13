// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

// Загружаем переменные окружения
dotenv.config();

// Подключаемся к базе данных
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());


app.use('/api/auth', require('./routes/auth'));
app.use('/api/calendars', require('./routes/calendars'));
app.use('/api/events', require('./routes/events'));
app.use('/api/holidays', require('./routes/holidays'));

// Базовый маршрут для проверки работы сервера
app.get('/', (req, res) => {
  res.json({ 
    message: 'Chronos Backend API is running!',
    timestamp: new Date().toISOString()
  });
});

// Маршрут для проверки здоровья сервера
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  });
});

// Обработка несуществующих маршрутов - ИСПРАВЛЕННАЯ ВЕРСИЯ
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Обработка ошибок
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : {}
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});