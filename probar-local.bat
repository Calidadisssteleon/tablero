@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=8080

echo ==================================================
echo   Vista previa local - Tablero Residencia Calidad
echo   Carpeta: %CD%\frontend
echo   URL:     http://localhost:%PORT%
echo ==================================================
echo.
echo [INFO] Esto abre el tablero solo en tu PC (NO consume creditos de Netlify).
echo [INFO] Para detener el servidor, cierra esta ventana o presiona Ctrl+C.
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Iniciando servidor local con Python...
  start "" "http://localhost:%PORT%"
  python -m http.server %PORT% --directory frontend
  goto :fin
)

where py >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Iniciando servidor local con Python Launcher ^(py^)...
  start "" "http://localhost:%PORT%"
  py -m http.server %PORT% --directory frontend
  goto :fin
)

where npx >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Iniciando servidor local con Node.js ^(npx serve^)...
  start "" "http://localhost:%PORT%"
  call npx --yes serve frontend -l %PORT%
  goto :fin
)

echo [ERROR] No se encontro Python ni Node.js ^(npx^) en esta PC.
echo Instala Node.js o Python y vuelve a abrir este archivo.
pause
exit /b 1

:fin
echo.
echo Servidor detenido.
pause
