# Parvathi LocalWeb Studio

Responsive static website for a Bengaluru-focused local-business web design studio, with sample portfolio concepts.

## Pages
- Home, Services, Portfolio, About, Pricing, Contact and Privacy
- Sample concepts: restaurant, salon, fitness, interiors
- Multi-page Parvathi Painting Contractor demo
- Local FAQ chatbot, with an optional AI proxy in `ai-server/`

## Configure before launch
Edit `js/config.js`:
- Set `whatsappNumber` to the business WhatsApp number in international digits-only format, e.g. `919876543210`.
- Replace `email` with the real business email.
- Leave `aiEndpoint` empty to use the local FAQ chatbot only. Do not put a private API key in browser JavaScript.

The `ai-server/.env.example` file is an example only. If enabling real AI, host the proxy separately, configure its environment variables securely, and set `aiEndpoint` to that server's public endpoint.

## Deploy as a static site
The repository root is the website root. Use a static hosting provider such as Cloudflare Pages with:
- Framework preset: None
- Build command: leave blank (or `exit 0` if required)
- Build output directory: `/` or repository root, depending on provider UI

## Notes
- Portfolio concepts are fictional demos, not completed client projects.
- Painting gallery photos are illustrative stock imagery. Replace them with genuine project photos only with permission.
- Review pricing, contact details and privacy wording before launch.
