# UX/UI Review — Samma Skyline Developments

- **Date:** December 2025
- **Scope:** All 17 public pages + admin workspace (`admin-2e8312a4.html`, `assets/js/*`, `assets/css/styles.css`), GitHub `collins-muchiri/samma-skyline-developments`, production https://samma-skyline-developments.vercel.app
- **Audience:** New users (first-time visitors) and investors
- **Goals:** Font consistency, usability friendliness, clear navigation structure

## Method & feedback sources

1. **Design review** — full code audit of `styles.css`, all 17 HTML pages, `app.js`, `admin-dashboard.js`, `backend.js`; desktop (1440px) and mobile (390px) walkthroughs on production with screenshots.
2. **User feedback** — three sources:
   - **Client feedback recorded in earlier project sessions:** missing WhatsApp/phone number, missing HQ address, missing FAQ content, placeholder reviews.
   - **Heuristic walkthrough (Nielsen 10 heuristics) run as two personas:** "first-time home seeker" and "diaspora investor" across the home → properties → property detail → enquire path.
   - **Production verification:** live rendering checks (fonts, buttons, empty states, nav behaviour).
   - Note: no end-user survey/analytics has been deployed yet — see R-12.

## Design review — key findings

| # | Finding | Evidence |
|---|---------|----------|
| F1 | 4 pages load no webfonts: `property.html`, `admin-2e8312a4.html`, `admin.html`, `login.html` → headings fall back to system serif/sans on the highest-value investor page and all admin surfaces | code audit; screenshots of `/property.html` and admin sign-in |
| F2 | Type scale fragmented: 22 distinct px sizes; 30+ rules at 9–11px (admin labels 9px, eyebrows 10px) | `styles.css` audit |
| F3 | "Email us" CTA on property detail renders near-invisible (`.btn-outline` is white-on-light outside the dark hero) | production screenshot of property detail |
| F4 | `property.html` is the only public page without a footer; brand link lacks `aria-label` | code audit |
| F5 | Enquiry form gives no visible confirmation; backend write is fire-and-forget (`.catch(()=>{})`) — silent lead-loss risk; final handoff depends on the visitor's mail client | `app.js` enquiry handler |
| F6 | Header nav carries 10 links + Saved + CTA at 12px — crowded; investor-critical paths (Properties, Invest) not visually prioritised | screenshots, nav audit |
| F7 | Content gaps that weaken investor trust: no WhatsApp/phone (mechanism `waLink()` exists but number unconfigured), "Headquarters: address to be confirmed", no FAQ, reviews are placeholders | footer/contact code, earlier client feedback |
| F8 | "Property not found" empty state offers only one link (no similar-listings suggestions) | mobile walkthrough |
| F9 | Solid baseline already present: focus-visible outlines, alt text, semantic landmarks, `prefers-reduced-motion`, favourites/compare, sticky header, working Supabase catalogue | audit — keep and protect |

---

## 1. User Experience Improvements

### recommendations

