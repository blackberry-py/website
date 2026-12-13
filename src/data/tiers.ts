export interface Tier {
  id: 'community' | 'nonprofit' | 'small-business' | 'standard';
  number: string;
  name: string;
  price: string;
  range: string;
  summary: string;
  detail: string;
  typicallyFor: string[];
  featured?: boolean;
}

// Ranges follow BBPY-FIN-003 §4 — guidelines, not guarantees.
export const tiers: Tier[] = [
  {
    id: 'community', number: '01', name: 'Community', price: 'Free or pay what you can',
    range: 'Typically 75–100% off standard rates',
    summary: 'For grassroots groups, mutual aid networks, and volunteer-led projects.',
    detail: 'We agree on a useful first step that fits our available community hours.',
    typicallyFor: ['Grassroots groups', 'Mutual aid networks', 'Volunteer-led projects'],
  },
  {
    id: 'nonprofit', number: '02', name: 'Nonprofit', price: 'Based on your budget',
    range: 'Typically 25–60% off standard rates',
    summary: 'For nonprofits, schools, and education programs. We review budget and funding restrictions together.',
    detail: 'We look at the project budget and funding restrictions together before quoting a fee.',
    typicallyFor: ['Nonprofits', 'Schools and education programs', 'Fiscally sponsored projects'],
  },
  {
    id: 'small-business', number: '03', name: 'Small business & social enterprise', price: 'Reduced rate',
    range: 'Typically 10–30% off standard rates',
    summary: 'We narrow the scope to the work that makes the biggest difference first.',
    detail: 'We narrow the scope to the work that makes the biggest difference first.',
    typicallyFor: ['Black- and minority-owned small businesses', 'Social enterprises', 'Emerging businesses'],
  },
  {
    id: 'standard', number: '04', name: 'Standard', price: 'Full rate', range: 'Standard rates',
    summary: 'For organizations with an engineering budget. Your engagement helps fund reduced-fee work.',
    detail: 'Your full-rate engagement helps fund free and reduced-fee work for other teams.',
    typicallyFor: ['Organizations with an engineering budget', 'Established companies', 'Larger or complex engagements'],
    featured: true,
  },
];

export const tierNote =
  'Ranges are guidelines, not guarantees. Your fee is set in your written scope. Third-party costs like software licenses and hosting are billed at cost.';
