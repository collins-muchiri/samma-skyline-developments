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
- The admin dashboard currently uses browser localStorage only. It is a prototype, not a secure multi-user management system.
- Skyline Property Network is described as a proposed programme. Fees, eligibility, benefits and registration are not finalised.
- Headquarters physical address is marked as pending confirmation. Service locations are Nairobi, Kiambu, Juja and Ruiru.

## Brand system
- Navy: `#0B1F3A`
- Gold: `#C9A227`
- White: `#FFFFFF`
- Typography: DM Sans and Playfair Display

## Supabase — intentionally on hold
The SQL schema, config placeholder, backend helper and sign-in page are retained for the next integration phase. The public site and admin dashboard have not yet been connected to a live Supabase project. Do not enter a service-role key in browser code. When ready, provide only the Supabase Project URL and publishable/anon key.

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
- Playfair Display headings, DM Sans body, high-contrast focus states, keyboard focus visibility and reduced-motion support.

## Remaining production dependencies
- Configure Supabase URL and anon/publishable key; test authenticated roles and RLS using separate anon, staff and admin accounts.
- Move all review submissions and moderation to Supabase before public launch; add rate limiting/CAPTCHA, email verification, abuse reporting and audit logging.
- Validate that complaint data is private to authorised staff; ensure public read policy exposes approved reviews only.
- Add genuine property content, approved logo, confirmed contact details and legal review before launch.
