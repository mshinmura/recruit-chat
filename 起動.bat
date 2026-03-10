@echo off
chcp 65001 >nul
echo ========================================
echo   フジ物産 適職診断チャット - 起動
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [エラー] Node.js がインストールされていません。
  echo.
  echo 次のサイトから Node.js をインストールしてください。
  echo https://nodejs.org/
  echo.
  pause
  exit /b 1
)

echo Node.js を検出しました。
echo.

if not exist "node_modules" (
  echo 初回セットアップ: npm install を実行しています...
  call npm install
  if errorlevel 1 (
    echo npm install に失敗しました。
    pause
    exit /b 1
  )
  echo.
)

echo 開発サーバーを起動しています...
echo 起動したら、ブラウザで http://localhost:3000 を開いてください。
echo 終了する場合はこのウィンドウで Ctrl+C を押すか、閉じてください。
echo.
start "" "http://localhost:3000"
call npm run dev

pause
