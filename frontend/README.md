# Chronos Frontend Documentation

A modern React-based calendar application with multilingual support, dark/light themes, and comprehensive event management.

## 🌟 Features

### Core Calendar
- **Multiple Views**: Year, Month, Week, Day calendar views
- **Event Management**: Create, edit, delete events with drag-and-drop support
- **Calendar Types**: Personal, shared, and holiday calendars with custom colors
- **Recurring Events**: Weekly repeating events with custom schedules
- **Task Management**: Mark tasks as completed/incomplete with visual indicators

### User Experience
- **Multilingual Support**: English and Ukrainian interfaces
- **Theme System**: Dark/Light theme with automatic persistence
- **Responsive Design**: Mobile-friendly interface with sidebar toggle
- **Real-time Updates**: Live event updates and notifications
- **Search & Filter**: Filter events by calendar, category, date, and search text

### Advanced Features
- **Holiday Integration**: National holidays for multiple countries (UA, PL, DE, US, GB, FR)
- **Email Notifications**: Event invitations and reminders
- **Calendar Sharing**: Share calendars with other users (viewer/editor roles)
- **Custom Categories**: User-defined event categories with colors and icons
- **Notification System**: In-app notifications for upcoming events

## 🏗️ Technology Stack

- **Framework**: React 19 with React Router 7
- **Calendar**: react-big-calendar with moment.js localization
- **State Management**: React Context API
- **HTTP Client**: Axios with interceptors
- **Styling**: CSS modules with theme variables
- **Localization**: Custom translation system with Ukrainian/English support
- **Build Tool**: Create React App

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── CalendarList.js     # Sidebar calendar list
│   ├── EventForm.js        # Event creation/editing form
│   ├── EventFormModal.js   # Modal for event forms
│   ├── EventPreviewModal.js # Event details modal
│   ├── CategoryFilter.js   # Category filtering component
│   ├── Header.js          # Main header with theme/language controls
│   ├── Sidebar.js         # Navigation sidebar
│   └── NotificationsDropdown.js # Notification panel
├── context/               # React Context providers
│   ├── AuthContext.js    # Authentication state
│   └── ThemeContext.js   # Theme and language management
├── pages/                # Page components
│   ├── CalendarPage.js   # Main calendar view
│   ├── CreateEventPage.js # Event creation page
│   ├── LoginPage.js      # User login
│   └── RegisterPage.js   # User registration
├── services/             # API services
│   └── apiService.js    # Axios API configuration
├── layout/              # Layout components
│   └── Layout.js        # Main application layout
├── css/                # CSS modules
├── translations/       # Localization files
└── constants.js        # Application constants
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16 or higher
- Backend server running (see backend documentation)
- Modern web browser

### Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   Create `.env` file if needed (usually not required for local development)

4. **Start development server**
   ```bash
   npm start
   ```

5. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production
```bash
npm run build
```

## 🔧 Key Components

### Theme Context (`ThemeContext.js`)
Manages theme (dark/light) and language (English/Ukrainian) preferences with localStorage persistence.

```javascript
const { theme, toggleTheme, language, t } = useTheme();
// t() function provides translations: t('welcome') returns localized string
```

### Authentication Context (`AuthContext.js`)
Handles user authentication state with JWT token management.

```javascript
const { user, login, logout, isLoggedIn } = useAuth();
```

### API Service (`apiService.js`)
Axios-based service with automatic token injection for all authenticated requests.

```javascript
import { getEvents, createEvent, updateEvent } from '../services/apiService';

// Usage:
const events = await getEvents();
await createEvent(eventData);
```

## 📱 User Interface

### Main Layout
- **Header**: Logo, user authentication, theme/language switcher, notifications
- **Sidebar**: Calendar list, category filters, navigation
- **Main Content**: Calendar view with toolbar and search
- **Footer**: Copyright and links

### Calendar Views
1. **Year View**: Overview of entire year with event indicators
2. **Month View**: Traditional monthly calendar (default)
3. **Week View**: Detailed weekly schedule
4. **Day View**: Hourly breakdown of single day

