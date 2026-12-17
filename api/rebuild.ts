import type { VercelRequest, VercelResponse } from "@vercel/node";

// Regenera las páginas pre-armadas (scripts/prerender.mjs) una vez al día, con el cron
// de vercel.json. Las páginas se arman en el build con el catálogo de ese momento: sin
// esto, un producto nuevo o un precio cambiado no llegaría al HTML que leen los buscadores
// hasta el próximo push. En la tienda se ven al instante igual (la app los pide a /api).
//
// No se llama en cada cambio del panel: una carga masiva de 50 productos dispararía 50
// deploys, y el plan Hobby de Vercel permite 100 al día.
//
// Variables (Vercel → Settings → Environment Variables):
//   VERCEL_DEPLOY_HOOK_URL  Deploy Hook de la rama main (Settings → Git → Deploy Hooks)
//   CRON_SECRET             cualquier texto largo; Vercel lo manda en el cron y así nadie
//                           más puede disparar deploys llamando a esta URL

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: "No autorizado" });
  }

  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) return res.status(200).json({ ok: false, motivo: "VERCEL_DEPLOY_HOOK_URL no está configurada" });

  try {
    const r = await fetch(hook, { method: "POST" });
    if (!r.ok) throw new Error(`El Deploy Hook respondió ${r.status}`);
    return res.status(200).json({ ok: true });
  } catch (err: any) {
    console.error("[/api/rebuild]", err);
    return res.status(502).json({ error: err.message ?? "No se pudo llamar al Deploy Hook" });
  }
}
