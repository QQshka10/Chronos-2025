import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/apiService';
import { useAuth } from '../context/AuthContext'; 
import '../css/RegisterPage.css';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login: authLogin } = useAuth(); 

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await register(formData);
      
      if (data.token) {
        authLogin(data); 
        navigate('/');  
      } else {
        navigate('/login');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <>
    <div className="register-page-container">
      <div className="register-card">
        <h2 className="register-title">Sign Up</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name:</label>
            <input 
              className="form-input"
              type="text" 
              name="name" 
              required 
              value={formData.name} 
              onChange={handleChange}
              placeholder="Your name"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email:</label>
            <input 
              className="form-input"
              type="email" 
              name="email" 
              required 
              value={formData.email} 
              onChange={handleChange}
              placeholder="name@example.com"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password:</label>
            <input 
              className="form-input"
              type="password" 
              name="password" 
              required 
              value={formData.password} 
              onChange={handleChange}
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="btn-submit">
            Sign Up
          </button>
        </form>
        
        <div className="login-link-container">
          <p>Already have an account? <Link to="/login">Log In</Link></p>
        </div>
      </div>
    </div>
    </>
  );
};

export default RegisterPage;