### Event Management
- **Create Event**: Click empty slot or use "Create Event" button
- **Edit Event**: Click existing event → Edit button
- **Delete Event**: Event details modal → Delete button
- **Quick Actions**: Toggle task completion, share events

### Theme System
Themes are applied via CSS custom properties:
```css
[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --text-primary: #ffffff;
}

[data-theme="light"] {
  --bg-primary: #ffffff;
  --text-primary: #1a1a1a;
}
```

## 🔌 API Integration

### Endpoints Used
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/calendars` - Fetch user calendars
- `GET /api/events` - Fetch events with filtering
- `POST /api/events` - Create new event
- `GET /api/holidays` - Fetch holiday data
- `GET /api/categories` - Fetch user categories

### Request/Response Examples

**Login Request:**
```javascript
const response = await login({
  email: 'user@example.com',
  password: 'password123'
});
```

**Create Event Request:**
```javascript
const response = await createEvent({
  title: 'Meeting',
  start: '2024-12-20T10:00:00Z',
  end: '2024-12-20T11:00:00Z',
  type: 'arrangement',
  calendar: 'calendar_id'
});
```

## 🌍 Internationalization

### Supported Languages
- English (en) - Default
- Ukrainian (uk) - Full translation

### Adding New Language
1. Add translation object in `src/translations/index.js`
2. Add language option in `ThemeContext.js`
3. Update UI to support new language

### Usage in Components
```javascript
const { t } = useTheme();

return (
  <h1>{t('welcome')}</h1>
  <button>{t('save')}</button>
);
```

## 🎨 Styling System

### CSS Architecture
- Component-scoped CSS modules
- Theme variables for consistent theming
- Responsive design with mobile-first approach

### Custom Properties
```css
:root {
  --primary-color: #4f46e5;
  --secondary-color: #64748b;
  --success-color: #10b981;
  --danger-color: #ef4444;
  --border-radius: 8px;
}
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px (collapsible sidebar)
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px (full sidebar)

### Mobile Features
- Hamburger menu for sidebar
- Touch-friendly event interactions
- Optimized form inputs

## 🔔 Notifications System

### Features
- Real-time event reminders
- Email notifications for invitations
- In-app notification dropdown
- Background notification scanning

### Notification Types
1. **Event Reminders**: 15 minutes before event start
2. **Invitations**: When invited to events
3. **Daily Summary**: Upcoming events for the day

## 🧪 Development Guidelines

### Adding New Features
1. Create component in `components/` directory
2. Add CSS module if needed
3. Update translations for all supported languages
4. Add API methods in `apiService.js`
5. Test with both themes and languages

### Code Standards
- Use functional components with hooks
- Follow React best practices
- Use CSS modules for styling
- Add PropTypes or TypeScript types
- Include error handling for API calls

### Testing
```bash
# Run tests
npm test

# Build for production
npm run build
```

## 🚨 Common Issues & Solutions

### CORS Errors
Ensure backend is running on `http://localhost:5000` and CORS is configured.

### Authentication Issues
1. Clear localStorage: `localStorage.clear()`
2. Verify JWT token is being sent in headers
3. Check backend authentication endpoint

### Calendar Display Issues
1. Ensure events have proper `start` and `end` Date objects
2. Verify calendar colors are set correctly
3. Check that events are filtered properly

### Theme/Language Not Persisting
1. Check browser localStorage is enabled
2. Verify ThemeContext initialization
3. Clear cache and reload

## 📄 Environment Variables

Optional `.env` file in frontend directory:
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_DEFAULT_THEME=dark
REACT_APP_DEFAULT_LANGUAGE=en
```

## 📦 Deployment

### Build Process
```bash
npm run build
```

### Docker Deployment
```dockerfile
FROM nginx:alpine
COPY build/ /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
```

### Nginx Configuration
See `nginx.conf` for production-ready configuration.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with proper translations
4. Test with both themes and languages
5. Submit pull request

## 📝 License

MIT License - see LICENSE file for details.

## 🆘 Support

For issues:
1. Check browser console for errors
2. Verify backend is running
3. Clear browser cache and localStorage
4. Check network tab for API errors

---

**Frontend URL**: http://localhost:3000  
**Backend API**: http://localhost:5000/api  
**Default Login**: Register new account via /register page