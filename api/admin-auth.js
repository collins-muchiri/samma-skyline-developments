const crypto = require("crypto");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const eq = (a, b) => { try { return crypto.timingSafeEqual(Buffer.from(String(a)), Buffer.from(String(b))) } catch (e) { return false } };
const hits = new Map();
const sweep = ip => { const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 6e5); hits.set(ip, a); return a };
const limited = ip => sweep(ip).length >= 5;
const bump = ip => { const a = sweep(ip); a.push(Date.now()); hits.set(ip, a) };
const sign = (payload, secret) => crypto.createHmac("sha256", String(secret)).update(payload).digest("base64url");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const secret = process.env.ADMIN_SESSION_SECRET || hash;
  if (!hash || !secret) return res.status(503).json({ error: "Admin auth not configured. Set ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET in Vercel project environment variables, then redeploy." });
  let body = req.body;
  if (!body || typeof body !== "object") { body = {} }
  const { action, password, token } = body;
  if (action === "login") {
    if (limited(ip)) return res.status(429).json({ error: "Too many attempts. Try again in 10 minutes." });
    bump(ip);
    if (typeof password !== "string" || !eq(sha(password), String(hash).toLowerCase())) return res.status(401).json({ error: "Invalid password." });
    const exp = Date.now() + 8 * 36e5;
    const payload = Buffer.from(JSON.stringify({ exp, v: 1 })).toString("base64url");
    return res.json({ token: payload + "." + sign(payload, secret), exp });
  }
  if (action === "verify") {
    if (typeof token !== "string" || token.indexOf(".") < 1) return res.status(401).json({ ok: false });
    const p = token.split(".")[0], s = token.split(".")[1];
    if (!eq(s, sign(p, secret))) return res.status(401).json({ ok: false });
    let data; try { data = JSON.parse(Buffer.from(p, "base64url").toString()) } catch (e) { return res.status(401).json({ ok: false }) }
    if (!data.exp || Date.now() > data.exp) return res.status(401).json({ ok: false });
    return res.json({ ok: true, exp: data.exp });
  }
  return res.status(400).json({ error: "Unknown action." });
};
