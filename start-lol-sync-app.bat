@echo off
cd /d "C:\Users\PC\Documents\Codex\2026-05-01\files-mentioned-by-the-user-pc\lol-sync-app"
start "" "http://localhost:8010/"
echo.
echo 롤 지표 서버를 실행합니다.
echo PC 주소: http://localhost:8010/
echo 휴대폰 주소: http://192.168.219.105:8010/
echo.
echo 이 창을 닫으면 서버가 꺼집니다.
"C:\Users\PC\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.js
pause
