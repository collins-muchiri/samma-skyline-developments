const ADMIN_ROUTE = "admin-2e8312a4.html";
const SammaAuth = {
  key: "sammaAdminSession",
  read() { try { const s = JSON.parse(sessionStorage.getItem(this.key) || "null"); return s && s.exp > Date.now() ? s : null } catch (e) { return null } },
  token() { const s = this.read(); return s ? s.token : null },
  async api(payload) {
    const r = await fetch("/api/admin-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data: d };
  },
  async login(password) {
    const { ok, data } = await this.api({ action: "login", password });
    if (!ok) throw new Error(data.error || "Sign-in failed.");
    sessionStorage.setItem(this.key, JSON.stringify({ token: data.token, exp: data.exp }));
    return true;
  },
  async verify() {
    const t = this.token();
    if (!t) return false;
    const { ok, data } = await this.api({ action: "verify", token: t });
    if (!ok) { sessionStorage.removeItem(this.key); return false }
    sessionStorage.setItem(this.key, JSON.stringify({ token: t, exp: data.exp }));
    return true;
  },
  logout() { sessionStorage.removeItem(this.key); location.href = "index.html" }
};
