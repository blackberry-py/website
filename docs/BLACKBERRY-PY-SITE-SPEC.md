# Blackberry Py Development — Full Site Spec (v2)

This builds on `BLACKBERRY-PY-HANDOFF.md`, which covers tokens, components and the Home page. This file adds the sub-pages and the application process. The visual system stays the same: paper surfaces, Georgia headings, an Eyebrow (brand rule + `NN / NAME` mono label) opening every section, coil-green primary buttons, mist panels, and ink for the closing CTA band.

**Primary action across the site:** **"Ready to get started? Apply"** → `/apply`
**Secondary, optional:** "Have questions first? Book a free discovery call" → `/contact`

> Example outcomes on service pages are **illustrations in the brand voice, not client claims.** Swap them for real ones as projects finish, or label them "For example".

---

## 0. Visual direction v3: dark, Pan-African (supersedes the cream look)

**Design canvas:** https://claude.ai/artifact/Fw4fTafLYyW5uAoo6wdd9L (every page, the application flow and its states, mobile views, shared components). Where this spec and the canvas differ on *look*, the canvas wins. Where they differ on *content or rules*, this spec wins.

### Tokens (replace the light values from `Brand Tokens.css` / HANDOFF §2)
| Token | Value | Use |
|---|---|---|
| `--bp-bg` | `#121614` | Page background |
| `--bp-panel` | `#1A1F1C` | Quiet sections (was mist) |
| `--bp-card` | `#1F2621` | Cards, form surfaces |
| `--bp-input` | `#0F1311` | Inputs (with `color-scheme: dark`) |
| `--bp-rule` | `#2F3732` | Dividers, card borders |
| `--bp-text` | `#FAF6EA` | Body and headings (paper becomes the text color) |
| `--bp-text-muted` | `#BAC2BB` | Secondary text |
| `--bp-border-input` | `#6E7871` | Input borders |
| `--bp-red` | `#C91E2B` | Full-width red bands (Independent advice, How we choose tools, the About value card), rules, accents |
| `--bp-green` | `#00692D` | Primary buttons, featured tier, Promise cards, the closing CTA band, Fund accountability band |
| `--bp-green-text` | `#5BC98A` | Green *text* and links on dark (brand green fails contrast on dark) |
| `--bp-gold` (**new**) | `#E8B53A` | Eyebrow labels, step numbers, the nav Apply button, the marquee band, selected states, focus ring, CTA button on green |
| `--bp-error` | `#FF8A8A` | Error text on dark (red border plus a text label) |

- **The Pan-African stripe** (red · black · green · gold, 6px) runs across the top of every page in the nav. The Eyebrow rule is now red · gold · green.
- **Bands:** gold marquee, red "Independent advice," green closing CTA. The other sections alternate between `--bp-bg` and `--bp-panel`.
- **Logo on dark:** the transparent logo's black lettering disappears on ink. Nav: the **pie emblem only** (cropped from the horizontal transparent master; `aria-label` "Blackberry Py Development home"). Footer and About: the kit's **Vertical Dark Background** lockup (cream inset), per brand guide p.3. *Open item for Terry:* a reversed-lettering logo (light lettering, no cream inset) has to come from the brand's SVG masters. The guide forbids recoloring the logo in the build.
- **Gold is an addition to the brand kit.** Add it to `Brand Tokens.css` and the guide so it doesn't drift.

### Page transitions
- Use the **View Transitions API** for cross-page navigation: `@view-transition { navigation: auto; }` with a custom animation where the old page fades out (200ms) and the new page fades in and rises 14px (500–700ms, `cubic-bezier(.2,.7,.2,1)`). Give the nav `view-transition-name: site-nav` so it stays put while the content changes.
- Browsers without support get a normal page load, with no JS router required.
- On first paint, sections rise in once as they enter the viewport (IntersectionObserver, 80ms stagger, no re-animating on scroll back).
- **All motion is off under `prefers-reduced-motion: reduce`.**

### Preloader
- **First visit per session only** (sessionStorage flag). Max **2.5s** total, then the page is fully usable. It never blocks content longer than the page itself takes to load.
- **Asset:** the generated brand animation (see the prompt Terry is producing). Ship it as WebM (VP9 with alpha) + MP4 (HEVC with alpha for Safari), or Lottie JSON, **≤ 600 KB**, with a static PNG poster frame.
- **Fallback:** the canvas stand-in (emblem pops in, red / cream / green / gold bars sweep in, slogan rises, overlay fades) is also the reduced-motion version without the motion: show the emblem for 0.5s, then fade.
- Must have a **Skip** button (focusable, "Skip intro") and `aria-hidden` on the decorative layer, with a visually hidden "Loading Blackberry Py" status for screen readers.

