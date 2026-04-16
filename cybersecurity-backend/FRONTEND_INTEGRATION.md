# Frontend Integration Guide

This guide explains how to integrate the cybersecurity backend with your frontend application.

## Authentication Flow

### 1. Registration
```javascript
// Register a new user
const register = async (userData) => {
  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
    credentials: 'include', // Important for cookies
  });
  
  return await response.json();
};

// Usage
const result = await register({
  email: 'user@example.com',
  name: 'John Doe',
  password: 'SecurePass123!',
  role: 'MEMBER', // Optional
});
```

### 2. Login
```javascript
// Login user
const login = async (credentials) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
    credentials: 'include', // Important for cookies
  });
  
  return await response.json();
};

// Usage
const result = await login({
  email: 'user@example.com',
  password: 'SecurePass123!',
});
```

### 3. Logout
```javascript
// Logout user
const logout = async () => {
  const response = await fetch('http://localhost:5000/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  
  return await response.json();
};
```

### 4. Get Current User
```javascript
// Get current user profile
const getProfile = async () => {
  const response = await fetch('http://localhost:5000/api/auth/profile', {
    method: 'GET',
    credentials: 'include',
  });
  
  return await response.json();
};
```

## Resource Management

### 1. Upload Resource (Admin Only)
```javascript
// Upload a file
const uploadResource = async (file, resourceData) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', resourceData.title);
  formData.append('description', resourceData.description || '');
  formData.append('type', resourceData.type); // VIDEO, PDF, CHEATSHEET, IMAGE
  formData.append('category', resourceData.category);
  formData.append('tags', JSON.stringify(resourceData.tags || []));
  formData.append('isPublished', resourceData.isPublished || false);
  formData.append('isProtected', resourceData.isProtected || false);

  const response = await fetch('http://localhost:5000/api/resources', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  
  return await response.json();
};

// Usage
const fileInput = document.getElementById('file-input');
const file = fileInput.files[0];

const result = await uploadResource(file, {
  title: 'Linux Security Guide',
  description: 'Comprehensive guide to Linux security',
  type: 'PDF',
  category: 'Linux Security',
  tags: ['linux', 'security', 'guide'],
  isPublished: true,
  isProtected: false,
});
```

### 2. Get All Resources
```javascript
// Get resources with filters
const getResources = async (filters = {}) => {
  const queryParams = new URLSearchParams(filters).toString();
  const url = `http://localhost:5000/api/resources${queryParams ? '?' + queryParams : ''}`;
  
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include', // Optional for public resources
  });
  
  return await response.json();
};

// Usage examples
const allResources = await getResources();
const pdfResources = await getResources({ type: 'PDF', page: 1, limit: 10 });
const searchResults = await getResources({ search: 'linux', isPublished: true });
```

### 3. Download Resource
```javascript
// Download a resource
const downloadResource = async (resourceId) => {
  const response = await fetch(`http://localhost:5000/api/resources/${resourceId}/download`, {
    method: 'GET',
    credentials: 'include', // Required for protected resources
  });
  
  if (response.ok) {
    // Create download link
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resource.pdf'; // Set appropriate filename
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
  
  return response;
};
```

## Error Handling

### Standard Response Format
All API responses follow this format:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  },
  "error": null
}
```

```json
{
  "success": false,
  "message": "Operation failed",
  "data": null,
  "error": "Error details here"
}
```

### Error Handling Example
```javascript
const handleApiCall = async (apiFunction, ...args) => {
  try {
    const result = await apiFunction(...args);
    
    if (result.success) {
      // Handle success
      return result.data;
    } else {
      // Handle API error
      console.error('API Error:', result.error);
      throw new Error(result.message);
    }
  } catch (error) {
    // Handle network or other errors
    console.error('Network Error:', error);
    throw error;
  }
};

// Usage
try {
  const resources = await handleApiCall(getResources, { type: 'PDF' });
  console.log('Resources:', resources);
} catch (error) {
  console.error('Failed to get resources:', error);
}
```

## CORS Configuration

### Frontend Setup
Ensure your frontend is configured to send credentials:

```javascript
// Axios example
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true, // Important for cookies
});

// Fetch API example
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  credentials: 'include', // Important for cookies
  // ... other options
});
```

### Environment Variables
Create a `.env` file in your frontend project:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

## React Integration Example

### 1. Auth Context
```javascript
// AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/profile', {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser(data.data);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });
    
    const data = await response.json();
    
    if (data.success) {
      setUser(data.data.user);
    }
    
    return data;
  };

  const logout = async () => {
    await fetch('http://localhost:5000/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 2. Protected Route Component
```javascript
// ProtectedRoute.js
import { useAuth } from './AuthContext';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/" />;
  }

  return children;
};
```

### 3. Resource Upload Component
```javascript
// ResourceUpload.js
import { useState } from 'react';
import { useAuth } from './AuthContext';

