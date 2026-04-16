// Super simple test app
import React from 'react';

function AppTest() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0' }}>
      <h1>✅ React is Working!</h1>
      <p>If you see this, React is loading correctly.</p>
      <p>The issue is in the main App.js or its imports.</p>
      <div style={{ backgroundColor: 'white', padding: '20px', marginTop: '20px' }}>
        <h2>Next Steps:</h2>
        <ol>
          <li>Check browser console (F12) for errors</li>
          <li>Look for "Failed to compile" messages</li>
          <li>Check if all dependencies are installed</li>
        </ol>
      </div>
    </div>
  );
}

export default AppTest;