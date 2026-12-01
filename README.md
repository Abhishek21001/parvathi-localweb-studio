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

## Studio Desk (browser-only internal utility)
Open `/studio-desk.html` to use the private-by-convention Studio Desk page. It includes local enquiry records, pipeline statuses, a quotation builder with print-to-PDF support, a project board, and JSON backup/restore. It is intentionally not linked in the public website navigation and includes `noindex,nofollow`.

**Important limitations:** this is a static browser-only prototype. It has no login, authorization, cloud database, server-side storage or multi-device synchronization. Records live in the current browser profile's local storage. Anyone with access to that browser profile may be able to open the page and see its records. Do not treat the unlisted URL or `noindex` setting as security. Do not store passwords, payment data or highly sensitive customer information. Export backups and keep them securely. Before using this for a team or storing real customer records at scale, replace it with a secured backend, authenticated access and a proper database.

Quote sharing opens WhatsApp addressed to the selected customer's phone number when a valid number is present. The quote PDF must be created with Print / Save PDF and attached separately by the user; the browser cannot attach it automatically to a WhatsApp draft.
