import { Link } from 'react-router-dom';
import React from 'react'; 
import CalendarList from './CalendarList';
import CategoryFilter from './CategoryFilter';
import { useTheme } from '../context/ThemeContext'; 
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
  onDeleteClick,
  userCategories = [],
  onAddCategory,
  onDeleteCategory
}) => {
  const { t } = useTheme();
  
  return (
    <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}> 

      <Link to="/create-event" style={{ textDecoration: 'none' }}>
        <button className="btn-add-event">
          {t('addEvent')}
        </button>
      </Link>
      
      <hr className="sidebar-divider" />
      
      <CalendarList 
        calendars={calendars}
        selectedCalendars={selectedCalendars}
        onCalendarToggle={onCalendarToggle}
        onSettingsClick={onSettingsClick}
        onDeleteClick={onDeleteClick}
      />
      
      <button 
        onClick={onCreateNew} 
        className="btn-new-calendar"
      >
        {t('newCalendar')} 
      </button>
      
      <CategoryFilter
        selectedCategories={selectedCategories}
        onCategoryToggle={onCategoryToggle}
        userCategories={userCategories}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
      />

    </aside>
  );
};

export default Sidebar;