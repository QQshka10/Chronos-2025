import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import { useTheme } from '../context/ThemeContext';
import '../css/Header.css'; 
import NotificationsDropdown from './NotificationsDropdown';


const Header = ({ onToggleMobileMenu }) => {
  const { user, logout } = useAuth(); 
  const { 
    theme, 
    toggleTheme, 
    language, 
    changeLanguage, 
    t, 
    holidayCountry,       
    changeHolidayCountry  
  } = useTheme();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        <div className="header-left">
          <button className="mobile-menu-toggle" onClick={onToggleMobileMenu}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          <Link to="/" className="logo">Chronos</Link>
        </div>
        
        <div className="auth-buttons">
          <NotificationsDropdown />
          
          <div className="settings-container">
            <button 
              className="settings-btn"
              onClick={() => setShowSettings(!showSettings)}
            >
              ⚙️
            </button>
            
            {showSettings && (
              <div className="settings-dropdown">
                <div className="settings-item">
                  <span>{t('theme')}</span>
                  <button 
                    className="theme-toggle"
                    onClick={toggleTheme}
                  >
                    {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
                  </button>
                </div>
                
                <div className="settings-item">
                  <span>{t('language')}</span>
                  <select 
                    value={language}
                    onChange={(e) => changeLanguage(e.target.value)}
                    className="language-select"
                  >
                    <option value="en">🇺🇸 English</option>
                    <option value="uk">🇺🇦 Українська</option>
                  </select>
                </div>
                <div className="settings-item">
                  <span>{t('holidayCountry')}</span>
                  <select 
                    value={holidayCountry}
                    onChange={(e) => changeHolidayCountry(e.target.value)}
                    className="language-select"
                  >
                    <option value="UA">🇺🇦</option>
                    <option value="PL">🇵🇱</option>
                    <option value="DE">🇩🇪</option>
                    <option value="US">🇺🇸</option>
                    <option value="GB">🇬🇧</option>
                    <option value="FR">🇫🇷</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {user ? (
            <>
              <span className="user-name">
                {t('hello', { name: user.name || user.email || 'User' })}
              </span>
              <button onClick={handleLogout} className="auth-btn btn-logout">
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="auth-btn btn-login">
                {t('login')}
              </Link>
              <Link to="/register" className="auth-btn btn-register">
                {t('register')}
              </Link>
            </>
          )}
        </div>
      </header>
    </>
  );
};

export default Header;