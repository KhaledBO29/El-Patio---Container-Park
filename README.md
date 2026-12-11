# El Patio — Container Park

Plataforma beta para explorar eventos, promociones y propuestas gastronómicas, solicitar reservas y administrar la agenda local de El Patio en Pasto. Identidad tecnológica: TECHMONT.

## Ejecutar

Requiere Node.js 22 LTS y npm.

```bash
npm install
npm run dev
```

Para la demostración compartida con backend local, ejecuta `npm run demo` y abre `http://localhost:4174`. El servidor guarda las reservas en `server/data/reservations.json`; los clientes y el panel que usan esa misma dirección comparten los datos. Desde otro dispositivo de la misma red, abre `http://IP-LOCAL-DEL-EQUIPO:4174`.

Otros comandos: `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`. El build se sirve en `dist/`.

## Arquitectura

Aplicación React + TypeScript + Vite. React Router define rutas cliente y administración; Zustand persiste reservas bajo `elpatio.beta.v1` como respaldo. En modo compartido, un servidor Node local expone la API y persiste las reservas en JSON. Docker compila en Node y sirve estáticos con Nginx. Vercel usa reescritura SPA.

## Flujos disponibles

- Inicio editorial, eventos con filtros y detalle, promociones, directorio filtrable y página de información.
- Reserva en tres pasos, código secuencial y pase con QR; el modo demo comparte solicitudes con el panel admin.
- Enlace WhatsApp con mensaje preparado para envío manual.
- Panel de operaciones, cambios de estado, búsqueda, exportación CSV, vista esquemática de aforo, reportes y configuración de demo.
- API local para compartir reservas y estados entre navegadores de la misma red.
- Plano de demostración con 25 mesas, consulta temporal de disponibilidad por fecha, hora y capacidad, y bloqueos de cinco minutos con prevención de doble asignación en el servidor local.
- Migración inicial de Supabase con RLS y restricciones de solapamiento para preparar el backend administrado.
- Asistente local limitado; OpenAI/Gemini todavía no está conectado y no debe presentarse como IA generativa.

## Datos y privacidad

Las reservas ficticias PATIO-101 a PATIO-103 usan nombres y teléfonos de muestra no operativos. Los nuevos códigos comienzan en PATIO-104. Sin `npm run demo`, el navegador usa almacenamiento local; con el backend demo, los dispositivos que acceden al mismo servidor comparten reservas. El backend local no tiene autenticación y solo debe usarse en una red de demostración confiable. El panel no tiene autenticación. Los eventos, horarios, capacidades, fotos y ofertas son contenido ilustrativo y deben verificarse antes de uso comercial. No recopilar datos personales reales con esta beta.

El botón de WhatsApp abre `wa.me` con texto codificado al número de pruebas configurado; la aplicación no envía mensajes. Las fotos y fuentes locales quedan incluidas en la caché PWA; WhatsApp requiere conexión. El sitio publicado en Vercel no conecta a esta API local y conserva el almacenamiento del navegador.

## Docker

```bash
docker compose up --build
```

Abre `http://localhost:8080`; configura `PORT` para cambiar el puerto local.

## Despliegue

El sitio público está en [el-patio-container-park.vercel.app](https://el-patio-container-park.vercel.app). `vercel.json` define compilación Vite, `dist` y rutas SPA. Para reservas compartidas durante la presentación, usa el modo local descrito arriba; la API demo no se expone a Internet.

## Documentación

Consulta `docs/` para reglas, arquitectura, modelo de datos, seguridad, pruebas, guía de demo, despliegue y roadmap.

**Designed & Engineered by TECHMONT** · El Patio × TECHMONT — Engineering digital experiences.

## Conectar servicios en local

1. Crea `.env.local` copiando `.env.example` y completa los valores localmente; no los envíes por chat ni los subas a Git.
2. En Supabase crea un proyecto, copia la Project URL y la Publishable key a `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Copia la Secret key solo a `SUPABASE_URL` y `SUPABASE_SECRET_KEY`.
3. Ejecuta `supabase/migrations/202612110001_initial_booking.sql` en el SQL Editor del proyecto.
4. Crea una clave de API en OpenAI Platform y colócala en `OPENAI_API_KEY`. La suscripción de ChatGPT no sustituye el acceso ni la facturación de API.
5. Reinicia `npm run demo`. En Panel admin → Configuración aparecerá el estado de conexión. El endpoint `/api/assistant` ya usa OpenAI Responses con consulta validada de disponibilidad.

La comprobación de Supabase confirma acceso al esquema, pero la aplicación aún conserva el archivo local como origen de reservas. Falta migrar las operaciones de reserva a Supabase y desplegar el backend en un servicio compatible antes de usar la URL pública de Vercel.

## Fase 2 · configuración pendiente

`supabase/migrations/202612110001_initial_booking.sql` es una migración inicial; aún no se ha aplicado a un proyecto. Copia `.env.example` a `.env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` para el navegador, además de `SUPABASE_URL` y `SUPABASE_SECRET_KEY` para la comprobación desde el servidor. La clave `OPENAI_API_KEY` también se queda solo en el servidor. Nunca uses una clave `sb_secret_...` en variables `VITE_*`. El endpoint `/api/integrations` comprueba la conectividad sin devolver las claves. El endpoint `/api/assistant` usa OpenAI Responses API y una herramienta validada que consulta disponibilidad del backend local; esa disponibilidad aún no viene de Supabase.
