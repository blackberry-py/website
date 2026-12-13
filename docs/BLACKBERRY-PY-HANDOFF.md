# Blackberry Py Development — Website Build Handoff

For Claude Code. The design is in Figma; this file has everything needed to build it without opening Figma.

- **Figma file:** https://www.figma.com/design/I4IgdDyqpo0JRmGGt6rpK3
  - Page `03 · Mockups & Handoff` → frame **Home — Desktop 1440** (node `4:21`) and **Home — Mobile 390** (node `6:124`)
  - Page `01 · Brand Kit` → section **Components** (node `3:2`)
  - Variables: collection **Brand** (colors, spacing, radius). Text styles: Display, Section, Card Title, Body, Body Small, Body Strong, CTA, Label.
- **Brand kit:** `Blackberry-Py-Texture-Kit.zip`. Source of truth: `Brand Tokens.css`, `Website Copy.md`, `Pip/Pip - Voice and usage.md`, and the 12-page brand guide PDF.
- **Current page to replace:** https://brooksjr.com/pages/blackberry-py.html. The new site is standalone.

> In Figma, every logo and Pip image is a dashed **Image Slot** placeholder labeled with the kit filename it should use. The real PNGs couldn't be uploaded from this session. Use the files from the kit. Never redraw the logo or Pip.

---

## 1. Sitemap (v1)

| Route | Content |
|---|---|
| `/` | One scrolling landing page with anchor sections (below) |
| `/terms` | Terms & Conditions (carry over from the current site) |
| `/privacy` | Privacy Policy (carry over) |
| `/404` | Short message + link home (Pip optional) |

Anchors on `/`: `#services`, `#sliding-scale`, `#how-it-works`, `#team`, `#book`.

**Phase 2 (not now):** per-service pages, `/work` case studies, `/apply` tier application, live Pip chat.

---

## 2. Design tokens

