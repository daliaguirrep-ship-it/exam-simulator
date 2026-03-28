@echo off
chcp 65001 >nul
title Examen Simulador - tunel Cloudflare
echo ========================================================
echo   COMPARTIR EXAMEN EN INTERNET (Cloudflare Tunnel)
echo ========================================================
echo.
echo Este archivo usa CLOUDFLARE (cloudflared), NO Serveo.
echo El enlace que debes copiar es el que aparece aqui abajo,
echo por ejemplo: https://xxxx.trycloudflare.com
echo.
echo REQUISITOS:
echo 1. El servidor debe estar YA en marcha (puerto 3000).
echo    Si usas "iniciar_examen.bat" y YA se abrio la ventana
echo    del tunel Cloudflare, NO hace falta ejecutar este archivo
echo    otra vez (serian dos tuneles a la vez^).
echo 2. No cierres esta ventana mientras den el examen.
echo.
where cloudflared >nul 2>&1
if errorlevel 1 (
    echo ERROR: No se encontro "cloudflared" en el PATH.
    echo Instala Cloudflare Tunnel y reinicia la PC si hace falta.
    pause
    exit /b 1
)

echo Iniciando tunel hacia http://localhost:3000 ...
echo.
cloudflared tunnel --url http://localhost:3000
echo.
echo Tunel terminado.
pause
