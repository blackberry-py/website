// Reveal sections once as they scroll into view. Content is only hidden when
// the `.js` class is present (set in <head>), so it's always visible without JS.
const els = document.querySelectorAll<HTMLElement>('[data-reveal]');

if (!('IntersectionObserver' in window)) {
  els.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  // Stagger siblings that share a parent (e.g. cards in a grid) by 80ms each.
  const seen = new Map<Element, number>();
  els.forEach((el) => {
    const parent = el.parentElement;
    if (parent) {
      const i = seen.get(parent) ?? 0;
      seen.set(parent, i + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(i, 5) * 80}ms`);
    }
    io.observe(el);
  });
}
