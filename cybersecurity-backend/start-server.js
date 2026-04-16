// Simple server starter that handles port conflicts
const { spawn } = require('child_process');
const net = require('net');

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => {
      resolve(false); // Port is in use
    });
    server.once('listening', () => {
      server.close();
      resolve(true); // Port is available
    });
    server.listen(port);
  });
}

async function startServer() {
  let port = 5001;
  let attempts = 0;
  const maxAttempts = 10;

  console.log('🔍 Checking for available port...');
  
  while (attempts < maxAttempts) {
    const isAvailable = await checkPort(port);
    
    if (isAvailable) {
      console.log(`✅ Port ${port} is available`);
      break;
    } else {
      console.log(`⚠️  Port ${port} is in use, trying ${port + 1}...`);
      port++;
      attempts++;
    }
  }

  if (attempts >= maxAttempts) {
    console.error('❌ Could not find an available port after 10 attempts');
    process.exit(1);
  }

  // Update the .env file with the new port
  const fs = require('fs');
  const envPath = '.env';
  
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(/PORT=\d+/g, `PORT=${port}`);
    fs.writeFileSync(envPath, envContent);
    console.log(`📝 Updated .env file to use port ${port}`);
  }

  // Start the server
  console.log(`🚀 Starting server on port ${port}...`);
  const serverProcess = spawn('node', ['node_modules/tsx/dist/cli.mjs', 'src/server.ts'], {
    stdio: 'inherit',
    shell: true,
  });

  serverProcess.on('error', (error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });

  serverProcess.on('exit', (code) => {
    console.log(`Server process exited with code ${code}`);
  });
}

startServer().catch(console.error);