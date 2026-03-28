@echo off
chcp 65001 >nul
title Examen Simulador - inicio
cd /d "%~dp0"

echo ========================================================
echo   EXAMEN SIMULADOR - Servidor + Cloudflare (opcional)
echo ========================================================
echo.
echo Se abrira una ventana con el servidor (puerto 3000^).
echo Luego otra con el tunel publico (si cloudflared esta instalado^).
echo NO cierres esas ventanas mientras den el examen.
echo.

REM Servidor Next.js en ventana aparte (directorio de trabajo correcto)
start "Examen Simulador - servidor" /D "%~dp0" cmd /k "npm run dev"

REM Dar tiempo a que el puerto 3000 este listo antes del tunel
echo Esperando unos segundos a que arranque el servidor...
timeout /t 6 /nobreak >nul

where cloudflared >nul 2>&1
if errorlevel 1 (
    echo.
    echo [AVISO] No se encontro "cloudflared" en el PATH.
    echo Instala cloudflared y asegurate de que el instalador agrego la carpeta al PATH,
    echo o reinicia la PC tras instalar. Mientras tanto usa la IP local en la misma red.
    echo.
    echo Ventana del servidor ya esta abierta.
    pause
    exit /b 0
)

start "Examen Simulador - Cloudflare Tunnel" cmd /k "cloudflared tunnel --url http://localhost:3000"

echo.
echo Listo. Revisa la ventana "Cloudflare Tunnel": ahi aparece la URL https://....trycloudflare.com
echo para alumnos fuera de tu red. En el aula puedes usar la IP local que muestra el servidor.
echo.
pause
