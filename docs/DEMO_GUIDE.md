# Guía de demostración

Inicia el servidor compartido con `npm run demo`. En el equipo anfitrión abre `http://localhost:4174`. Para ver la demo en otro dispositivo de la misma red, abre la dirección IP local del equipo anfitrión en el puerto 4174. Las reservas se guardan en un archivo JSON local y el panel las consulta cada dos segundos.

1. Abrir Inicio y recorrer eventos, promociones y contenedores.
2. Iniciar una reserva, elegir zona, fecha, hora y personas; seleccionar en el plano ilustrativo una mesa marcada disponible. El bloqueo dura cinco minutos.
3. Guardar la solicitud y mostrar el estado pendiente y QR.
4. Abrir Panel admin → Reservas y cambiar su estado.
5. Revisar el resumen, aforo esquemático, exportación CSV y redactor local.
6. Abrir la vista cliente desde un segundo dispositivo en la misma red y registrar otra reserva. El panel admin debe mostrarla en unos segundos.

Los datos, eventos, promociones, horarios y plano son ilustrativos. La disponibilidad local sirve para probar concurrencia entre navegadores que usan el mismo servidor; no representa disponibilidad física confirmada. No presentar la demo como sistema de confirmación real.
