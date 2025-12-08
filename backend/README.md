# Chronos Backend API Documentation

RESTful API backend for Chronos - a modern calendar application with events, calendars, categories, notifications, and holiday integration.

## 📋 Features

### Core Functionality
- **User Authentication** - JWT-based registration and login system
- **Calendar Management** - Personal, shared, and holiday calendars with custom colors
- **Event System** - Arrangements, reminders, and tasks with recurrence support
- **Category Organization** - Custom event categorization with colors and icons
- **Email Integration** - Event invitations and notifications via email
- **Holiday Integration** - National holidays for different countries via Calendarific API
- **Notification System** - Email and push notifications with background scanning

### Advanced Features
- **Recurring Events** - Weekly repeating events with custom schedules
- **Calendar Sharing** - Share calendars with other users (viewer/editor roles)
- **Event Invitations** - Invite users to events via email
- **Smart Filtering** - Filter events by date, calendar, category, and search text
- **Task Management** - Mark tasks as completed/incomplete
- **Real-time Updates** - Event updates and notification system

## 🏗️ Tech Stack

- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcryptjs
- **Email**: Nodemailer (Gmail integration)
- **External APIs**: Calendarific API for holidays
- **Validation**: Express-validator
- **Testing**: Jest + Supertest

## 🚀 Quick Start

### Prerequisites
- Node.js 16 or higher
- MongoDB instance (local or Atlas)
- Gmail account for email notifications (optional)

### Installation

1. **Clone and navigate to backend**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create `.env` file in backend directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/chronos
   JWT_SECRET=your_secure_jwt_secret_here
   PORT=5000
   NODE_ENV=development
   
   # Email configuration (Gmail recommended)
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   
   # Holiday API (get from https://calendarific.com)
   CALENDARIFIC_API_KEY=your_api_key_here
   ```

4. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Verify server is running**
   ```bash
   curl http://localhost:5000/health
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Calendars
- `GET /api/calendars` - Get all user calendars (owned and shared)
- `POST /api/calendars` - Create new calendar
- `PUT /api/calendars/:id` - Update calendar
- `DELETE /api/calendars/:id` - Delete calendar
- `POST /api/calendars/:id/share` - Share calendar with user
- `DELETE /api/calendars/:id/participants/:userId` - Remove participant

### Events
- `GET /api/events` - Get events with filters (date, calendar, category)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (with recurrence support)
- `POST /api/events/quick` - Create quick event (calendar click)
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `PATCH /api/events/:id/toggle-completion` - Toggle task completion
- `POST /api/events/:id/invite` - Send event invitations via email

### Categories
- `GET /api/categories` - Get all user categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category (soft delete)

### Holidays
- `GET /api/holidays` - Get holidays for country and year
- `POST /api/holidays/calendar` - Create holiday events in user's calendar
- `GET /api/holidays/calendar` - Get user's holiday calendar

### Notifications
- `GET /api/notifications` - Get user notifications
- `DELETE /api/notifications/:id` - Delete notification

## 🔧 Development

### Project Structure
```
backend/
├── config/           # Database configuration
├── controllers/      # Route controllers
├── middleware/       # Custom middleware
├── models/           # Mongoose models
├── routes/          # API route definitions
├── services/        # Business logic and external services
├── server.js        # Main application file
└── package.json
```

### Data Models

#### User Model
- `email` (unique, required)
- `password` (hashed)
- `name` (required)
- `createdAt`

#### Calendar Model
- `name` (required)
- `description`
- `color` (default: '#3788d8')
- `owner` (User reference)
- `isDefault` (boolean)
- `isHoliday` (boolean)
- `participants` (array of users with roles)

#### Event Model
- `title` (required)
- `description`
- `start`, `end` (dates, required)
- `type` ['arrangement', 'reminder', 'task']
- `calendar` (Calendar reference)
- `creator` (User reference)
- `invitedEmails` (array)
- `reminderTime` (for reminders)
- `isCompleted` (for tasks)
- `recurring` (for recurring events)

### Adding New Features

1. **Create model** in `models/` directory
2. **Add controller** in `controllers/` directory
3. **Define routes** in `routes/` directory
4. **Add validation** in `middleware/validation.js`
5. **Test endpoints** using Postman or cURL

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Test specific components:
```bash
# Run specific test file
npm test -- authController.test.js

# Run with coverage
npm test -- --coverage
```

## 📦 Deployment

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Environment Variables for Production
```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=production_secret_key
NODE_ENV=production
# Add Redis/other production services as needed
```

## 🚨 Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (no permission)
- `404` - Not Found
- `500` - Internal Server Error

## 📝 Examples

### Creating a Recurring Event
```json
POST /api/events
{
  "title": "Weekly Meeting",
  "start": "2024-12-20T10:00:00Z",
  "end": "2024-12-20T11:00:00Z",
  "type": "arrangement",
  "calendar": "calendar_id",
  "recurring": {
    "days": [1, 3, 5], // Monday, Wednesday, Friday
    "endDate": "2025-03-01"
  }
}
```

### Sharing a Calendar
```json
POST /api/calendars/:id/share
{
  "email": "collaborator@example.com",
  "role": "editor" // or "viewer"
}
```

## 🔄 Background Services

### Notification Scanner
Runs every 5 minutes to check for upcoming events and send reminders:
- Events starting in 15 minutes trigger notifications
- Daily event summaries at 8 AM
- Email notifications for event invitations

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add/update tests
5. Submit a pull request

## 🆘 Support

For issues and questions:
1. Check the existing issues
2. Review API documentation
3. Contact the development team

---

**API Base URL**: `http://localhost:5000/api`  
**Health Check**: `GET /health`  
**Live Documentation**: Available via Postman collection
