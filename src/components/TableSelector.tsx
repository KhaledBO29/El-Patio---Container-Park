import { useEffect, useState } from "react";

type Table = {
  code: string;
  zone: string;
  capacity: number;
  x: number;
  y: number;
  status: string;
  features: string[];
  availability: "available" | "held" | "reserved" | "small";
};

type Props = {
  date: string;
  time: string;
  guests: number;
  zone: string;
  selected: string;
  onSelect: (table: Table, token: string, expiresAt: number) => void;
};

export function TableSelector({
  date,
  time,
  guests,
  zone,
  selected,
  onSelect,
}: Props) {
  const [tables, setTables] = useState<Table[]>([]);
  const [message, setMessage] = useState(
    "Conecta el servidor local para consultar el mapa de disponibilidad.",
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(
      `/api/tables?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}&guests=${guests}`,
    )
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok)
          throw new Error(payload.error || "No pudimos cargar las mesas.");
        if (alive) {
          setTables(payload.tables);
          setMessage("Plano ilustrativo · inventario local de demostración");
        }
      })
      .catch(() => {
        if (alive) {
          setTables([]);
          setMessage(
            "Inicia npm run demo para consultar disponibilidad compartida.",
          );
        }
      });
    return () => {
      alive = false;
    };
  }, [date, time, guests]);

  async function choose(table: Table) {
    if (table.availability !== "available" || busy) return;
    setBusy(true);
    setMessage("Apartando esta mesa durante cinco minutos…");
    try {
      const response = await fetch("/api/table-holds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableCode: table.code, date, time, guests }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error || "No se pudo apartar la mesa.");
      onSelect(table, payload.hold.token, payload.hold.expiresAt);
      setMessage(`Mesa ${table.code} apartada por cinco minutos.`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo apartar la mesa.",
      );
    } finally {
      setBusy(false);
    }
  }

  const zoneTables = tables.filter((table) => table.zone === zone);
  return (
    <section className="table-selector" aria-label="Mapa de mesas">
      <div className="table-map-heading">
        <div>
          <b>Elige una mesa</b>
          <small>{message}</small>
        </div>
        <span className="table-count">{zoneTables.length} mesas</span>
      </div>
      {zoneTables.length > 0 ? (
        <svg
          className="table-map"
          viewBox="0 0 100 100"
          role="group"
          aria-label={`Mesas de ${zone}`}
        >
          <rect
            x="1"
            y="1"
            width="98"
            height="98"
            rx="4"
            className="map-ground"
          />
          <text x="50" y="10" textAnchor="middle" className="map-zone-label">
            {zone.split(" / ")[0]}
          </text>
          {zoneTables.map((table) => (
            <g
              key={table.code}
              role="button"
              tabIndex={table.availability === "available" ? 0 : -1}
              aria-label={`${table.code}, ${table.capacity} personas, ${table.availability === "available" ? "disponible" : table.availability === "small" ? "capacidad insuficiente" : "no disponible"}`}
              onClick={() => void choose(table)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  void choose(table);
                }
              }}
              className={`map-table ${table.availability} ${selected === table.code ? "selected" : ""}`}
            >
              <circle cx={table.x} cy={table.y} r="7.3" />
              <text x={table.x} y={table.y + 1.2} textAnchor="middle">
                {table.code}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        <p className="map-empty">{message}</p>
      )}
      <div className="map-legend">
        <span>
          <i className="available" />
          Disponible
        </span>
        <span>
          <i className="held" />
          Apartada
        </span>
        <span>
          <i className="reserved" />
          Reservada
        </span>
        <span>
          <i className="small" />
          Capacidad insuficiente
        </span>
      </div>
      {selected && (
        <p className="selected-table-note">
          Seleccionaste <b>{selected}</b>. Completa tus datos antes de que venza
          el bloqueo.
        </p>
      )}
    </section>
  );
}