---

## 1. Sitemap

```
/                         Home
/services                 Services overview
  /services/backend-apis
  /services/front-end
  /services/devops-cloud-costs
  /services/data-reporting
  /services/technical-advising
  /services/documentation-training
/sliding-scale            Fee tiers in depth
/how-it-works             Process in depth
/about                    Mission + team
/apply                    Multi-step application (8 screens)
/apply/received           Confirmation
/fund                     Community Technology Access Fund (contribute / sponsor)
/contact                  Discovery call request + general contact
/terms  /privacy  /404
```

**Chat:** the hosting provider's (Spaceship) widget, embedded by Terry. There's no custom chat UI (see §10).

**Nav (desktop):** Logo · Services ▾ (6 links + "All services") · Sliding scale · How it works · About · **[Apply]** (Primary button). Contact goes in the footer and in the Services and How it works CTAs.
**Nav (mobile):** Emblem · menu drawer with the same links. Services expands as an accordion. A full-width Apply button sits at the bottom of the drawer.
**Footer (all pages):** vertical logo + slogan + commission-free badge · columns: Services (6) / Company (Sliding scale, How it works, About, Contact) / Get started (Apply, Book a discovery call) · address · Terms · Privacy · ©.

**Shared closing band (on every page except Apply):** ink section. "Ready to get started?" (Georgia, paper) · *"Tell us how your work runs today. We'll come to the first conversation already knowing where to start."* · [Apply] (On Dark button) + text link "Have questions first? Book a free discovery call →".

---

## 2. Home — changes from v1

- Hero buttons: **Primary "Ready to get started? Apply"** + Secondary "See the sliding scale".
- The service rows become links to their pages, with a "→" at the end of each row and a hover state (paper background, green name).
- Replace the "Book a call" form section with the **shared closing band**. The discovery-call form moves to `/contact`.
- Step 01 of "How it works" changes to **"Apply"** (see `/how-it-works` below).
- **New section after the sliding scale: "Independent advice"** (see §2a). It goes right after the tiers because it shows the sliding scale is backed by structural safeguards.

### 2a. Zero-commission statement (BBPY-FIN-004)

A prominent brand element, not just a policy line.

