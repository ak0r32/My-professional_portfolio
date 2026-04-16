@echo off
echo Starting Cybersecurity Backend on port 5007...
echo.

set PORT=5007
node node_modules\tsx\dist\cli.mjs src/server.ts

pause