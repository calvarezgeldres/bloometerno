import { renderToString } from "react-dom/server";
import App from "./app/App";
import type { CatalogSnapshot } from "./app/context/StoreContext";
import productsHandler from "../api/products";
import categoriesHandler from "../api/categories";
import settingsHandler from "../api/settings";

// Entrada para el build, no para el navegador: scripts/prerender.mjs la compila con
// `vite build --ssr`, lee el catálogo con loadCatalog() y llama a render() con cada
// ruta pública para escribir su HTML.

export function render(url: string, snapshot: CatalogSnapshot): string {
  return renderToString(<App location={url} snapshot={snapshot} />);
}

/**
 * Lee el catálogo con los mismos handlers que usa /api (GET), así las filas tienen
 * exactamente la forma que recibe el navegador y no hay una segunda copia de las queries.
 */
export async function loadCatalog(): Promise<CatalogSnapshot> {
  const [products, categories, settings] = await Promise.all([
    callGet(productsHandler),
    callGet(categoriesHandler),
    callGet(settingsHandler),
  ]);
  return {
    products,
    categories,
    // Solo lo público: los datos bancarios no se escriben en el HTML
    settings: {
      contactEmail: settings.contact_email,
      whatsappNumber: settings.whatsapp_number,
      freeShippingThreshold: settings.free_shipping_threshold,
    },
  };
}

type Handler = (req: any, res: any) => unknown;

async function callGet(handler: Handler): Promise<any> {
  let status = 200;
  let body: any;
  const res = {
    setHeader: () => res,
    status: (code: number) => ((status = code), res),
    json: (data: unknown) => ((body = data), res),
    send: (data: unknown) => ((body = data), res),
    end: () => res,
  };
  await handler({ method: "GET", query: {}, headers: {}, cookies: {} }, res);
  if (status !== 200) throw new Error(`La API respondió ${status}: ${JSON.stringify(body)}`);
  return body;
}
