import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, isAbsolute, join, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { handleAssistant } from "./openai.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const projectRoot = join(here, "..");
const distRoot = join(projectRoot, "dist");
const dataRoot = join(here, "data");
const dataFile = join(dataRoot, "reservations.json");
const port = Number(process.env.DEMO_PORT || 4174);
const today = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Bogota",
}).format(new Date());
const zones = [
  "Central / Tarima",
  "Cubierta / Familiar",
  "Pet-Friendly / Terraza",
];
const statuses = [
  "Pendiente",
  "Confirmada",
  "En mesa",
  "Finalizada",
  "Cancelada",
];
const initialReservations = [
  {
    code: "PATIO-101",
    name: "Camila Demo",
    phone: "3000000001",
    date: today,
    time: "19:00",
    tableCode: "T-01",
    guests: 4,
    zone: zones[0],
    status: "Confirmada",
    occasion: "Salida con amigos",
  },
  {
    code: "PATIO-102",
    name: "Andrés Invitado",
    phone: "3000000002",
    date: today,
    time: "20:00",
    tableCode: "F-03",
    guests: 6,
    zone: zones[1],
    status: "Pendiente",
    occasion: "Cumpleaños",
  },
  {
    code: "PATIO-103",
    name: "Valentina Demo",
    phone: "3000000003",
    date: today,
    time: "20:30",
    tableCode: "P-01",
    guests: 2,
    zone: zones[2],
    status: "En mesa",
    occasion: "Cita",
  },
];
const tableInventory = [
  ...Array.from({ length: 10 }, (_, i) => ({
    code: `T-${String(i + 1).padStart(2, "0")}`,
    zone: zones[0],
    capacity: [2, 4, 4, 6, 4, 2, 6, 4, 4, 4][i],
    x: 12 + (i % 5) * 19,
    y: 23 + Math.floor(i / 5) * 45,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    code: `F-${String(i + 1).padStart(2, "0")}`,
    zone: zones[1],
    capacity: [4, 4, 6, 4, 4, 4, 4, 2][i],
    x: 13 + (i % 4) * 24,
    y: 24 + Math.floor(i / 4) * 48,
  })),
  ...Array.from({ length: 7 }, (_, i) => ({
    code: `P-${String(i + 1).padStart(2, "0")}`,
    zone: zones[2],
    capacity: [2, 4, 4, 4, 4, 4, 6][i],
    x: 15 + (i % 4) * 24,
    y: 25 + Math.floor(i / 4) * 48,
  })),
].map((table) => ({
  ...table,
  status: "active",
  features:
    table.zone === zones[2]
      ? ["Pet-friendly", "Aire libre"]
      : table.zone === zones[0]
        ? ["Cerca de tarima"]
        : ["Cubierta"],
}));
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

let writeQueue = Promise.resolve();
function serialized(work) {
  const result = writeQueue.then(work);
  writeQueue = result.catch(() => {});
  return result;
}

async function readDatabase() {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const database = { reservations: initialReservations, holds: [] };
    await writeDatabase(database);
    return database;
  }
}

async function writeDatabase(database) {
  await mkdir(dataRoot, { recursive: true });
  const temporary = `${dataFile}.tmp`;
  await writeFile(temporary, JSON.stringify(database, null, 2), "utf8");
  await rename(temporary, dataFile);
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 16_384)
      throw new Error("El formulario supera el límite permitido.");
  }
  return JSON.parse(body || "{}");
}

function validReservation(data) {
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const date = typeof data.date === "string" ? data.date : "";
  const time = typeof data.time === "string" ? data.time : "";
  const guests = Number(data.guests);
  if (name.length < 3 || name.length > 80) return "Escribe un nombre válido.";
  if (!/^\+?[\d\s().-]{8,20}$/.test(phone))
    return "Revisa el número de WhatsApp.";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(`${date}T12:00:00Z`))
  )
    return "Elige una fecha válida.";
  if (!/^\d{2}:\d{2}$/.test(time)) return "Elige una hora válida.";
  if (!Number.isInteger(guests) || guests < 2 || guests > 16)
    return "El grupo debe ser de 2 a 16 personas.";
  if (!zones.includes(data.zone)) return "Elige una zona válida.";
  return null;
}

async function probe(url, headers) {
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    return {
      state: response.ok
        ? "connected"
        : response.status === 404
          ? "schema_missing"
          : "credentials_rejected",
    };
  } catch {
    return { state: "unreachable" };
  }
}

