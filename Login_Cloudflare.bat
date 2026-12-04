@echo off
chcp 65001 >nul
cd /d "%~dp0web"
echo A browser window will open - sign in to Cloudflare and press "Allow".
node node_modules\wrangler\bin\wrangler.js login
node node_modules\wrangler\bin\wrangler.js whoami
pause
