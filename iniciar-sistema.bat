@echo off
chcp 65001 >nul
echo ============================================
echo   Iniciando Sistema - Vitrine de Veiculos
echo ============================================
echo.
echo Abrindo Back-end (porta 5000)...
start "Back-end API (5000)" /D "%~dp0backend" cmd /k npm run dev

echo Abrindo Front-end (porta 3000)...
start "Front-end Site (3000)" /D "%~dp0frontend" cmd /k npm run dev

echo.
echo Aguardando servidores subirem para abrir o navegador...
timeout /t 4 /nobreak >nul
start http://localhost:3000
