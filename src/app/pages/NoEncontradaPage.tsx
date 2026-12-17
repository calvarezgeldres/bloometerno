import React from "react";
import { Link } from "react-router";
import { PageLayout } from "../components/PageLayout";
import { useNoIndex } from "../hooks/useNoIndex";

/**
 * Cualquier ruta que no es de la tienda. Antes mostraba la portada, y para Google cada
 * URL inventada era una copia del inicio. En producción Vercel debería responder 404
 * antes de llegar aquí (public/404.html), pero si la app igual se carga, al menos la
 * página dice que no existe y pide no ser indexada.
 */
export const NoEncontradaPage: React.FC = () => {
  useNoIndex();

  return (
    <PageLayout>
      <main style={{ backgroundColor: "var(--background)", minHeight: "60vh", textAlign: "center", padding: "6rem 1rem" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: "1.8rem", color: "var(--heading)", margin: "0 0 0.75rem" }}>
          Página no encontrada
        </h1>
        <p style={{ color: "var(--muted-foreground)", margin: "0 0 1.5rem" }}>
          Puede que el enlace esté incompleto o que la página ya no exista.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/" style={buttonStyle}>
            Ir al inicio
          </Link>
          <Link to="/productos" style={{ ...buttonStyle, backgroundColor: "transparent", color: "var(--primary)", border: "1px solid var(--primary)" }}>
            Ver productos
          </Link>
        </div>
      </main>
    </PageLayout>
  );
};

const buttonStyle: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: "var(--primary)",
  color: "var(--primary-foreground)",
  padding: "0.7rem 1.6rem",
  borderRadius: "2rem",
  fontSize: "0.78rem",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  textDecoration: "none",
};
