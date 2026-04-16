// Test the register endpoint
const http = require('http');

const newUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'TestPassword123!'
};

const options = {
  hostname: 'localhost',
  port: 5007,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
};

console.log('📝 Testing register endpoint...');
console.log(`Name: ${newUser.name}`);
console.log(`Email: ${newUser.email}`);
console.log('Password: ********');
console.log('');

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Status Message: ${res.statusMessage}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('\nResponse:');
    try {
      const jsonData = JSON.parse(data);
      console.log(JSON.stringify(jsonData, null, 2));
      
      if (res.statusCode === 201) {
        console.log('\n✅ Registration successful!');
      } else {
        console.log('\n❌ Registration failed!');
        console.log(`Error: ${jsonData.error || jsonData.message}`);
        if (jsonData.data && jsonData.data.errors) {
          console.log('Validation errors:', jsonData.data.errors);
        }
      }
    } catch (e) {
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Request error:', error.message);
});

req.write(JSON.stringify(newUser));
req.end();