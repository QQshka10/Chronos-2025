```markdown
# Chronos Backend API

## Quick Start
```bash
npm install
npm run dev
```
Server: http://localhost:5000

## Authentication

### Register
```http
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "123456",
  "name": "User Name"
}
```

### Login
```http
POST /api/auth/login
{
  "email": "user@example.com", 
  "password": "123456"
}
```

## Calendars

### Get Calendars
```http
GET /api/calendars
Authorization: Bearer <token>
```

### Create Calendar
```http
POST /api/calendars
Authorization: Bearer <token>
{
  "name": "Work Calendar",
  "color": "#ff0000"
}
```

### Share Calendar
```http
POST /api/calendars/:id/share
Authorization: Bearer <token>
{
  "email": "friend@example.com",
  "role": "viewer"
}
```

## Events

### Get Events
```http
GET /api/events?calendar=ID&type=arrangement
Authorization: Bearer <token>
```

### Create Event
```http
POST /api/events
Authorization: Bearer <token>
{
  "title": "Team Meeting",
  "start": "2024-12-20T10:00:00Z",
  "end": "2024-12-20T11:00:00Z", 
  "type": "arrangement",
  "calendar": "CALENDAR_ID"
}
```

## Holidays

### Get Holidays
```http
GET /api/holidays?country=UA&year=2025
Authorization: Bearer <token>
```

### Create Holiday Calendar
```http
POST /api/holidays/calendar  
Authorization: Bearer <token>
{
  "country": "UA",
  "year": 2025
}
```

## Environment
```bash
MONGODB_URI=mongodb://localhost:27017/chronos
JWT_SECRET=your_secret_key
PORT=5000
```
