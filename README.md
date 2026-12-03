# Parvathi LocalWeb Studio

Responsive, mobile-first website for a Bengaluru-focused local-business web design studio.

## Main website pages
- Home, Services, Industries, Portfolio, About, Pricing
- How it works, FAQ, Start a Project, Contact and Privacy

## Project enquiries
The Start a Project page prepares a structured WhatsApp enquiry in the visitor's browser. The message is not sent until the visitor confirms it in WhatsApp.

## Portfolio concepts
- Restaurant, salon, fitness and interior design concepts
- Portfolio cards include concept goals, included features and intended customer actions; these are illustrative scenarios, not measured client results
- Multi-page Parvathi Painting Contractor demo

All portfolio concepts are clearly labelled as sample/demo work. Painting gallery images are illustrative stock photos and must be replaced with real, permission-cleared project photos before being presented as completed work.

## Business contact details
- WhatsApp / Phone: +91 96863 21189
- Email: 4999s21001@gmail.com

The public contact details are centralized in `js/config.js`. Update that file if they ever change. The WhatsApp click-to-chat links and contact display use this shared configuration.

## Languages
The primary agency pages include English, Kannada and Hindi content translations. The language selector preserves the selected language as the visitor moves between the main pages.

## Chat assistant
The built-in FAQ assistant works locally in English, Kannada and Hindi, includes quick prompts and recognizes common misspellings in topic questions. It does not require an API key. Optional AI replies need a separately hosted secure server proxy. Keep provider API keys in server-side environment variables; never place private keys in browser JavaScript.

The `ai-server/.env.example` file is a template only. Configure and deploy the proxy separately before setting `aiEndpoint` in `js/config.js`.

## Deployment
This is a static HTML/CSS/JavaScript site. The repository root is the website root. Cloudflare Pages can deploy it with:
- Framework preset: None
- Build command: `exit 0` (or blank where accepted)
- Build output directory: `.`
- Production branch: `main`

Changes committed to the connected GitHub branch trigger a new Cloudflare Pages deployment.

## Before promoting the site
- Confirm the contact details and package prices are current.
- Review the privacy notice against the real business practices.
- Replace demo imagery with approved genuine project photos when available.
- Confirm the domain, hosting and ongoing support scope with each customer.

## Recent update — language selector
The shared front-end script uses collection selectors for all list operations and keeps original text nodes so switching English, Kannada and Hindi is reversible. The translation pass also preserves whitespace around text nodes. After changing language, check the navigation, homepage copy, forms, FAQ, pricing and the footer.

## Chat assistant conversion flow
The on-page FAQ assistant provides English, Kannada and Hindi answers, typo-tolerant topic matching, quick-question shortcuts and clear links to packages, FAQs and the Start a Project page. If the configured WhatsApp number is present, it also offers a click-to-chat handoff with a draft enquiry. Known questions are answered locally; an optional server-side AI endpoint can handle unrecognized questions when configured. No private API key is stored in the static site.

## Portfolio demo websites
Five distinct business concepts are available under `projects/`: restaurant (Olive & Ember), salon (Studio Aura), fitness (Form Club), interiors (Casa Forma) and painting contractor (Parvathi Painting Contractor). The first four use a shared responsive design system in `css/demos.css`, with separate visual themes and enquiry sections. Demo forms prepare a website enquiry to the studio WhatsApp number; they do not book a real table, salon appointment, gym session or interior design consultation.

All photos and sample menu/service information used in the concepts are illustrative. Replace them with client-approved assets and verified business information before delivering a site as a real client's website.

## Studio Desk cloud CRM
Open `/studio-desk.html` for the private Studio Desk workspace. It includes owner login, cloud-synced enquiries, quotation history, a project board, print-to-PDF and JSON backup/restore.

The app uses Supabase Auth and Postgres. The schema is in `supabase/schema.sql`; the setup guide is `SUPABASE-SETUP.md`. The browser uses only the Supabase Project URL and publishable key from `js/config.js`. Database access is restricted by row-level security to the signed-in user's own rows. There is no public sign-up form; create the owner user through Supabase Authentication.

**Important:** never place a service-role key, secret key or database password in the public repository. The page is marked `noindex` and omitted from public navigation, but those settings are not security controls. Authentication and RLS are the controls.

The previous browser-only data is not deleted. When the same browser is used after cloud sign-in, Studio Desk offers to import the old local records into the cloud while keeping the local copy as a backup. You can also export and import JSON backups.

The current policy is owner-only. Additional staff accounts would have isolated records unless a deliberate team/organization permission model is built. Supabase Free projects may pause after inactivity and do not include automatic database backups, so export backups regularly. See the [setup guide](SUPABASE-SETUP.md) and [current Supabase pricing](https://supabase.com/pricing).

Quote sharing opens WhatsApp addressed to the selected customer's phone number when valid. The quote PDF must be created with Print / Save PDF and attached separately by the user; WhatsApp does not automatically attach it.

## Automatic public enquiry capture
The public Contact, Start a Project, portfolio demo and painting demo forms keep the WhatsApp draft flow and also submit a background lead record to the `submit-public-enquiry` Supabase Edge Function. The function saves records under the studio owner account; it does not grant anonymous users direct write or read access to the CRM tables.

The intake function checks the allowed Cloudflare Pages origin, validates form fields, uses a honeypot, applies a database-backed limit of five submissions per connection per 15-minute window, and stores only a hashed connection identifier in a private rate-limit table; entries older than two days are pruned when a later enquiry is submitted. Public forms show a privacy disclosure and link to `privacy.html`. The Edge Function is deployed with JWT verification disabled because the form is public; its handler enforces the origin, validation and rate-limit checks and uses a server-side Supabase secret key. Do not copy that secret into the website or GitHub.

## Search metadata and local SEO basics
Public agency pages now have unique page titles, concise descriptions, canonical URLs, Open Graph/Twitter summary metadata, and the homepage has ProfessionalService structured data for Bengaluru, with the actual studio phone and email. The XML sitemap lists only public agency pages; portfolio concepts remain noindex and are not listed, and the private Studio Desk is not listed.

After the latest Cloudflare Pages deployment succeeds:
1. Open Google Search Console and add the site as a URL-prefix property: `https://parvathi-localweb-studio.pages.dev/`.
2. Complete the HTML-tag or HTML-file ownership verification method shown by Search Console.
3. Submit `https://parvathi-localweb-studio.pages.dev/sitemap.xml`.
4. Use URL Inspection to request indexing for the homepage, services, industries, portfolio, pricing and contact pages.

Search inclusion and ranking are not guaranteed. Keep the content accurate, add genuine project examples with permission, and maintain consistent contact information.


## Online-only business presence
Parvathi LocalWeb Studio currently operates remotely through phone, WhatsApp and online meetings, without in-person customer contact. It is therefore not eligible for a Google Business Profile under Google's current eligibility rules. The homepage uses `Organization` structured data rather than `ProfessionalService` / `LocalBusiness` markup. Bengaluru remains a target market in page content, not a claimed storefront or in-person service area.
