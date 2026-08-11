@echo off
echo ====================================
echo TATErx - GitHub'ga Yuklash
echo ====================================
echo.
echo GitHub'da repository yaratdingizmi? (taterx-platform)
echo.
echo Agar ha bo'lsa, GitHub'dan ko'rsatilgan linkni copy qiling:
echo Misol: https://github.com/USERNAME/taterx-platform.git
echo.
set /p github_url="GitHub repository link kiriting: "

echo.
echo Git remote qo'shilmoqda...
git remote add origin %github_url%

echo.
echo Main branch yaratilmoqda...
git branch -M main

echo.
echo GitHub'ga yuklanyapti...
git push -u origin main

echo.
echo ====================================
echo TAYYOR! GitHub'ga yuklandi!
echo ====================================
echo.
echo Endi Render.com'ga o'ting:
echo https://dashboard.render.com
echo.
pause
