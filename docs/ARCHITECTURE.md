# Arquitectura

```mermaid
flowchart LR
  Client[Cliente React] --> Router[React Router]
  Router --> Features[Experiencias y administración]
  Features --> Store[Zustand]
  Store --> Persist[localStorage elpatio.beta.v1]
  Features --> QR[Pase QR]
  Features --> WA[WhatsApp wa.me]
```

Las vistas son la capa de presentación. `store.ts` concentra la mutación de reservas y Zustand persiste el estado. `data.ts` ofrece contenido ilustrativo. El dominio está deliberadamente en cliente para esta demo; la persistencia no ofrece concurrencia o autorización. Una evolución de producción debe mover validación y disponibilidad a un backend transaccional.
