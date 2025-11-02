@echo off
REM ============================================
REM Script hỗ trợ deploy lên Firebase Hosting
REM ============================================

echo.
echo ========================================
echo   Firebase Hosting Deployment Helper
echo ========================================
echo.

REM Kiểm tra Firebase CLI đã cài chưa
where firebase >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Firebase CLI chua duoc cai dat!
    echo.
    echo Ban hay chay lenh sau de cai dat:
    echo   npm install -g firebase-tools
    echo.
    pause
    exit /b 1
)

echo [1/3] Kiem tra dang nhap Firebase...
firebase projects:list >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Chua dang nhap Firebase!
    echo.
    echo Dang dang nhap...
    firebase login
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Dang nhap that bai!
        pause
        exit /b 1
    )
) else (
    echo [OK] Da dang nhap Firebase
)

echo.
echo [2/3] Kiem tra cau hinh Firebase...
if not exist firebase.json (
    echo [WARNING] Chua co firebase.json!
    echo.
    echo Khoi tao Firebase Hosting...
    firebase init hosting
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Khoi tao that bai!
        pause
        exit /b 1
    )
) else (
    echo [OK] Da co cau hinh firebase.json
)

echo.
echo [3/3] Dang deploy len Firebase Hosting...
echo.
firebase deploy --only hosting

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   DEPLOY THANH CONG!
    echo ========================================
    echo.
    echo Ban co the truy cap tai:
    echo   https://fir-firebase-project-11a17.web.app
    echo   https://fir-firebase-project-11a17.web.app/BaocaoMKTKamaNS.html
    echo.
) else (
    echo.
    echo [ERROR] Deploy that bai!
    echo.
)

pause

