@echo off
chcp 65001 >nul
title Gestion de Malla Curricular
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js no esta instalado. Descarguelo desde https://nodejs.org ^(version LTS^) y vuelva a ejecutar este archivo.
  pause
  exit /b 1
)

if not exist "backend\.env" copy "backend\.env.example" "backend\.env" >nul

if not exist "backend\node_modules" (
  echo [1/3] Instalando dependencias del backend...
  pushd backend
  call npm install --omit=dev
  popd
)

if not exist "frontend\dist\index.html" (
  echo [2/3] Instalando y compilando el frontend ^(solo la primera vez^)...
  pushd frontend
  call npm install
  call npm run build
  popd
)
if not exist "frontend\dist\index.html" (
  echo [ERROR] No se pudo compilar el frontend. Revise su conexion a internet.
  pause
  exit /b 1
)

echo [3/3] Iniciando el sistema... se abrira el navegador automaticamente.
set OPEN_BROWSER=1
if "%PORT%"=="" set PORT=3000
cd backend
node src\server.js
echo.
echo El sistema se detuvo.
pause
