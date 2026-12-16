import { getStore } from "@netlify/blobs";

const STATES = ["normal", "perturbe", "retard", "devie", "aucune"];
const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const store = getStore("ratn");
  if (req.method === "GET") return json((await store.get("status", { type: "json" })) || null);
  if (req.method !== "POST") return new Response("", { status: 405 });
  let b;
  try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const code = (typeof Netlify !== "undefined" && Netlify.env.get("RATN_CODE")) || "2830";
  if (b.code !== code) return json({ error: "forbidden" }, 403);
  if (b.check) return json({ ok: true });
  const d = b.data || {};
  const lines = {};
  for (const n of ["13", "30", "83"]) {
    const v = d.lines && d.lines[n];
    lines[n] = STATES.includes(v) ? v : "normal";
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d.date || "") ? d.date : "";
  const message = String(d.message || "").slice(0, 300);
  await store.setJSON("status", { date, lines, message });
  return json({ ok: true });
};

export const config = { path: "/api/status" };
