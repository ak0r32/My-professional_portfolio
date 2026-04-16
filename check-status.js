// Check status of both frontend and backend
const http = require('http');

console.log('🔍 Checking system status...\n');

const services = [
  { name: 'Frontend (Next.js)', port: 3000, path: '/' },
  { name: 'Backend API', port: 5007, path: '/health' },
  { name: 'Backend Login API', port: 5007, path: '/api/auth/login' },
];

async function checkService(service) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: service.port,
      path: service.path,
      method: 'GET',
      timeout: 2000,
    }, (res) => {
      resolve({
        ...service,
        status: 'running',
        code: res.statusCode,
      });
    });

    req.on('error', (error) => {
      if (error.code === 'ECONNREFUSED') {
        resolve({
          ...service,
          status: 'not_running',
          error: 'Connection refused',
        });
      } else {
        resolve({
          ...service,
          status: 'error',
          error: error.message,
        });
      }
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        ...service,
        status: 'timeout',
        error: 'Request timeout',
      });
    });

    req.end();
  });
}

async function checkAllServices() {
  console.log('📊 Service Status:');
  console.log('=================\n');

  for (const service of services) {
    process.stdout.write(`Checking ${service.name} (port ${service.port})... `);
    const result = await checkService(service);
    
    if (result.status === 'running') {
      console.log(`✅ RUNNING (HTTP ${result.code})`);
    } else {
      console.log(`❌ ${result.status.toUpperCase()}`);
      console.log(`   Error: ${result.error}`);
    }
  }

  console.log('\n💡 Recommendations:');
  console.log('==================');
  
  const backendRunning = services.find(s => s.name === 'Backend API' && s.status === 'running');
  const frontendRunning = services.find(s => s.name === 'Frontend (Next.js)' && s.status === 'running');

  if (!backendRunning) {
    console.log('1. Start backend: cd cybersecurity-backend && npm run dev');
  }
  
  if (!frontendRunning) {
    console.log('2. Start frontend: cd portfolio-website && npm run dev');
  }
  
  if (backendRunning && frontendRunning) {
    console.log('✅ Both services are running!');
    console.log('\n🔗 Access URLs:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend API: http://localhost:5007');
    console.log('   Backend Health: http://localhost:5007/health');
    console.log('\n👤 Test login:');
    console.log('   Email: admin@cybersecurity.dev');
    console.log('   Password: ChangeThisPassword123!');
  }
}

checkAllServices().catch(console.error);