# Samma Skyline Developments — corporate website

## Run locally
Open `index.html` in a browser, or serve this folder using a local static server.

## Website sections
- Home and company overview
- Mission, vision, leadership and corporate values
- Main business activities and service divisions
- Property development process
- Property catalogue, categories and property detail template
- Pricing and quotation enquiries
- Real estate investment and partnership information
- Skyline Property Network (proposed initiative)
- Industry participation and influence
- Contact and enquiry form
- Privacy and website terms draft pages
- Admin dashboard prototype and Supabase integration scaffold

## Current operating behaviour
- Property catalogue starts empty. No sample properties are presented as genuine listings.
- Contact form prepares an email to `info@sammaskyline.com`; the visitor must review and send it from their email application. It does not silently transmit or store personal data.
- Property, enquiry and review workspace features retain their current localStorage prototype behaviour unless the relevant Supabase sync is enabled. Visitor analytics and the YouTube video library use server-side Supabase APIs described below.
- Skyline Property Network is described as a proposed programme. Fees, eligibility, benefits and registration are not finalised.
- Headquarters physical address is marked as pending confirmation. Service locations are Nairobi, Kiambu, Juja and Ruiru.

## Brand system
- Navy: `#0B1F3A`
- Gold: `#C9A227`
- White: `#FFFFFF`
- Typography: Times New Roman throughout the public website and admin workspace

## Supabase integration
The repository includes the base SQL schema, a browser client configuration using the Supabase publishable/anon key, backend helpers and server-side Vercel API routes. Property, enquiry and review workflows retain their documented prototype/localStorage behaviour unless their separate sync paths are configured.

The visitor-session counter and shared YouTube video library require the additional `supabase-visitor-videos.sql` migration and the server-only Vercel environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE`. Video management also uses `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`. Never place a service-role key in browser code, public configuration or Git history.

## Before public production launch
1. Confirm the official physical headquarters, public telephone and WhatsApp contact details.
2. Supply the approved company logo and licensed property photography.
3. Add verified property listings, accurate prices, locations, descriptions and supporting permissions.
4. Finalise Skyline Property Network membership model, fees (if any), eligibility, terms and benefits.
5. Complete secure backend integration, authentication, role-based access, server-side validation, audit logs and backups.
6. Add spam protection and a secure enquiry delivery workflow.
7. Review privacy and website terms with a Kenyan legal professional and ensure compliance with the Kenya Data Protection Act, 2019.
8. Confirm all professional services are delivered by appropriately registered/qualified practitioners and that relevant statutory approvals are obtained.
9. Configure domain DNS, HTTPS, analytics, SEO, monitoring and production hosting.

## Technology
HTML, CSS and vanilla JavaScript. No frontend framework has been introduced.


## Customer reviews and feedback module (added in final design pass)
- Dedicated `reviews.html` page and homepage entry point.
- Eight feedback categories: Property Sales, Land Advisory, Property Development, Construction Management, Design Coordination, Real Estate Investment, Property Management and Customer Service.
- Customer ratings, pending/approved/rejected moderation, verified-customer flag, company response field and private complaint status workflow.
- Public page displays approved reviews only; complaints are never rendered publicly.
- Current front-end demo stores submissions in browser localStorage only. It is not cross-device, secure production storage, and must not be used for sensitive customer data.
- Added `customer_feedback` SQL table and RLS policies as the backend integration foundation. Apply the SQL in Supabase only after reviewing the full schema and configuring staff roles. The browser demo does not automatically connect to Supabase.

## Final typography and accessibility standards
- Desktop hero headings 52–60px; mobile 36–42px.
- Page headings 40–46px desktop / 30–36px mobile; section headings 32–36px desktop / 26–30px mobile.
- Body 17–18px desktop / 16–17px mobile; controls and buttons at least 16px with 46–48px minimum control height.
- Times New Roman throughout the public website and admin workspace, high-contrast focus states, keyboard focus visibility and reduced-motion support.

## Remaining production dependencies
- Configure Supabase URL and anon/publishable key; test authenticated roles and RLS using separate anon, staff and admin accounts.
- Move all review submissions and moderation to Supabase before public launch; add rate limiting/CAPTCHA, email verification, abuse reporting and audit logging.
- Validate that complaint data is private to authorised staff; ensure public read policy exposes approved reviews only.
- Add genuine property content, approved logo, confirmed contact details and legal review before launch.


## Recent website enhancements

- A dedicated [Video Library](videos.html) page plays YouTube videos using YouTube's privacy-enhanced embed host. The owner-supplied featured Short is highlighted on the homepage and preloaded in the library; administrators can add, edit, order and publish additional official videos from the admin workspace.
- A persistent quick-navigation bar links to Home, Properties, Videos, Contact and Admin on public pages.
- The website and admin workspace use Times New Roman throughout.
- The admin dashboard includes a shared visitor-session counter, refreshed every 30 seconds, plus clearer section navigation and a dedicated video-management workspace.
- Visitor analytics count one browser-tab session, not a named or uniquely identified person. The counter stores only an aggregate total and update timestamp.

## Activate visitor analytics and the video library

1. Apply `supabase-visitor-videos.sql` in the Supabase SQL Editor after the base `supabase-schema.sql`.
2. In the Vercel project, configure the server-only environment variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE`, `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`. Do not add the service-role key to browser JavaScript or commit it to Git.
3. Redeploy the Vercel project after updating environment variables.
4. Sign in through `admin.html`, add an official YouTube video and publish it. Published videos appear at `videos.html`.
5. Open the public website in a new browser session and confirm that the admin visitor total increases. The dashboard refreshes the aggregate count every 30 seconds.

The counter records sessions using session storage and does not persist visitor IP addresses, names, device fingerprints or cross-site tracking identifiers. A person opening multiple browser tabs can generate more than one session. Counts are approximate operational analytics, not audited unique-user statistics.

Until the SQL migration and Vercel variables are configured, the public site continues to render, while visitor totals and the shared video catalogue show a setup/unavailable state instead of fabricated values.
