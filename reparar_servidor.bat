@echo off
echo ==========================================
echo    HERRAMIENTA DE REPARACION DE SERVIDOR
echo ==========================================
echo.
echo 1. Cerrando procesos zombie de Node.js...
taskkill /F /IM node.exe /T
echo.
echo 2. Eliminando archivo de bloqueo (lock)...
if exist ".next\dev\lock" del ".next\dev\lock"
echo.
echo ==========================================
echo    LISTO!
echo ==========================================
echo.
echo Ahora intenta abrir 'iniciar_examen.bat' de nuevo.
echo.
pause