async function handleApi(request, response, url) {
  if (request.method === "GET" && url.pathname === "/api/integrations") {
    const openai = process.env.OPENAI_API_KEY
      ? await probe("https://api.openai.com/v1/models", {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        })
      : { state: "not_configured" };
    let supabase = { state: "not_configured" };
    const supabaseSecret =
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (process.env.SUPABASE_URL && supabaseSecret) {
      const base = process.env.SUPABASE_URL.replace(/\/$/, "");
      const key = supabaseSecret;
      supabase = await probe(`${base}/rest/v1/zones?select=id&limit=1`, {
        apikey: key,
      });
    }
    return sendJson(response, 200, { openai, supabase });
  }

  if (request.method === "POST" && url.pathname === "/api/assistant") {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, {
        error: error.message || "No pudimos leer el mensaje.",
      });
    }
    const result = await handleAssistant(body, `http://127.0.0.1:${port}`);
    return sendJson(response, result.status, result.body);
  }

  if (request.method === "GET" && url.pathname === "/api/tables") {
    const date = url.searchParams.get("date");
    const time = url.searchParams.get("time");
    const guests = Number(url.searchParams.get("guests") || 1);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date || "") ||
      !/^\d{2}:\d{2}$/.test(time || "")
    )
      return sendJson(response, 422, {
        error: "Fecha y hora válidas son obligatorias.",
      });
    const database = await readDatabase();
    const now = Date.now();
    database.holds = (database.holds || []).filter(
      (hold) => hold.expiresAt > now,
    );
    const requested = new Date(`${date}T${time}:00-05:00`).getTime();
    const end = requested + 2 * 60 * 60 * 1000;
    const tables = tableInventory.map((table) => {
      const booked = database.reservations.some(
        (r) =>
          r.tableCode === table.code &&
          !["Cancelada", "Finalizada"].includes(r.status) &&
          new Date(`${r.date}T${r.time}:00-05:00`).getTime() < end &&
          new Date(`${r.date}T${r.time}:00-05:00`).getTime() +
            2 * 60 * 60 * 1000 >
            requested,
      );
      const held = database.holds.some((h) => {
        if (h.tableCode !== table.code || h.expiresAt <= now) return false;
        const start = new Date(`${h.date}T${h.time}:00-05:00`).getTime();
        return start < end && start + 2 * 60 * 60 * 1000 > requested;
      });
      return {
        ...table,
        availability: booked
          ? "reserved"
          : held
            ? "held"
            : table.capacity >= guests
              ? "available"
              : "small",
      };
    });
    return sendJson(response, 200, {
      tables,
      source: "local-demo",
      illustrative: true,
    });
  }

  if (request.method === "POST" && url.pathname === "/api/table-holds") {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
    const selectedTable = tableInventory.find(
      (table) => table.code === body.tableCode,
    );
    if (
      !selectedTable ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.date || "") ||
      !/^\d{2}:\d{2}$/.test(body.time || "") ||
      Number(body.guests) > selectedTable.capacity
    )
      return sendJson(response, 422, {
        error: "Mesa, fecha u hora no válidas.",
      });
    return serialized(async () => {
      const database = await readDatabase();
      const now = Date.now();
      database.holds = (database.holds || []).filter(
        (hold) => hold.expiresAt > now,
      );
      const requested = new Date(
        `${body.date}T${body.time}:00-05:00`,
      ).getTime();
      const requestedEnd = requested + 2 * 60 * 60 * 1000;
      const occupied = database.reservations.some((r) => {
        if (
          r.tableCode !== body.tableCode ||
          ["Cancelada", "Finalizada"].includes(r.status)
        )
          return false;
        const start = new Date(`${r.date}T${r.time}:00-05:00`).getTime();
        return start < requestedEnd && start + 2 * 60 * 60 * 1000 > requested;
      });
      const held = database.holds.some((h) => {
        if (h.tableCode !== body.tableCode) return false;
        const start = new Date(`${h.date}T${h.time}:00-05:00`).getTime();
        return start < requestedEnd && start + 2 * 60 * 60 * 1000 > requested;
      });
      if (occupied || held)
        return sendJson(response, 409, {
          error: "Esa mesa acaba de ser tomada. Actualiza la disponibilidad.",
        });
      const token = randomUUID();
      const hold = {
        token,
        tableCode: body.tableCode,
        date: body.date,
        time: body.time,
        guests: Number(body.guests),
        expiresAt: now + 5 * 60 * 1000,
      };
      database.holds.push(hold);
      await writeDatabase(database);
      return sendJson(response, 201, { hold, expiresInSeconds: 300 });
    });
  }

  if (
    request.method === "POST" &&
    url.pathname === "/api/table-holds/release"
  ) {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, { error: error.message });
    }
    return serialized(async () => {
      const database = await readDatabase();
      database.holds = (database.holds || []).filter(
        (hold) => hold.token !== body.token,
      );
      await writeDatabase(database);
      return sendJson(response, 200, { ok: true });
    });
  }

  if (request.method === "GET" && url.pathname === "/api/health") {
    return sendJson(response, 200, {
      ok: true,
      storage: "local-file",
      shared: true,
      integrations: {
        openai: Boolean(process.env.OPENAI_API_KEY),
        supabase: Boolean(
          process.env.SUPABASE_URL &&
          (process.env.SUPABASE_SECRET_KEY ||
            process.env.SUPABASE_SERVICE_ROLE_KEY),
        ),
      },
    });
  }

  if (request.method === "GET" && url.pathname === "/api/reservations") {
    const database = await readDatabase();
    const nextCode =
      Math.max(
        103,
        ...database.reservations.map(
          (item) => Number(item.code.split("-")[1]) || 0,
        ),
      ) + 1;
    return sendJson(response, 200, {
      reservations: database.reservations,
      nextCode,
    });
  }

  if (request.method === "POST" && url.pathname === "/api/reservations") {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, {
        error: error.message || "No pudimos leer la solicitud.",
      });
    }
    const validationError = validReservation(body);
    if (validationError)
      return sendJson(response, 422, { error: validationError });
    return serialized(async () => {
      const database = await readDatabase();
      const nextCode =
        Math.max(
          103,
          ...database.reservations.map(
            (item) => Number(item.code.split("-")[1]) || 0,
          ),
        ) + 1;
      const reservation = {
        code: `PATIO-${nextCode}`,
        name: body.name.trim(),
        phone: body.phone.trim(),
        date: body.date,
        time: body.time,
        guests: Number(body.guests),
        zone: body.zone,
        status: "Pendiente",
        occasion: body.occasion || "Salida con amigos",
        tableCode: body.tableCode || null,
      };
      if (
        body.tableCode &&
        !(database.holds || []).some(
          (h) =>
            h.token === body.holdToken &&
            h.tableCode === body.tableCode &&
            h.date === body.date &&
            h.time === body.time &&
            h.guests === Number(body.guests) &&
            h.expiresAt > Date.now(),
        )
      )
        return sendJson(response, 409, {
          error: "El bloqueo venció. Elige de nuevo una mesa disponible.",
        });
      if (body.tableCode)
        database.holds = (database.holds || []).filter(
          (h) => h.token !== body.holdToken,
        );
      database.reservations.unshift(reservation);
      await writeDatabase(database);
      return sendJson(response, 201, { reservation, storage: "local-file" });
    });
  }

  const statusMatch = url.pathname.match(
    /^\/api\/reservations\/(PATIO-\d+)\/status$/,
  );
  if (request.method === "PATCH" && statusMatch) {
    let body;
    try {
      body = await readBody(request);
    } catch (error) {
      return sendJson(response, 400, {
        error: error.message || "No pudimos leer la solicitud.",
      });
    }
    if (!statuses.includes(body.status))
      return sendJson(response, 422, { error: "Estado de reserva no válido." });
    return serialized(async () => {
      const database = await readDatabase();
      const reservation = database.reservations.find(
        (item) => item.code === statusMatch[1],
      );
      if (!reservation)
        return sendJson(response, 404, {
          error: "No encontramos esa reserva.",
        });
      reservation.status = body.status;
      await writeDatabase(database);
      return sendJson(response, 200, { reservation });
    });
  }

  if (request.method === "POST" && url.pathname === "/api/reset-demo") {
    await serialized(() =>
      writeDatabase({ reservations: initialReservations, holds: [] }),
    );
    return sendJson(response, 200, {
      reservations: initialReservations,
      nextCode: 104,
    });
  }

  return sendJson(response, 404, { error: "Ruta no disponible." });
}

