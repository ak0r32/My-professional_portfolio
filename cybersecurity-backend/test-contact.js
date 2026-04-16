// Test script to check if contact API is working
const fetch = require('node-fetch');

async function testContactAPI() {
  console.log('Testing Contact API...\n');
  
  const testData = {
    name: 'Test User',
    email: 'test@example.com',
    message: 'This is a test message to check if the contact form is working properly.'
  };

  try {
    // Test 1: Check if server is running
    console.log('1. Checking server health...');
    const healthResponse = await fetch('http://localhost:5007/health');
    if (healthResponse.ok) {
      console.log('✅ Server is running on port 5007');
    } else {
      console.log('❌ Server is not responding');
      return;
    }

    // Test 2: Send test contact message
    console.log('\n2. Sending test contact message...');
    const contactResponse = await fetch('http://localhost:5007/api/contact/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });

    const result = await contactResponse.json();
    
    if (contactResponse.ok) {
      console.log('✅ Contact API is working!');
      console.log('Response:', JSON.stringify(result, null, 2));
      
      // Check email service logs
      console.log('\n📧 Email Service Status:');
      console.log('The email should have been sent to: kumaraniket59141@gmail.com');
      console.log('Note: Using ethereal.email for testing - check console logs for email details');
    } else {
      console.log('❌ Contact API error:', result.error || 'Unknown error');
    }

  } catch (error) {
    console.log('❌ Error:', error.message);
    console.log('\nPossible issues:');
    console.log('1. Backend server not running - run: cd cybersecurity-backend && start-5007.bat');
    console.log('2. Port 5007 is blocked - check if another service is using it');
    console.log('3. Node.js not installed properly');
  }
}

testContactAPI();