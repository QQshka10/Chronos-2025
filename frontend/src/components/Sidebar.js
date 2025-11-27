import { Link } from 'react-router-dom';
import React from 'react'; 
import CalendarList from './CalendarList';
import CategoryFilter from './CategoryFilter';
import '../css/Sidebar.css';

const Sidebar = ({ 
  calendars, 
  selectedCalendars, 
  onCalendarToggle, 
  onSettingsClick,
  onCreateNew,
  selectedCategories,
  onCategoryToggle,
  isMobileMenuOpen,
  onDeleteClick
}) => {
return (
    <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}> 
      {/* Injecting styles for this preview environment */}

      <Link to="/create-event" style={{ textDecoration: 'none' }}>
        {/* Добавлен класс btn-add-event */}
        <button className="btn-add-event">
          Add event
        </button>
      </Link>
      
      {/* Добавлен класс sidebar-divider */}
      <hr className="sidebar-divider" />
      
      <CalendarList 
        calendars={calendars}
        selectedCalendars={selectedCalendars}
        onCalendarToggle={onCalendarToggle}
        onSettingsClick={onSettingsClick}
        onDeleteClick={onDeleteClick}
      />
      
      {/* Добавлен класс btn-new-calendar */}
      <button 
        onClick={onCreateNew} 
        className="btn-new-calendar"
      >
        + New calendar
      </button>
      
      <CategoryFilter
        selectedCategories={selectedCategories}
        onCategoryToggle={onCategoryToggle}
      />
    </aside>
  );
};

export default Sidebar;