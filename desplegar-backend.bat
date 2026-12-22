@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==================================================
echo   Despliegue Backend Apps Script (Clasp)
echo   Carpeta: %CD%
echo ==================================================
echo.
echo [1/3] Descargando cambios de GitHub (main)...
git pull origin main
if errorlevel 1 (
  echo.
  echo [ERROR] Fallo git pull origin main. Revisa si hay cambios locales sin guardar.
  pause
  exit /b 1
)

echo.
echo [2/3] Subiendo archivos de backend a Apps Script...
call clasp.cmd push -f
if errorlevel 1 (
  echo.
  echo [ERROR] Fallo clasp.cmd push -f.
  pause
  exit /b 1
)

echo.
echo [3/3] Publicando nueva version en la implementacion activa...
call clasp.cmd deploy -i AKfycbxHvJKncpebDy11GKha5Bzn_Go3_4PnCm9LFq-YNzFzwwlbF0mPIiJe_6k86oDvK7Ke
if errorlevel 1 (
  echo.
  echo [ERROR] Fallo clasp.cmd deploy.
  pause
  exit /b 1
)

echo.
echo ==================================================
echo   Despliegue completado correctamente.
echo ==================================================
pause
