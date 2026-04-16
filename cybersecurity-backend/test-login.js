// Test login with admin credentials
const http = require('http');

const adminCredentials = {
  email: 'admin@cybersecurity.dev',
  password: 'ChangeThisPassword123!'
};

const options = {
  hostname: 'localhost',
  port: 5007,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
};

console.log('🔐 Testing admin login...');
console.log(`Email: ${adminCredentials.email}`);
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
      
      if (res.statusCode === 200) {
        console.log('\n✅ Login successful!');
        if (jsonData.data && jsonData.data.user) {
          console.log(`User: ${jsonData.data.user.name} (${jsonData.data.user.role})`);
          console.log(`Email: ${jsonData.data.user.email}`);
        }
      } else {
        console.log('\n❌ Login failed!');
        console.log(`Error: ${jsonData.error || jsonData.message}`);
      }
    } catch (e) {
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Request error:', error.message);
});

req.write(JSON.stringify(adminCredentials));
req.end();