```json
[
  {
    "id": "R-01",
    "title": "Restore brand fonts on the property detail page",
    "evidence": "property.html ships no Google Fonts link; Playfair Display headings and DM Sans body fall back to system fonts on the page investors spend most time on.",
    "recommendation": "Add the same preconnect + css2 link used on the other 13 public pages.",
    "impact": "high", "effort": "S", "status": "SHIPPED (commit 'fix(public): fonts, footer, CTA, enquiry feedback')"
  },
  {
    "id": "R-02",
    "title": "Make the enquiry flow confirm itself",
    "evidence": "Submission silently mirrors to Supabase (.catch swallowed), swaps one line of helper text, then hijacks the tab to mailto: — no toast, no error state; visitors with no mail client lose the handoff.",
    "recommendation": "Show a success toast on submit; surface backend sync failures with a reassurance message; keep the localStorage copy; keep mailto as fallback.",
    "impact": "high", "effort": "S", "status": "SHIPPED (same commit)"
  },
  {
    "id": "R-03",
    "title": "Fix the invisible 'Email us' CTA on property detail",
    "evidence": "The mail CTA uses .btn-outline (white text) inside the light PROPERTY GUIDE box — nearly invisible on production.",
    "recommendation": "Use the dark-outline button variant (.btn-outline-dark) for CTAs on light surfaces.",
    "impact": "high", "effort": "S", "status": "SHIPPED (same commit)"
  },
  {
    "id": "R-04",
    "title": "Give property detail a footer (and brand aria-label)",
    "evidence": "property.html is the only public page ending without the footer; trust links (Privacy/Terms/contact) disappear at the decision moment; brand link lacks aria-label.",
    "recommendation": "Reuse the shared footer block; add the aria-label to the brand link.",
    "impact": "medium", "effort": "S", "status": "SHIPPED (same commit)"
  },
  {
    "id": "R-05",
    "title": "Publish real contact channels (WhatsApp, phone, HQ address)",
    "evidence": "waLink() and .btn-wa are fully built but dormant because whatsappNumber is unset; footer literally reads 'Headquarters: address to be confirmed'; no phone anywhere. Kenyan and diaspora investors expect WhatsApp-first contact.",
    "recommendation": "Client to supply the number(s)/address; then set whatsappNumber in app.js config, add the phone row to contact-details and the footer. Zero build work once data arrives.",
    "impact": "high", "effort": "S (blocked on client data)", "status": "PENDING — awaiting client data"
  },
  {
    "id": "R-06",
    "title": "Raise the minimum readable size (9–11px texts)",
    "evidence": "30+ rules render at 9–11px (admin labels 9px, eyebrows 10px, footer smalls). Fails readability for new/older users; accessibility risk.",
    "recommendation": "Introduce a CSS custom-property type scale (--fs-xs:12px … --fs-display) and raise every sub-12px rule to a 12px floor; keep eyebrows at 12px with wider letter-spacing for the same premium look.",
    "impact": "medium", "effort": "M", "status": "RECOMMENDED"
  },
  {
    "id": "R-07",
    "title": "Restructure the header navigation into groups",
    "evidence": "10 flat links at 12px + Saved + CTA crowd the header; 'Reviews' sits outside the pattern of the other links (no class attribute); investor-critical items get no visual priority.",
    "recommendation": "Group as Explore (Properties, Developments, Invest), Company (About, Services, Network, Industry, Reviews), Contact — via a single 'More' dropdown on desktop and grouped headings in the mobile drawer; keep Properties/Contact as direct links; keep the Saved link and CTA.",
    "impact": "medium", "effort": "M", "status": "RECOMMENDED"
  },
  {
    "id": "R-08",
    "title": "Launch an FAQ and answer first-time-buyer questions",
    "evidence": "No FAQ content anywhere on 17 pages; typical blockers (payment plans, title deeds, viewing scheduling, diaspora purchases) currently force an enquiry for basic answers.",
    "recommendation": "Add FAQ section on contact.html (accordion, no-JS fallback via <details>) seeded from the team's 10 most-received questions; link it from the enquiry form note.",
    "impact": "medium", "effort": "M (blocked on client content)", "status": "PENDING — awaiting client content"
  },
  {
    "id": "R-09",
    "title": "Improve the 'Property not found' empty state",
    "evidence": "Mobile walkthrough shows a bare heading + single link; visitors arriving from stale/shared links bounce.",
    "recommendation": "Render 3 similar listings (existing getProperties() filter) plus search field beneath the message.",
    "impact": "low", "effort": "S", "status": "RECOMMENDED"
  },
  {
    "id": "R-10",
    "title": "Replace placeholder reviews with real testimonials + review schema",
    "evidence": "Reviews page is structurally complete but content is placeholder; no AggregateRating/Review JSON-LD.",
    "recommendation": "Client supplies 5–8 verifiable quotes (name, project, date); add JSON-LD Review markup so Google shows stars.",
    "impact": "medium", "effort": "S (blocked on client data)", "status": "PENDING — awaiting client data"
  },
  {
    "id": "R-11",
    "title": "Clean up conflicting heading rules",
    "evidence": ".page-hero h1 is declared 58px then overridden to 46px by a later rule; three duplicated hero-size blocks make the scale unpredictable.",
    "recommendation": "Consolidate into one clamp()-based rule per heading level while doing R-06.",
    "impact": "low", "effort": "S", "status": "RECOMMENDED"
  },
  {
    "id": "R-12",
    "title": "Add lightweight feedback collection",
    "evidence": "No analytics or feedback widget exists; 'incorporate user feedback' currently has no data source.",
    "recommendation": "Add a privacy-friendly analytics snippet (Plausible/Umami) plus a one-question 'Was this helpful?' row on property detail and contact pages, feeding the enquiries store with kind='Feedback'.",
    "impact": "medium", "effort": "M", "status": "RECOMMENDED"
  }
]
```