async function serveStatic(request, response, pathname) {
  if (!existsSync(distRoot)) {
    response.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    return response.end("Primero compila la web con npm run build.");
  }
  const cleanPath = decodeURIComponent(pathname).replace(/^\/+/, "");
  const requestedPath = normalize(join(distRoot, cleanPath));
  const relativePath = relative(distRoot, requestedPath);
  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }
  let filePath = requestedPath;
  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type":
        mimeTypes[extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    return response.end(file);
  } catch {
    filePath = join(distRoot, "index.html");
    try {
      const file = await readFile(filePath);
      response.writeHead(200, {
        "Content-Type": mimeTypes[".html"],
        "X-Content-Type-Options": "nosniff",
      });
      return response.end(file);
    } catch {
      response.writeHead(404);
      return response.end("No se encontró la página.");
    }
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(
    request.url || "/",
    `http://${request.headers.host || "localhost"}`,
  );
  try {
    if (url.pathname.startsWith("/api/"))
      return await handleApi(request, response, url);
    if (request.method !== "GET" && request.method !== "HEAD")
      return sendJson(response, 405, { error: "Método no permitido." });
    return await serveStatic(request, response, url.pathname);
  } catch {
    return sendJson(response, 500, {
      error: "No pudimos guardar los datos. Intenta de nuevo.",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`El Patio Demo listo en http://localhost:${port}`);
  console.log(
    "API local activa; las reservas se guardan en server/data/reservations.json",
  );
  console.log(
    "En la red local, otros dispositivos pueden usar la dirección IP de este equipo y el mismo puerto.",
  );
});
