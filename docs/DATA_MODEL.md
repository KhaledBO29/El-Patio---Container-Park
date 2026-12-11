# Modelo de datos

```mermaid
erDiagram
  RESERVATION { string code PK string name string phone string date string time int guests string zone string status string occasion }
  VENUE_ZONE { string name int capacity }
  EVENT { int id string title string category string date string time string area }
  PROMOTION { string title string description string validity }
  RESERVATION }o--|| VENUE_ZONE : selects
```

La reserva beta conserva código, nombre, WhatsApp ingresado, fecha, hora, cantidad, zona, estado y ocasión. Los datos de reservas se guardan en Zustand Persist. Eventos, promociones y contenedores son fixtures de presentación en `data.ts`.
