  import { createRoot, hydrateRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import type { CatalogSnapshot } from "./app/context/StoreContext";
  import "./styles/index.css";

  // Las páginas pre-armadas en el build (scripts/prerender.mjs) traen el HTML ya dibujado y
  // el catálogo con que se dibujó: React solo "despierta" ese HTML. Las demás (/admin, pagos,
  // productos creados después del último build) llegan vacías y se dibujan desde cero.
  const root = document.getElementById("root")!;
  const catalogScript = document.getElementById("bloom-catalog");

  // Solo si la URL es exactamente la que se armó: con ?categoria= o ?variante= el contenido
  // cambia, y despertar un HTML distinto da errores. En ese caso se dibuja desde cero.
  const prerenderedPath = catalogScript?.dataset.path;
  if (catalogScript && prerenderedPath === location.pathname + location.search) {
    const snapshot: CatalogSnapshot = JSON.parse(catalogScript.textContent || "{}");
    hydrateRoot(root, <App snapshot={snapshot} />);
  } else {
    createRoot(root).render(<App />);
  }
