// Check which ports have servers running
const http = require('http');

const portsToCheck = [5000, 5001, 5002, 5003, 5004, 5005, 5006];

console.log('🔍 Checking for running servers...\n');

async function checkPort(port) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: 'localhost',
      port: port,
      path: '/health',
      method: 'GET',
      timeout: 1000,
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ port, status: 'healthy', data: jsonData });
        } catch {
          resolve({ port, status: 'responding', data: data.substring(0, 100) });
        }
      });
    });

    req.on('error', (error) => {
      if (error.code === 'ECONNREFUSED') {
        resolve({ port, status: 'not_responding' });
      } else if (error.code === 'ECONNRESET') {
        resolve({ port, status: 'connection_reset' });
      } else {
        resolve({ port, status: 'error', error: error.message });
      }
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ port, status: 'timeout' });
    });

    req.end();
  });
}

async function checkAllPorts() {
  const results = [];
  
  for (const port of portsToCheck) {
    process.stdout.write(`Checking port ${port}... `);
    const result = await checkPort(port);
    console.log(result.status);
    results.push(result);
  }

  console.log('\n📊 Results:');
  console.log('===========');
  
  const healthyServers = results.filter(r => r.status === 'healthy' || r.status === 'responding');
  
  if (healthyServers.length > 0) {
    console.log('✅ Found running servers:');
    healthyServers.forEach(server => {
      console.log(`  Port ${server.port}: ${server.status}`);
      if (server.data) {
        console.log(`     Response: ${JSON.stringify(server.data).substring(0, 100)}...`);
      }
    });
    
    console.log('\n🔗 Try accessing:');
    healthyServers.forEach(server => {
      console.log(`  http://localhost:${server.port}/`);
      console.log(`  http://localhost:${server.port}/health`);
      console.log(`  http://localhost:${server.port}/api/resources`);
    });
  } else {
    console.log('❌ No running servers found on checked ports');
    console.log('\n💡 Try starting the server:');
    console.log('  1. Make sure no other process is using the ports');
    console.log('  2. Run: node node_modules\\tsx\\dist\\cli.mjs src/server.ts');
    console.log('  3. Or run: npm run dev');
  }
}

checkAllPorts().catch(console.error);