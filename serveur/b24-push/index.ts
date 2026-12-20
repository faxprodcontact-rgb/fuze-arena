// 24 h à Bayonne : envoie les notifications des défis aux téléphones abonnés.
// Appelée chaque minute par la base (cron b24-defis) quand un défi vient d'apparaître,
// et par b24_push_abonner (body { test: endpoint }) pour une notification de bienvenue.
// Sans danger si quelqu'un l'appelle : elle ne fait que prévenir des défis déjà visibles.
// Déployée comme fonction Supabase « b24-push » (verify_jwt = false).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  let body: { test?: string } = {};
  try { body = await req.json(); } catch (_) { /* vide */ }
  const { data: cfg, error: e0 } = await sb.from("b24_reglages").select("vapid_public,vapid_prive").eq("id", 1).single();
  if (e0 || !cfg?.vapid_prive) return json({ error: "cles", detail: e0?.message });
  webpush.setVapidDetails("https://faxprodcontact-rgb.github.io/fuze-arena/bayonne/", cfg.vapid_public, cfg.vapid_prive);

  const gone: string[] = [];
  const send = async (s: { endpoint: string; sub: webpush.PushSubscription }, msg: Record<string, unknown>) => {
    try { await webpush.sendNotification(s.sub, JSON.stringify(msg), { TTL: 1800, urgency: "high" }); return 1; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) gone.push(s.endpoint); console.log("push ko", c, String(e)); return 0; }
  };

  let sent = 0;
  if (body.test) {
    const { data: subs } = await sb.from("b24_push").select("endpoint,sub").eq("endpoint", body.test);
    for (const s of subs ?? []) sent += await send(s, { title: "Notifications activées ✅", body: "Les défis surprises arriveront ici. Topa !", tag: "b24-bienvenue", url: "./" });
  } else {
    const now = new Date().toISOString();
    const { data: defis, error: e1 } = await sb.from("b24_defis").update({ notified_at: now }).lte("appear_at", now).is("notified_at", null).select("id,titre,duree_min,gain");
    if (e1) return json({ error: "defis", detail: e1.message });
    if (defis?.length) {
      const { data: subs } = await sb.from("b24_push").select("endpoint,sub");
      for (const d of defis) for (const s of subs ?? [])
        sent += await send(s, { title: "🔥 Nouveau défi : " + d.titre, body: `${d.duree_min} min pour le faire · +${d.gain} pts. Vous avez 30 min pour accepter !`, tag: "b24-defi-" + d.id, url: "./#defis" });
    }
  }
  if (gone.length) await sb.from("b24_push").delete().in("endpoint", gone);
  return json({ sent, gone: gone.length });
});
