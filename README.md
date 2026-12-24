# IRLEC STUDIO — Digital Experiences. Built with Intent.

Official website for **IRLEC STUDIO**, an independent digital studio based in Almaty, Kazakhstan.

A hand-built, zero-dependency marketing site: **HTML5, CSS3 and vanilla JavaScript**. No frameworks, no build step, no external CDNs, no trackers. The visual direction is Dark Brutalism / Digital Architecture — black, silver and electric blue — with a liquid-glass surface system, a real-time WebGL hero sculpture and restrained, intent-driven motion.

> **Status:** ready for preview and GitHub Pages. Real contact details are in place (`oponaza58@gmail.com`, Telegram `t.me/irlec`; no Instagram). The site is fully static, uses only relative paths and ships with `.nojekyll`, so it can be published to GitHub Pages as-is — see [Deploy to GitHub Pages](#deploy-to-github-pages). There is **no custom domain yet**, so canonical and absolute social-image URLs are intentionally omitted, and the form endpoint is optional — see [Before launch](#before-launch-checklist).

---

## Pages

| Page | File | What it covers |
| --- | --- | --- |
| Home | `index.html` | Hero (WebGL liquid-chrome sculpture), Selected Projects (01), Studio Philosophy, Services, Process, Contact CTA, Footer |
| Projects | `pages/projects.html` | Archive filter bar (All / Automotive / Fashion / Architecture) and three deep-linkable concept case studies: `#project-001`, `#project-002`, `#project-003` |
| About | `pages/about.html` | Studio story, atmosphere visual, values, capabilities, CTA |
| Contact | `pages/contact.html` | Contact details, project brief form, FAQ, CTA |

**Concept projects.** The three selected works are self-initiated design studies, clearly labelled *Concept Project* everywhere they appear:

| No. | Concept | Sector | Type | Year |
| --- | --- | --- | --- | --- |
| 001 | **AKTIV DETAIL** | Automotive / Detailing | Digital experience | 2026 |
| 002 | **VELOUR** | Fashion / E-commerce | E-commerce | 2026 |
| 003 | **MONOLITH** | Architecture / Corporate | Corporate website | 2026 |

They are not client engagements. No metrics, results or testimonials are claimed.

---

## Tech stack

- **Markup:** semantic HTML5, one `<h1>` per page, shared header/menu/footer markup across pages.
- **Styles:** hand-written CSS3 split by concern (tokens, reset, layout, components, responsive). `backdrop-filter`, CSS custom properties, clamp()-based fluid type and spacing, `prefers-reduced-motion`.
- **Behaviour:** six small vanilla JS modules, loaded with `defer`. No dependencies, no bundler.
- **Visuals:** WebGL 1 fragment-shader hero (raymarched liquid chrome, figure-8 torus with a glass core and orbiting droplets), CSS/SVG liquid glass, WebP imagery.
- **Fonts:** self-hosted variable WOFF2 — **Space Grotesk** (display) and **Manrope** (body), latin + latin-ext subsets.

---

## Project structure

```text
irlec-studio/
├── index.html                  # Home (entry point — keep at the site root)
├── .nojekyll                   # GitHub Pages: serve files as-is, skip Jekyll
├── .gitignore                  # OS / editor junk
├── pages/
│   ├── projects.html           # Archive + concept case studies
│   ├── about.html              # Studio, values, capabilities
│   └── contact.html            # Contact form + FAQ
├── css/
│   ├── variables.css           # Design tokens + @font-face declarations
│   ├── reset.css               # Normalisation, base elements, a11y defaults
│   ├── main.css                # Page layout and section styling
│   ├── components.css          # Liquid glass, buttons, cards, forms, cursor
│   └── responsive.css          # Breakpoints, short viewports, reduced motion
├── js/
│   ├── hero-scene.js           # WebGL hero scene (home only) + fallback
│   ├── cursor.js               # Custom cursor (fine pointers, motion allowed)
│   ├── navigation.js           # Header state, menu overlay + focus trap, progress bar
│   ├── animations.js           # IntersectionObserver scroll reveals
│   ├── glass.js                # Hero glass lens, card glare, services accordion
│   └── main.js                 # Preloader, contact form, copy-email, clock, filters
├── assets/
│   ├── fonts/                  # 4 self-hosted WOFF2 files
│   ├── icons/favicon.svg
│   ├── images/                 # WebP photography + hero fallback poster
│   └── og-image.jpg            # 1200×630 social card (ready for a future domain)
└── README.md
```

Shared CSS load order on every page: `variables.css` → `reset.css` → `main.css` → `components.css` → `responsive.css`.

---

## Run locally

No install or build step is required.

**Option A — any static file server (recommended).** Serve the project folder and open `index.html`:

```powershell
# from the irlec-studio folder — pick whichever is installed
python -m http.server 5173
# or
npx serve .
```

Then open `http://localhost:5173/`.

**Option B — open `index.html` directly.** All paths are relative, so the site also works from the file system. A local server is still recommended: the Clipboard API and real form `POST`s behave exactly as they will in production only over `http(s)://`.

**Preloader tips.**

- The preloader plays in full on a fresh visit, then is remembered for the tab session (`sessionStorage["irlec:visited"]`). Normal navigation between pages skips it; a hard reload replays it.
- Add `?skip-preload` to any URL to bypass it, e.g. `index.html?skip-preload`.
- With `prefers-reduced-motion: reduce` it is skipped automatically.

---

## Deploy to GitHub Pages

The site is a plain static bundle with **no build step**, so GitHub Pages can publish the files exactly as they are. Three things make it work at a project URL such as `https://<username>.github.io/<repo>/` as well as at a user site or custom domain:

- every link, stylesheet, script, font and image uses a **relative path** with exact filename case (GitHub Pages is case-sensitive; Windows is not);
- `.nojekyll` in the project root tells GitHub Pages to skip Jekyll and serve the files byte-for-byte;
- no server-side code is needed — the contact form falls back to a `mailto:` draft, and an optional Formspree-style endpoint works from any HTTPS host.

Publish the **contents of `irlec-studio/` as the repository root** — `index.html` must sit at the top level, with `pages/`, `css/`, `js/` and `assets/` beside it. Do not upload the parent folder that contains other projects.

### Option A — GitHub website (no Git required)

1. On GitHub create a new **empty** repository, for example `irlec-studio` (public). Do not add a README, `.gitignore` or licence from the template.
2. On the repository page open **Add file → Upload files** (or click *uploading an existing file*). Drag in the **contents** of the `irlec-studio` folder — all files and the `pages`, `css`, `js`, `assets` folders, not the folder itself — then commit.
   - Make sure `.nojekyll` is among the uploaded files. If your browser skipped it, create it on GitHub: **Add file → Create new file**, name it `.nojekyll`, leave it empty, commit.
3. Open **Settings → Pages**. Under **Build and deployment** choose **Source: Deploy from a branch**, select branch `main` (or `master`) and folder `/ (root)`, then **Save**.
4. Wait 1–2 minutes. GitHub shows the live URL at the top of the Pages settings: `https://<username>.github.io/<repo>/`.
5. Later edits follow the same flow: upload or edit the changed files, commit, and Pages redeploys automatically.

### Option B — Git command line

From the `irlec-studio` folder (Git Bash, or Git for Windows):

```bash
git init -b main
# identity for this repository only — skip if Git already knows who you are
git config user.name "IRLEC STUDIO"
git config user.email "oponaza58@gmail.com"
git add .
git commit -m "Initial commit: IRLEC STUDIO website"
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

Then choose **Settings → Pages → Source: Deploy from a branch → `main` → `/ (root)` → Save**. Pushing will prompt you to sign in to GitHub in the browser (Git Credential Manager ships with Git for Windows; account passwords are not accepted).

> On this computer Git is installed at `C:\Program Files\Git\cmd\git.exe` but is not on `PATH`. Call it with the full path or use GitHub Desktop. No `.git` folder or commit is shipped with the project.

### After the first deploy

- Open the Pages URL and check the home page, all three subpages, the WebGL hero (or poster fallback), the menu and the contact form. No `404` should appear in the browser's network panel.
- **Absolute SEO tags are still omitted** because the final URL depends on your GitHub username and repository name. Once the site is live, add to all four pages: `<link rel="canonical" href="https://<username>.github.io/<repo>/…">`, `og:url`, `og:image` (`https://<username>.github.io/<repo>/assets/og-image.jpg` plus `og:image:width`, `og:image:height`, `og:image:alt`), `twitter:image` and `twitter:image:alt` (switch `twitter:card` to `summary_large_image`); add `url` (and optionally `@id`, `logo`, `image`) to the JSON-LD on `index.html`. `assets/og-image.jpg` (1200×630) is already prepared — see [Before launch checklist](#before-launch-checklist).
- **Custom domain (optional):** add it under Settings → Pages → Custom domain (GitHub commits a `CNAME` file to the repository), enable *Enforce HTTPS*, and use that domain in the tags above. None is configured now.
- **404 page:** GitHub's default 404 is used. No custom `404.html` is bundled because relative asset links on a shared 404 page resolve differently at different depths on a project site; add one only if you later use a custom domain or a user site.
- **No Actions workflow is bundled:** branch deployment needs none. To deploy with Actions instead, set Settings → Pages → Source to **GitHub Actions** and add the standard `actions/configure-pages` → `actions/upload-pages-artifact` → `actions/deploy-pages` workflow.

The same folder can also be dropped onto Netlify, Vercel, Cloudflare Pages, S3 + CDN or regular hosting with no changes. Always serve it over HTTPS and complete the [launch checklist](#before-launch-checklist) below.

---

## Before launch checklist

### Already configured

| Item | Value | Where it appears |
| --- | --- | --- |
| Email | `oponaza58@gmail.com` | `mailto:` links, menu card, CTA panel, footer, contact info + copy button, form `data-email`, `js/main.js` fallback and JSON-LD on `index.html` |
| Telegram | `https://t.me/irlec` (`@irlec`) | Menu footer, site footer, contact page and JSON-LD `sameAs` on `index.html` |
| Instagram | Not used — removed from the site | — |
| URL / domain | **None** — no custom domain; GitHub Pages will provide `https://<username>.github.io/<repo>/` | Canonical links, `og:url`, absolute `og:image` / `twitter:image` and URL fields in JSON-LD are omitted; `.nojekyll` keeps GitHub Pages serving the files untouched |

**To change contact details later**, search the project for `oponaza58@gmail.com`, `t.me/irlec` and `@irlec`. The form's recipient is `data-email` on `#project-form` in `pages/contact.html` (fallback in `js/main.js`).

### Still open before launch

| Item | Current state | What to do |
| --- | --- | --- |
| Form delivery | `data-endpoint=""` → honest mailto draft fallback | Optional: set a Formspree-compatible endpoint on `#project-form` — see [Contact form](#contact-form) |
| Canonical URL & social image | omitted — no fixed URL yet | After the first GitHub Pages deploy (or when a custom domain is connected) add to all four pages: `<link rel="canonical">`, `og:url`, absolute `og:image` (+`og:image:width`, `og:image:height`, `og:image:alt`), `twitter:image` (+`twitter:image:alt`, switch `twitter:card` to `summary_large_image`) and `url` (plus optional `@id`, `logo`, `image`) in the JSON-LD on `index.html`. `assets/og-image.jpg` (1200×630) is ready. Optionally add `robots.txt` and `sitemap.xml` when a custom domain is used. |

**Content decisions to confirm.**

- The copy describes studio positioning, services and process. Review it as your own claims before publishing.
- Project names (AKTIV DETAIL, VELOUR, MONOLITH) and their narratives are fictional concept studies. If you replace them with real client work, update the *Concept Project* labels, the archive filter count, the JSON-LD and the [stock photography credits](#stock-photography).
- Photos are licensed stock used for art direction and mood, not actual studio or client photography (captions say so). Replace them with real work when available.

---

## Contact form

The form lives in `pages/contact.html` as `#project-form` with `data-contact-form`, `data-endpoint` and `data-email`. Its behaviour is handled in `js/main.js` (`initForms`). It never fakes a successful submission.

### Two modes

**1. Default — no endpoint configured (`data-endpoint=""`).**

The browser validates the fields, then opens a pre-filled email draft in the visitor's mail app (`mailto:oponaza58@gmail.com` with subject and body already composed). The status line states plainly that nothing has been sent until the visitor presses send, and shows the address again in case no mail app opened. No network request is made.

**2. Production — real delivery through a form endpoint.**

Set the endpoint on the `<form>` element:

```html
<form class="contact-form" id="project-form" data-contact-form
      data-endpoint="https://formspree.io/f/yourFormId"
      data-email="oponaza58@gmail.com" ...>
```

The script then sends a JSON `POST`:

```json
{
  "name": "Visitor name",
  "email": "visitor@example.com",
  "projectType": "Website design",
  "message": "Project details…"
}
```

with headers `Content-Type: application/json` and `Accept: application/json`.

- **2xx response** → success status, form reset, validation state cleared, button restored.
- **Network error or non-2xx** → error status with a direct `mailto:` link; the visitor's input is kept so nothing is lost.

**Formspree setup (works with the built-in payload as-is):**

1. Create a form at [formspree.io](https://formspree.io/) and copy its endpoint (`https://formspree.io/f/xxxxxxxx`).
2. Paste it into `data-endpoint` on `#project-form`.
3. Deploy, submit a real test through the live page, and confirm the first Formspree activation email if prompted.
4. The `email` field is used as the reply-to address, so you can reply directly from your inbox.

Any endpoint that accepts a JSON `POST` and answers 2xx (Netlify Forms via a function, Basin, Web3Forms, your own API) can be used the same way — adjust the payload in `js/main.js` if the provider expects different field names.

### Validation, spam and accessibility

- **Client-side rules:** name ≥ 2 characters, valid-looking email, project type selected, message ≥ 10 characters. Errors appear under each field with `aria-invalid="true"` and `aria-describedby`; focus moves to the first invalid field on submit.
- **Honeypot:** a visually hidden `company` field (`#cf-company`, `data-honeypot`). Bots that fill it get a silent success and nothing is sent. Honeypot is a deterrent, not full spam protection — rely on your form provider's spam filtering as well.
- **Status:** the status line is `role="status" aria-live="polite"`, so results are announced.
- **Without JavaScript:** the form does not submit anywhere (`novalidate`, no `action`). The page also shows the email address and Telegram as direct alternatives. If you need a no-JS fallback, point the form at a provider that accepts native form posts with `method="post"` and plain field names — the field names are already `name`, `email`, `projectType`, `message`, `company`.

### Other interactive details

- **Copy email button** on the contact page uses the Clipboard API with a legacy fallback and announces `COPIED` / `COPY FAILED`; if copying fails it offers the address in a prompt.
- **Projects filter** on `pages/projects.html` shows/hides concept cases, keeps `aria-pressed` in sync, updates the "SHOWING X / 03 CONCEPT PROJECTS" counter, and clears a hash that would point at a hidden case.
- **Almaty clock** in the footer uses `Intl.DateTimeFormat` with `Asia/Almaty` (UTC+5).

---

## Design system

### Palette

| Token | Value | Role |
| --- | --- | --- |
| `--void` | `#050608` | Page background, deep black |
| `--graphite-soft` / `--graphite` | `#0a0c10` / `#101216` | Section surfaces |
| `--steel` | `#252a32` | Hairlines, dividers, structural marks |
| `--silver` | `#c8cdd5` | Secondary text, metallic accents |
| `--platinum` | `#f1f3f6` | Primary text |
| `--blue` | `#245bff` | Electric blue accent, primary buttons, glows |
| `--ice` | `#82a5ff` | Glass edge tint, highlights, hover accents |
| `--text-muted` / `--text-dim` | `#8e96a3` / `#646c78` | Supporting / decorative text |

RGB variants (`--void-rgb`, `--blue-rgb`, …) exist for translucent layers. All tokens live in `css/variables.css`.

### Typography

- **Display:** Space Grotesk (500–700) — oversized uppercase headlines, numerals, labels.
- **Body:** Manrope (400–800) — paragraphs, UI, forms.
- Fluid scale via `clamp()`: `--fs-hero`, `--fs-h2`, `--fs-h3`, `--fs-page-title`, `--fs-body`, `--fs-lead`, `--fs-nav`, `--fs-micro`.
- Self-hosted WOFF2, `font-display: swap`, `unicode-range` splits for latin and latin-ext; the two latin files are preloaded on every page.

### Layout & motion tokens

- `--container-max: 1560px`, fluid `--gutter`, `--section-pad`, `--header-height: 74px`.
- Radii from `--radius-xs: 8px` to `--radius-pill`; `--radius-lg: 32px` for large glass panels.
- Easings: `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`), `--ease-in-out`, `--ease-spring`; durations `--dur-fast` 220 ms, `--dur-med` 480 ms, `--dur-slow` 900 ms.
- Breakpoints in `responsive.css` cover ≥ 1280, ≤ 1279, ≤ 1180, ≤ 1100, ≤ 1024, ≤ 900, ≤ 767, ≤ 540, ≤ 380, plus short-height landscape rules and narrow/large display adjustments.

### Liquid glass system

The glass look is built in layers, not a single blur:

1. **`.glass`** — translucent gradient fill, `backdrop-filter: blur(24px) saturate(165%)`, layered inset highlights and deep soft shadow (`--glass-fill`, `--glass-highlight`, `--glass-shadow`).
2. **`.glass--liquid`** — removes the plain border and adds a masked gradient rim in `::after` (bright specular edge, ice-blue tint, dark gaps) clipped to the padding box, so light appears to travel around the pane.
3. **`.glass-warp`** — an optional displacement layer that runs the backdrop through the inline SVG filter `#glass-distortion` (`feTurbulence` + `feDisplacementMap`, `components.css`), used behind large panes (contact form, CTA stage) for a subtle refraction ripple. Where `backdrop-filter` is unsupported it hides itself and the glass falls back to a solid translucent surface.
4. **Interactive layers (JS-enhanced, `js/glass.js`):**
   - **Hero lens** `[data-hero-lens]` — a circular glass lens that drifts when idle and follows the pointer over the hero, magnifying the sculpture underneath.
   - **Pointer glare** on cards — a soft highlight that tracks the cursor.
   - Both are disabled for touch/coarse pointers and `prefers-reduced-motion`.

Where it appears: floating header pill, hero kicker and spec chips, project meta bar, glass buttons, process cards, CTA panel, contact form wrap, secondary panels, cursor ring and the hero lens. Blue orbs and lit imagery sit behind panes so the blur and saturation are actually visible.

---

## Motion & animation inventory

| Where | What happens | Where it lives |
| --- | --- | --- |
| Preloader | Brand + count 00 → 100, staged status labels (`INITIALIZING STUDIO`, `LOADING TYPEFACES`, …), progress bar, then curtain lift revealing the page | `main.js` (`runPreloader`), `main.css` |
| Hero heading | Masked line-by-line reveal (`WE BUILD / DIGITAL / EXPERIENCES.`) once the preloader lifts | `.line` / `.line__inner`, `main.css` |
| Hero sculpture | Real-time WebGL raymarch: liquid-chrome figure-8 torus, glass core orb, orbiting droplets; pointer parallax; single static frame under reduced motion; poster fallback if WebGL is unavailable | `js/hero-scene.js` |
| Scroll reveals | Staggered fades and line-mask wipes driven by `IntersectionObserver`; above-the-fold items wait for the curtain lift | `js/animations.js`, `[data-reveal]`, `[data-reveal-lines]` |
| Image reveals | Inner clip-path wipes and settle-zoom on project, CTA and studio imagery, leaving the observed card unclipped | `.media-reveal`, `components.css` |
| Custom cursor | Dot + lagging ring, grows on interactive elements, shows `VIEW` over project cards | `js/cursor.js` |
| Hover / focus | Buttons fill with blue, arrows travel, cards lift and brighten, card glare follows the pointer, nav links shift | `components.css`, `glass.js` |
| Navigation | Full-screen glass menu overlay, staggered links, `MENU`/`CLOSE`, scroll progress bar, header condensation on scroll, back-to-top | `js/navigation.js` |
| Services | Accessible accordion (`aria-expanded`, `aria-controls`): one panel at a time, opened by hover, keyboard focus or click/tap, with a pointer-following spotlight on fine pointers | `glass.js`, `components.css` |
| Ambient | Slow blue orb drift, pulse dots, card shimmer, grain overlay, scroll cue, Almaty live clock | `main.css`, `main.js` |

**Restraint.** Motion is short, eased and purposeful; nothing loops aggressively in the viewport. `prefers-reduced-motion: reduce` also stops the preloader, disables the custom cursor and lens, shows all reveals immediately and renders the hero as a still frame.

---

## Accessibility

- Skip link (`Skip to content`) on every page.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, no skipped heading levels.
- Menu overlay: `aria-expanded` / `aria-controls`, focus moves to the first link on open, Tab/Shift+Tab wrap inside the overlay, `main` and `footer` are set `inert`, Escape closes and focus returns to the toggle.
- Visible `:focus-visible` styles on links, buttons, fields, filters and summaries.
- Forms: explicit labels, `aria-describedby` error links, `aria-invalid`, polite live status, focus management, autocomplete hints and mobile keyboards (`inputmode="email"`).
- FAQ uses native `<details>`/`<summary>` (exclusive accordion via the `name` attribute where supported, graceful otherwise).
- Decorative visuals, grain, rails, orbs and the canvas are hidden from assistive tech; content images have descriptive alt text that identifies stock visuals.
- Custom cursor is only added on fine pointers without reduced-motion preference; the native cursor remains for everyone else.
- Touch targets, contrast and text spacing were considered throughout; run a final audit (Lighthouse, axe, screen reader) on your deployed production content, since copy edits can change contrast and structure.

---

## Performance

- **No dependencies:** no jQuery, GSAP, animation library or icon font. Hand-written CSS ≈ 133 KB and JS ≈ 44 KB uncompressed; gzip/brotli shrinks this substantially on any real server.
- **Fonts:** only four WOFF2 files (≈ 80 KB total), latin files preloaded with `crossorigin`, `font-display: swap`.
- **Images:** WebP; all below-the-fold images use `loading="lazy" decoding="async"` with intrinsic `width`/`height` to prevent layout shift.
- **WebGL hero:** resolution capped (max 820 px canvas width on small screens, 1220 px otherwise; DPR limited to 1.35 / 1.6), rendering pauses when the hero scrolls out of view or the tab is hidden, and a 30 KB WebP poster is shown if WebGL is missing. Reduced motion renders one frame.
- **Scripts** are deferred; rAF loops (cursor, lens) idle when not needed; no third-party requests, analytics or tracking pixels are embedded.

Add cache headers / compression on your host for production (static hosts do this by default).

---

## SEO & social sharing

Every page includes a unique title and meta description, `robots` (`index, follow`), Open Graph basics (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:locale`), a Twitter `summary` card (title + description) and a theme colour. The home page adds JSON-LD (`ProfessionalService`) describing the studio, its email, location, service areas and Telegram profile.

**No fixed URL yet.** Because the site does not have a domain or a published GitHub Pages URL, all URL-dependent tags are deliberately left out rather than pointing at a fake host:

- no `<link rel="canonical">` and no `og:url`;
- no `og:image` / `twitter:image` (social scrapers need an absolute URL) — `assets/og-image.jpg`, 1200×630, is already composed in-house and sits ready in `assets/`;
- JSON-LD has no `url`, `@id`, `logo` or `image`; its `sameAs` lists only `https://t.me/irlec`.

Once the site is live on GitHub Pages (`https://<username>.github.io/<repo>/`) or on a custom domain, add those back — the exact list is under [After the first deploy](#after-the-first-deploy). **Favicon:** `assets/icons/favicon.svg`.

After going live: test link previews, submit a sitemap (custom domain) to search consoles, and update the JSON-LD if contact details change.

---

## Stock photography

Photography is licensed from [Pexels](https://www.pexels.com/) under the [Pexels License](https://www.pexels.com/license/) (free to use, attribution not required). Images were cropped, colour-graded and converted to WebP for this site. Identifiers are recorded here for traceability:

| File | Used for | Pexels photo |
| --- | --- | --- |
| `assets/images/project-automotive.webp` | Concept 001 — AKTIV DETAIL | [20354945](https://www.pexels.com/photo/20354945/) |
| `assets/images/project-fashion.webp` | Concept 002 — VELOUR | [15249019](https://www.pexels.com/photo/15249019/) |
| `assets/images/project-architecture.webp` | Concept 003 — MONOLITH | [31635618](https://www.pexels.com/photo/31635618/) |
| `assets/images/studio-space.webp` | About — atmosphere reference (not the studio) | [27806695](https://www.pexels.com/photo/27806695/) |

`assets/images/hero-sculpture.webp` is a generated poster for the WebGL sculpture, and `assets/og-image.jpg` was composed for this project — no stock licence applies to those two.

Pexels licence terms can change and stock photos may be retired — keep your own copy of the licence page and original downloads, and replace these images with real project photography before presenting the work as client results.

---

## Fonts & licences

- **Space Grotesk** and **Manrope** are distributed under the [SIL Open Font License 1.1](https://openfontlicense.org/) via Google Fonts. Self-hosted WOFF2 subsets are included in `assets/fonts/`.
- Code and original content in this repository are the property of IRLEC STUDIO.

---

## Customisation notes

- **Change the palette or spacing:** edit tokens in `css/variables.css`; everything else inherits.
- **Change glass intensity:** `--glass-blur`, `--glass-sat`, `--glass-fill`, `--glass-border` in `css/variables.css`; rim colours live in `.glass--liquid::after` (`components.css`).
- **Add a project:** add an `<article class="project-case ...">` in `pages/projects.html` with a unique `id`, matching `data-category`, and add a filter button if it is a new category; add the matching home card in `index.html` and update the "SHOWING .. / .." total in `main.js` if the count changes (the total is read from `[data-category]` items, so it updates automatically — only the static button counts in the filter bar need editing).
- **Preloader:** duration bounds are `MIN_MS` / `MAX_MS` in `runPreloader` (`js/main.js`); the skip logic lives in the inline script in each page's `<head>`.
- **Hero shader:** the GLSL fragment shader and render caps live in `js/hero-scene.js`. If you change the shape, regenerate `hero-sculpture.webp` so the no-WebGL fallback matches.

---

## Browser support

Built for current evergreen browsers (Chrome, Edge, Firefox, Safari — desktop and mobile). It degrades gracefully: no WebGL → hero poster; no `backdrop-filter` → translucent solid glass; no `IntersectionObserver` → all content shown; no JS → all content readable and visible, preloader hidden, contact details available as plain links.

---

## QA summary

The build was exercised in headless Chromium with fresh profiles across the project's lifecycle:

- No horizontal overflow at 1440, 1280, 1024, 768, 390 and 360 px widths (and no clipped elements) on all four pages; no console errors.
- Hero spec chips verified not to collide with the header, CTA buttons, title or side note from small tablets up to 2560 px, including short-height viewports.
- Preloader count reaches 100, curtain lifts, session skip works, reload replays; keyboard menu operation (open, focus trap, Escape, focus return) verified on desktop and mobile.
- Reduced-motion and touch emulation verified: no cursor, no WebGL loop, all reveals visible, preloader skipped.
- Contact form verified for empty/invalid/valid states, mailto fallback, endpoint success/failure with a stubbed endpoint, and honeypot behaviour.
- Deep links (`projects.html#project-002`, `#project-003`) scroll to the case study and reveal it on both fresh and returning sessions.
- Static audit: unique titles/descriptions/OG tags per page, single `h1`, no skipped heading levels, no duplicate IDs, all images have `alt` + dimensions, no unnamed links or buttons, all form fields labelled.
- Contact details checked across all pages: email `oponaza58@gmail.com` (links, visible text, copy button, form config and JS fallback), Telegram `t.me/irlec` / `@irlec`, no Instagram links, no leftover placeholder domain.
- GitHub Pages readiness: case-sensitive path audit (122 local references, 12 hash targets — 0 missing or case-mismatched) and the site served from a `/irlec-studio/` subpath by a case-sensitive static server: all four pages at 1440 and 390 px loaded with 0 failed requests, 0 console errors and no horizontal overflow; internal links, menu navigation, project deep links and archive filters were exercised under the subpath.

These checks are not shipped with the site; re-run a visual and accessibility pass after any copy or asset changes.
