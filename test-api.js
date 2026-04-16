// Test the admin courses API
async function testApi() {
  try {
    console.log('Testing admin courses API...');
    
    // First, we need to login to get a session
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@cybersecurity.dev',
        password: 'ChangeThisPassword123!'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginResponse.ok) {
      // Test GET /api/admin/courses
      const coursesResponse = await fetch('http://localhost:3000/api/admin/courses', {
        headers: {
          'Cookie': loginResponse.headers.get('set-cookie') || ''
        }
      });
      
      const coursesData = await coursesResponse.json();
      console.log('Courses API response:', coursesData);
    }
  } catch (error) {
    console.error('Error testing API:', error);
  }
}

// Run the test
testApi();