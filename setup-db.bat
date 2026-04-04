@echo off
echo ============================================
echo  BidVault Database Setup
echo ============================================
echo.

set MYSQL="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

echo Step 1: Creating database and tables...
%MYSQL% -u root -e "source database/schema.sql"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed. Try entering your MySQL root password:
    %MYSQL% -u root -p -e "source database/schema.sql"
)

echo.
echo ============================================
echo  Done! Database auction_db is ready.
echo ============================================
pause
