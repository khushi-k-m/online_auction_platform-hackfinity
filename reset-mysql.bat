@echo off
echo ============================================
echo  BidVault - MySQL Password Reset + DB Setup
echo  Run this as Administrator
echo ============================================
echo.

set MYSQL_BIN="C:\Program Files\MySQL\MySQL Server 8.0\bin"
set MYSQL_EXE=%MYSQL_BIN%\mysql.exe
set MYSQLD_EXE=%MYSQL_BIN%\mysqld.exe
set DEFAULTS="C:\ProgramData\MySQL\MySQL Server 8.0\my.ini"

echo [1/5] Stopping MySQL service...
net stop MySQL80
timeout /t 2 /nobreak >nul

echo.
echo [2/5] Starting MySQL without password (skip-grant-tables)...
start "MySQL-NoAuth" %MYSQLD_EXE% --defaults-file=%DEFAULTS% --skip-grant-tables --skip-networking
timeout /t 5 /nobreak >nul

echo.
echo [3/5] Resetting root password to BidVault@123 ...
%MYSQL_EXE% -u root --connect-expired-password -e "FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED BY 'BidVault@123'; FLUSH PRIVILEGES;"

echo.
echo [4/5] Stopping no-auth MySQL instance...
%MYSQL_BIN%\mysqladmin.exe -u root shutdown
timeout /t 3 /nobreak >nul

echo.
echo [5/5] Starting MySQL service normally...
net start MySQL80
timeout /t 3 /nobreak >nul

echo.
echo [6/6] Testing connection with new password...
%MYSQL_EXE% -u root -pBidVault@123 -e "SELECT 'Connection OK' AS status;"

echo.
echo ============================================
echo  Done! Password is now: BidVault@123
echo  Now run: cd backend and node setup-db.js
echo ============================================
pause