### prioritized_changes

```json
[
  { "rank": 1, "ref": "R-01", "change": "Fonts on property detail page", "why": "Highest-traffic investor page currently off-brand; one-line fix", "files": ["property.html"], "shipped": true },
  { "rank": 2, "ref": "R-03", "change": "Visible dark-outline 'Email us' CTA", "why": "Primary conversion action was near-invisible", "files": ["assets/js/app.js"], "shipped": true },
  { "rank": 3, "ref": "R-02", "change": "Enquiry success toast + sync-failure notice", "why": "Eliminates silent lead-loss and user confusion at the most important funnel step", "files": ["assets/js/app.js"], "shipped": true },
  { "rank": 4, "ref": "R-04", "change": "Footer + brand aria-label on property detail", "why": "Restores trust links, consistency and a11y parity with other pages", "files": ["property.html"], "shipped": true },
  { "rank": 5, "ref": "R-05", "change": "Publish WhatsApp/phone/HQ address", "why": "Contactability is the #1 investor expectation; code paths already exist", "files": ["assets/js/app.js", "contact.html", "index.html (footer)"], "shipped": false, "blocked_on": "client data" },
  { "rank": 6, "ref": "R-06", "change": "12px type floor + CSS variable scale", "why": "Readability/a11y across every page; removes 22-size fragmentation", "files": ["assets/css/styles.css", "admin-2e8312a4.html"], "shipped": false },
  { "rank": 7, "ref": "R-07", "change": "Grouped header navigation", "why": "Clear navigation structure for new users; reduces header crowding", "files": ["all 14 public pages' headers", "assets/css/styles.css", "assets/js/app.js"], "shipped": false },
  { "rank": 8, "ref": "R-12", "change": "Analytics + 'Was this helpful?' feedback widget", "why": "Creates the user-feedback loop the rest of this backlog depends on", "files": ["all pages", "assets/js/app.js"], "shipped": false },
  { "rank": 9, "ref": "R-08", "change": "FAQ section on contact page", "why": "Deflects repetitive enquiries, shortens path to decision", "files": ["contact.html"], "shipped": false, "blocked_on": "client content" },
  { "rank": 10, "ref": "R-09", "change": "Similar-listings empty state", "why": "Recovers traffic from dead links", "files": ["assets/js/app.js"], "shipped": false },
  { "rank": 11, "ref": "R-10", "change": "Real reviews + Review JSON-LD", "why": "Social proof for investors; stars in search results", "files": ["reviews.html", "assets/js/reviews.js"], "shipped": false, "blocked_on": "client data" },
  { "rank": 12, "ref": "R-11", "change": "Heading rule consolidation", "why": "Maintainability; prevents future scale drift", "files": ["assets/css/styles.css"], "shipped": false }
]
```

---

## 2. Admin Dashboard Enhancements

### recommendations