**Home section `03 / Independent advice`** (ink background, paper text; the "07 Book a call" section gets mist instead, so two ink bands don't sit near each other):
- Eyebrow: `03 / Independent advice` (later section numbers shift by one)
- Section heading: **"Independent advice. Zero commissions."**
- Body: *"We don't accept referral fees, affiliate commissions, or financial incentives from technology vendors. When we recommend a product, platform, or service, it's because it meets your needs, fits your budget, supports your workflow, and is something your organization can realistically maintain."*
- Three short columns, each with a red brand-rule accent:
  - *We don't make more money when you choose a more expensive platform.*
  - *We don't have sales quotas for third-party vendors.*
  - *Any discount we secure for you goes to you.*
- Closing line in Georgia: **"Your needs. Your budget. Your technology."**
- Text link: "How we choose tools →" `/services/technical-advising#how-we-choose`

**Badge:** an outlined pill, coil-green 1.5px border with Label-style text: **"100% commission-free recommendations"**. Use it in the Technical advising hero, the footer (under the slogan), and the Services overview hero.

**Copy notes:** the brand guide uses sentence case for headlines, so lines like "We Work for You, Not the Vendors." become "We work for you, not the vendors." For proposals, procurement reports and agreements, use the messaging table from the policy suite; it isn't needed on the site. Leave out "No hidden agendas," since it implies other firms have one. The statement reads stronger without it.

---

## 3. `/services` — overview

1. **Page hero** (paper): Eyebrow `Services` · Display "Software and systems your team can run." · Body: *"Six kinds of work, one approach: we start from how your organization actually operates, build what makes the biggest difference first, and hand it over with documentation and training."*
2. **Service grid** (2 × 3 desktop, 1 column mobile): a card per service with a Georgia name, an outcome sentence, tags, and "Learn more →". White cards, 1px rule border, the whole card is clickable.
3. **"Not sure what you need?"** (mist): *"Most applications don't name a service — they describe a problem. That's fine. Tell us what slows your team down and we'll sort out which kind of work fits."* · [Apply]
4. Shared closing band.

---

## 4. Service page template — `/services/<slug>`

Sections, in order:

1. **Breadcrumb:** Services / {Name}
2. **Hero** (paper): Eyebrow `Services / 0N` · Display = the outcome headline · body = short description · [Apply] + "See the sliding scale". Right side: a mist panel with three "Good fit if…" bullets.
3. **01 / What we do:** a list of 4–5 concrete tasks (Service Row, stacked style)
4. **02 / What it can look like:** one green Promise-style card with an example outcome, *labeled "For example"*
5. **03 / What you get at handoff:** a checklist (code, access, guide, walkthrough, plus service-specific items)
6. **04 / How it's priced:** a short paragraph + link to `/sliding-scale`, and a line on which tiers this work most often falls under. Never quote a price.
7. **05 / Questions:** an accordion of 3–4 FAQs
8. **Related services:** 2 cards
9. Shared closing band

### Content for each service

**Backend & APIs** — `/services/backend-apis`
- Headline: *"Enter it once. Use it everywhere."*
- Description: Connect the tools your staff already use so information moves on its own.
- Good fit if: staff copy data between systems · a form feeds a spreadsheet someone re-types · two tools should talk and don't
- What we do: integrations between existing tools · small APIs and automations · scheduled syncs and imports · cleanup of duplicate records · alerts when something breaks
- For example: *"We connect the intake form to the case tracker so staff only enter each referral once."*
- Handoff extras: an integration map (what talks to what), a runbook for failed syncs
- FAQ: Do we need to replace our current tools? (Usually no.) · What if a tool has no API? · Who fixes it if it breaks after handoff?

**Front-end development** — `/services/front-end`
- Headline: *"Forms people can finish. Dashboards people can read."*
- Description: Accessible web interfaces, forms and dashboards, when the project calls for them.
- Good fit if: people abandon your forms · your site is hard to use on a phone · staff need one screen instead of five
- What we do: accessible forms (WCAG 2.1 AA) · mobile-first pages · internal dashboards · simplifying existing flows
- For example: *"We cut a 4-page intake form to one screen that works on a phone."*
- Handoff extras: an accessibility check report, editing guide for content
- FAQ: Can you work with our current website platform? · Do you do branding or graphic design? (No, we partner or point you to someone.)

**DevOps & cloud costs** — `/services/devops-cloud-costs`
- Headline: *"Pay for what you use. Ship without crossing your fingers."*
- Description: Repeatable deployments, cloud bill reviews, and a clear list of what can safely be turned off.
- Good fit if: the cloud bill keeps growing and no one knows why · deploys depend on one person · there's no backup plan
- What we do: cloud bill review · CI/CD setup · backups and restore tests · monitoring and alerts · environment cleanup
- For example: *"We find the servers left running after a pilot ended and turn them off safely."*
- Handoff extras: a cost report with recommendations, a deploy runbook, an access/ownership list
- FAQ: Which clouds? · Will this cause downtime? · Do you need admin access? (Scoped access, documented and revoked at handoff.)

**Data & reporting** — `/services/data-reporting`
- Headline: *"Reports your staff can run themselves."*
- Description: Bring scattered data into one reliable pipeline and build reports that don't need an engineer.
- Good fit if: grant reports take days to assemble · numbers differ depending on who pulls them · data lives in five spreadsheets
- What we do: data pipelines · cleanup and definitions · self-serve dashboards · funder and board report templates
- For example: *"We turn the quarterly funder report from a three-day scramble into a saved report staff refresh in minutes."*
- Handoff extras: a data dictionary, a "how to refresh this report" guide
- FAQ: **Do you handle sensitive data?** *"Yes, including health care data and federal or state government data, and projects with federal or state funding. These need additional safeguards, so we agree on a data plan, access controls, and any required agreements during scoping, before work starts."* · What tools do you use?

**Technical advising** — `/services/technical-advising`
- Headline: *"A second opinion before you sign."*
- Description: Compare tools and vendors against your budget, your workflow and your ability to maintain them.
- Good fit if: you're choosing between vendors · a quote seems high · you inherited a system no one understands
- What we do: tool and vendor comparisons · quote reviews · system audits · technology roadmaps · grant-application tech sections
- For example: *"We compare three case-management tools on cost, fit and who will maintain them, then write it up in plain language for the board."*
- Handoff extras: a written recommendation you can share
- FAQ: **Do you get paid by the vendors you recommend?** Answer (per policy BBPY-FIN-004): *"No. Blackberry-Py Development does not accept referral fees or commissions from vendors. Our recommendations are based on your budget, workflow, organizational needs, and ability to maintain the technology. Any discount or credit we secure for you goes to you. If we have a vendor affiliation, such as a certification or partner program, we tell you, even though it pays us nothing."*
- The hero shows the **commission-free badge**. Add a "We work for you, not the vendors." subline under the headline.
- Also add a **"How we choose tools"** block (`#how-we-choose`) on this page, using FIN-004 §8 as a short list: budget · fit with your workflow · total cost of ownership · who can maintain it · accessibility · security & privacy · data portability · lock-in risk · open-source and lower-cost options. · Can this be a one-time session?

**Documentation & training** — `/services/documentation-training`
- Headline: *"Nobody should be the only one who knows how it works."*
- Description: Staff walkthroughs and plain-language guides to run, update and troubleshoot your systems.
- Good fit if: one person holds all the knowledge · staff turnover keeps resetting progress · a consultant left with no docs
- What we do: plain-language guides · recorded walkthroughs · live training sessions · onboarding checklists · docs for existing systems
- For example: *"We write a ten-page guide and record a walkthrough so a new volunteer coordinator can run the system in their first week."*
- Handoff extras: editable source files for every guide
- FAQ: Can you document a system you didn't build? (Yes.) · What formats?

---

## 5. `/sliding-scale`

1. **Hero:** Eyebrow `Sliding scale` · Display "Everybody should get a piece of the Py." · *"Cost shouldn't decide who gets access to useful technology."*
2. **01 / The four tiers:** the 4 Tier Cards (Standard featured), each with a "Typically for" list
3. **02 / How your tier is decided:** 3 steps: you pick the closest tier in the application (or "Not sure") → we review budget, funding restrictions and scope together → the tier and fee go in the written scope before any work starts
4. **03 / How it's funded:** a green Promise card: *"Standard-rate projects help fund free and reduced-fee work for other teams."* Add a note on how community hours are limited ("as capacity allows")
5. **04 / Questions** (answers follow policy BBPY-FIN-003):
   - **Do discounted clients get less?** *"Your scope, support hours and timeline are set in your agreement and can differ by engagement. Security, privacy, accessibility and ethical standards never change because of your tier."* (§8)
   - **What isn't discounted?** *"Third-party costs like software licenses and hosting are billed at cost, separately from our fees, and usually aren't discounted unless a subsidy covers them."* (§4, plus FIN-004 §9 billing transparency)
   - **Can our tier change?** *"We review tiers once a year for ongoing work, or sooner if your circumstances change. Any change is communicated in advance and follows your contract."* (§10)
   - **Can we ask you to reconsider our tier?** *"Yes. Tell us what we missed and we'll review it."* (§12)
   - **Who sees our financial information?** *"Only the people who decide tiers. It's kept confidential."* (§11)
   - **Is there a limit on free and pay-what-you-can work?** *"Yes. Community-tier work depends on our available capacity and subsidy budget, so some applications may wait for an opening."* (§7, Terry to confirm wording)
   - **How do you fund discounted work?** *"Through our full-rate commercial work, grants where eligible, sponsorships that never influence our recommendations, and contributions to our Community Technology Access Fund. Never through vendor commissions."* Link: "Help fund it →" `/fund`. (§6 as amended + FIN-004 §11.) **Don't** describe the Fund as a donation or charity program unless it's run through a fiscal sponsor (§6).
   - Do you work with fiscally sponsored groups?
6. **Tier cards:** keep the 4 public tiers. Add a line under Standard: *"Large or complex engagements are scoped and priced individually."* That covers FIN-003's Enterprise / Custom tier without adding a fifth card.
7. **Percentage ranges (FIN-003 §4): shown.** Each Tier Card gets a "Typical range" line under the price line, as a green Label on white cards and white on the featured card:
   - Community: **Typically 75–100% off standard rates**
   - Nonprofit: **Typically 25–60% off standard rates**
   - Small business / social enterprise: **Typically 10–30% off standard rates**
   - Standard: **Standard rates**
   - A note directly under the cards, in body-small text (not fine print): *"Ranges are guidelines, not guarantees. Your fee is set in your written scope. Third-party costs like software licenses and hosting are billed at cost."* (FIN-003 §4)
   - Use the same cards with ranges in the Home sliding-scale section. In the application's Step 5 tier radio cards, show the ranges too, with the footnote that choosing a tier doesn't commit anyone to a fee.
   - **Figma:** the Tier Card component needs a new `Range` text property (Label style) between Price and Description.
6. Shared closing band

---

## 6. `/how-it-works`

The steps (Step 01 now reflects the application):

| # | Step | What you do | What you get |
|---|---|---|---|
| 01 | **Apply** | Tell us about your organization and how the work runs today (~15 min) | A reply from LaShawn within 72 business hours |
| 02 | **Discovery call** (free) | Walk us through the workflow live | A shared understanding of the problem and who it affects |
| 03 | **Scope & tier match** | Review and agree | Written scope: deliverables, timeline, fee tier, ongoing costs |
| 04 | **Build together** | Review working pieces; the people using it give feedback | Working software, shown early and often |
| 05 | **Handoff, UAT & enablement** | Run final user acceptance testing (UAT); join the adoption and enablement sessions | Code, account access, operating guide, recorded walkthrough; staff who are ready to use it |
| 06 | **Retrospective** | Meet with us after final UAT and the enablement sessions | An honest review together: what worked for your organization, what we could have done better, and what to adjust. Your team is ready to maintain the work or bring in another engineer |

Layout: a vertical timeline on desktop (number on the left, two columns "You" / "We" on the right), stacked on mobile. Then the shared closing band.

*(Confirmed by Terry: every project ends with a retrospective after final UAT and the adoption and enablement sessions.)*

---

## 7. `/about`

1. **Hero:** Eyebrow `About` · Display "Engineering within reach." · positioning paragraph
2. **01 / Why we exist:** the access-gap story, both sides (from Terry's bio)
3. **02 / What we believe:** 5 value cards: *Your team can run what we build* · *Name the task, the outcome, and who owns it* · *Fees reflect resources* · *The people using it help decide* · *Recommendations earned through merit, never purchased through commissions* (BBPY-FIN-004)
4. **03 / The team:** two full person cards, each with a headshot, name, role, the full bio from the current page, and a LinkedIn link if wanted
5. **04 / Who we serve:** the chips from Home
6. Shared closing band

---

## 8. `/apply` — the application

### Experience rules
- **8 screens:** Intro → 6 steps → Review. Progress bar with step names ("Step 3 of 6 · How your work runs today").
- **One topic per screen**, with Pip in the side rail giving the context for that step. On mobile, Pip's note is a collapsible "Why we ask" under the step title.
- **Save as you go:** store progress on the visitor's device and show "Your answers are saved on this device." Make sure the submit service doesn't save partial answers.
- **Back/Next** at the bottom. Next validates only the current step. The Review screen lets the visitor edit any step.
- Required fields are marked "(required)" in text, not with an asterisk alone. Errors appear inline in text, a summary at the top links to each field, and everything is announced to screen readers.
- **Never ask for actual client records, passwords or ID numbers.** Ask *what kind* of data the organization handles, not the data itself.
- Copy never promises a price, eligibility or a date (Pip guide).
- Honeypot field + rate limiting on the endpoint. Submission goes to Terry's service (FormGrid / SendGrid / local). Field names are below.

### Screen 0 — Intro
- Display: "Ready to get started?"
- Body: *"This application helps us understand what your organization does and how your work runs today — so the first conversation starts with solutions, not questions. It takes about 15 minutes. You can stop and come back."*
- "What you'll need": a rough sense of your budget · the names of the tools you use · one workflow that slows your team down
- [Start the application] · text link "Have questions first? Book a free discovery call"

### Step 1 — Your organization  *(Pip: "Tell us who you are and who you serve.")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Organization name | `org_name` | text | yes |
| Website or social page | `org_url` | url | no |
| Organization type | `org_type` | radio: Grassroots / mutual aid · Nonprofit · Fiscally sponsored project · School or education program · Small business · Social enterprise · Government / public agency · Other | yes |
| If other | `org_type_other` | text (shows if Other) | conditional |
| What does your organization do? | `org_mission` | textarea, 1–3 sentences | yes |
| Who do you serve? | `org_community` | textarea | yes |
| Where do you work? | `org_location` | text (city/region, or "online") | yes |
| Paid staff | `staff_count` | select: 0 · 1–5 · 6–20 · 21–50 · 50+ | yes |
| Regular volunteers | `volunteer_count` | select: 0 · 1–10 · 11–50 · 50+ | no |

### Step 2 — About you  *(Pip: "Who should we talk to?")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Your name | `contact_name` | text | yes |
| Your role | `contact_role` | text | yes |
| Email | `contact_email` | email | yes |
| Phone | `contact_phone` | tel | no |
| Best way to reach you | `contact_pref` | radio: Email · Phone · Text | yes |
| Best times | `contact_times` | checkboxes: Weekday mornings · Weekday afternoons · Evenings · Weekends | no |
| Are you the decision-maker for this project? | `decision_maker` | radio: Yes · Shared with others · No, someone else decides | yes |
| If not, who decides? (role) | `decision_maker_role` | text (conditional) | no |

### Step 3 — How your work runs today  *(Pip: "Walk me through one process that slows you down. Use your own words.")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Describe one workflow that slows your team down | `workflow_description` | textarea with prompts underneath: *What starts it? What happens next? Where does it get stuck?* | yes |
| Who's involved? | `workflow_roles` | checkboxes: Front-line staff · Volunteers · Managers · Clients / community members · Partners · Funders | yes |
| How often does it happen? | `workflow_frequency` | select: Daily · Weekly · Monthly · A few times a year | yes |
| Roughly how many each time? | `workflow_volume` | text (e.g. "40 referrals a week") | no |
| Tools you use today | `current_tools` | checkboxes: Paper forms · Spreadsheets (Excel/Google Sheets) · Google Workspace · Microsoft 365 · Airtable · Salesforce / Nonprofit Cloud · A case-management system · Website builder (Wix, Squarespace, WordPress) · Custom software · Other | yes |
| Other or specific names | `current_tools_detail` | text | no |
| Where does information get entered more than once? | `duplicate_entry` | textarea | no |
| What kinds of information does this involve? | `data_types` | checkboxes: Contact info · **Health care data (patient or medical records)** · **Federal or state government data** · Information about minors · Financial / payment · Immigration or legal case info · Not sensitive · Not sure | yes |
| Helper text under data_types | — | *"Don't include any actual records — we only need to know the kind of information so we plan for it safely."* | — |
| Reassurance note (shows if Health care data or Federal or state government data is checked) | — | A mist callout with an info icon (not a warning color): *"That's okay — we work with this kind of data. It means we'll plan additional safeguards together during scoping, such as data-handling agreements and access controls."* Never phrase it as a rejection. | — |

### Step 4 — What you need  *(Pip: "What would 'better' look like?")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Which kinds of work sound right? | `services` | checkboxes: the 6 services + "Not sure yet" | yes |
| What would success look like six months from now? | `success_definition` | textarea | yes |
| Have you tried to fix this before? | `prior_attempts` | textarea | no |
| Timeline | `timeline` | radio: Flexible · Within 3 months · Within 6 months · Hard deadline | yes |
| Deadline date + reason | `deadline_date`, `deadline_reason` | date + text (show if Hard deadline) | conditional |

### Step 5 — Budget & tier  *(Pip: "We adjust fees to fit different budgets. There's no wrong answer here.")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Annual operating budget | `org_budget` | select: Under $50k · $50k–$250k · $250k–$1M · $1M–$5M · Over $5M · Prefer not to say | yes |
| Is there money set aside for this project? | `project_funding` | radio: Yes · Some · Not yet · No | yes |
| Where does this project's funding come from? | `funding_sources` | checkboxes: **Federal funding** · **State funding** · Local government · Private foundation or donor · Earned revenue · No funding yet · Not sure | yes |
| Reassurance note (shows if Federal or State funding is checked) | — | Same mist callout: *"Good to know — government-funded projects often come with specific requirements. We'll review them with you and build in the safeguards they call for."* | — |
| Is any of it grant-funded with restrictions or reporting requirements? | `funding_restrictions` | radio: Yes · No · Not sure | yes |
| Tell us about the restrictions | `funding_restrictions_detail` | textarea (show if Yes) | conditional |
| Which tier sounds closest? | `tier_selfselect` | Tier Cards as radio cards: Community · Nonprofit · Small business / social enterprise · Standard · **Not sure yet** | yes |
| Anything else about budget? | `budget_notes` | textarea | no |
| Are you pursuing other funding for this project? | `other_funding` | radio: Yes · No · Not yet (FIN-003 §5 "availability of alternative funding") | no |
| Footnote | — | *"We confirm the tier together before any work starts. Choosing a tier here doesn't commit you to a fee. Budget information is confidential and only seen by the people who decide tiers."* (FIN-003 §11) | — |

### Step 6 — Ownership & handoff  *(Pip: "Who will keep this running after we're done?")*
| Field | `name` | Type | Required |
|---|---|---|---|
| Who will run the system day to day? | `owner_type` | radio: A staff member · A volunteer · An outside IT person or vendor · No one yet | yes |
| Their comfort with technology | `owner_comfort` | radio cards: "Prefers step-by-step guides" · "Comfortable learning new tools" · "Can handle settings and admin" · "Technical / can read code" | yes |
| How does your team like to learn? | `training_pref` | checkboxes: Live walkthrough · Recorded video · Written guide · Quick-reference sheet | no |
| Accessibility needs for your team or community | `accessibility_needs` | textarea (e.g. screen readers, languages, low-bandwidth) | no |
| How did you hear about us? | `referral_source` | select + Other text | no |

### Additional-safeguards flag (internal, not shown to the applicant)
Applications that mention these are **accepted, never blocked**. They're flagged so LaShawn and Terry plan extra safeguards during scoping.
- Hidden field `requires_additional_safeguards` = `true` when **any** of these are selected: `data_types` includes Health care data or Federal or state government data, **or** `funding_sources` includes Federal funding or State funding.
- Hidden field `safeguard_reasons` = a comma-separated list of the triggers (e.g., `health_care_data, federal_funding`).
- Put **"[Safeguards review]"** and the reasons at the top of the notification email's subject, so these applications stand out in the inbox.
- The Review screen shows nothing extra to the applicant beyond their own answers.

### Step 7 — Review & submit
- Summary cards for each step, each with an "Edit" link
- `consent_terms` checkbox (required): "I agree to the Terms & Conditions and acknowledge the Privacy Policy." (links)
- `consent_contact` checkbox (required): "Blackberry Py can contact me about this application."
- `website` honeypot (hidden from people and screen readers)
- [Submit application] (Primary). On submit: disable the button, show "Sending…", then go to `/apply/received`. On failure: keep every answer, show a text error, and offer to try again or email instead.

### `/apply/received` — confirmation
- Pip laptop portrait · Display "Application received." · *"Thanks, {contact_name}. LaShawn reviews every application and will reach out by {contact_pref} within 72 business hours with next steps."*
- "What happens next": the 3-step mini timeline (Review → Discovery call → Written scope)
- Optional: "Want to talk sooner? Book a free discovery call →"
- An email confirmation to the applicant with a copy of their answers (via SendGrid or whichever service is set up)

---

## 8a. `/fund` — Community Technology Access Fund

Lets anyone put money toward free and reduced-fee work (FIN-003 §6).

**Important framing (FIN-003 §6):** Blackberry-Py is an LLC, so unless the Fund is run through a fiscal sponsor or a separate nonprofit, contributions are **not tax-deductible**, and the page must never call them donations to a charity. Use the words **"contribute"** and **"sponsor,"** never "donate" or "tax-deductible." *(Terry to confirm the route with a CPA or attorney; see open questions.)*

1. **Hero:** Eyebrow `Community Technology Access Fund` · Display "Put a piece of the Py on someone else's plate." · *"The Fund covers free and pay-what-you-can work for grassroots groups, mutual aid networks, and volunteer-led projects that can't pay market rates."* · [Contribute] + "Sponsor as an organization →"
2. **01 / Where it goes:** 3 cards: pro bono hours for Community-tier projects · direct costs like hosting and licenses for subsidized clients · documentation and training so the work lasts
3. **02 / Contribute** (form card on mist):
   - Amount chips: $25 · $50 · $100 · $250 · Other (`amount`)
   - Frequency: One time · Monthly (`frequency`)
   - Name, Email (required for a receipt), "List me as anonymous" checkbox (`anonymous`)
   - Optional "In honor of" (`dedication`)
   - **Disclosure right above the button, in body size, not fine print:** *"Contributions go to Blackberry-Py Development, LLC's Community Technology Access Fund. Blackberry-Py is not a charity, and contributions are not tax-deductible."*
   - [Contribute $X] goes to **hosted checkout** (Stripe Payment Links / Checkout, or Terry's processor). The site never collects card numbers.
   - The receipt email repeats the not-tax-deductible line.
4. **03 / Sponsor as an organization:** for businesses funding a block of community hours. A short form (org name, contact, amount range, message) goes to Terry. Copy: *"Sponsors never influence which tools we recommend."* Technology vendors are covered in the policy notes below.
5. **04 / Accountability:** a short report on what the Fund has done (FIN-003 §13): organizations served, pro bono hours, total subsidized value. Start with "Our first report will be published after [quarter]" until there's data.
6. Shared closing band, with the Apply CTA pointed at Community-tier applicants.

**Links to `/fund`:** footer (Company column), the `/sliding-scale` "How it's funded" card ("Help fund it →"), the Home sliding-scale section ("Contribute to the Fund →" text link), and the About page.

**Policy notes to add to FIN-003 §6 (for Terry):**
- "Contributions may be accepted from individuals and organizations through the Company's website and shall be clearly disclosed as non-tax-deductible unless the Fund is administered through a qualified fiscal sponsor."
- "Contributions from technology providers whose products the Company may recommend are subject to BBPY-VEN-005 disclosure, shall not influence recommendations (BBPY-FIN-004), and shall be declined from any provider under active evaluation for a client."
- "Fund contributions shall be tracked separately and used only for subsidized engagements."

---

## 9. `/contact` — discovery call and general contact

- Hero: Eyebrow `Contact` · Display "Have questions first?" · *"Book a free discovery call or send us a note. If you're ready to get started, the application is the fastest way in."* · text link to /apply
- Form (the v1 discovery-call form): Name, Email, Organization, Closest fee tier, "What would you like to talk about?", `intent` radio (Book a discovery call · General question · Partnership · Press), consent line, honeypot
- Side panel: address, email, a Pip "When a form is hard to use" note
- Shared closing band is not needed here

---

## 10. Chat (do not build)

- **Don't build a chat panel or a custom chat button.** Chat comes from the hosting provider's widget (Spaceship). It's a few lines of embed code that Terry adds on every page.
- Leave the bottom-right corner clear for the widget's own launcher. Make sure no fixed element (like a sticky Apply bar on mobile) sits under it.
- If the widget's settings allow it, set its name to "Pip", its avatar to `Pip/Chat with Pip Badge.png`, and its welcome message to *"Hi, I'm Pip! What's one thing you wish your website or software made easier?"* That's configured in the provider's dashboard, not in the site code.
- The other voice-guide lines and rules (never promise a price, eligibility or date; offer a person) apply to whatever replies are set up there.

---

## 11. `/404`
Pip portrait · "That page wandered off." · links: Home · Services · Apply.

---

## 12. Screens to design (checklist)

Desktop 1440 + mobile 390 for each:
- [x] Home (v1 exists; apply the v2 changes above)
- [ ] Services overview
- [ ] Service page template (shown with Backend & APIs content)
- [ ] Sliding scale
- [ ] How it works
- [ ] About
- [ ] Apply: Intro, Step 3 (the richest step), Step 5 (tier radio cards), Review, error state, confirmation
- [ ] Contact
- [ ] Fund (with contribution form and disclosure)
- [ ] Mobile nav drawer
- [ ] 404

## 13. Open questions for Terry
1. ~~Reply time~~ Settled: **72 business hours**. Use it on `/apply/received`, in the confirmation email, and in How it works step 01 ("A reply from LaShawn within 72 business hours").
2. ~~Retrospective~~ Settled: yes. It comes after final UAT and the adoption and enablement sessions, and covers what worked for the customer and what could have gone better. Step 05 now names UAT and enablement too.
3. ~~Vendor-commission policy~~ Settled: **zero commissions** (BBPY-FIN-004). FIN-004 §12 calls for the commitment to appear in public materials, so it shows up in three places: the Technical advising FAQ and "How we choose tools" block, a value card on `/about` (*"Our recommendations are earned through merit, never purchased through commissions."*), and one line in the `/sliding-scale` "How it's funded" card (*"We never use vendor commissions to fund discounted work"* — FIN-004 §11). Referral partners paid under BBPY-FIN-001 aren't mentioned on the public site in v1. Contact email from the policy: **contact@blackberry-py.dev**. Use it on `/contact` and in the footer. Legal name: **Blackberry-Py Development, LLC**.
4. ~~Sensitive data~~ Settled: **everything is accepted.** Health care data, federal or state government data, and federal or state funding are **flagged for additional safeguards**, not refused. See the application's Steps 3 and 5 and the internal flag.
5. ~~Community capacity~~ Mostly settled by FIN-003 §7: discounted work depends on capacity and the subsidy budget. Sliding-scale FAQ wording is drafted; Terry to confirm it.
6. ~~Discount ranges~~ Settled: **shown** on the tier cards (Sliding scale page, Home, application Step 5), framed as "Typically X–Y% off" with the guidelines-not-guarantees note. See §5 item 7.
7. **Fund route:** (a) accept contributions directly to the LLC, labeled not tax-deductible (fastest), or (b) run the Fund through a 501(c)(3) fiscal sponsor so contributions *can* be tax-deductible (more paperwork, sponsor fee, broader donor appeal). Confirm with a CPA or attorney, including whether your states require registration for soliciting contributions.
