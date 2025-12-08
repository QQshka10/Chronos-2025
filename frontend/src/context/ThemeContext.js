import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from '../translations';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  const t = (key, params = {}) => {
    const keys = key.split('.');
    let value = translations[language];
    
    for (const k of keys) {
      if (value && value[k] !== undefined) {
        value = value[k];
      } else {
        console.warn(`Translation missing for key: ${key} in language: ${language}`);
        return key;
      }
    }
    
    if (typeof value === 'string') {
      return value.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param] !== undefined ? params[param] : match;
      });
    }
    
    return value;
  };

  const [holidayCountry, setHolidayCountry] = useState(() => {
    return localStorage.getItem('holidayCountry') || 'UA';
  });

  useEffect(() => {
    localStorage.setItem('holidayCountry', holidayCountry);
  }, [holidayCountry]);

  const changeHolidayCountry = (country) => {
    setHolidayCountry(country);
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      language,
      holidayCountry,         
      changeHolidayCountry,
      toggleTheme,
      changeLanguage,
      t  
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);