// Test the backend API endpoints
const http = require('http');

const BASE_URL = 'http://localhost:5001';

async function testEndpoint(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            success: res.statusCode >= 200 && res.statusCode < 300,
            data: jsonData,
            path: path,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            success: res.statusCode >= 200 && res.statusCode < 300,
            data: data,
            path: path,
            error: 'Not JSON',
          });
        }
      });
    });

    req.on('error', (error) => {
      reject({
        path: path,
        error: error.message,
      });
    });

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Cybersecurity Backend API');
  console.log('====================================\n');

  try {
    // Test 1: Health endpoint
    console.log('1. Testing /health endpoint...');
    const healthResult = await testEndpoint('/health');
    console.log(`   Status: ${healthResult.status} ${healthResult.success ? '✅' : '❌'}`);
    console.log(`   Response: ${JSON.stringify(healthResult.data).substring(0, 100)}...\n`);

    // Test 2: Root endpoint (might not exist yet)
    console.log('2. Testing / endpoint...');
    try {
      const rootResult = await testEndpoint('/');
      console.log(`   Status: ${rootResult.status} ${rootResult.success ? '✅' : '❌'}`);
      if (rootResult.data) {
        console.log(`   Response: ${JSON.stringify(rootResult.data).substring(0, 150)}...`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.error}`);
      console.log('   Note: Root endpoint might not be implemented yet\n');
    }

    // Test 3: Resources endpoint
    console.log('3. Testing /api/resources endpoint...');
    const resourcesResult = await testEndpoint('/api/resources');
    console.log(`   Status: ${resourcesResult.status} ${resourcesResult.success ? '✅' : '❌'}`);
    if (resourcesResult.success && resourcesResult.data) {
      console.log(`   Found ${resourcesResult.data.resources?.length || 0} resources`);
      if (resourcesResult.data.resources && resourcesResult.data.resources.length > 0) {
        console.log(`   First resource: ${resourcesResult.data.resources[0].title}`);
      }
    } else {
      console.log(`   Error: ${resourcesResult.data?.error || 'Unknown error'}`);
    }

    console.log('\n====================================');
    console.log('📋 Summary:');
    console.log(`   Health check: ${healthResult.success ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Resources API: ${resourcesResult.success ? '✅ PASS' : '❌ FAIL'}`);
    
    if (healthResult.success && resourcesResult.success) {
      console.log('\n🎉 Backend API is working correctly!');
      console.log('\n🔗 Available endpoints:');
      console.log(`   - Health: ${BASE_URL}/health`);
      console.log(`   - Resources: ${BASE_URL}/api/resources`);
      console.log(`   - Authentication: ${BASE_URL}/api/auth/login (POST)`);
    } else {
      console.log('\n⚠️  Some tests failed. Check server logs.');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

runTests();