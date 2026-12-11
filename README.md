# El Patio — Container Park

Plataforma beta para explorar eventos, promociones y propuestas gastronómicas, solicitar reservas y administrar la agenda local de El Patio en Pasto. Identidad tecnológica: TECHMONT.

## Ejecutar

Requiere Node.js 22 LTS y npm.

```bash
npm install
npm run dev
```

Otros comandos: `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`. El build se sirve en `dist/`.

## Arquitectura

Aplicación React + TypeScript + Vite. React Router define rutas cliente y administración; Zustand persiste reservas bajo `elpatio.beta.v1`; las vistas consumen datos de demostración compartidos. PWA con caché de recursos de la aplicación. Docker compila en Node y sirve estáticos con Nginx. Vercel usa reescritura SPA.

## Flujos disponibles

- Inicio editorial, eventos con filtros y detalle, promociones, directorio filtrable y página de información.
- Reserva en tres pasos, registro local, código secuencial y pase con QR.
- Enlace WhatsApp con mensaje preparado para envío manual.
- Panel de operaciones, cambios de estado, búsqueda, exportación CSV, vista esquemática de aforo, reportes y configuración de demo.
- Asistente local basado en reglas y redactor de borradores.

## Datos y privacidad

Las reservas ficticias PATIO-101 a PATIO-103 usan nombres y teléfonos de muestra no operativos. Los nuevos códigos comienzan en PATIO-104. El navegador local es la única fuente de persistencia; no sincroniza teléfonos o computadores. El panel no tiene autenticación. Los eventos, horarios, capacidades, fotos y ofertas son contenido ilustrativo y deben verificarse antes de uso comercial. No recopilar datos personales reales con esta beta.

El botón de WhatsApp abre `wa.me` con texto codificado al número de pruebas configurado; la aplicación no envía mensajes. Si se trabaja sin conexión, las imágenes de Unsplash y los enlaces externos no están disponibles. PWA caché la carcasa local tras primera carga.

## Docker

```bash
docker compose up --build
```

Abre `http://localhost:8080`; configura `PORT` para cambiar el puerto local.

## Despliegue

Conecta el repositorio a Vercel; `vercel.json` define compilación Vite, `dist` y rutas SPA. No se ha realizado publicación externa.

## Documentación

Consulta `docs/` para reglas, arquitectura, modelo de datos, seguridad, pruebas, guía de demo, despliegue y roadmap.

**Designed & Engineered by TECHMONT** · El Patio × TECHMONT — Engineering digital experiences.
