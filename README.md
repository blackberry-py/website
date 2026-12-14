# Blackberry Py Development — website

Static marketing site and application flow for **Blackberry-Py Development, LLC**, built with [Astro](https://docs.astro.build) 7. The output is plain HTML/CSS/JS in `dist/`, so it runs on any static host, including Spaceship.

- **Design:** [design canvas](https://claude.ai/artifact/Fw4fTafLYyW5uAoo6wdd9L) (dark, Pan-African theme v3)
- **Content & rules:** `docs/BLACKBERRY-PY-SITE-SPEC.md` (sitemap, copy, application fields, policy references)

## Run it

```sh
npm install
cp .env.example .env    # fill in the form endpoints
npm run dev             # http://localhost:4321
npm run build           # type-checks (astro check), then builds to dist/
npm run preview         # serve the built site locally
```

Requires Node **22.23.4+** (Astro 7's minimum).

## Deploy (Spaceship or any static host)

1. `npm run build`
2. Upload the **contents** of `dist/` to the web root (`public_html/` on shared hosting).
3. Make sure the host serves `404.html` for missing pages.

## Docker (nginx behind Traefik)

The `Dockerfile` has two stages: Node builds the static site, then `nginxinc/nginx-unprivileged` serves `dist/` as a non-root user on **port 8080**. Traefik terminates TLS in front of it. The nginx config is `docker/nginx.conf`. It handles clean URLs, the 404 page, a one-year cache on hashed `/_astro/` files, gzip, basic security headers, real visitor IPs from `X-Forwarded-For`, and a `/healthz` endpoint for the container health check.

`PUBLIC_*` values are baked in at **build** time, so pass them as build args:

```sh
docker build -t blackberry-py-site \
  --build-arg PUBLIC_APPLY_ENDPOINT=https://… \
  --build-arg PUBLIC_CONTACT_ENDPOINT=https://… \
  --build-arg PUBLIC_GTM_ID=GTM-K63G7BCF .
docker run --rm -p 8080:8080 blackberry-py-site   # http://localhost:8080
```

Example Traefik labels for the service. Match the network, entrypoint and cert resolver names to your Traefik setup:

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

HSTS belongs at the Traefik edge, since that's where HTTPS lives, so nginx doesn't send it.

## Project layout

```
src/
  data/          site.ts, services.ts, tiers.ts — all copy that repeats lives here
  layouts/       Base.astro — <head>, nav, footer, preloader + chat slots
  components/    Nav, Footer, Eyebrow, CtaBand, TierCards, Preloader
  pages/         one file per route; services/[slug].astro builds all 6 service pages
  scripts/       apply.ts (application), simple-form.ts (contact/sponsor), reveal.ts
  styles/        global.css — tokens, base, components, motion
public/images/   logos, emblem, Pip, social image
```

To change a service, tier, step or address, edit `src/data/*`. Every page that uses it updates.

## How the page transitions work

They're **native cross-document View Transitions**: there's no client-side router. In `global.css`:

- `@view-transition { navigation: auto; }` asks the browser to animate between same-origin page loads.
- `::view-transition-old(root)` fades the old page out (220ms) and `::view-transition-new(root)` fades and lifts the new page in (620ms).
- `.site-header { view-transition-name: site-header; }` gives the header its own layer, so it stays put while the content changes.

Browsers without support just load the page normally. Every script runs on each load as usual, so no `astro:page-load` listeners are needed. Sections also fade up once as they scroll into view (`[data-reveal]` + `src/scripts/reveal.ts`). That only happens after `<html class="js">` is set, so content is never hidden when JS is off. All motion is disabled under `prefers-reduced-motion`.

## Slots left open

| Slot | Where | What to do |
|---|---|---|
| **Preloader** | `src/components/Preloader.astro` (Home only) | Add `preloader.webm`, `preloader.mp4` and `preloader-poster.png` to `public/preloader/`, then set `ENABLED = true`. The first-visit-only, 2.5s max, Skip button and reduced-motion handling are already wired. |
| **Chat widget** | End of `src/layouts/Base.astro` | Done: the Spaceship Thunderbolt "Pip" agent loads on every page. Keep the bottom-right corner clear. |
| **Headshots** | `about.astro`, `index.astro` (`.person__photo`) | Terry's is in (`team-terry-brooks-headshot.webp`, a 360px head-and-shoulders crop of `team-terry-brooks.webp`). LaShawn still shows initials: add a square photo to `public/images/` and swap the `LH` div for an `<img class="person__photo">` like Terry's. |
| **Reversed logo** | — | A light-lettering logo for dark backgrounds, from the brand SVG masters. Until then the nav uses the emblem and the footer uses the Dark Background lockup. |

## Forms

All endpoints come from `.env` (see `.env.example`). They're `PUBLIC_` values that ship to the browser, so use the public endpoint URL your form service gives you, never a secret API key. If you route through SendGrid, put a small server-side function in front of it that holds the key.

| Form | Env var | Notes |
|---|---|---|
| Application `/apply` | `PUBLIC_APPLY_ENDPOINT` | `multipart/form-data` POST with `Accept: application/json`. On a 2xx response the visitor goes to `/apply/received`. |
| Contact `/contact` | `PUBLIC_CONTACT_ENDPOINT` | |
| Sponsorship `/fund#sponsor` | `PUBLIC_SPONSOR_ENDPOINT` | Falls back to the contact endpoint if empty. |
| Analytics (every page) | `PUBLIC_GTM_ID` | Google Tag Manager container (`GTM-K63G7BCF`, the Dockerfile default). GA4 (`G-JDZQZJY1NL`) is configured inside GTM, not in site code. Successful application, contact and sponsorship submissions push `generate_lead` with `lead_source` = `application` / `contact` / `sponsorship` (`src/scripts/track.ts`). `PUBLIC_GA_MEASUREMENT_ID` loads GA4 directly instead, only when no GTM ID is set. Disclosed in the Privacy Policy §4. |
| Contributions `/fund#contribute` | `PUBLIC_FUND_CHECKOUT_URL` | Redirects to hosted checkout with `?amount=&frequency=` appended. **Check which query parameters your payment provider honors** and adjust `fund.astro`. The site never collects card details. |

**Redirect URLs (no-JavaScript fallback).** With JS on, forms send in the background and get JSON back, so no redirect happens. Without JS the browser does a normal form post, and Formgrid redirects to the URL set on each form. Set these as full URLs on your domain:

| Form | Formgrid redirect URL |
|---|---|
| Apply | `https://<domain>/apply/received` |
| Contact | `https://<domain>/contact/sent` |
| Sponsor | `https://<domain>/fund/sponsor-sent` |

Set your hosted checkout's after-payment success URL to `https://<domain>/fund/thanks`.

Every form has a hidden spam-trap field named `honeypot`, which is the name Formgrid checks. Formgrid silently drops any submission where it's filled in. Before sending, `src/scripts/payload.ts` joins checkbox groups into one comma-separated value and leaves out empty optional fields.

### Application fields

Field names match the spec, §8. Checkbox groups arrive as one comma-separated value (for example `services=backend-apis, not_sure`). Empty optional fields aren't sent.

- **Step 1:** `org_name`*, `org_url`, `org_type`*, `org_type_other`, `org_mission`*, `org_community`*, `org_location`*, `staff_count`*, `volunteer_count`
- **Step 2:** `contact_name`*, `contact_role`*, `contact_email`*, `contact_phone`, `contact_pref`*, `contact_times[]`, `decision_maker`*, `decision_maker_role`
- **Step 3:** `workflow_description`*, `workflow_roles[]`*, `workflow_frequency`*, `workflow_volume`, `current_tools[]`*, `current_tools_detail`, `duplicate_entry`, `data_types[]`*
- **Step 4:** `services[]`*, `success_definition`*, `prior_attempts`, `timeline`*, `deadline_date`, `deadline_reason`
- **Step 5:** `org_budget`*, `project_funding`*, `funding_sources[]`*, `funding_restrictions`*, `funding_restrictions_detail`, `other_funding`, `tier_selfselect`*, `budget_notes`
- **Step 6:** `owner_type`*, `owner_comfort`*, `training_pref[]`, `accessibility_needs`, `referral_source`
- **Review:** `consent_terms`*, `consent_contact`*
- **Internal:** `requires_additional_safeguards` (`true`/`false`), `safeguard_reasons` (e.g. `health_care_data, state_funding`), `form=application`

\* = required. Conditional fields are disabled while hidden, so they aren't sent.

**Safeguards flag:** `requires_additional_safeguards` is `true` when `data_types` includes health care or government data, or `funding_sources` includes federal or state funding. Configure the notification email so it starts with **[Safeguards review]** when it's true. The applicant never sees the flag. They only see the reassurance note.

**Saved on this device:** answers are kept in `localStorage` (`bp-apply-v1`) as the visitor types and cleared after a successful submit. Consent boxes and the honeypot are never saved.

## Notes

- `npm audit` reports moderate advisories in `svgo` (a build-time dependency of Astro). It doesn't ship in the static output. Update Astro when a patched release lands.
- Fonts are self-hosted through Fontsource (Nunito Sans as the Avenir Next fallback, JetBrains Mono as the Menlo fallback). Georgia is a system font.
