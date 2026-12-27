// VedaSutra live Gemini proxy (Netlify Function).
// The Gemini key is stored only as the GEMINI_API_KEY environment variable in Netlify; it never reaches the browser.
// GET  -> {live:true} when a key is configured (the page uses this to turn on "AI ready").
// POST {model, body} -> forwards body to Google's generateContent for that model and returns Google's answer.

const API = "https://generativelanguage.googleapis.com/v1beta";
const MAX_BODY = 5_500_000;                          // Netlify accepts about 6 MB per request
const PER_IP = Number(process.env.GEMINI_PER_IP || 40); // requests per visitor per window
const WINDOW_MS = 10 * 60 * 1000;                    // 10 minutes
const hits = new Map();                              // best effort: per warm function instance

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function allowed(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= PER_IP) { hits.set(ip, list); return false; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return true;
}

export default async (req, context) => {
  const key = process.env.GEMINI_API_KEY || "";
  if (req.method === "GET") return json(200, { live: !!key });
  if (req.method !== "POST") return json(405, { error: { message: "Method not allowed" } });
  if (!key) return json(503, { error: { status: "UNAVAILABLE", message: "The site's AI key is not set up yet." } });

  // Only accept calls from this site's own pages.
  const origin = req.headers.get("origin") || "";
  const host = req.headers.get("host") || "";
  if (origin && host && new URL(origin).host !== host)
    return json(403, { error: { message: "Calls are only accepted from this website." } });

  const ip = (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (!allowed(ip))
    return json(429, { error: { status: "RESOURCE_EXHAUSTED", message: "Too many AI requests from this device. Please wait a few minutes." } });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { error: { message: "The upload is too large. Try a smaller image." } });
  let model, body;
  try { ({ model, body } = JSON.parse(raw)); } catch { return json(400, { error: { message: "Bad request" } }); }
  if (typeof model !== "string" || !/^gemini-[\w.\-]+$/.test(model) || typeof body !== "string")
    return json(400, { error: { message: "Bad request" } });

  try {
    const r = await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body });
    const text = await r.text();
    return new Response(text, { status: r.status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  } catch (e) {
    return json(502, { error: { status: "UNAVAILABLE", message: "Could not reach Google right now." } });
  }
};
