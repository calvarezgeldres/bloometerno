import { ReactNode } from "react";
import { BrowserRouter, StaticRouter, Routes, Route } from "react-router";
import { StoreProvider, CatalogSnapshot } from "./context/StoreContext";
import { PageLayout } from "./components/PageLayout";
import { ScrollToTop } from "./components/ScrollToTop";
import { StorePage } from "./pages/StorePage";
import { ProductosPage } from "./pages/ProductosPage";
import { ProductoDetallePage } from "./pages/ProductoDetallePage";
import { NosotrosPage } from "./pages/NosotrosPage";
import { ContactoPage } from "./pages/ContactoPage";
import { PoliticaEnviosPage } from "./pages/PoliticaEnviosPage";
import { CambiosDevolucionesPage } from "./pages/CambiosDevolucionesPage";
import { PrivacidadPage } from "./pages/PrivacidadPage";
import { AdminPage } from "./pages/AdminPage";
import { PagoResultadoPage } from "./pages/PagoResultadoPage";
import { PagoErrorPage } from "./pages/PagoErrorPage";
import { NoEncontradaPage } from "./pages/NoEncontradaPage";

function StoreLayout() {
  return (
    <PageLayout>
      <StorePage />
    </PageLayout>
  );
}

function Router({ location, children }: { location?: string; children: ReactNode }) {
  return location === undefined ? <BrowserRouter>{children}</BrowserRouter> : <StaticRouter location={location}>{children}</StaticRouter>;
}

/**
 * En el navegador usa la URL real (BrowserRouter). Al pre-armar las páginas en el build
 * (src/entry-server.tsx) recibe la ruta a dibujar en `location` y el catálogo en `snapshot`.
 */
export default function App({ snapshot, location }: { snapshot?: CatalogSnapshot; location?: string }) {
  return (
    <StoreProvider snapshot={snapshot}>
      <Router location={location}>
        <ScrollToTop />
        <div
          style={{
            fontFamily: "var(--font-body)",
            backgroundColor: "var(--background)",
            color: "var(--foreground)",
            // "clip" y no "hidden": hidden convierte este div en contenedor de scroll y el
            // encabezado sticky deja de quedarse fijo arriba al bajar.
            overflowX: "clip",
            minHeight: "100vh",
          }}
        >
          <style>{`
            *, *::before, *::after { box-sizing: border-box; }

            ::selection {
              background-color: var(--gold-light);
              color: var(--foreground);
            }

            ::-webkit-scrollbar { width: 6px; }
            ::-webkit-scrollbar-track { background: transparent; }
            ::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 3px; }
            ::-webkit-scrollbar-thumb:hover { background: var(--muted-foreground); }

            @media (max-width: 1024px) {
              .max-lg\\:grid-cols-1 { grid-template-columns: 1fr !important; }
              .max-lg\\:grid-cols-2 { grid-template-columns: 1fr 1fr !important; }
              .max-lg\\:gap-12 { gap: 3rem !important; }
            }

            @media (max-width: 640px) {
              .max-sm\\:grid-cols-1 { grid-template-columns: 1fr !important; }
              .max-sm\\:grid-cols-2 { grid-template-columns: 1fr 1fr !important; }
            }
          `}</style>

          <Routes>
            <Route path="/" element={<StoreLayout />} />
            <Route path="/productos" element={<ProductosPage />} />
            <Route path="/producto/:id" element={<ProductoDetallePage />} />
            <Route path="/nosotros" element={<NosotrosPage />} />
            <Route path="/contacto" element={<ContactoPage />} />
            <Route path="/politica-de-envios" element={<PoliticaEnviosPage />} />
            <Route path="/cambios-y-devoluciones" element={<CambiosDevolucionesPage />} />
            <Route path="/privacidad" element={<PrivacidadPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/pago-resultado" element={<PagoResultadoPage />} />
            <Route path="/pago-error" element={<PagoErrorPage />} />
            <Route path="*" element={<NoEncontradaPage />} />
          </Routes>
        </div>
      </Router>
    </StoreProvider>
  );
}
