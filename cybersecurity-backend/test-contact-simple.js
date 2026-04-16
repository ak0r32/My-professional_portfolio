// Simple test script for contact form
const fetch = require('node-fetch');

async function testContactForm() {
  console.log('🔍 Testing Contact Form API...\n');
  
  const testData = {
    name: 'Test User',
    email: 'test@example.com',
    message: 'This is a test message to verify the contact form works correctly.'
  };

  try {
    console.log('📤 Sending test request to http://localhost:5007/api/contact/send');
    console.log('Test data:', JSON.stringify(testData, null, 2));
    
    const response = await fetch('http://localhost:5007/api/contact/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });

    const data = await response.json();
    
    console.log('\n📥 Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('\n✅ SUCCESS: Contact form API is working!');
      console.log('Note: Email may not be sent if SMTP is not configured.');
      console.log('Check console logs for email service status.');
    } else {
      console.log('\n❌ ERROR: Contact form API returned error');
      console.log('Error:', data.error || 'Unknown error');
    }
    
  } catch (error) {
    console.log('\n❌ NETWORK ERROR: Could not connect to backend');
    console.log('Error:', error.message);
    console.log('\nMake sure:');
    console.log('1. Backend server is running (npm run dev in cybersecurity-backend)');
    console.log('2. Server is on port 5007');
    console.log('3. No firewall blocking the connection');
  }
}

// Run test
testContactForm();