const ResourceUpload = () => {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('PDF');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user || user.role !== 'ADMIN') {
      setMessage('Admin access required');
      return;
    }

    if (!file) {
      setMessage('Please select a file');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('type', type);
    formData.append('category', category);

    try {
      const response = await fetch('http://localhost:5000/api/resources', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('✅ File uploaded successfully!');
        // Reset form
        setFile(null);
        setTitle('');
        setCategory('');
        setType('PDF');
      } else {
        setMessage(`❌ ${data.error || 'Upload failed'}`);
      }
    } catch (error) {
      setMessage('❌ Network error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h2>Upload Resource</h2>
      {message && <div>{message}</div>}
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          accept=".pdf,.mp4,.jpg,.png"
        />
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="PDF">PDF</option>
          <option value="VIDEO">Video</option>
          <option value="IMAGE">Image</option>
          <option value="CHEATSHEET">Cheat Sheet</option>
        </select>
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />
        <button type="submit" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
};
```

## Testing the Integration

### 1. Test Authentication
```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","password":"TestPass123!"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123!"}' \
  -c cookies.txt

# Test profile (with cookies)
curl -X GET http://localhost:5000/api/auth/profile \
  -b cookies.txt
```

### 2. Test File Upload
```bash
# Test file upload (requires admin token)
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer <admin-token>" \
  -F "file=@test.pdf" \
  -F "title=Test PDF" \
  -F "type=PDF" \
  -F "category=Testing" \
  -b cookies.txt
```

## Common Issues & Solutions

### 1. CORS Errors
**Problem**: Browser blocks requests due to CORS policy.

**Solution**:
- Ensure `credentials: 'include'` in fetch requests
- Check CORS_ORIGIN in backend .env file
- Verify frontend URL is included in CORS_ORIGIN

### 2. Cookie Not Sent
**Problem**: Authentication fails because cookies aren't sent.

**Solution**:
- Use `credentials: 'include'` in all fetch requests
- Ensure backend sets cookies with proper domain/path
- Check browser settings for third-party cookies

### 3. File Upload Size Limit
**Problem**: File upload fails with size error.

**Solution**:
- Check file size (max 50MB)
- Update MAX_FILE_SIZE in backend .env if needed
- Compress files before upload

### 4. Authentication Token Expired
**Problem**: User gets logged out unexpectedly.

**Solution**:
- Implement token refresh mechanism
- Check ACCESS_TOKEN_EXPIRY in backend .env
- Handle 401 errors by redirecting to login

## Next Steps

1. **Implement Token Refresh**: Add automatic token refresh when access token expires
2. **Add File Progress**: Show upload progress for large files
3. **Implement Retry Logic**: Add retry for failed requests
4. **Add Caching**: Cache API responses for better performance
5. **Add Offline Support**: Store data locally for offline access

## Support

For integration issues:
1. Check browser console for errors
2. Verify backend is running on correct port
3. Check network tab for request/response details
4. Review backend logs for errors

---

**Happy Coding!** 🚀