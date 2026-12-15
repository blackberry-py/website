# Blackberry Py Development — website

The marketing site and client application flow for **Blackberry-Py Development, LLC**. It's built with [Astro](https://docs.astro.build) 7 and outputs plain HTML, CSS and JS to `dist/`. Production runs in Docker (nginx behind Traefik), but `dist/` also works on any static host.

- **Live domain:** https://blackberry-py.dev
- **Design:** [design canvas](https://claude.ai/artifact/Fw4fTafLYyW5uAoo6wdd9L) (dark Pan-African theme, v3)
- **Content and policy rules:** [`docs/BLACKBERRY-PY-SITE-SPEC.md`](docs/BLACKBERRY-PY-SITE-SPEC.md) covers the sitemap, copy, application fields and the BBPY policy references.

## Contents

- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Deploying](#deploying)
- [Pages](#pages)
- [Project layout](#project-layout)
- [Forms](#forms)
- [Analytics](#analytics)
- [Legal pages](#legal-pages)
- [Page transitions and motion](#page-transitions-and-motion)
- [Preloader](#preloader)
- [Third-party scripts](#third-party-scripts)
- [Open items](#open-items)
- [Before you ship](#before-you-ship)
- [Notes](#notes)

## Quick start

Requires Node **22.23.4+** (Astro 7's minimum).

```sh
npm install
cp .env.example .env    # fill in what you need, or leave it empty for local work
npm run dev             # http://localhost:4321, reloads on save
npm run build           # type-checks (astro check), then builds to dist/
npm run preview         # serves the built dist/ locally
```

Leave the form and analytics values empty while developing. Forms then show a "not connected yet" message instead of sending, and no analytics load, so test visits don't pollute your reports.

## Environment variables

Everything here is a `PUBLIC_` value. Astro writes it into the HTML at **build** time, so it ships to every visitor's browser. Never put a secret key in one. Changing a value means rebuilding, not just restarting the container.

| Variable | Used for | Dockerfile default |
|---|---|---|
| `PUBLIC_APPLY_ENDPOINT` | Application form POST URL (Formgrid) | empty |
| `PUBLIC_CONTACT_ENDPOINT` | Contact / discovery-call form POST URL | empty |
| `PUBLIC_SPONSOR_ENDPOINT` | Fund sponsorship inquiry POST URL. Falls back to the contact endpoint. | empty |
| `PUBLIC_FUND_CHECKOUT_URL` | Hosted checkout for fund contributions (e.g. a Stripe Payment Link) | empty |
| `PUBLIC_GTM_ID` | Google Tag Manager container | `GTM-WZ7CPLHX` |
| `PUBLIC_GA_MEASUREMENT_ID` | Direct GA4 fallback. **Ignored when `PUBLIC_GTM_ID` is set.** | empty |

Locally they come from `.env` (see `.env.example`). In Docker they're build args.

## Deploying

### Docker (production: nginx behind Traefik)

The `Dockerfile` has two stages. Node builds the site, then `nginxinc/nginx-unprivileged` serves `dist/` as a non-root user on **port 8080**. Traefik terminates TLS in front of it.

```sh
docker build -t blackberry-py-site \
  --build-arg PUBLIC_APPLY_ENDPOINT=https://forms.example/api/f/apply \
  --build-arg PUBLIC_CONTACT_ENDPOINT=https://forms.example/api/f/contact \
  --build-arg PUBLIC_SPONSOR_ENDPOINT=https://forms.example/api/f/sponsor \
  --build-arg PUBLIC_FUND_CHECKOUT_URL=https://buy.stripe.com/… .
docker run --rm -p 8080:8080 blackberry-py-site   # http://localhost:8080
```

The GTM container is on by default. To build without analytics (a staging image, say), pass `--build-arg PUBLIC_GTM_ID=`.

`docker/nginx.conf` handles:

- clean URLs (`/about` serves `about/index.html`) and the 404 page
- a one-year immutable cache on hashed `/_astro/` files, one week on images, and `no-cache` on HTML so deploys show up right away
- gzip and basic security headers (`nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`)
- the real visitor IP from Traefik's `X-Forwarded-For` (trusted from private ranges only)
- `/healthz` for the container health check

Example Traefik labels. Match the network, entrypoint and cert resolver names to your setup:

```yaml
labels:
  - traefik.enable=true
  - traefik.docker.network=traefik
  - traefik.http.routers.bbpy.rule=Host(`blackberry-py.dev`) || Host(`www.blackberry-py.dev`)
  - traefik.http.routers.bbpy.entrypoints=websecure
  - traefik.http.routers.bbpy.tls.certresolver=letsencrypt
  - traefik.http.routers.bbpy.middlewares=bbpy-hsts
  - traefik.http.middlewares.bbpy-hsts.headers.stsSeconds=31536000
  - traefik.http.middlewares.bbpy-hsts.headers.stsIncludeSubdomains=true
  - traefik.http.services.bbpy.loadbalancer.server.port=8080
```

HSTS is set at the Traefik edge, where HTTPS lives, so nginx doesn't send it.

### Any static host

1. Set your env values, then run `npm run build`.
2. Upload the **contents** of `dist/` to the web root (`public_html/` on shared hosting).
3. Make sure the host serves `404.html` for missing pages.

The `/terms` and `/privacy` redirects are built as small HTML pages, so they work without any server config.

## Pages

| Route | File | Notes |
|---|---|---|
| `/` | `pages/index.astro` | Home. The only page with the preloader intro. |
| `/services` | `pages/services/index.astro` | Overview of all six services |
| `/services/<slug>` | `pages/services/[slug].astro` | One template builds all six pages from `data/services.ts` |
| `/sliding-scale` | `pages/sliding-scale.astro` | Fee tiers and discount ranges (BBPY-FIN-003) |
| `/how-it-works` | `pages/how-it-works.astro` | The six-step process, through the retrospective |
| `/about` | `pages/about.astro` | Mission, values, team |
| `/fund` | `pages/fund.astro` | Community Technology Access Fund: contribute and sponsor |
| `/apply` | `pages/apply/index.astro` | Multi-step application |
| `/contact` | `pages/contact.astro` | Contact / discovery call |
| `/terms-and-conditions` | `pages/terms-and-conditions.astro` | `/terms` redirects here |
| `/privacy-policy` | `pages/privacy-policy.astro` | `/privacy` redirects here |
| `/apply/received` | `pages/apply/received.astro` | Thank-you page after the application |
| `/contact/sent` | `pages/contact/sent.astro` | Thank-you page (no-JS contact fallback) |
| `/fund/sponsor-sent` | `pages/fund/sponsor-sent.astro` | Thank-you page (no-JS sponsor fallback) |
| `/fund/thanks` | `pages/fund/thanks.astro` | Where the hosted checkout sends people after paying |
| `/404` | `pages/404.astro` | Not found |

The four thank-you pages and the 404 are `noindex` and left out of `sitemap-index.xml`.

## Project layout

```
src/
  data/          site.ts, services.ts, tiers.ts: all copy that repeats across pages
  layouts/       Base.astro: <head>, analytics, nav, footer, preloader and chat
  components/    Nav, Footer, Eyebrow, CtaBand, TierCards, Preloader,
                 ThankYou (thank-you page shell), LegalPage (legal page shell),
                 Analytics (GTM / GA4 loader)
  pages/         one file per route (see Pages)
  scripts/       apply.ts      application steps, validation, autosave, submit
                 simple-form.ts contact and sponsor forms
                 payload.ts     shapes form data before sending
                 send.ts        posts to Formgrid, logs [forms] diagnostics
                 track.ts       analytics events (generate_lead)
                 reveal.ts      scroll-in animations
  styles/        global.css: design tokens, base, components, motion
public/images/   logos, emblem, Pip, headshots, social share image (og.jpg)
docker/          nginx.conf
docs/            site spec and design handoff
```

To change a service, tier, step, the address or the reply time, edit `src/data/*`. Every page that uses it updates.

## Forms

All three forms work with or without JavaScript:

- **With JS (almost everyone):** the form validates on the page and sends JSON with `fetch` (see the Formgrid setup below). The application then moves to `/apply/received`. Contact and sponsorship show a success message in place.
- **Without JS:** the browser does a normal form post, and Formgrid redirects to the URL set on that form (below).

| Form | Env var | Formgrid redirect URL |
|---|---|---|
| Application `/apply` | `PUBLIC_APPLY_ENDPOINT` | `https://blackberry-py.dev/apply/received` |
| Contact `/contact` | `PUBLIC_CONTACT_ENDPOINT` | `https://blackberry-py.dev/contact/sent` |
| Sponsorship `/fund#sponsor` | `PUBLIC_SPONSOR_ENDPOINT` | `https://blackberry-py.dev/fund/sponsor-sent` |

**Contributions** (`/fund#contribute`) don't go through Formgrid. They redirect to `PUBLIC_FUND_CHECKOUT_URL` with `?amount=&frequency=` appended. Check which query parameters your payment provider actually honors and adjust `fund.astro` to match. Set the provider's after-payment success URL to `https://blackberry-py.dev/fund/thanks`. The site never sees card details.

### Formgrid (self-hosted) setup

**How the site talks to Formgrid.** With JS on, forms send **JSON** (`{ "formData": { ...fields }, "honeypot": "" }`), and Formgrid replies `201` with JSON. Form-encoded posts don't work for this: self-hosted Formgrid answers every one with a redirect and ignores `Accept: application/json`, so the page can't read the result. Without JS, the browser posts the form normally and Formgrid's redirect takes the visitor to the thank-you page.

**CORS is handled in Traefik, not Formgrid.** As of Formgrid commit `03df609`, the dashboard's **Allowed Domains (CORS)** field isn't connected to anything (it never saves), and the API's CORS list is hard-coded to localhost dev ports. Without the setup below, the browser blocks Formgrid's reply even though the submission is saved, and the form shows an error.

Add a router just for the public submit path, with a CORS middleware, to the Formgrid API container. Match the entrypoint, cert resolver and **service name** to your existing Formgrid router:

```yaml
labels:
  # Public form submissions from the website (CORS)
  - traefik.http.routers.formgrid-submit.rule=Host(`formgrid-api.brooksjr.com`) && PathPrefix(`/api/f/`)
  - traefik.http.routers.formgrid-submit.entrypoints=websecure
  - traefik.http.routers.formgrid-submit.tls.certresolver=letsencrypt
  - traefik.http.routers.formgrid-submit.priority=100
  - traefik.http.routers.formgrid-submit.service=formgrid-api
  - traefik.http.routers.formgrid-submit.middlewares=formgrid-submit-cors
  - traefik.http.middlewares.formgrid-submit-cors.headers.accesscontrolalloworiginlist=https://blackberry-py.dev,https://www.blackberry-py.dev
  - traefik.http.middlewares.formgrid-submit-cors.headers.accesscontrolallowmethods=POST,OPTIONS
  - traefik.http.middlewares.formgrid-submit-cors.headers.accesscontrolallowheaders=Content-Type,Accept
  - traefik.http.middlewares.formgrid-submit-cors.headers.accesscontrolmaxage=600
  - traefik.http.middlewares.formgrid-submit-cors.headers.addvaryheader=true
```

Traefik answers the CORS preflight (`OPTIONS`) itself and adds `Access-Control-Allow-Origin` to the reply for listed origins. Formgrid's own CORS list doesn't include these origins, so the header is only sent once. Scoping the router to `/api/f/` leaves the dashboard's API calls untouched. To test from a dev tunnel or `npm run dev`, temporarily add that exact origin (for example `http://localhost:4321`) to the list.

For each of the three forms in the Formgrid dashboard:

- Set the **redirect URL** from the table above (used by the no-JS fallback).
- Leave spam protection and **Honeypot** on. The hidden trap field is named `honeypot`. The site leaves it out of `formData` when it's empty, so real submissions don't show a blank field, and includes it when a bot fills it in, so Formgrid's check rejects the bot.
- For the application, make the notification subject start with **[Safeguards review]** when `requires_additional_safeguards` is `true` (see below).

Formgrid rate-limits by IP. Behind Traefik, make sure it reads the visitor's IP from `X-Forwarded-For` (Express `trust proxy`) and not Traefik's own address, or every visitor shares one limit.

### When a form says it failed

All three forms send through `src/scripts/send.ts`. When a send fails, it logs the reason to the browser console under **`[forms]`**: the endpoint, the HTTP status and Formgrid's reply, never what the visitor typed. Open DevTools, submit, and read the Console:

| Console says | Meaning | Fix |
|---|---|---|
| `no readable reply from …` and the submission **is** in Formgrid | CORS: Formgrid saved it, but the browser hid the reply from the page | Add the exact origin from the message (scheme, host and port) to the Traefik `accesscontrolalloworiginlist` above. Make sure only one `Access-Control-Allow-Origin` header comes back. |
| `no readable reply from …` and nothing in Formgrid | Usually the CORS preflight was refused (JSON needs one), or the endpoint is unreachable | Check the Traefik router above matches the endpoint's host and `/api/f/` path, then the `PUBLIC_*_ENDPOINT` value |
| `replied 4xx/5xx …` | Formgrid rejected or failed it; its reply is logged | Act on Formgrid's message |
| `redirected to … instead of replying with JSON` (warning) | Formgrid treated the post as a form, not JSON | Check the endpoint URL and that nothing in between rewrites the request |

Before sending, `src/scripts/payload.ts` joins checkbox groups into one comma-separated value and leaves out empty optional fields. `src/scripts/send.ts` then wraps the fields in Formgrid's JSON shape.

### Application fields

Field names match the spec, §8. Checkbox groups arrive as one comma-separated value (for example `services=backend-apis, not_sure`).

- **Step 1:** `org_name`*, `org_url`, `org_type`*, `org_type_other`, `org_mission`*, `org_community`*, `org_location`*, `staff_count`*, `volunteer_count`
- **Step 2:** `contact_name`*, `contact_role`*, `contact_email`*, `contact_phone`, `contact_pref`*, `contact_times[]`, `decision_maker`*, `decision_maker_role`
- **Step 3:** `workflow_description`*, `workflow_roles[]`*, `workflow_frequency`*, `workflow_volume`, `current_tools[]`*, `current_tools_detail`, `duplicate_entry`, `data_types[]`*
- **Step 4:** `services[]`*, `success_definition`*, `prior_attempts`, `timeline`*, `deadline_date`, `deadline_reason`
- **Step 5:** `org_budget`*, `project_funding`*, `funding_sources[]`*, `funding_restrictions`*, `funding_restrictions_detail`, `other_funding`, `tier_selfselect`*, `budget_notes`
- **Step 6:** `owner_type`*, `owner_comfort`*, `training_pref[]`, `accessibility_needs`, `referral_source`
- **Review:** `consent_terms`*, `consent_contact`*
- **Internal:** `requires_additional_safeguards` (`true`/`false`), `safeguard_reasons` (e.g. `health_care_data, state_funding`), `form=application`

\* = required. Conditional fields are disabled while hidden, so they aren't sent.

**Safeguards flag.** `requires_additional_safeguards` is `true` when `data_types` includes health care or government data, or `funding_sources` includes federal or state funding. This doesn't reject anyone: it marks the application for extra safeguards. The applicant never sees the flag, only a reassurance note.

**Saved on this device.** Answers are kept in `localStorage` (`bp-apply-v1`) as the visitor types, so they can leave and come back, and are cleared after a successful submit. Consent boxes and the honeypot are never saved.

## Analytics

Google Tag Manager loads on every page through `src/components/Analytics.astro`, using Google's official container snippet in `<head>` plus the `<noscript>` iframe after `<body>`. GA4 (`G-JDZQZJY1NL`, stream "Blackberry-Py Site") is configured **inside GTM**, not in the site code. Never set both `PUBLIC_GTM_ID` and `PUBLIC_GA_MEASUREMENT_ID` expecting both to load: the component ignores the GA ID whenever a GTM ID is set, so page views aren't counted twice.

Every navigation is a full page load (see transitions), so GTM's normal page-view trigger covers every page. No route-change code is needed.

**Lead events.** After a successful submission, `src/scripts/track.ts` pushes this to the data layer:

```js
{ event: 'generate_lead', lead_source: 'application' | 'contact' | 'sponsorship' }
```

The application waits for GTM to confirm (`eventCallback`) before moving to the thank-you page, capped at one second, so an ad blocker can never stall a visitor.

**GTM container setup:**

1. **Tags → New → Google tag.** Tag ID `G-JDZQZJY1NL`, trigger **Initialization – All Pages**.
2. **Variables → New → Data Layer Variable.** Name `lead_source`.
3. **Triggers → New → Custom Event.** Event name `generate_lead`.
4. **Tags → New → Google Analytics: GA4 Event.** Measurement ID `G-JDZQZJY1NL`, event name `generate_lead`, parameter `lead_source` = the variable from step 2, trigger from step 3.
5. Test with **Preview** against the live site, then **Submit** to publish.
6. In GA4, go to **Admin → Key events** and add `generate_lead`.

To add another event, call `track('event_name', { ...params })` from `src/scripts/track.ts`. It works in both GTM and direct-GA4 mode, and does nothing when analytics is off.

## Legal pages

`/terms-and-conditions` and `/privacy-policy` share `src/components/LegalPage.astro`. It renders the "Legal" eyebrow, the title, the effective date, an "On this page" list (sticky beside the text on desktop, collapsible on mobile) and a link to the other document.

To update a policy:

1. Edit the text in the page file. Each section is an `<h2 id="…">` followed by paragraphs.
2. If you add, remove or rename a section, update the `toc` array at the top of the file to match the `id`s.
3. Change `effective="YYYY-MM-DD"`.

The text was ported word for word from the December 5, 2026 versions. The Privacy Policy's Google Analytics disclosure (§4) now matches the site. These still aren't disclosed and need a decision:

- The Pip chat widget (Spaceship Thunderbolt) receives whatever visitors type into it.
- The application saves answers in the browser (`localStorage`) so visitors can resume.
- §3 mentions payment providers in general without naming the fund checkout provider.

## Page transitions and motion

Pages use **native cross-document View Transitions**: no client-side router, no framework. `@view-transition { navigation: auto; }` in `global.css` asks the browser to animate between same-origin page loads, and each part of the page moves on its own layer:

| Layer (`view-transition-name`) | What it does |
|---|---|
| `root` (page content + footer) | Old page lifts and fades out fast (240ms); the new page rises 28px into place (700ms, long ease-out, 120ms behind) |
| `site-header` | Holds perfectly still, so navigation feels anchored |
| `site-stripe` | The red-black-green-gold ribbon dims and redraws left to right, like a progress bar |
| `nav-indicator` | The gold underline glides from the old section's link to the new one (fades if a page has no nav link, like Home or Apply) |
| `bp-mark` | The first tricolor eyebrow rule on screen travels to the new page's first eyebrow, carrying the brand mark across |

**Back and forward** add the `back` transition type: content enters from above, and the stripe redraws right to left.

The choreography script is inline in `src/layouts/Base.astro`. `pageswap` and `pagereveal` tag the eyebrow mark, add the `back` type, and show any on-screen scroll-reveal content right away so it arrives with the page instead of animating twice. A render-blocking `<link rel="expect">` keeps the first paint of a new page until `<main>` is parsed, so the transition never snapshots a half-built page.

Browsers without cross-document View Transitions just load the page normally. Every script runs on each load as usual, so no `astro:page-load` listeners are needed. Further down a page, sections fade up once as they scroll into view (`[data-reveal]` + `src/scripts/reveal.ts`), only after `<html class="js">` is set, so nothing is hidden when JS is off. Under `prefers-reduced-motion`, page changes are a 180ms crossfade with no movement, and scroll reveals are off.

To tune timing, start with the `--vt-*` variables and the `bp-page-*` / `bp-stripe-*` keyframes in `global.css`.

## Preloader

The home page plays a 2.5-second intro once per browser session (`src/components/Preloader.astro`): a Kling 4.0 clip of the python coiling through a growing blackberry bramble, full-screen, with a **Skip intro** button. It's removed after 2.5 seconds no matter what, so it never holds the page longer than that. Visitors with reduced motion turned on see the still poster frame for 0.6 seconds instead.

Files in `public/preloader/`: `preloader.webm` (VP9, about 440 KB), `preloader.mp4` (H.264 fallback, about 530 KB) and `preloader-poster.jpg`. To swap in a new clip, cut it to 2.5 seconds with no audio:

```sh
ffmpeg -ss <start> -t 2.5 -i clip.mp4 -an -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 public/preloader/preloader.webm
ffmpeg -ss <start> -t 2.5 -i clip.mp4 -an -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart public/preloader/preloader.mp4
ffmpeg -ss <start> -i clip.mp4 -frames:v 1 -q:v 4 public/preloader/preloader-poster.jpg
```

To turn the intro off, set `ENABLED = false` in the component.

## Third-party scripts

Only two outside scripts load, both from `src/layouts/Base.astro`:

| Script | Host | Purpose |
|---|---|---|
| Google Tag Manager | `www.googletagmanager.com` (and whatever tags GTM loads, e.g. `google-analytics.com`) | Analytics |
| Pip chat (Spaceship Thunderbolt) | `widget.thunderbolt.com` | Chat agent, launcher bottom-right. Keep that corner free of other fixed elements. |

There's no Content-Security-Policy header yet. If you add one in `nginx.conf`, allow both hosts above.

## Open items

| Item | Where | What to do |
|---|---|---|
| **LaShawn's headshot** | `about.astro`, `index.astro` (`.person__photo`) | Terry's is in (`team-terry-brooks-headshot.webp`, a 360px head-and-shoulders crop of `team-terry-brooks.webp`). Add a square photo of LaShawn to `public/images/` and swap the `LH` div for an `<img class="person__photo">` like Terry's. |
| **Reversed logo** | Nav, footer | A light-lettering logo for dark backgrounds, from the brand SVG masters. Until then the nav uses the emblem and the footer uses the Dark Background lockup. |
| **Form endpoints** | `.env` / build args | Add the three Formgrid URLs and the checkout URL. |
| **Checkout parameters** | `pages/fund.astro` | Confirm which query parameters the payment provider accepts. |
| **Privacy disclosures** | `pages/privacy-policy.astro` | See [Legal pages](#legal-pages). |

## Before you ship

- [ ] `npm run build` passes (it runs `astro check` first, so type errors fail the build).
- [ ] Every page loads at desktop and phone widths, with no console errors and no sideways scrolling.
- [ ] Each form submits to its real Formgrid endpoint, and the notification email arrives (try one application with health care data to check the **[Safeguards review]** subject).
- [ ] Turn JavaScript off and submit each form once: you should land on its thank-you page.
- [ ] A test contribution goes through checkout and comes back to `/fund/thanks`.
- [ ] In GTM **Preview**, page views fire on every page, and `generate_lead` fires with the right `lead_source` for each form.
- [ ] `/terms` and `/privacy` redirect to the full legal pages.

## Notes

- `npm audit` reports moderate advisories in `svgo` (a build-time dependency of Astro). It doesn't ship in the static output. Update Astro when a patched release lands.
- Fonts are self-hosted through Fontsource: Nunito Sans stands in for Avenir Next and JetBrains Mono for Menlo. Georgia is a system font.
- Changing the production domain? Update `site` in `astro.config.mjs` (it drives canonical URLs, social tags and the sitemap), the Formgrid redirect URLs, the checkout success URL and the GA4 stream URL.