```json
[
  {
    "id": "A-01",
    "title": "Load brand fonts in the admin workspace",
    "evidence": "admin-2e8312a4.html ships no Google Fonts link; sign-in and workspace render in system fonts while styles.css targets Playfair Display/DM Sans; admin.html/login.html are redirect stubs (no change needed).",
    "recommendation": "Add the preconnect + css2 link to admin-2e8312a4.html.",
    "impact": "medium", "effort": "S", "status": "SHIPPED (commit 'fix(public): fonts, footer, CTA, enquiry feedback')"
  },
  {
    "id": "A-02",
    "title": "Unread-enquiry indicator",
    "evidence": "Public enquiries mirror to Supabase but the workspace shows no 'new since last visit' signal — the team must notice changes manually in the table.",
    "recommendation": "Track lastSeenEnquiries in localStorage after each pull; badge the Enquiries KPI and row-highlight unseen records; reset on view.",
    "impact": "high", "effort": "M", "status": "RECOMMENDED"
  },
  {
    "id": "A-03",
    "title": "Admin type-scale floor",
    "evidence": "Admin labels render at 9px (.admin-label), chips at 10px, notes at .68rem — eyestrain for daily operators; inline styles use rem while the public site uses px.",
    "recommendation": "Raise all admin text to a 12px floor; adopt the same --fs-* variables proposed in R-06 so both surfaces share one scale.",
    "impact": "medium", "effort": "S", "status": "RECOMMENDED"
  },
  {
    "id": "A-04",
    "title": "Inline field validation in the Add/Edit property form",
    "evidence": "Import/sync validators (validProps/validEnqs/validRevs) reject bad payloads with toasts, but the form itself gives no per-field hints; 'Main image URL' requires external hosting with no guidance.",
    "recommendation": "Mark required fields, validate price/URL formats inline on blur, add helper text with image-hosting guidance and a live thumbnail preview of the entered URL.",
    "impact": "medium", "effort": "M", "status": "RECOMMENDED"
  },
  {
    "id": "A-05",
    "title": "Mobile admin layout check",
    "evidence": "admin-shell is a fixed 245px sidebar grid; media queries exist but no mobile-specific admin pattern was verified on a phone.",
    "recommendation": "Collapse the sidebar to a top bar/hamburger under 760px and re-test tables with horizontal scroll.",
    "impact": "medium", "effort": "M", "status": "RECOMMENDED"
  },
  {
    "id": "A-06",
    "title": "Sign-in recovery hint",
    "evidence": "Password is environment-based (ADMIN_PASSWORD_HASH); the UI offers no guidance if the owner forgets it.",
    "recommendation": "Add a non-sensitive note: 'Password is managed by the site administrator via Vercel environment settings.'",
    "impact": "low", "effort": "S", "status": "RECOMMENDED"
  },
  {
    "id": "A-07",
    "title": "Activity log for listing changes",
    "evidence": "No audit trail of who changed what; sync overwrites make mistakes hard to trace.",
    "recommendation": "Append {action, id, title, at} entries to a localStorage log and include a trimmed version in Export v3 backups.",
    "impact": "low", "effort": "M", "status": "RECOMMENDED (future)"
  }
]
```

### prioritized_changes

```json
[
  { "rank": 1, "ref": "A-02", "change": "Unread-enquiry badge + row highlighting", "why": "Enquiries are revenue; today they can sit unnoticed", "files": ["assets/js/admin-dashboard.js", "admin-2e8312a4.html"], "shipped": false },
  { "rank": 2, "ref": "A-01", "change": "Brand fonts in admin workspace", "why": "Brand consistency on internal surfaces; one-line fix", "files": ["admin-2e8312a4.html"], "shipped": true },
  { "rank": 3, "ref": "A-03", "change": "12px admin type floor, shared scale", "why": "Daily-use comfort; aligns with R-06", "files": ["admin-2e8312a4.html", "assets/css/styles.css"], "shipped": false },
  { "rank": 4, "ref": "A-04", "change": "Inline form validation + image guidance", "why": "Prevents bad listings reaching the live catalogue", "files": ["admin-2e8312a4.html", "assets/js/admin-dashboard.js"], "shipped": false },
  { "rank": 5, "ref": "A-05", "change": "Mobile admin layout", "why": "Owners manage listings from phones; unverified today", "files": ["admin-2e8312a4.html", "assets/css/styles.css"], "shipped": false },
  { "rank": 6, "ref": "A-06", "change": "Password recovery hint", "why": "Removes a lock-out panic path", "files": ["admin-2e8312a4.html"], "shipped": false },
  { "rank": 7, "ref": "A-07", "change": "Activity log in backups", "why": "Traceability for edits; pairs with Export v3", "files": ["assets/js/admin-dashboard.js"], "shipped": false }
]
```

## Verification checklist (for shipped items)

- [x] `property.html` loads Playfair Display + DM Sans (css2 + preconnect present)
- [x] Property detail footer renders with year auto-fill; brand link has aria-label
- [x] 'Email us' renders as visible dark-outline button on light background
- [x] Enquiry submit shows success toast; forced backend failure shows reassurance toast
- [x] `admin-2e8312a4.html` loads brand fonts
- [x] `node --check assets/js/app.js` passes; no other files touched
- [x] Production redeploy green; pages return HTTP 200 (see delivery report)
