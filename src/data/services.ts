export interface Service {
  slug: string;
  number: string;
  name: string;
  headline: string;
  summary: string; // one-liner for cards and lists
  description: string;
  tags: string;
  fit: string[];
  tasks: string[];
  example: string;
  handoffExtras: string[];
  tiers: string;
  faqs: { q: string; a: string }[];
  related: string[]; // slugs
}

export const baseHandoff = [
  'Code and configuration, in accounts you own',
  'Account access in your organization’s name',
  'An operating guide in plain language',
  'A recorded walkthrough for staff',
];

// Criteria from BBPY-FIN-004 §8 — shown on the Technical advising page.
export const toolCriteria = [
  'Your budget', 'Fit with your workflow', 'Total cost of ownership', 'Who can maintain it', 'Accessibility',
  'Security & privacy', 'Data portability', 'Vendor lock-in risk', 'Open-source and lower-cost options',
];

export const services: Service[] = [
  {
    slug: 'backend-apis', number: '01', name: 'Backend & APIs',
    headline: 'Enter it once. Use it everywhere.',
    summary: 'Connect tools so staff can enter information once and use it wherever they work.',
    description: 'Connect the tools your staff already use so information moves on its own — no more copying between systems.',
    tags: 'Integrations · Automation',
    fit: ['Staff copy the same data between systems', 'A form feeds a spreadsheet someone re-types', 'Two tools should talk to each other and don’t'],
    tasks: ['Integrations between the tools you already use', 'Small APIs and automations', 'Scheduled syncs and imports', 'Cleanup of duplicate records', 'Alerts when something breaks'],
    example: 'We connect the intake form to the case tracker so staff only enter each referral once.',
    handoffExtras: ['An integration map: what talks to what', 'A runbook for failed syncs'],
    tiers: 'Integration work fits every tier. Community and Nonprofit projects usually start with one high-impact connection.',
    faqs: [
      { q: 'Do we need to replace our current tools?', a: 'Usually not. We start by connecting what you already use, and only suggest a change when a tool can’t do the job.' },
      { q: 'What if a tool has no API?', a: 'We look at exports, webhooks or scheduled imports. If none of those work, we’ll tell you plainly and talk through options.' },
      { q: 'Who fixes it if it breaks after handoff?', a: 'Your team, with the runbook we leave behind — or us or another engineer, under a separate support agreement if you want one.' },
    ],
    related: ['data-reporting', 'documentation-training'],
  },
  {
    slug: 'front-end', number: '02', name: 'Front-end development',
    headline: 'Forms people can finish. Dashboards people can read.',
    summary: 'Build accessible web interfaces, forms, and dashboards when the project calls for them.',
    description: 'Accessible web interfaces, forms and dashboards — when the project calls for them.',
    tags: 'Accessible interfaces · Forms · Dashboards',
    fit: ['People abandon your forms halfway through', 'Your site is hard to use on a phone', 'Staff need one screen instead of five'],
    tasks: ['Accessible forms built to WCAG 2.1 AA', 'Mobile-first pages', 'Internal dashboards', 'Simplifying existing flows'],
    example: 'We cut a four-page intake form to one screen that works on a phone.',
    handoffExtras: ['An accessibility check report', 'An editing guide for your content'],
    tiers: 'Most front-end projects fall under the Nonprofit and Small business tiers.',
    faqs: [
      { q: 'Can you work with our current website platform?', a: 'Often, yes. Wix, Squarespace and WordPress sites can usually take an accessible form or embed. We check during discovery.' },
      { q: 'Do you do branding or graphic design?', a: 'No. We build interfaces, and we’ll point you to a designer if you need a brand.' },
      { q: 'How do you check accessibility?', a: 'Against WCAG 2.1 AA, with keyboard and screen-reader testing. You get the report.' },
    ],
    related: ['backend-apis', 'documentation-training'],
  },
  {
    slug: 'devops-cloud-costs', number: '03', name: 'DevOps & cloud costs',
    headline: 'Pay for what you use. Ship without crossing your fingers.',
    summary: 'Set up repeatable deployments, review cloud bills, and flag what can safely be turned off.',
    description: 'Repeatable deployments, cloud bill reviews, and a clear list of what can safely be turned off.',
    tags: 'CI/CD · Cloud bill reviews',
    fit: ['The cloud bill keeps growing and no one knows why', 'Deploys depend on one person', 'There’s no backup plan anyone has tested'],
    tasks: ['Cloud bill review', 'CI/CD setup', 'Backups and restore tests', 'Monitoring and alerts', 'Environment cleanup'],
    example: 'We find the servers left running after a pilot ended and turn them off safely.',
    handoffExtras: ['A cost report with recommendations', 'A deploy runbook', 'An access and ownership list'],
    tiers: 'Cloud bill reviews suit every tier, and any savings stay with you.',
    faqs: [
      { q: 'Which clouds do you work with?', a: 'Most major clouds and hosting providers. Tell us what you use in the application.' },
      { q: 'Will this cause downtime?', a: 'We plan changes to avoid it, schedule anything risky with you, and test restores before relying on them.' },
      { q: 'Do you need admin access?', a: 'Scoped access only — documented, and revoked at handoff.' },
    ],
    related: ['backend-apis', 'technical-advising'],
  },
  {
    slug: 'data-reporting', number: '04', name: 'Data & reporting',
    headline: 'Reports your staff can run themselves.',
    summary: 'Bring scattered data into a reliable pipeline and produce reports staff can run themselves.',
    description: 'Bring scattered data into one reliable pipeline and build reports that don’t need an engineer.',
    tags: 'Pipelines · Self-serve reports',
    fit: ['Grant reports take days to assemble', 'Numbers change depending on who pulls them', 'Your data lives in five spreadsheets'],
    tasks: ['Data pipelines', 'Cleanup and shared definitions', 'Self-serve dashboards', 'Funder and board report templates'],
    example: 'We turn the quarterly funder report from a three-day scramble into a saved report staff refresh in minutes.',
    handoffExtras: ['A data dictionary', 'A “how to refresh this report” guide'],
    tiers: 'Reporting projects are common at the Nonprofit tier, especially for grant-funded work.',
    faqs: [
      { q: 'Do you handle sensitive data?', a: 'Yes, including health care data and federal or state government data, and projects with federal or state funding. These need additional safeguards, so we agree on a data plan, access controls and any required agreements during scoping, before work starts.' },
      { q: 'What tools do you use?', a: 'Whatever your staff can keep running — often the spreadsheets or reporting tools you already have, sometimes a small database. We decide together.' },
      { q: 'Can staff really run the reports themselves?', a: 'That’s the goal. Every report comes with a refresh guide and a walkthrough.' },
    ],
    related: ['backend-apis', 'documentation-training'],
  },
  {
    slug: 'technical-advising', number: '05', name: 'Technical advising',
    headline: 'A second opinion before you sign.',
    summary: 'Compare tools and vendors against your budget, workflow, and ability to maintain them.',
    description: 'Compare tools and vendors against your budget, your workflow and your ability to maintain them.',
    tags: 'Tools · Vendors · Budget fit',
    fit: ['You’re choosing between vendors', 'A quote seems high', 'You inherited a system no one understands'],
    tasks: ['Tool and vendor comparisons', 'Quote reviews', 'System audits', 'Technology roadmaps', 'Technology sections for grant applications'],
    example: 'We compare three case-management tools on cost, fit and who will maintain them, then write it up in plain language for the board.',
    handoffExtras: ['A written recommendation you can share'],
    tiers: 'Advising can be a single session, so it fits every tier.',
    faqs: [
      { q: 'Do you get paid by the vendors you recommend?', a: 'No. Blackberry-Py Development does not accept referral fees or commissions from vendors. Our recommendations are based on your budget, workflow, organizational needs, and ability to maintain the technology. Any discount or credit we secure for you goes to you, and we disclose any vendor affiliation, such as a certification, even though it pays us nothing.' },
      { q: 'Can this be a one-time session?', a: 'Yes. Advising can be one session or a written recommendation, scoped like any other project.' },
      { q: 'Can you help with the technology section of a grant?', a: 'Yes. We can draft the technology plan and budget lines in plain language.' },
    ],
    related: ['devops-cloud-costs', 'documentation-training'],
  },
  {
    slug: 'documentation-training', number: '06', name: 'Documentation & training',
    headline: 'Nobody should be the only one who knows how it works.',
    summary: 'Give staff a walkthrough and a plain-language guide to operate, update, and troubleshoot the system.',
    description: 'Staff walkthroughs and plain-language guides to run, update and troubleshoot your systems.',
    tags: 'Walkthroughs · Plain-language guides',
    fit: ['One person holds all the knowledge', 'Staff turnover keeps resetting progress', 'A consultant left with no documentation'],
    tasks: ['Plain-language guides', 'Recorded walkthroughs', 'Live training sessions', 'Onboarding checklists', 'Documentation for systems you already have'],
    example: 'We write a ten-page guide and record a walkthrough so a new volunteer coordinator can run the system in their first week.',
    handoffExtras: ['Editable source files for every guide'],
    tiers: 'Documentation work fits every tier and is part of every project we build.',
    faqs: [
      { q: 'Can you document a system you didn’t build?', a: 'Yes. We learn it with your staff and write it down so it doesn’t depend on one person.' },
      { q: 'What formats do you use?', a: 'Written guides, recorded walkthroughs, live sessions and quick-reference sheets — usually a mix.' },
      { q: 'Do you train volunteers too?', a: 'Yes. We write for the people who will actually use the system, staff or volunteers.' },
    ],
    related: ['technical-advising', 'front-end'],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
