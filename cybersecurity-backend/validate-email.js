// Simple validation script for email system
const http = require('http');

console.log('🔍 Validating Email System...\n');

// Test data
const testData = JSON.stringify({
  name: 'Test User',
  email: 'test@example.com',
  message: 'This is a test message to validate the email system is working properly with all security features.'
});

// Options for the request
const options = {
  hostname: 'localhost',
  port: 5007,
  path: '/api/contact/send',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(testData)
  }
};

console.log('1. Checking server health...');
http.get('http://localhost:5007/health', (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('✅ Server is running on port 5007');
      console.log('Health check:', JSON.parse(data).status);
      
      console.log('\n2. Testing contact form...');
      
      const req = http.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          console.log('Status Code:', res.statusCode);
          console.log('Response:', responseData);
          
          if (res.statusCode === 200) {
            console.log('\n✅ Contact form test PASSED!');
            console.log('\n📧 Email should have been sent to: kumaraniket59141@gmail.com');
            console.log('\nCheck:');
            console.log('1. Backend console for email sending logs');
            console.log('2. Your email inbox (or ethereal.email for testing)');
          } else {
            console.log('\n❌ Contact form test FAILED');
            const result = JSON.parse(responseData);
            console.log('Error:', result.error || 'Unknown error');
          }
        });
      });
      
      req.on('error', (error) => {
        console.log('❌ Request error:', error.message);
        console.log('\nMake sure:');
        console.log('1. Backend server is running (start-5007.bat)');
        console.log('2. Port 5007 is not blocked');
      });
      
      req.write(testData);
      req.end();
      
    } else {
      console.log('❌ Server health check failed');
      console.log('Status:', res.statusCode);
      console.log('\nStart the backend server:');
      console.log('cd cybersecurity-backend');
      console.log('start-5007.bat');
    }
  });
}).on('error', (error) => {
  console.log('❌ Cannot connect to server on port 5007');
  console.log('Error:', error.message);
  console.log('\nStart the backend server:');
  console.log('cd cybersecurity-backend');
  console.log('start-5007.bat');
});