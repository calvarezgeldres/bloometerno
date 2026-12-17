# Bloom Eterno

Tienda online de insumos para bisutería artesanal en Chile: piedras naturales, mostacillas, cristales y herramientas. Incluye panel de administración en `/admin`.

**Stack:** React 18 + Vite + TypeScript · Vercel Serverless Functions · Neon (Postgres) · Vercel Blob · Mercado Pago.

## Documentación

- [docs/NEGOCIO.md](docs/NEGOCIO.md): de qué se trata el negocio, flujo de compra y operación.
- [CLAUDE.md](CLAUDE.md): arquitectura, modelo de datos, flujos y reglas técnicas.
- [AGENTS.md](AGENTS.md): punto de entrada para asistentes de IA (Claude Code, Cursor, Codex, Copilot…).

## Correr en local

```bash
npm install
cp .env.example .env   # completa las variables (ver comentarios del archivo)
npm run dev            # solo frontend; para las funciones /api usa `vercel dev`
```

Diseño original en Figma: https://www.figma.com/design/80Ruv2mYLeOUTmck0B7CEk/Dise%C3%B1o-tienda-online-Bloom-Eterno

## Páginas pre-armadas (SEO)

`npm run build` deja cada página pública con su contenido ya escrito en el HTML (portada, productos, cada ficha, Nosotros, Contacto y políticas), para que Google y los asistentes de IA la lean sin ejecutar JavaScript. Lo hace `scripts/prerender.mjs` con el catálogo de Neon del momento del build; si no hay `DATABASE_URL`, arma solo las páginas fijas.

Un producto creado o editado en `/admin` se ve en la tienda al instante, pero su HTML pre-armado se actualiza en el siguiente deploy. Para no depender de un push, un cron de Vercel regenera el sitio **una vez al día** (`api/rebuild.ts`, 07:00 UTC). Para activarlo, en Vercel:

1. **Settings → Git → Deploy Hooks:** crear un hook para la rama `main` y copiar la URL.
2. **Settings → Environment Variables** (Production):
   - `VERCEL_DEPLOY_HOOK_URL` = la URL del paso 1.
   - `CRON_SECRET` = un texto largo cualquiera (protege `/api/rebuild` para que nadie más dispare deploys).
3. Redeploy. El cron aparece en **Settings → Cron Jobs**.

Si se necesita antes (por ejemplo, tras una carga masiva), basta con **Deployments → Redeploy** en Vercel.
