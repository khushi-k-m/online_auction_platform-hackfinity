@echo off
echo ============================================
echo  MySQL Password Reset via --init-file
echo  Run as Administrator
echo ============================================

set MYSQL_BIN=C:\Program Files\MySQL\MySQL Server 8.0\bin
set DEFAULTS=C:\ProgramData\MySQL\MySQL Server 8.0\my.ini
set INITFILE=d:\online_auction_platform\reset-pass.sql

echo.
echo [1] Stopping MySQL80 service...
net stop MySQL80
timeout /t 3 /nobreak >nul

echo.
echo [2] Starting MySQL with --init-file to reset password...
"%MYSQL_BIN%\mysqld.exe" --defaults-file="%DEFAULTS%" --init-file="%INITFILE%" --console
timeout /t 8 /nobreak >nul

echo.
echo [3] Starting MySQL80 service normally...
net start MySQL80
timeout /t 4 /nobreak >nul

echo.
echo [4] Testing new password...
"%MYSQL_BIN%\mysql.exe" -u root -pBidVault@123 -e "SELECT 'Password reset OK' AS result;"

echo.
echo ============================================
echo  If you see 'Password reset OK' above,
echo  run: cd d:\online_auction_platform\backend
echo       node setup-db.js
echo       npm start
echo ============================================
pause
