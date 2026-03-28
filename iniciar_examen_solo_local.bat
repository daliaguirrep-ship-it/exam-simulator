@echo off
echo Iniciando servidor del Examen Simulador (solo red local, sin tunel^)...
echo Por favor, no cierres esta ventana mientras uses la aplicacion.
cd /d "%~dp0"
call npm run dev
if %errorlevel% neq 0 (
    echo.
    echo Ocurrio un error al iniciar el servidor.
)
pause