Use `Brand Tokens.css` from the kit as-is. These variables are added on top of it (they're already in Figma):

| Token | Value | Use |
|---|---|---|
| `--bp-ink` | `#151917` | Headlines, body text, dark band and book section |
| `--bp-paper` | `#FAF6EA` | Main page surface, form card on ink |
| `--bp-green` | `#00692D` | Primary buttons (white text), labels, chips, featured tier |
| `--bp-red` | `#C91E2B` | Accents only: step numbers, marquee dots, brand rule. Alerts must pair it with a text label |
| `--bp-mist` | `#E9EFE7` | Quiet panels (Services, Team) |
| `--bp-ink-muted` (new) | `#4A524D` | Secondary text, input borders |
| `--bp-rule` (new) | `#D9D6CA` | Hairline dividers, card borders |
| `--bp-white` | `#FFFFFF` | Cards on paper |
| Spacing | 8 / 16 / 24 / 40 / 64 / 96 | `space/xs` through `space/2xl` |
| Radius | 4 (cards, buttons, inputs), 8 (form card), 999 (chips, Pip button) | |

**Type:** use the kit's stacks: `--bp-display` Georgia, `--bp-body` "Avenir Next" → Arial, `--bp-label` Menlo → Consolas.

| Style | Desktop | Mobile |
|---|---|---|
| Display | 48px / 1.12, Georgia Regular, −0.5% tracking | 34px |
| Section | 32px / 1.20 | 26px |
| Card title | 22px / 1.25 Georgia | 22px |
| Body | 17px / 1.55 Avenir Next | 17px |
| Body small | 15px / 1.5 | 15px |
| CTA | Avenir Next Bold 15px | same |
| Label | Menlo 12px, UPPERCASE, +0.08em tracking (`NN / NAME` format) | same |

Figma uses stand-ins (Source Serif 4, Nunito Sans, JetBrains Mono) because the brand fonts aren't in Figma's web list. **Don't ship the stand-ins.** Open question below about Avenir Next on Windows and Android.

---

## 3. Layout

- **Desktop:** design width 1440, side padding 120px, content max-width 1200px, section padding 96px top and bottom.
- **Tablet (768–1023):** side padding 40px. Two-column sections stack. Tier cards go 2×2.
- **Mobile (<768):** design width 390, side padding 20px, section padding 56px. Everything stacks to one column.
- Every section opens with the **Eyebrow** (brand rule + mono label), then a Georgia heading.

---

## 4. Components (from Figma `Components` section)

| Component | Spec |
|---|---|
| **Brand Rule** | Three 20×3px bars: red, ink, green. On ink backgrounds, the ink bar switches to paper. |
| **Eyebrow** | Brand Rule + 12px gap + Label in coil green (paper on dark sections). |
| **Button** | Variants: `Primary` (green bg, white text), `Secondary` (1.5px ink border, transparent), `On Dark` (paper bg, ink text). Padding 16/24, radius 4, min height 48. Full-width on mobile. Visible focus ring: 2px green, 2px offset. |
| **Tier Card** | White, 1px rule border, padding 28, radius 4. Label → Georgia 22 price line → body small. `Featured` (Standard tier) = green background, white text. Equal heights in the row. |
| **Service Row** | `Row` (desktop): name (Georgia 22, 280px column) beside outcome (body) + tags (green label). `Stacked` (mobile): one column. 1px rule bottom border, 24px vertical padding. |
| **Step Card** | 2px ink top border, number in red label, title Body Strong, body small muted. |
| **Chip** | 1.5px green border, green Body Strong text, pill radius, padding 12/20. |
| **Form Field** | `Text`, `Select`, `Textarea` (120px). Visible label above (Label style, ink), white input, 1px ink-muted border, radius 4, padding 14/16, min 48px high. Never use a placeholder as the only label. |
| **Chat with Pip button** | **Don't build it.** Chat comes from the hosting provider's (Spaceship) embed widget, which Terry adds. The button in the Figma mockup only marks where the widget's launcher will appear (bottom-right). Keep that corner clear. |
| **Image Slot** | Placeholder only. Swap in the named kit file with `object-fit: contain`. |

---

## 5. Home page — sections and copy

Copy comes from `Website Copy.md` and the current page. Keep the voice: name the task, the outcome and who owns it. No "transformative digital solutions."

1. **Nav** (paper, 1px rule bottom). Desktop: Horizontal Transparent logo at **320px wide minimum** (brand guide p.4) · links Services, Sliding scale, How it works, Team · Primary button "Book a call" → `#book`. Mobile: emblem (`Blackberry Py - Avatar.png`, 56px) + menu icon opening a drawer with the same links. Make the nav sticky, but keep the logo at full size at the top of the page.
2. **Hero** (paper). Eyebrow "Sliding-scale tech consulting" → Display "Technology for the communities that need it most." → body: *"Blackberry Py Development is a sliding-scale technology solutions and consulting firm. We build software and systems for organizations doing essential work, match the scope and fee to your resources, and leave your team with the documentation and training to run what we build."* → Primary "Book a free discovery call" (`#book`) + Secondary "See the sliding scale" (`#sliding-scale`). Right column: Pip laptop portrait (440px) under a white speech bubble: *"Hi, I'm Pip! What's one thing you wish your website or software made easier?"* Pip alt text: *"Pip, a smiling purple python in glasses and a knit cap, working at a laptop."* Mobile: the vertical logo sits above the text, Pip is hidden, buttons are full-width.
3. **Marquee band** (ink). Mono labels in paper separated by 6px red dots: Sliding-scale fees · Backend & APIs · DevOps & cloud costs · Data & reporting · Community first · Documentation & training. It scrolls, but stops under `prefers-reduced-motion`. Duplicate items get `aria-hidden`.
4. **01 / Positioning** (paper). "Engineering within reach." + body + green bold descriptor line. Right: green Promise card ("The promise" / "Your team can run what we build." / "We plan for documentation, training, and a clear handoff…").
5. **02 / Sliding scale** `#sliding-scale` (paper). Heading "Everybody should get a piece of the Py." + intro. Four Tier Cards: Community (Free or pay what you can), Nonprofit (Based on your budget), Small business & social enterprise (Reduced rate), Standard (Full rate, **featured**). Fine print: *"Not sure which tier fits? Pick 'Not sure yet' when you book — we'll work it out together on the call."* Per the Pip guide, **never show a price, promise eligibility or give a delivery date.**
6. **03 / What we build** `#services` (mist). Left column: "Talk about the work, not the jargon." Right: 6 Service Rows (Backend & APIs; Front-end development; DevOps & cloud costs; Data & reporting; Technical advising; Documentation & training), each with outcome text and tags from the current site.
7. **04 / Who we serve** (paper). "Built for groups doing essential work." + 5 chips: Community organizations · Nonprofits · Schools & education programs · Black- and minority-owned small businesses · Social workers & outreach teams.
8. **05 / How it works** `#how-it-works` (paper). "From first call to handoff." + 4 Step Cards (Free discovery call; Scope & tier match; Build together; Handoff & training), with copy from brand guide p.9.
9. **06 / The team** `#team` (mist). "People who've worked both sides of the access gap." Two white person cards (120px headshot, name in Georgia 22, role in green label, condensed bio): **Terry A. Brooks, Jr.** (Founder, Chief Social Technologist) and **LaShawn Hardy** (VP of Engagement & Operations). Full bios are on the current page. Mobile cards show photo, name and role only, and expand to the bio on tap.
10. **07 / Book a discovery call** `#book` (ink). Left: "Show us where your work slows down." + body + a paper Pip note card with the "When money is tight" line. Right: paper form card, 560px. Fields: Name, Email (side by side on desktop), Organization, **Closest fee tier** (Not sure yet / Community / Nonprofit / Small Business / Social Enterprise / Standard), **What slows your team down?** (textarea), plus a hidden honeypot field like the current site has. Primary "Book a free call". Consent line linking Terms and Privacy. Show inline errors with text, not only red.
11. **Footer** (paper). Vertical logo (160px), slogan in Georgia, "Company address" label, *271 W. Short St Ste 410 #3270, Lexington, KY 40507*, Terms · Privacy, copyright line.

---

## 6. Asset map (kit → site)

| Slot | Kit file |
|---|---|
| Desktop nav logo | `Blackberry Py - Horizontal Transparent.png` (or an SVG from `SVG Masters/`) |
| Mobile hero, footer | `Blackberry Py - Vertical Transparent.png` |
| Mobile nav emblem | `Blackberry Py - Avatar.png` |
| Favicon | `favicon.ico` + `favicon.png` |
| Hero Pip | `Pip/Purple Python Mascot Behind Laptop.png` |
| Chat button, Pip note | `Pip/Chat with Pip Badge.png` |
| Open Graph image | `Social Introduction - 1200x630.png` |
| Logo on ink (if ever needed) | `Blackberry Py - Dark Background.png` (cream inset) |

Export the PNGs to WebP/AVIF at 1x and 2x. They're 0.5–2 MB each now. The textured SVG masters are about 3 MB, so stick with raster for the logo unless a lighter SVG is needed.

---

## 7. Accessibility and quality checklist

- Contrast: ink on paper and white on green both pass AA. Red is never used for body text.
- Every button and link has a visible focus state. The skip link goes to `#main`.
- Every form field has a `<label>`. Errors are announced with `aria-live`.
- The marquee stops under `prefers-reduced-motion`.
- Respect the logo's clear space and minimum size (brand guide p.4).
- Lighthouse target: 90+ on Performance, Accessibility, Best Practices and SEO.

---

## 8. Open questions for Terry

1. **Domain and hosting.** Where does the standalone site live (a new domain, or a subdomain of brooksjr.com), and is it still GitHub Pages?
2. **Form backend.** Where should discovery-call submissions go (email, CRM, a Django endpoint)?
3. **Avenir Next** is an Apple system font. Windows and Android visitors will see Arial. Is that OK, or should the site self-host a licensed Avenir Next (or Nunito Sans as the closest free match)?
4. **Headshots** for Terry and LaShawn. The current page shows initials.
5. **Copyright line.** Keep "© Terry A. Brooks, Jr." or switch to "© Blackberry Py Development"?
6. ~~Pip chat for v1~~ Settled: Spaceship's chat widget, embedded by Terry. No custom chat.

> **Superseded by `BLACKBERRY-PY-SITE-SPEC.md`:** sitemap, the Home page CTAs (Apply is now the primary action, and the discovery-call form moves to `/contact`), and the application flow.
