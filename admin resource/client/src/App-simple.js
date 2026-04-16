// Super simple test app
import React from 'react';

function AppSimple() {
  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#1e40af', fontSize: '2.5rem' }}>✅ Cybersecurity Resource Platform</h1>
      <p style={{ fontSize: '1.2rem', color: '#4b5563' }}>React is working correctly!</p>
      
      <div style={{ 
        backgroundColor: 'white', 
        padding: '30px', 
        marginTop: '30px',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ color: '#dc2626' }}>Current Status:</h2>
        <ul style={{ lineHeight: '2' }}>
          <li>✅ React is loading</li>
          <li>✅ Backend server: http://localhost:5000</li>
          <li>⚠️ Check browser console for errors (F12)</li>
          <li>⚠️ There might be missing imports</li>
        </ul>
        
        <button 
          onClick={() => window.location.reload()}
          style={{ 
            padding: '12px 24px', 
            backgroundColor: '#3b82f6', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            fontSize: '1rem',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          Reload Page
        </button>
      </div>
      
      <div style={{ 
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#fef3c7',
        borderRadius: '5px',
        border: '1px solid #f59e0b'
      }}>
        <h3>Debug Instructions:</h3>
        <ol style={{ lineHeight: '1.8' }}>
          <li>Press <strong>F12</strong> to open Developer Tools</li>
          <li>Go to <strong>Console</strong> tab</li>
          <li>Look for <strong style={{ color: 'red' }}>RED error messages</strong></li>
          <li>Click on errors to see details</li>
          <li>Refresh page with <strong>F5</strong> to see new errors</li>
        </ol>
      </div>
    </div>
  );
}

export default AppSimple;