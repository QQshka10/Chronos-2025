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
      // 1. Відправляємо запит на реєстрацію
      const { data } = await register(formData);
      
      // 2. Якщо бекенд відразу повертає токен при реєстрації:
      if (data.token) {
        authLogin(data); // Зберігаємо токен в контекст
        navigate('/');   // Перекидаємо на календар
      } else {
        // Якщо токена немає, перекидаємо на логін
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
        <h2 className="register-title">Реєстрація</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Ім'я:</label>
            <input 
              className="form-input"
              type="text" 
              name="name" 
              required 
              value={formData.name} 
              onChange={handleChange}
              placeholder="Ваше ім'я"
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
            <label className="form-label">Пароль:</label>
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
            Зареєструватися
          </button>
        </form>
        
        <div className="login-link-container">
          <p>Вже є акаунт? <Link to="/login">Увійти</Link></p>
        </div>
      </div>
    </div>
    </>
  );
};

export default RegisterPage;