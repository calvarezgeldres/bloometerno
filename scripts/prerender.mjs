// Pre-armado de las páginas públicas (Fase 2 de SEO). Corre al final de `npm run build`:
//   1. vite build                         -> dist/ (la app de siempre)
//   2. vite build --ssr src/entry-server  -> dist-server/ (la app para dibujar en Node)
//   3. este script                        -> un HTML con el contenido ya dibujado por ruta
//
// Sin esto, buscadores y asistentes de IA reciben un <div id="root"></div> vacío.
// Lee el catálogo de Neon (DATABASE_URL) en el momento del build: un producto creado
// después aparece igual en la tienda, solo que sin pre-armar hasta el próximo deploy
// (ver README, "Deploy Hook"). Si no hay base de datos, pre-arma solo las páginas fijas
// y el build sigue adelante.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SERVER_ENTRY = path.join(ROOT, "dist-server", "entry-server.js");

/** Páginas fijas que se pre-arman. Las de producto se agregan desde el catálogo. */
const STATIC_ROUTES = ["/", "/productos", "/nosotros", "/contacto", "/politica-de-envios", "/cambios-y-devoluciones", "/privacidad"];

// En local la conexión está en .env; en Vercel viene en las variables del proyecto
if (!process.env.DATABASE_URL && fs.existsSync(path.join(ROOT, ".env"))) process.loadEnvFile(path.join(ROOT, ".env"));

const { render, loadCatalog } = await import(pathToFileURL(SERVER_ENTRY).href);
// Si el script ya corrió sobre este dist/, index.html es la portada armada: la plantilla es app.html
const appShell = path.join(DIST, "app.html");
const template = fs.readFileSync(fs.existsSync(appShell) ? appShell : path.join(DIST, "index.html"), "utf-8");
if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html no tiene <div id="root"></div>');

// La app sin pre-armar, para /admin, los pagos y los productos nuevos (rewrites de vercel.json).
// index.html pasa a ser la portada ya dibujada.
fs.writeFileSync(path.join(DIST, "app.html"), template);

let snapshot;
try {
  snapshot = await loadCatalog();
} catch (err) {
  console.warn(`[prerender] Sin catálogo (${err.message}). Se pre-arman solo las páginas fijas.`);
  snapshot = { products: [], categories: [], settings: {} };
}

const routes = [...STATIC_ROUTES, ...snapshot.products.map((p) => `/producto/${encodeURIComponent(p.id)}`)];

// Sin catálogo, /productos y la portada saldrían vacías: mejor dejarlas en la app normal
const skip = snapshot.products.length === 0 ? new Set(["/", "/productos"]) : new Set();

for (const route of routes) {
  if (skip.has(route)) continue;
  const appHtml = render(route, snapshot);
  // JSON dentro de <script>: "<" escapado para que un texto con "</script>" no lo corte
  const data = JSON.stringify(snapshot).replace(/</g, "\\u003c");
  const html = template
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
    .replace(
      '<script type="module"',
      `<script id="bloom-catalog" type="application/json" data-path="${route}">${data}</script>\n    <script type="module"`
    );
  const file = route === "/" ? path.join(DIST, "index.html") : path.join(DIST, decodeURIComponent(route.slice(1)), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

console.log(`[prerender] ${routes.length - skip.size} páginas pre-armadas (${snapshot.products.length} productos).`);
