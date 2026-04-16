// Test script to check if backend is working
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5001,
  path: '/health',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', data);
    try {
      const jsonData = JSON.parse(data);
      console.log('Parsed JSON:', jsonData);
    } catch (e) {
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Request error:', error.message);
});

req.end();

// Also try the resources endpoint
console.log('\nTrying /api/resources endpoint...');
const req2 = http.request({
  hostname: 'localhost',
  port: 5001,
  path: '/api/resources',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
}, (res) => {
  console.log(`\nResources API Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Resources response length:', data.length, 'characters');
    try {
      const jsonData = JSON.parse(data);
      console.log('Resources count:', jsonData.resources?.length || 0);
    } catch (e) {
      console.log('Raw response (first 500 chars):', data.substring(0, 500));
    }
  });
});

req2.on('error', (error) => {
  console.error('Resources request error:', error.message);
});

req2.end();