# Roshan Joseph — Portfolio Site

A static, framework-free HTML/CSS/JS portfolio site. No build step required —
every file works as-is when uploaded or pushed as-is.

```
.
├── index.html              Main one-page site (Home/About/Experience/Projects/Skills/Services/Portfolio/Contact)
├── css/
│   ├── style.css            Core design system + all site styles
│   └── blog.css              Blog-only styles (loaded on blog pages, after style.css)
├── js/
│   └── main.js              All interactivity — theme toggle, nav, filters, slider, reveal animations, etc.
├── blog/
│   ├── index.html            Blog listing page (3 placeholder post cards, ready to use)
│   └── post-template.html    Duplicate this file for each new post
├── assets/
│   ├── images/
│   │   ├── favicon.svg         Brand monogram favicon
│   │   └── og-cover.jpg        Social-share preview image (LinkedIn/X/Slack link previews)
│   └── resume/
│       └── README.txt          Drop your resume.pdf here
├── robots.txt
├── sitemap.xml
├── CNAME                    GitHub Pages custom-domain file (already set to www.rjhosting.org)
├── _headers                 Cloudflare Pages/Workers security + caching headers
├── wrangler.toml             Cloudflare Workers (Static Assets) deploy config
└── worker.js                 Optional — only used if you wire up a server-side contact endpoint
```

## Before you go live: things to personalize

Everything below is real, deployable code — but a few pieces of content
can't be invented on your behalf and are left as clearly bracketed
placeholders. Search the project for `[` to find all of them, or use this
list:

**About section** (`index.html`)
- Bio note: a personal line about how you got started or what drives you.
- Two career-timeline entries: dates + role/education (a third, real entry
  for Nexus Digital founder is already filled in).

**Experience section**
- Same two placeholder entries as above, displayed as full timeline cards.

**Projects section**
- Four screenshot placeholders (currently styled boxes labeled with the
  expected filename, e.g. `riverside-corner-market.jpg`). Drop real
  screenshots into `assets/images/` and swap the placeholder `<div>` for an
  `<img>` tag, or just leave them — they look intentional as-is.

**Testimonials section**
- Three placeholder quotes with `[Client Name], [Company]` — replace with
  real client feedback once you have it, or remove the section entirely if
  you'd rather not show placeholders live.

**Contact section**
- Social links (LinkedIn/GitHub/X/Instagram) currently point to `#` —
  replace with your real profile URLs.
- Contact info currently shows the Nexus Digital business email/phone
  (`info@admin.nexussecutechsolutions.com`, `+1 (519) 984-7780`). Swap for a
  personal address if you'd rather route portfolio inquiries separately.
- **The contact form doesn't send anywhere yet.** It validates and shows a
  friendly message, but there's no backend wired up. Pick one:
  1. **Formspree** (fastest): create a free form at formspree.io, then change
     the form's `action` attribute and remove `js`'s `preventDefault` block
     in `initContactForm`.
  2. **Cloudflare Pages Function / Worker**: a starter is in `worker.js`
     (`/api/contact` endpoint) — see the Cloudflare deploy section below.
  3. **Your own API**: point the `fetch()` call you add in `initContactForm`
     at any backend you control.

**Resume**
- Add your real PDF to `assets/resume/resume.pdf` — the hero "Download
  Resume" button is already linked and will work the moment the file exists.

**Blog**
- `blog/index.html` has three placeholder post cards. Either fill them in or
  delete the `<article class="blog-card">` blocks you don't need.
- For each real post: duplicate `blog/post-template.html`, fill in the
  title/date/meta description/body, then add a matching card to
  `blog/index.html` linking to it.

**Analytics**
- A commented-out GA4 snippet sits in `index.html`'s `<head>`. Replace
  `G-XXXXXXX` with your measurement ID and uncomment it when ready.

## Deploying

### Option A — GitHub Pages
1. Push this folder to a GitHub repo (root of the repo, not a subfolder).
2. In the repo's Settings → Pages, set the source to the `main` branch, root.
3. The `CNAME` file is already set to `www.rjhosting.org` — just point your
   domain's DNS `CNAME` record at `<your-username>.github.io`.
4. Done — pushes to `main` deploy automatically.

### Option B — Cloudflare Pages
1. In the Cloudflare dashboard: Workers & Pages → Create → Pages → connect
   your GitHub repo (or use direct upload).
2. Build settings: no build command, output directory `/` (root).
3. `_headers` is picked up automatically for security/caching rules.
4. Add `www.rjhosting.org` as a custom domain under the project's settings.

### Option C — Cloudflare Workers (Static Assets)
This is Cloudflare's current recommended path for new static-site deploys
(Workers Static Assets has superseded Pages for new projects).
1. `npm install -g wrangler`
2. `wrangler login`
3. `wrangler deploy` — `wrangler.toml` is already configured to serve this
   folder directly; no build step or Worker script needed for the static
   site itself.
4. Add your custom domain via the Cloudflare dashboard (Workers & Pages →
   your worker → Settings → Domains & Routes).
5. If you later want the `/api/contact` endpoint in `worker.js`, add
   `main = "./worker.js"` and `binding = "ASSETS"` under `[assets]` in
   `wrangler.toml`.

## Notes
- Dark/light theme persists via `localStorage` — works correctly once
  deployed to a real domain (this only behaves differently inside
  claude.ai's in-chat artifact preview sandbox, which doesn't apply here).
- All animations respect `prefers-reduced-motion`.
- No external JS dependencies — only Google Fonts are loaded from a CDN.
