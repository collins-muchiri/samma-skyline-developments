# Implementation design review

**Repository:** `collins-muchiri/samma-skyline-developments`  
**Review type:** Simulated cross-functional design review  
**Participants:** Four role-based expert perspectives. These are simulated viewpoints, not interviews with named individuals.

## Brainstorming method

The team reviewed the HTML/CSS/JavaScript structure, public navigation, protected admin route, dashboard interactions, Vercel API functions and Supabase integration scaffold. Each role considered usability, accessibility, security, operational support and implementation effort. Options were compared against the existing architecture to avoid replacing working features or introducing an unnecessary framework.

## Perspectives and discussion

### 1. Front-end and accessibility engineer

- Recommended a responsive persistent quick-navigation bar so Videos and Admin remain reachable on long pages and small screens.
- Recommended semantic navigation, visible keyboard focus, active-page indication, safe-area padding and sufficient page-bottom space.
- Favoured a dedicated video page with a responsive 16:9 player and browseable cards rather than embedding a large player on every page.
- Agreed that Times New Roman should be applied globally and explicitly in the standalone admin workspace.

### 2. UX and product designer

- Recommended dashboard section links for Overview, Listings, Feedback and Videos, a concise workspace introduction and a dedicated video-management form.
- Debated a homepage player versus a separate library. The agreed approach is a homepage invitation and a dedicated searchable library.
- Recommended draft and published states so incomplete or unapproved content is not exposed publicly.
- Favoured a visible visitor summary with manual refresh and a 30-second polling interval.

### 3. Backend and application-security engineer

- Rejected localStorage for a shared visitor total because values would be isolated to individual browsers.
- Rejected exposing a Supabase service-role key or giving unauthenticated browsers direct database write permission.
- Recommended Vercel API routes using server-side Supabase credentials, the existing signed administrator session for video management, and a database-side atomic increment function.
- Recommended no public database permissions for the counter or video table. Public visitors receive only published video records through a read-only API response.
- Recommended server-side validation for YouTube IDs, titles, categories, descriptions and record IDs.

### 4. Analytics and data-governance specialist

- Challenged the term "unique visitors": browser storage cannot establish one person across devices, private browsing or multiple tabs.
- Agreed to label the metric **Visitor sessions**. One session is counted per browser-tab session using sessionStorage; only an aggregate count and update timestamp are stored.
- Recommended documenting that multiple tabs can count as multiple sessions and the figure is not an audited unique-user measure.
- Recommended no persistent IP logging, personal identity collection or device fingerprinting for the counter.

## Decisions and trade-offs

| Topic | Alternatives considered | Decision |
|---|---|---|
| Video presentation | Player on every page, external playlist, dedicated library | Dedicated library page with YouTube privacy-enhanced embeds loaded after selection |
| Video administration | Hard-coded IDs, browser-only storage, shared database | Shared Supabase table managed through authenticated Vercel API routes |
| Admin access | Expose hashed admin page, new login surface | Bottom navigation points to existing `admin.html` gateway and signed-session authentication |
| Visitor count | localStorage, third-party widget, shared database | Atomic Supabase counter through a server-side API |
| Visitor metric | Unique people, page views, browser-tab sessions | Browser-tab sessions, clearly labelled |
| Refresh | Manual, continuous socket, polling | Initial load, manual refresh and 30-second polling |
| Typography | Selected components, webfont, system serif | Times New Roman global override including admin |

## Activation requirements and limitations

1. Apply `supabase-visitor-videos.sql` after the existing base schema.
2. Configure Vercel server-side variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE`, `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`.
3. Redeploy Vercel after environment-variable changes.
4. The owner-supplied featured YouTube Short is preloaded in the homepage video promotion and public library. Additional official company videos can be added from the admin workspace. No unrelated or fabricated company video is pre-populated.
5. Visitor totals refresh every 30 seconds. This is a session estimate, not unique users or audited traffic.
6. Until database migration and environment variables are active, the site shows a setup/unavailable state rather than invented totals or video records.

## Acceptance checklist

- [ ] Every public page loading `assets/js/app.js` exposes Home, Properties, Videos, Contact and Admin in the bottom navigation.
- [ ] Admin pages do not receive the public navigation bar.
- [ ] Times New Roman is used on public pages and admin workspace.
- [ ] Only published videos are public; playback uses `youtube-nocookie.com`.
- [ ] Video CRUD requires a valid administrator session.
- [ ] Visitor count increments through an atomic server-side function and refreshes every 30 seconds in admin.
- [ ] No service-role key or persistent visitor identifier is added to the repository.
- [ ] The SQL migration and Vercel configuration are active before analytics and videos are treated as production-ready.
