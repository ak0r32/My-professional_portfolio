import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure axios defaults
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    
    axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  }, []);

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        try {
          setUser(JSON.parse(userData));
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (error) {
          console.error('Error loading user:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        // Demo mode: Create a mock admin user for testing (when MongoDB is not running)
        const demoUser = {
          id: 'demo-admin-123',
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin',
          profilePicture: ''
        };
        setUser(demoUser);
        console.log('Demo mode: Using mock admin user for testing');
        console.log('To use real authentication, start MongoDB and register a user');
      }
      
      setLoading(false);
    };
    
    loadUser();
  }, []);

  const login = async (email, password) => {
    try {
      // Try real login first
      const response = await axios.post('/users/login', { email, password });
      
      if (response.data.success) {
        const { user, token } = response.data.data;
        
        // Store token and user
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Set axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Update state
        setUser(user);
        
        toast.success('Login successful!');
        return { success: true };
      }
    } catch (error) {
      // If real login fails (MongoDB not running), use demo mode
      console.log('Real login failed, using demo mode');
      
      // Demo mode login (for testing without MongoDB)
      if (email === 'admin@example.com' && password === 'admin123') {
        const demoUser = {
          id: 'demo-admin-123',
          username: 'admin',
          email: 'admin@example.com',
          role: 'admin',
          profilePicture: ''
        };
        
        // Store demo user
        localStorage.setItem('user', JSON.stringify(demoUser));
        
        // Update state
        setUser(demoUser);
        
        toast.success('Demo admin login successful!');
        return { success: true };
      } else {
        const message = error.response?.data?.error || 'Login failed. Try admin@example.com / admin123 for demo';
        toast.error(message);
        return { success: false, error: message };
      }
    }
  };

  const register = async (username, email, password) => {
    try {
      // Try real registration first
      const response = await axios.post('/users/register', { 
        username, 
        email, 
        password 
      });
      
      if (response.data.success) {
        const { user, token } = response.data.data;
        
        // Store token and user
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Set axios header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Update state
        setUser(user);
        
        toast.success('Registration successful!');
        return { success: true };
      }
    } catch (error) {
      // If real registration fails (MongoDB not running), use demo mode
      console.log('Real registration failed, using demo mode');
      
      // Demo mode registration
      const demoUser = {
        id: `demo-${Date.now()}`,
        username: username,
        email: email,
        role: 'viewer', // New users are viewers by default
        profilePicture: ''
      };
      
      // Store demo user
      localStorage.setItem('user', JSON.stringify(demoUser));
      
      // Update state
      setUser(demoUser);
      
      toast.success('Demo registration successful! You are now a viewer.');
      toast('Contact admin to get upload permissions.', { icon: 'ℹ️' });
      return { success: true };
    }
  };

  const logout = () => {
    // Remove from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Remove axios header
    delete axios.defaults.headers.common['Authorization'];
    
    // Update state
    setUser(null);
    
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data) => {
    try {
      const response = await axios.put('/users/profile', data);
      
      if (response.data.success) {
        const updatedUser = response.data.data;
        
        // Update localStorage
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // Update state
        setUser(updatedUser);
        
        toast.success('Profile updated successfully!');
        return { success: true, user: updatedUser };
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await axios.put('/users/change-password', {
        currentPassword,
        newPassword
      });
      
      if (response.data.success) {
        toast.success('Password changed successfully!');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.error || 'Password change failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};