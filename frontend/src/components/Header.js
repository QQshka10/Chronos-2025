import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 
import '../css/Header.css'; 

const Header = ({ onToggleMobileMenu }) => {
  const { user, logout } = useAuth(); 
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        {/* Ліва частина: Бургер + Лого */}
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
        
        {/* Права частина: Кнопки авторизації */}
        <div className="auth-buttons">
          {user ? (
            // Якщо користувач авторизований
            <>
              <span className="user-name">
                {/* Безпечна перевірка: спочатку ім'я, потім email */}
                Привіт, {user.name || user.email || 'Користувач'}!
              </span>
              <button onClick={handleLogout} className="auth-btn btn-logout">
                Вийти
              </button>
            </>
          ) : (
            // Якщо користувач НЕ авторизований
            <>
              <Link to="/login" className="auth-btn btn-login">
                Увійти
              </Link>
              <Link to="/register" className="auth-btn btn-register">
                Реєстрація
              </Link>
            </>
          )}
        </div>
      </header>
    </>
  );
};

export default Header;