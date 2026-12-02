/* Admin workspace sync. Same session-token scheme as /api/admin-auth.
   Server-only: uses SUPABASE_URL + SUPABASE_SERVICE_ROLE from Vercel env.
   Never ship the service-role key to the browser or repository. */
const crypto = require("crypto");
const eq = (a, b) => { try { return crypto.timingSafeEqual(Buffer.from(String(a)), Buffer.from(String(b))) } catch (e) { return false } };

const base = () => String(process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const skey = () => String(process.env.SUPABASE_SERVICE_ROLE || "");

async function rest(path, options) {
  const r = await fetch(base() + path, Object.assign({
    headers: { apikey: skey(), Authorization: "Bearer " + skey(), "Content-Type": "application/json" }
  }, options || {}));
  if (!r.ok) throw new Error("Supabase REST " + r.status + (await r.text().then(t => t ? ": " + t.slice(0, 160) : "").catch(() => "")));
  return (r.headers.get("content-type") || "").includes("json") ? r.json() : null;
}

function verify(token, secret) {
  if (typeof token !== "string" || token.indexOf(".") < 1) return null;
  const p = token.split(".")[0], s = token.split(".")[1];
  if (!eq(s, crypto.createHmac("sha256", String(secret)).update(p).digest("base64url"))) return null;
  try { const d = JSON.parse(Buffer.from(p, "base64url").toString()); return d.exp && Date.now() <= d.exp ? d : null } catch (e) { return null }
}

const P_FIELDS = ["title", "slug", "location", "city", "type", "status", "price", "beds", "baths", "size", "image", "images", "description", "featured", "badge"];
const E_FIELDS = ["name", "phone", "email", "kind", "location", "message", "handled"];
const pick = (o, fields) => { const out = {}; fields.forEach(f => { if (o[f] !== undefined && o[f] !== null && o[f] !== "") out[f] = o[f] }); return out };
const clean = (arr, fields, valid) => Array.isArray(arr) ? arr.filter(valid).map(x => pick(x, fields)) : [];
const propValid = p => p && typeof p === "object" && typeof p.title === "string" && p.title.trim().length > 0;
const enqValid = e => e && typeof e === "object" && typeof e.name === "string" && typeof e.message === "string";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const secret = process.env.ADMIN_SESSION_SECRET || hash;
  if (!hash || !secret) return res.status(503).json({ error: "Admin auth not configured." });
  const body = (req.body && typeof req.body === "object") ? req.body : {};
  const session = verify(body.token, secret);
  if (!session) return res.status(401).json({ error: "Invalid or expired session. Sign in again." });
  if (!base() || !skey()) return res.status(503).json({ error: "Supabase server sync not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE in Vercel environment variables, then redeploy." });
  try {
    if (body.action === "status") {
      await rest("/rest/v1/properties?select=id&limit=1");
      return res.json({ ok: true });
    }
    if (body.action === "pull") {
      const [properties, enquiries] = await Promise.all([
        rest("/rest/v1/properties?select=" + P_FIELDS.join(",") + ",id,created_at&order=created_at.desc&limit=500"),
        rest("/rest/v1/enquiries?select=" + E_FIELDS.join(",") + ",id,created_at&order=created_at.desc&limit=500")
      ]);
      return res.json({ ok: true, properties: properties || [], enquiries: enquiries || [] });
    }
    if (body.action === "push") {
      const props = clean(body.properties, P_FIELDS, propValid);
      const enqs = clean(body.enquiries, E_FIELDS, enqValid);
      const insertedP = props.length ? await rest("/rest/v1/properties", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(props) }) : [];
      const insertedE = enqs.length ? await rest("/rest/v1/enquiries", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(enqs) }) : [];
      return res.json({ ok: true, insertedProperties: insertedP || [], insertedEnquiries: insertedE || [] });
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e).slice(0, 300) });
  }
};
