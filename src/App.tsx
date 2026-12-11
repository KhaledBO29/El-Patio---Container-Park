import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  ExternalLink,
  MapPin,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { z } from "zod";
import {
  events,
  photo,
  promos,
  vendors,
  zones,
  type Reservation,
} from "./data";
import { DEMO_WHATSAPP_NUMBER } from "./config/constants";
import { useStore } from "./store";
import { TableSelector } from "./components/TableSelector";

const nav = [
  ["Inicio", "/"],
  ["Eventos", "/eventos"],
  ["Promociones", "/promociones"],
  ["Reservar", "/reservar"],
  ["Contenedores", "/contenedores"],
  ["Nosotros", "/nosotros"],
];
const reservationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre completo.")
    .max(80, "El nombre es demasiado largo."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s().-]{8,20}$/, "Revisa el número de WhatsApp."),
  date: z.iso.date("Elige una fecha válida."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Elige una hora válida."),
  guests: z.number().int().min(2).max(16),
  zone: z.enum(zones),
});

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="announcement">
        <span className="live-dot" /> HOY EN EL PATIO{" "}
        <span className="announce-sep">/</span> 2×1 en coctelería de autor hasta
        las 8:00 p. m.{" "}
        <Link to="/promociones">
          DESCUBRIR <ArrowRight size={12} />
        </Link>
      </div>
      <header className="header">
        <Link className="brand" to="/">
          <span className="brand-mark">P</span>
          <span>
            EL PATIO<small>CONTAINER PARK · PASTO</small>
          </span>
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          {nav.map(([label, path]) => (
            <NavLink key={path} to={path} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-right">
          <span className="beta-pill">BETA</span>
          <button
            className="menu-button"
            onClick={() => setOpen(!open)}
            aria-label="Abrir menú"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <Link className="brand" to="/">
        <span className="brand-mark">P</span>
        <span>
          EL PATIO<small>CONTAINER PARK · PASTO</small>
        </span>
      </Link>
      <p>Cra. 44 # 19B - 75 · Pasto, Nariño</p>
      <div className="footer-links">
        <Link to="/eventos">Eventos</Link>
        <Link to="/reservar">Reservas</Link>
        <a
          href={`https://wa.me/${DEMO_WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
        >
          Contacto <ExternalLink size={13} />
        </a>
      </div>
      <small className="credit">
        DISEÑADO Y DESARROLLADO POR <b>TECHMONT</b> · BETA 1.0
      </small>
    </footer>
  );
}
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <Assistant />
    </>
  );
}
function Home() {
  return (
    <Shell>
      <main>
        <section className="hero">
          <div className="hero-image" />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="eyebrow">
              <span className="live-dot" /> UN PUNTO DE ENCUENTRO EN PASTO
            </span>
            <h1>
              La noche
              <br />
              se vive <i>en el Patio.</i>
            </h1>
            <p>
              Buena mesa, música en vivo y momentos que se quedan. Todo bajo un
              mismo cielo.
            </p>
            <div className="hero-actions">
              <Link className="button button-gold" to="/reservar">
                Reservar una mesa <ArrowRight size={16} />
              </Link>
              <Link className="button button-outline" to="/eventos">
                Explorar experiencias
              </Link>
            </div>
            <div className="hero-facts">
              <span>
                <Utensils /> GASTRONOMÍA LOCAL
              </span>
              <span>
                <Sparkles /> MÚSICA & CULTURA
              </span>
              <span>
                <MapPin /> PASTO, COLOMBIA
              </span>
            </div>
          </div>
          <div className="hero-index">
            01 <span /> 03
          </div>
          <a className="scroll-cue" href="#experiencias">
            <ArrowDown size={15} /> DESLIZA PARA EXPLORAR
          </a>
        </section>
        <section className="ticker">
          <span>BUENA COMIDA</span>
          <b>✳</b>
          <span>BUENA MÚSICA</span>
          <b>✳</b>
          <span>BUENOS MOMENTOS</span>
          <b>✳</b>
          <span>TODO EN UN SOLO LUGAR</span>
        </section>
        <section className="section events-section" id="experiencias">
          <div className="section-heading">
            <div>
              <span className="eyebrow">ENCUENTROS QUE SE SIENTEN</span>
              <h2>
                Hay plan. <i>Y es aquí.</i>
              </h2>
            </div>
            <Link className="text-link" to="/eventos">
              Ver toda la agenda <ArrowRight size={16} />
            </Link>
          </div>
          <div className="event-grid">
            {events.map((event, i) => (
              <Link
                to={`/eventos/${event.id}`}
                className={`event-card ${i === 0 ? "event-feature" : ""}`}
                key={event.id}
              >
                <div
                  className="event-image"
                  style={{ backgroundImage: `url(${photo(event.image)})` }}
                />
                <span className="event-date">
                  {event.day}
                  <b>
                    {event.day === "Viernes"
                      ? "18"
                      : event.day === "Sábado"
                        ? "12"
                        : "13"}
                  </b>{" "}
                  DIC
                </span>
                <div className="event-info">
                  <span className="eyebrow">{event.category}</span>
                  <h3>{event.title}</h3>
                  <p>
                    <Clock3 size={14} />
                    {event.time} <span>·</span> {event.area}
                  </p>
                  <span className="event-note">{event.note}</span>
                </div>
                <span className="card-arrow">
                  <ArrowUpRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <PromoStrip />
        <section className="reserve-banner">
          <div className="reserve-copy">
            <span className="eyebrow">TU MESA TE ESTÁ ESPERANDO</span>
            <h2>
              Un buen plan
              <br />
              empieza <i>por reservar.</i>
            </h2>
            <p>
              Elige tu zona favorita, dinos cuántos vienen y nosotros nos
              encargamos del resto.
            </p>
            <Link className="button button-gold" to="/reservar">
              Encuentra tu mesa <ArrowRight size={16} />
            </Link>
            <small>
              <ShieldCheck size={14} /> Solicitud sujeta a confirmación del
              equipo
            </small>
          </div>
          <div className="reserve-photo" />
        </section>
        <section className="section directory-preview">
          <div className="section-heading">
            <div>
              <span className="eyebrow">UN PATIO, MUCHOS SABORES</span>
              <h2>
                Encuentra tu <i>favorito.</i>
              </h2>
            </div>
            <Link className="text-link" to="/contenedores">
              Ver el directorio <ArrowRight size={16} />
            </Link>
          </div>
          <div className="vendor-row">
            {vendors.slice(0, 4).map((v) => (
              <Link className="vendor-mini" to="/contenedores" key={v.name}>
                <div
                  className="vendor-thumb"
                  style={{ backgroundImage: `url(${photo(v.image)})` }}
                />
                <span>{v.type}</span>
                <b>{v.name}</b>
              </Link>
            ))}
          </div>
        </section>
        <section className="quote-band">
          <span className="eyebrow">EL PATIO CONTAINER PARK · PASTO</span>
          <blockquote>
            “La ciudad se encuentra
            <br />
            cuando <i>la noche empieza.</i>”
          </blockquote>
          <Link className="button button-outline" to="/nosotros">
            Conoce El Patio <ArrowRight size={15} />
          </Link>
        </section>
      </main>
    </Shell>
  );
}
function PromoStrip() {
  return (
    <section className="section promos-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">COSAS BUENAS PASANDO</span>
          <h2>
            El antojo tiene <i>beneficios.</i>
          </h2>
        </div>
        <Link className="text-link" to="/promociones">
          Todas las promos <ArrowRight size={16} />
        </Link>
      </div>
      <div className="promo-grid">
        {promos.map((p, i) => (
          <Link to="/promociones" className="promo-card" key={p.title}>
            <div
              className="promo-image"
              style={{ backgroundImage: `url(${photo(p.image)})` }}
            />
            <div className="promo-body">
              <span className={`promo-tag tag-${i}`}>{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <span className="text-link">
                Ver condiciones <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
      <p className="demo-note">
        * Promociones ilustrativas para esta demostración. Consulta vigencia y
        condiciones con el equipo.
      </p>
    </section>
  );
}
function PageIntro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{label}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
function EventsPage() {
  const [filter, setFilter] = useState("Todos");
  const filters = ["Todos", "Música en vivo", "Partidos", "Especiales"];
  const list =
    filter === "Todos" ? events : events.filter((e) => e.category === filter);
  return (
    <Shell>
      <main className="page-main">
        <PageIntro
          label="ENCUENTROS · CULTURA · MÚSICA"
          title="La agenda del Patio."
          description="Noches para cantar, compartir y vivir la ciudad. La programación que ves es demostrativa y puede cambiar."
        />
        <div className="filter-row">
          {filters.map((f) => (
            <button
              className={filter === f ? "filter active" : "filter"}
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="event-grid event-list">
          {list.map((e, i) => (
            <Link
              to={`/eventos/${e.id}`}
              className={`event-card ${i === 0 ? "event-feature" : ""}`}
              key={e.id}
            >
              <div
                className="event-image"
                style={{ backgroundImage: `url(${photo(e.image)})` }}
              />
              <div className="event-info">
                <span className="eyebrow">
                  {e.category} · {e.day.toUpperCase()}
                </span>
                <h3>{e.title}</h3>
                <p>
                  <Clock3 size={14} />
                  {e.time} <span>·</span> {e.area}
                </p>
                <span className="event-note">{e.note}</span>
                <span className="text-link">
                  Ver evento y reservar <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </Shell>
  );
}
function EventDetail() {
  const { id } = useParams();
  const event = events.find((e) => e.id === Number(id));
  if (!event) return <NotFound />;
  return (
    <Shell>
      <main className="detail-page">
        <img src={photo(event.image)} alt="" />
        <span className="eyebrow">
          {event.category} · {event.day.toUpperCase()}
        </span>
        <h1>{event.title}</h1>
        <p>{event.note}. Una experiencia para compartir en El Patio.</p>
        <div className="detail-meta">
          <span>
            <Clock3 />
            {event.time}
          </span>
          <span>
            <MapPin />
            {event.area}
          </span>
        </div>
        <Link className="button button-gold" to="/reservar">
          Reservar para este plan <ArrowRight size={15} />
        </Link>
        <p className="demo-note">
          Programación ilustrativa de la versión beta; confirma los detalles
          antes de visitarnos.
        </p>
      </main>
    </Shell>
  );
}
function PromosPage() {
  return (
    <Shell>
      <main className="page-main">
        <PageIntro
          label="BUENAS RAZONES PARA VOLVER"
          title="Promos para compartir."
          description="Planes especiales para disfrutar más. Verifica condiciones y disponibilidad con el equipo de El Patio."
        />
        <div className="promo-grid promo-page-grid">
          {promos.map((p, i) => (
            <article className="promo-card" key={p.title}>
              <div
                className="promo-image"
                style={{ backgroundImage: `url(${photo(p.image)})` }}
              />
              <div className="promo-body">
                <span className={`promo-tag tag-${i}`}>{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <p className="terms">
                  Válida en fechas y establecimientos participantes. Aplican
                  términos y condiciones. Promoción de bebidas alcohólicas solo
                  para mayores de edad.
                </p>
                <Link
                  className="button button-small button-gold"
                  to="/reservar"
                >
                  Reservar con esta promo <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="demo-note">
          Contenido de demostración. No representa una oferta comercial
          confirmada.
        </p>
      </main>
    </Shell>
  );
}
function DirectoryPage() {
  const [filter, setFilter] = useState("Todos");
  const cats = ["Todos", ...new Set(vendors.map((v) => v.type))];
  const filtered =
    filter === "Todos" ? vendors : vendors.filter((v) => v.type === filter);
  return (
    <Shell>
      <main className="page-main">
        <PageIntro
          label="SABORES DEL PATIO"
          title="Cada antojo tiene su lugar."
          description="Conoce las propuestas gastronómicas que dan vida al Patio. Menús y precios de referencia, sujetos a confirmación de cada establecimiento."
        />
        <div className="filter-row">
          {cats.map((c) => (
            <button
              className={filter === c ? "filter active" : "filter"}
              key={c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="vendor-grid">
          {filtered.map((v) => (
            <article className="vendor-card" key={v.name}>
              <div
                className="vendor-photo"
                style={{ backgroundImage: `url(${photo(v.image)})` }}
              />
              <span className="vendor-label">{v.type}</span>
              <div className="vendor-data">
                <h3>{v.name}</h3>
                <p>{v.description}</p>
                <div className="vendor-foot">
                  <span>Rango ilustrativo</span>
                  <b>{v.range}</b>
                </div>
                <span className="demo-note">Contenido de demostración</span>
              </div>
            </article>
          ))}
        </div>
      </main>
    </Shell>
  );
}
function AboutPage() {
  return (
    <Shell>
      <main className="about-page">
        <div className="about-image" />
        <div>
          <span className="eyebrow">UN LUGAR PARA ENCONTRARNOS</span>
          <h1>
            Hecho para
            <br />
            <i>quedarse un rato.</i>
          </h1>
          <p>
            El Patio Container Park reúne gastronomía local, música, cultura y
            espacios para compartir. Una pausa del día a día en el corazón de
            Pasto.
          </p>
          <div className="about-address">
            <MapPin />
            Cra. 44 # 19B - 75
            <br />
            Pasto, Nariño, Colombia
          </div>
          <h3>Horario de referencia</h3>
          <p>
            Domingo 4:00 p. m.–10:00 p. m.
            <br />
            Lunes a jueves 5:00 p. m.–11:00 p. m.
            <br />
            Viernes y sábado 5:00 p. m.–12:00 a. m.
          </p>
          <Link className="button button-gold" to="/reservar">
            Planea tu visita <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </Shell>
  );
}
function ReservePage() {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Bogota",
  }).format(new Date());
  const tomorrow = new Date(`${today}T12:00:00-05:00`);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Bogota",
  }).format(tomorrow);
  const [step, setStep] = useState(1);
  const [zone, setZone] = useState(zones[0]);
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [created, setCreated] = useState<Reservation | null>(null);
  const [error, setError] = useState("");
  const [savedOnServer, setSavedOnServer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTable, setSelectedTable] = useState("");
  const [holdToken, setHoldToken] = useState("");
  const [holdExpiresAt, setHoldExpiresAt] = useState(0);
  function clearTableHold() {
    if (holdToken)
      void fetch("/api/table-holds/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: holdToken }),
      });
    setSelectedTable("");
    setHoldToken("");
    setHoldExpiresAt(0);
  }
  const add = useStore((s) => s.addReservation);
  const upsert = useStore((s) => s.upsertReservation);
  const navigate = useNavigate();
  const times = [
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
    "21:30",
  ];
  async function submit() {
    if (submitting) return;
    const day = new Date(`${date}T12:00:00-05:00`).getDay();
    const hour = Number(time.slice(0, 2));
    const opens = day === 0 ? 16 : 17;
    const closes = day === 0 ? 22 : day === 5 || day === 6 ? 24 : 23;
    if (date < today) {
      setError("Elige una fecha de hoy en adelante.");
      return;
    }
    if (hour < opens || hour + 2 > closes) {
      setError(
        "Ese horario queda fuera del horario de atención o no permite la duración de la visita.",
      );
      return;
    }
    const parsed = reservationFormSchema.safeParse({
      name,
      phone,
      date,
      time,
      guests,
      zone,
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Revisa los datos de tu solicitud.",
      );
      return;
    }
    if (!consent) {
      setError("Necesitamos tu consentimiento para gestionar la solicitud.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const healthResponse = await fetch("/api/health").catch(() => null);
      const health = await healthResponse?.json().catch(() => null);
      if (health?.ok === true) {
        const response = await fetch("/api/reservations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...parsed.data,
            occasion: "Salida con amigos",
            tableCode: selectedTable,
            holdToken,
          }),
        }).catch(() => null);
        if (!response?.ok) {
          const payload = await response?.json().catch(() => ({}));
          setError(
            payload?.error ??
              "No pudimos guardar la reserva. Intenta de nuevo.",
          );
          return;
        }
        const payload = (await response.json()) as { reservation: Reservation };
        upsert(payload.reservation);
        setCreated(payload.reservation);
        setSavedOnServer(true);
        return;
      }
      const localReservation = add({
        ...parsed.data,
        occasion: "Salida con amigos",
      });
      setCreated(localReservation);
      setSavedOnServer(false);
    } finally {
      setSubmitting(false);
    }
  }
  const message = created
    ? `🔥 *NUEVA RESERVA WEB (BETA) - EL PATIO* 🔥\n\n🎫 *Código:* ${created.code}\n👤 *Cliente:* ${created.name}\n📱 *Tel. Cliente:* ${created.phone}\n👥 *Personas:* ${created.guests}\n📍 *Zona:* ${created.zone}\n📅 *Fecha y Hora:* ${created.date} a las ${created.time}\n🎉 *Ocasión:* ${created.occasion}\n🎟️ *Evento / Promo:* Ninguno\n📝 *Notas:* Ninguna\n\n_Prueba en vivo desde la Plataforma Beta de El Patio_`
    : "";
  if (created)
    return (
      <Shell>
        <main className="pass-page">
          <div className="success-icon">
            <Check />
          </div>
          <span className="eyebrow">
            {savedOnServer
              ? "REGISTRADA EN EL SERVIDOR LOCAL · VISIBLE PARA ADMIN"
              : "GUARDADA EN ESTE NAVEGADOR"}
          </span>
          <h1>
            Tu plan empieza <i>aquí.</i>
          </h1>
          <p>
            {savedOnServer
              ? "La solicitud ya aparece en el panel admin de los dispositivos conectados al servidor local."
              : "La solicitud quedó guardada en este navegador. Inicia la demo con el backend local para compartirla con otro dispositivo."}{" "}
            El equipo debe confirmarla para garantizar la mesa.
          </p>
          <div className="digital-pass">
            <div className="pass-top">
              <div className="brand">
                <span className="brand-mark">P</span>
                <span>
                  EL PATIO<small>CONTAINER PARK</small>
                </span>
              </div>
              <span className="status pending">Pendiente de confirmación</span>
            </div>
            <div className="pass-code">{created.code}</div>
            <div className="pass-grid">
              <span>
                PERSONA<b>{created.name}</b>
              </span>
              <span>
                FECHA & HORA
                <b>
                  {created.date} · {created.time}
                </b>
              </span>
              <span>
                ZONA<b>{created.zone}</b>
              </span>
              <span>
                PERSONAS<b>{created.guests}</b>
              </span>
            </div>
            <div className="pass-qr">
              <QRCodeSVG
                value={`${location.origin}/reserva/${created.code}`}
                size={100}
              />
              <span>
                Presenta este código al llegar
                <br />
                <b>{created.code}</b>
              </span>
            </div>
          </div>
          <div className="pass-actions">
            <a
              className="button button-gold"
              href={`https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
            >
              Continuar en WhatsApp <ArrowRight size={15} />
            </a>
            <button
              className="button button-outline"
              onClick={() => navigator.clipboard?.writeText(created.code)}
            >
              Copiar código
            </button>
            <button
              className="button button-outline"
              onClick={() => window.print()}
            >
              Imprimir pase
            </button>
            <button
              className="button button-outline"
              onClick={() => navigate("/")}
            >
              Volver al inicio
            </button>
          </div>
          <p className="demo-note">
            WhatsApp abrirá un mensaje preparado. Debes enviarlo manualmente.
            Esta solicitud no está confirmada.
          </p>
        </main>
      </Shell>
    );
  return (
    <Shell>
      <main className="reserve-page">
        <div className="reserve-title">
          <span className="eyebrow">RESERVAS · BETA</span>
          <h1>
            Guarda tu lugar <i>en el Patio.</i>
          </h1>
          <p>Cuéntanos tu plan. Nuestro equipo confirmará la disponibilidad.</p>
        </div>
        <div className="booking-layout">
          <div className="booking-main">
            <div className="steps">
              <span className={step >= 1 ? "current" : ""}>
                01 <b>Tu espacio</b>
              </span>
              <i />
              <span className={step >= 2 ? "current" : ""}>
                02 <b>Tu visita</b>
              </span>
              <i />
              <span className={step >= 3 ? "current" : ""}>
                03 <b>Tus datos</b>
              </span>
            </div>
            {step === 1 && (
              <div className="booking-section">
                <h2>¿Dónde te gustaría estar?</h2>
                <p>Elige el ambiente que mejor va con tu plan.</p>
                <div className="zone-options">
                  {zones.map((z, i) => (
                    <button
                      key={z}
                      className={
                        zone === z ? "zone-option selected" : "zone-option"
                      }
                      onClick={() => {
                        clearTableHold();
                        setZone(z);
                      }}
                    >
                      <span className="zone-icon">
                        {i === 2 ? "✳" : i === 1 ? "⌂" : "◈"}
                      </span>
                      <span>
                        <b>{z.split(" / ")[0]}</b>
                        <small>
                          {i === 0
                            ? "Junto a la música y la tarima"
                            : i === 1
                              ? "Un espacio cómodo para compartir"
                              : "Aire libre · Mascotas bienvenidas"}
                        </small>
                      </span>
                      <span className="zone-cap">
                        {[40, 32, 28][i]}
                        <small>personas*</small>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="demo-note">
                  * Capacidades esquemáticas para demostración; sujetas a
                  verificación.
                </p>
                <button
                  className="button button-gold next-button"
                  onClick={() => setStep(2)}
                >
                  Continuar <ArrowRight size={15} />
                </button>
              </div>
            )}
            {step === 2 && (
              <div className="booking-section">
                <h2>Arma los detalles de tu visita.</h2>
                <p>Las reservas se reciben dentro del horario de referencia.</p>
                <label className="field-label">
                  FECHA
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => {
                      clearTableHold();
                      setDate(e.target.value);
                    }}
                  />
                </label>
                <label className="field-label">
                  HORA
                  <select
                    value={time}
                    onChange={(e) => {
                      clearTableHold();
                      setTime(e.target.value);
                    }}
                  >
                    {times.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <TableSelector
                  date={date}
                  time={time}
                  guests={guests}
                  zone={zone}
                  selected={selectedTable}
                  onSelect={(table, token, expiresAt) => {
                    setSelectedTable(table.code);
                    setHoldToken(token);
                    setHoldExpiresAt(expiresAt);
                  }}
                />
                {selectedTable && holdExpiresAt > 0 && (
                  <p className="hold-countdown" role="status">
                    Tu mesa {selectedTable} queda apartada hasta{" "}
                    {new Date(holdExpiresAt).toLocaleTimeString("es-CO", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    .
                  </p>
                )}
                <div className="field-label">
                  PERSONAS
                  <div className="counter">
                    <button
                      onClick={() => {
                        clearTableHold();
                        setGuests(Math.max(2, guests - 1));
                      }}
                    >
                      <Minus size={15} />
                    </button>
                    <b>{guests}</b>
                    <button
                      onClick={() => {
                        clearTableHold();
                        setGuests(Math.min(16, guests + 1));
                      }}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
                <div className="button-row">
                  <button
                    className="button button-outline"
                    onClick={() => setStep(1)}
                  >
                    Atrás
                  </button>
                  <button
                    className="button button-gold"
                    onClick={() =>
                      selectedTable && holdExpiresAt > Date.now()
                        ? setStep(3)
                        : setError(
                            "Selecciona una mesa disponible para continuar.",
                          )
                    }
                  >
                    Continuar <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="booking-section">
                <h2>¿A nombre de quién?</h2>
                <p>
                  Usaremos estos datos para que el equipo pueda confirmar
                  contigo.
                </p>
                <label className="field-label">
                  NOMBRE COMPLETO
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    maxLength={80}
                  />
                </label>
                <label className="field-label">
                  WHATSAPP
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+57 300 000 0000"
                    maxLength={20}
                  />
                </label>
                <label className="consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />{" "}
                  Autorizo el uso de mis datos para gestionar esta solicitud de
                  reserva. <Link to="/nosotros">Más información</Link>
                </label>
                {error && <p className="form-error">{error}</p>}
                <div className="button-row">
                  <button
                    className="button button-outline"
                    onClick={() => setStep(2)}
                  >
                    Atrás
                  </button>
                  <button
                    className="button button-gold"
                    onClick={submit}
                    disabled={submitting}
                  >
                    {submitting ? "Guardando…" : "Solicitar reserva"}{" "}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
          <aside className="booking-summary">
            <span className="eyebrow">TU PLAN</span>
            <h3>Resumen de visita</h3>
            <div className="summary-line">
              <span>Zona</span>
              <b>{zone}</b>
            </div>
            <div className="summary-line">
              <span>Fecha</span>
              <b>{date}</b>
            </div>
            <div className="summary-line">
              <span>Hora</span>
              <b>{time}</b>
            </div>
            <div className="summary-line">
              <span>Personas</span>
              <b>{guests}</b>
            </div>
            <div className="summary-divider" />
            <small>
              Enviaremos una solicitud pendiente. El equipo confirmará por
              WhatsApp.
            </small>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
function ReservationLookup() {
  const { code } = useParams();
  const item = useStore((s) => s.reservations.find((r) => r.code === code));
  return (
    <Shell>
      <main className="lookup">
        <span className="eyebrow">CONSULTA DE RESERVA</span>
        <h1>{item ? item.code : "No encontramos ese pase."}</h1>
        {item ? (
          <>
            <p>
              {item.name} · {item.guests} personas
            </p>
            <span
              className={`status ${item.status === "Confirmada" ? "confirmed" : "pending"}`}
            >
              {item.status}
            </span>
            <p>
              {item.date} · {item.time}
              <br />
              {item.zone}
            </p>
          </>
        ) : (
          <p>Verifica el código o contacta al equipo de El Patio.</p>
        )}
        <Link className="button button-outline" to="/">
          Volver al inicio
        </Link>
      </main>
    </Shell>
  );
}
function NotFound() {
  return (
    <Shell>
      <main className="lookup">
        <span className="eyebrow">404 · NOS FUIMOS POR OTRO LADO</span>
        <h1>
          No encontramos <i>esa página.</i>
        </h1>
        <Link className="button button-gold" to="/">
          Volver al inicio <ArrowRight size={15} />
        </Link>
      </main>
    </Shell>
  );
}
const adminNav = [
  ["Resumen", "/admin"],
  ["Reservas", "/admin/reservas"],
  ["Aforo", "/admin/aforo"],
  ["Eventos", "/admin/eventos"],
  ["Promociones", "/admin/promociones"],
  ["Contenedores", "/admin/contenedores"],
  ["Anuncios", "/admin/anuncios"],
  ["Asistente", "/admin/asistente"],
  ["Reportes", "/admin/reportes"],
  ["Configuración", "/admin/configuracion"],
];
function AdminLayout({ children }: { children: React.ReactNode }) {
  const syncReservations = useStore((state) => state.syncReservations);
  const [serverConnected, setServerConnected] = useState(false);
  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const healthResponse = await fetch("/api/health");
        const health = (await healthResponse.json().catch(() => null)) as {
          ok?: boolean;
        } | null;
        if (!healthResponse.ok || health?.ok !== true)
          throw new Error("Local server unavailable");
        const response = await fetch("/api/reservations");
        if (!response.ok) throw new Error("Local server unavailable");
        const data = (await response.json()) as {
          reservations: Reservation[];
          nextCode: number;
        };
        if (mounted) {
          syncReservations(data.reservations, data.nextCode);
          setServerConnected(true);
        }
      } catch {
        if (mounted) setServerConnected(false);
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 2000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [syncReservations]);
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <span className="brand-mark">P</span>
          <span>
            EL PATIO<small>ADMIN CONSOLE</small>
          </span>
        </Link>
        <div className="admin-live">
          <span className="live-dot" /> ENTORNO DE DEMOSTRACIÓN
        </div>
        <nav>
          {adminNav.map(([name, path], i) => (
            <NavLink
              end={i === 0}
              to={path}
              key={path}
              className={({ isActive }) =>
                isActive ? "admin-nav active" : "admin-nav"
              }
            >
              <span className="admin-nav-icon">
                {["◫", "▤", "▦", "✳", "◉", "⌂", "◌", "✦", "▥", "⚙"][i]}
              </span>
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <span className="avatar">TM</span>
          <span>
            <b>Admin demo</b>
            <small>Panel sin autenticación</small>
          </span>
          <Link to="/" aria-label="Vista cliente">
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </aside>
      <main className="admin-content">
        <header className="admin-top">
          <div>
            <span className="eyebrow">EL PATIO / ADMINISTRACIÓN</span>
            <h1>Panel de control</h1>
          </div>
          <div className="admin-top-right">
            <span className={`beta-pill ${serverConnected ? "connected" : ""}`}>
              {serverConnected ? "SERVIDOR LOCAL · EN VIVO" : "BETA · LOCAL"}
            </span>
            <span className="avatar">TM</span>
          </div>
        </header>
        {children}
        <div className="admin-footnote">
          <ShieldCheck size={14} />
          {serverConnected
            ? "Reservas compartidas por el backend local en esta red."
            : "Modo navegador: se guarda en este dispositivo. Inicia npm run demo para compartir reservas."}
        </div>
      </main>
    </div>
  );
}
function AdminHome() {
  const rs = useStore((s) => s.reservations);
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Bogota",
  }).format(new Date());
  const todayLabel = new Intl.DateTimeFormat("es-CO", {
    dateStyle: "full",
    timeZone: "America/Bogota",
  })
    .format(new Date())
    .replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase("es-CO"));
  const metrics = [
    [
      "Reservas de hoy",
      rs.filter((r) => r.date === today).length,
      "↗",
      "vs. agenda demo",
    ],
    [
      "Personas esperadas",
      rs
        .filter((r) => r.status !== "Cancelada")
        .reduce((a, r) => a + r.guests, 0),
      "◉",
      "reservas activas",
    ],
    [
      "Por confirmar",
      rs.filter((r) => r.status === "Pendiente").length,
      "◷",
      "requieren atención",
    ],
    [
      "En el Patio",
      rs.filter((r) => r.status === "En mesa").length,
      "⌂",
      "check-in registrado",
    ],
  ];
  return (
    <AdminLayout>
      <div className="welcome-line">
        <span>{todayLabel}</span>
        <span className="status-dot">
          <span className="live-dot" /> Jornada de demostración
        </span>
      </div>
      <div className="metric-grid">
        {metrics.map(([title, value, ico, foot]) => (
          <div className="metric-card" key={title}>
            <div>
              <span>{title}</span>
              <b>{value}</b>
            </div>
            <i>{ico}</i>
            <small>{foot}</small>
          </div>
        ))}
      </div>
      <div className="admin-panels">
        <section className="admin-panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Ritmo de reservas</h2>
              <p>Solicitudes por franja · datos guardados</p>
            </div>
            <button className="select-mini">
              Hoy <ChevronDown size={14} />
            </button>
          </div>
          <div className="bar-chart">
            {[
              ["17:00", 2],
              ["18:00", 4],
              ["19:00", 7],
              ["20:00", 10],
              ["21:00", 6],
              ["22:00", 3],
            ].map(([t, n]) => (
              <div className="bar-column" key={t}>
                <span style={{ height: `${Number(n) * 9}%` }} />
                <small>{t}</small>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <span>
              <i /> Reservas registradas
            </span>
            <small>Vista ilustrativa de agenda</small>
          </div>
        </section>
        <section className="admin-panel zone-panel">
          <div className="panel-heading">
            <div>
              <h2>Ocupación por zona</h2>
              <p>Reservas activas de la jornada</p>
            </div>
            <button className="icon-action">
              <ArrowUpRight size={16} />
            </button>
          </div>
          {zones.map((z, i) => (
            <div className="zone-meter" key={z}>
              <div>
                <span>{z}</span>
                <b>
                  {rs
                    .filter((r) => r.zone === z && r.status !== "Cancelada")
                    .reduce((a, r) => a + r.guests, 0)}{" "}
                  <small>/ {[40, 32, 28][i]}</small>
                </b>
              </div>
              <div className="meter">
                <i
                  style={{
                    width: `${Math.min(100, Math.round((rs.filter((r) => r.zone === z && r.status !== "Cancelada").reduce((a, r) => a + r.guests, 0) / [40, 32, 28][i]) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ))}
          <div className="zone-legend">
            <span>
              <i className="green" />
              Disponible
            </span>
            <span>
              <i className="amber" />
              Ocupación esperada
            </span>
          </div>
        </section>
      </div>
      <section className="admin-panel reservations-table">
        <div className="panel-heading">
          <div>
            <h2>Actividad reciente</h2>
            <p>Últimas solicitudes y cambios de estado</p>
          </div>
          <Link className="text-link" to="/admin/reservas">
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>
        <ReservationTable compact />
      </section>
    </AdminLayout>
  );
}
function ReservationTable({ compact = false }: { compact?: boolean }) {
  const rs = useStore((s) => s.reservations);
  const update = useStore((s) => s.updateStatus);
  const upsert = useStore((s) => s.upsertReservation);
  const [query, setQuery] = useState("");
  const list = rs.filter((r) =>
    `${r.code} ${r.name} ${r.zone}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="table-toolbar">
        <label className="search-box">
          <Search size={15} />
          <input
            placeholder="Buscar por nombre, código o zona"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {!compact && (
          <button
            className="button button-outline button-small"
            onClick={() => {
              const csv = [
                "Código,Cliente,Fecha,Hora,Personas,Zona,Estado",
                ...rs.map(
                  (r) =>
                    `${r.code},${r.name},${r.date},${r.time},${r.guests},${r.zone},${r.status}`,
                ),
              ].join("\n");
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([csv], { type: "text/csv" }),
              );
              a.download = "reservas-el-patio.csv";
              a.click();
            }}
          >
            Exportar CSV
          </button>
        )}
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>CÓDIGO</th>
              <th>CLIENTE</th>
              <th>FECHA · HORA</th>
              <th>PERSONAS</th>
              <th>ZONA</th>
              <th>ESTADO</th>
              <th>ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            {(compact ? list.slice(0, 4) : list).map((r) => (
              <tr key={r.code}>
                <td>
                  <b className="code-cell">{r.code}</b>
                </td>
                <td>
                  {r.name}
                  <small>{r.phone}</small>
                </td>
                <td>
                  {r.date}
                  <small>{r.time}</small>
                </td>
                <td>{r.guests} personas</td>
                <td>{r.zone.split(" / ")[0]}</td>
                <td>
                  <span
                    className={`status ${r.status === "Confirmada" ? "confirmed" : r.status === "En mesa" ? "present" : r.status === "Cancelada" ? "cancelled" : "pending"}`}
                  >
                    {r.status}
                  </span>
                </td>
                <td>
                  <select
                    aria-label={`Estado ${r.code}`}
                    value={r.status}
                    onChange={async (e) => {
                      const status = e.target.value as Reservation["status"];
                      update(r.code, status);
                      try {
                        const response = await fetch(
                          `/api/reservations/${r.code}/status`,
                          {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ status }),
                          },
                        );
                        if (response.ok) {
                          const data = (await response.json()) as {
                            reservation: Reservation;
                          };
                          upsert(data.reservation);
                        }
                      } catch {
                        // Local browser state remains usable without the demo server.
                      }
                    }}
                  >
                    <option>Pendiente</option>
                    <option>Confirmada</option>
                    <option>En mesa</option>
                    <option>Finalizada</option>
                    <option>Cancelada</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <p className="empty-state">
            No hay reservas que coincidan con la búsqueda.
          </p>
        )}
      </div>
    </>
  );
}
function AdminReservations() {
  return (
    <AdminLayout>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">OPERACIÓN · RESERVAS</span>
          <h2>Gestiona las visitas.</h2>
          <p>Confirma solicitudes, registra llegadas y consulta la agenda.</p>
        </div>
        <span className="beta-pill">
          {useStore((s) => s.reservations.length)} REGISTROS
        </span>
      </div>
      <section className="admin-panel reservations-table full-table">
        <ReservationTable />
      </section>
    </AdminLayout>
  );
}
function AdminGeneric() {
  const { section = "aforo" } = useParams();
  const title = section.charAt(0).toUpperCase() + section.slice(1);
  const rs = useStore((s) => s.reservations);
  if (section === "aforo")
    return (
      <AdminLayout>
        <div className="admin-page-head">
          <div>
            <span className="eyebrow">OPERACIÓN · CAPACIDAD</span>
            <h2>Vista de aforo.</h2>
            <p>Plano esquemático y actividad de reservas para la jornada.</p>
          </div>
        </div>
        <div className="aforo-layout">
          <section className="admin-panel floor-plan">
            <div className="panel-heading">
              <div>
                <h2>Mapa esquemático</h2>
                <p>Distribución ilustrativa · 25 mesas</p>
              </div>
              <span className="beta-pill">DEMO</span>
            </div>
            <div className="floor-grid">
              {Array.from({ length: 25 }, (_, i) => (
                <button
                  className={`table-spot ${i % 7 === 0 ? "occupied" : i % 4 === 0 ? "held" : ""}`}
                  key={i}
                  title={`Mesa ${i + 1}`}
                  onClick={(e) =>
                    (e.currentTarget as HTMLButtonElement).classList.toggle(
                      "selected",
                    )
                  }
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="zone-legend">
              <span>
                <i className="green" />
                Disponible
              </span>
              <span>
                <i className="amber" />
                Pendiente
              </span>
              <span>
                <i className="blue" />
                Confirmada
              </span>
              <span>
                <i className="red" />
                En mesa
              </span>
            </div>
          </section>
          <section className="admin-panel">
            <h2>Próximas llegadas</h2>
            {rs
              .filter(
                (r) => r.status === "Pendiente" || r.status === "Confirmada",
              )
              .map((r) => (
                <div className="arrival" key={r.code}>
                  <span className="arrival-time">{r.time}</span>
                  <div>
                    <b>{r.name}</b>
                    <small>
                      {r.guests} personas · {r.zone.split(" / ")[0]}
                    </small>
                  </div>
                  <span
                    className={`status ${r.status === "Confirmada" ? "confirmed" : "pending"}`}
                  >
                    {r.status}
                  </span>
                </div>
              ))}
          </section>
        </div>
      </AdminLayout>
    );
  return (
    <AdminLayout>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">GESTIÓN · EL PATIO</span>
          <h2>{title} del Patio.</h2>
          <p>Administra el contenido de demostración de tu espacio.</p>
        </div>
        <button
          className="button button-gold button-small"
          onClick={() =>
            alert(
              "Editor de contenido local: completa el formulario para crear una nueva entrada.",
            )
          }
        >
          ＋ Nueva entrada
        </button>
      </div>
      <div className="content-admin-grid">
        {(section === "eventos"
          ? events
          : section === "promociones"
            ? promos
            : section === "contenedores"
              ? vendors
              : [
                  {
                    title:
                      "Hoy: 2x1 en coctelería de autor hasta las 8:00 p. m.",
                    description: "Anuncio activo · demostración",
                  },
                ]
        ).map((item, i) => (
          <article className="content-admin-card" key={i}>
            <div
              className="content-admin-image"
              style={{
                backgroundImage: `url(${photo("image" in item ? item.image : events[i % events.length].image)})`,
              }}
            />
            <div>
              <span className="status confirmed">
                {i === 0 ? "Publicado" : "Programado"}
              </span>
              <h3>
                {"title" in item ? item.title : "name" in item ? item.name : ""}
              </h3>
              <p>
                {"description" in item
                  ? item.description
                  : "note" in item
                    ? item.note
                    : ""}
              </p>
              <div className="admin-card-actions">
                <button onClick={() => alert("Edición local de contenido")}>
                  Editar
                </button>
                <button
                  onClick={(e) => {
                    (e.currentTarget as HTMLButtonElement).textContent =
                      "Desactivado";
                  }}
                >
                  Desactivar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </AdminLayout>
  );
}
function AdminReports() {
  return (
    <AdminLayout>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">ANÁLISIS · DEMOSTRACIÓN</span>
          <h2>Reporte de actividad.</h2>
          <p>
            Indicadores calculados a partir de reservas guardadas en este
            navegador.
          </p>
        </div>
        <button
          className="button button-outline button-small"
          onClick={() => window.print()}
        >
          Imprimir reporte
        </button>
      </div>
      <div className="metric-grid">
        {[
          ["Reservas totales", useStore.getState().reservations.length],
          [
            "Confirmadas",
            useStore
              .getState()
              .reservations.filter((r) => r.status === "Confirmada").length,
          ],
          [
            "Personas registradas",
            useStore.getState().reservations.reduce((a, r) => a + r.guests, 0),
          ],
          [
            "Solicitudes pendientes",
            useStore
              .getState()
              .reservations.filter((r) => r.status === "Pendiente").length,
          ],
        ].map(([x, y]) => (
          <div className="metric-card" key={x}>
            <div>
              <span>{x}</span>
              <b>{y}</b>
            </div>
            <i>◫</i>
            <small>Datos de la Beta</small>
          </div>
        ))}
      </div>
      <section className="admin-panel reservations-table">
        <div className="panel-heading">
          <div>
            <h2>Desglose de reservas</h2>
            <p>No se muestran ingresos o ventas en esta versión.</p>
          </div>
        </div>
        <ReservationTable />
      </section>
    </AdminLayout>
  );
}
function AdminSettings() {
  const reset = useStore((s) => s.reset);
  const syncReservations = useStore((s) => s.syncReservations);
  const [done, setDone] = useState(false);
  const [integrationStates, setIntegrationStates] = useState<{
    openai: string;
    supabase: string;
  } | null>(null);
  useEffect(() => {
    fetch("/api/integrations")
      .then((response) => response.json())
      .then((data) =>
        setIntegrationStates({
          openai: data.openai.state,
          supabase: data.supabase.state,
        }),
      )
      .catch(() =>
        setIntegrationStates({
          openai: "backend_unavailable",
          supabase: "backend_unavailable",
        }),
      );
  }, []);
  return (
    <AdminLayout>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">CONFIGURACIÓN · BETA</span>
          <h2>Preferencias del espacio.</h2>
          <p>Valores de referencia editables para la demostración.</p>
        </div>
      </div>
      <div className="settings-grid">
        <section className="admin-panel settings-card">
          <h2>Conexiones de servicios</h2>
          <p>
            Estado verificado desde el servidor. Los secretos no se muestran en
            pantalla.
          </p>
          <div className="summary-line">
            <span>OpenAI</span>
            <b>{integrationStates?.openai ?? "checking"}</b>
          </div>
          <div className="summary-line">
            <span>Supabase</span>
            <b>{integrationStates?.supabase ?? "checking"}</b>
          </div>
          <p className="demo-note">
            Configura las claves privadas en .env.local y reinicia el backend.
            La migración debe aplicarse al proyecto Supabase.
          </p>
        </section>
        <section className="admin-panel settings-card">
          <h2>Información del espacio</h2>
          <label className="field-label">
            NOMBRE
            <input defaultValue="El Patio — Container Park" />
          </label>
          <label className="field-label">
            DIRECCIÓN
            <input defaultValue="Cra. 44 # 19B - 75, Pasto" />
          </label>
          <label className="field-label">
            WHATSAPP DE PRUEBAS
            <input defaultValue="+57 313 733 0531" />
          </label>
          <p className="demo-note">
            Los cambios de esta pantalla son de presentación; no alteran la
            información de contacto configurada.
          </p>
        </section>
        <section className="admin-panel settings-card">
          <h2>Datos de demostración</h2>
          <p>
            Restaurar las tres reservas ficticias iniciales y la secuencia de
            códigos.
          </p>
          <button
            className="button button-outline"
            onClick={async () => {
              if (
                window.confirm(
                  "¿Restaurar los datos de demostración? Las reservas creadas localmente se eliminarán.",
                )
              ) {
                try {
                  const response = await fetch("/api/reset-demo", {
                    method: "POST",
                  });
                  if (response.ok) {
                    const data = (await response.json()) as {
                      reservations: Reservation[];
                      nextCode: number;
                    };
                    syncReservations(data.reservations, data.nextCode);
                  } else {
                    reset();
                  }
                } catch {
                  reset();
                }
                setDone(true);
              }
            }}
          >
            Resetear datos de demo
          </button>
          {done && (
            <p className="form-success">Datos de demostración restaurados.</p>
          )}
          <hr />
          <p>
            <ShieldCheck size={15} /> Panel sin autenticación de producción. No
            uses datos personales reales.
          </p>
        </section>
      </div>
    </AdminLayout>
  );
}
function AdminAssistant() {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  return (
    <AdminLayout>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">HERRAMIENTAS · CONTENIDO</span>
          <h2>Asistente de redacción local.</h2>
          <p>
            Convierte una idea en un borrador para revisar. No se conecta a un
            modelo externo.
          </p>
        </div>
      </div>
      <section className="admin-panel writer-panel">
        <label className="field-label">
          TU IDEA
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ej.: Viernes de salsa y 2x1 en mojitos desde las 7 p. m."
          />
        </label>
        <button
          className="button button-gold"
          onClick={() => {
            const day =
              input.match(
                /lunes|martes|miércoles|jueves|viernes|sábado|domingo/i,
              )?.[0] || "Fecha por definir";
            const hour =
              input.match(
                /\d{1,2}(?::\d\d)?\s*(?:p\.?\s*m\.?|a\.?\s*m\.?)/i,
              )?.[0] || "horario por confirmar";
            setAnswer(
              input.trim()
                ? `Título sugerido: ${input.split(/ y | desde /i)[0] || "Nuevo plan en El Patio"}\n\nDescripción: ${input.trim()}\n\nFecha sugerida: ${day}\nHorario: ${hour}\n\nCondiciones: Completar antes de publicar.\nLlamado a la acción: Reserva tu lugar.`
                : "Escribe una idea para preparar un borrador.",
            );
          }}
        >
          Redactar borrador <Sparkles size={15} />
        </button>
        {answer && (
          <div className="draft-result">
            <span className="eyebrow">BORRADOR EDITABLE · NO PUBLICADO</span>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            <button
              className="button button-outline button-small"
              onClick={() =>
                alert("Borrador guardado únicamente en esta sesión.")
              }
            >
              Guardar borrador
            </button>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);
  useEffect(() => {
    if (!open) return;
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => setAiConfigured(Boolean(data.integrations?.openai)))
      .catch(() => setAiConfigured(false));
  }, [open]);
  async function respond(q: string) {
    const history = messages.map((item) => ({
      role: item.startsWith("Tu:") ? ("user" as const) : ("assistant" as const),
      content: item.replace(/^(Tu: |Anfitrion: )/, ""),
    }));
    const next = [...history, { role: "user" as const, content: q }];
    setMessages((current) => [...current, `Tu: ${q}`]);
    setThinking(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error || "El asistente no esta disponible.");
      setMessages((current) => [...current, `Anfitrion: ${payload.reply}`]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo conectar con el asistente.";
      setMessages((current) => [...current, `Anfitrion: ${message}`]);
    } finally {
      setThinking(false);
    }
  }
  return (
    <>
      <button className="assistant-launch" onClick={() => setOpen(!open)}>
        <Sparkles size={16} />
        <span>Anfitrión digital</span>
      </button>
      {open && (
        <aside className="assistant-panel">
          <header>
            <span className="assistant-avatar">✳</span>
            <div>
              <b>Anfitrión de El Patio</b>
              <small>
                <i />{" "}
                {aiConfigured
                  ? "OpenAI conectado"
                  : "IA pendiente de configuracion"}
              </small>
            </div>
            <button onClick={() => setOpen(false)}>
              <X size={17} />
            </button>
          </header>
          <div className="assistant-messages">
            <p>¡Hola! ¿Te ayudo a planear tu visita?</p>
            {thinking && (
              <p className="assistant-thinking">Consultando El Patio...</p>
            )}
            {messages.map((m, i) => (
              <p className={m.startsWith("Tu:") ? "user-message" : ""} key={i}>
                {m}
              </p>
            ))}
          </div>
          <div className="quick-asks">
            {[
              "¿Qué eventos hay?",
              "¿Puedo llevar mascota?",
              "Ver promociones",
            ].map((q) => (
              <button key={q} onClick={() => respond(q)}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) respond(value.trim());
              setValue("");
            }}
          >
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Escribe tu pregunta…"
            />
            <button aria-label="Enviar">
              <ArrowRight size={16} />
            </button>
          </form>
          <small>
            {aiConfigured
              ? "Respuestas con OpenAI; disponibilidad consultada en el backend local."
              : "Configura OPENAI_API_KEY en el servidor para activar la IA."}
          </small>
        </aside>
      )}
    </>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/eventos" element={<EventsPage />} />
      <Route path="/eventos/:id" element={<EventDetail />} />
      <Route path="/promociones" element={<PromosPage />} />
      <Route path="/reservar" element={<ReservePage />} />
      <Route path="/reserva/:code" element={<ReservationLookup />} />
      <Route path="/contenedores" element={<DirectoryPage />} />
      <Route path="/contenedores/:id" element={<DirectoryPage />} />
      <Route path="/nosotros" element={<AboutPage />} />
      <Route path="/contacto" element={<AboutPage />} />
      <Route path="/admin" element={<AdminHome />} />
      <Route path="/admin/reservas" element={<AdminReservations />} />
      <Route path="/admin/aforo" element={<AdminGeneric />} />
      <Route path="/admin/:section" element={<AdminGeneric />} />
      <Route path="/admin/reportes" element={<AdminReports />} />
      <Route path="/admin/asistente" element={<AdminAssistant />} />
      <Route path="/admin/configuracion" element={<AdminSettings />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
