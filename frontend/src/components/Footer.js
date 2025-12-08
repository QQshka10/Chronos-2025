import React from 'react';
import '../css/Footer.css';

const Footer = () => {
  const handleRickRoll = (e) => {
    e.preventDefault();
    window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank');
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Chronos</h3>
          <p>Your personal time management assistant</p>
        </div>
        
        <div className="footer-section">
          <h4>Features</h4>
          <ul>
            <li onClick={handleRickRoll}>Event Calendar</li>
            <li onClick={handleRickRoll}>Task Management</li>
            <li onClick={handleRickRoll}>Reminders</li>
            <li onClick={handleRickRoll}>Team Collaboration</li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Support</h4>
          <ul>
            <li onClick={handleRickRoll}>Help Center</li>
            <li onClick={handleRickRoll}>Contact Us</li>
            <li onClick={handleRickRoll}>Privacy Policy</li>
            <li onClick={handleRickRoll}>Terms of Service</li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Connect</h4>
          <div className="social-links">
            <span onClick={handleRickRoll}>GitHub</span>
            <span onClick={handleRickRoll}>LinkedIn</span>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p onClick={handleRickRoll} style={{cursor: 'pointer'}}>
          &copy; 2025 Chronos. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;