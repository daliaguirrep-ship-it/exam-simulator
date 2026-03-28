# Manual de Usuario - Simulador de Examen

## 1. ¿Cómo funciona?
A diferencia de un programa normal que se instala en cada computadora, este simulador funciona como una **página web privada** dentro de tu salón o laboratorio.

*   **Tú (Profesor/Admin)**: Ejecutas el programa en TU computadora. Esta será el "Servidor".
*   **Alumnos**: No necesitan instalar nada. Solo necesitan tener navegador (Chrome, Firefox, Safari, etc.) y estar **conectados a la misma red Wi-Fi** que tú.

## 2. Iniciar el Simulador
1.  Ve a la carpeta `Documents\exam-simulator`.
2.  Haz doble clic en el archivo **`iniciar_examen.bat`**.
3.  Se abrirá una ventana negra. **NO LA CIERRES**. (Puedes minimizarla).
4.  Cuando aparezca el mensaje de "Servidor listo", te mostrará las direcciones de acceso.

## 3. Conexión de Alumnos

### Opción A: En el mismo salón (Wi-Fi Local)
En la ventana negra verás algo como `http://192.168.100.62:3000`.
Úsalo si todos están conectados a tu mismo módem.

### Opción B: Desde sus casas (Internet)
Si cada alumno está en su casa o usando datos móviles:
1.  Asegúrate que `iniciar_examen.bat` esté corriendo.
2.  Haz doble clic en el archivo **`compartir_internet.bat`**.
3.  Espera unos segundos. Aparecerá un mensaje verde o blanco que dice:
    `Forwarding HTTP traffic from https://algo-aleatorio.serveo.net`
4.  Ese enlace (ej: `https://bo39.serveo.net`) es el que les enviarás por WhatsApp/Correo.
5.  **IMPORTANTE**: No cierres ninguna de las dos ventanas negras.

**Instrucciones para los alumnos:**
1.  Pídeles que abran su navegador.

2.  Díctales la dirección que dice **Alumnos (Wi-Fi)**.
    *   Ejemplo: `192.168.100.62:3000`
3.  Al entrar, verán la pantalla de bienvenida y podrán poner su nombre.

## 4. Gestión del Examen (Admin)
1.  En tu computadora, abre el navegador y entra a `http://localhost:3000/admin`.
2.  Ingresa la contraseña: **`DanaRana0906`**.
3.  **Funciones:**
    *   **Monitoreo**: Verás barras de progreso de cada alumno.
    *   **Cancelar**: Si alguien hace trampa, puedes cancelarle el examen.
    *   **Resultados**: Cuando un alumno termine (se ponga verde), da clic en "Ver Resultados" para ver su calificación y en qué falló.
    *   **Eliminar**: Usa el icono de basura para limpiar la lista.
    *   **Logo**: Puedes subir el escudo de la escuela desde el botón superior derecha.

## 5. Preguntas y Respuestas
Ahora tienes **DOS archivos** para editar las preguntas, dependiendo del nivel:

1.  **Bachillerato**: Abre `data/preguntas_bachillerato.json`.
2.  **Licenciatura**: Abre `data/preguntas_licenciatura.json`.

**Formato:**
Es igual para ambos. Solo ten cuidado de respetar las comillas y las comas.
```json
{
  "A": [ ...preguntas de versión A... ],
  "B": [ ...preguntas de versión B... ]
}
```

## Solución de Problemas
*   **"No se puede acceder al sitio"**:
    1.  Asegúrate que la ventana negra siga abierta.
    2.  Verifica que estén en el mismo Wi-Fi.
    3.  Asegúrate que el Firewall de Windows no esté bloqueando el programa (dale permiso si pregunta).
*   **"Unable to open lock"**:
    1.  Ejecuta el archivo `reparar_servidor.bat` y vuelve a intentar.
