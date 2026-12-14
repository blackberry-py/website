// Multi-step application: navigation, per-step validation, conditional fields,
// save-on-device, safeguards flag, review screen, and submission.
//
// Field names match BLACKBERRY-PY-SITE-SPEC.md §8 so the submission service
// (FormGrid / SendGrid handler) receives the same keys documented there.

import { toPayload } from './payload';
import { trackLead } from './track';

const STORAGE_KEY = 'bp-apply-v1';
const LAST_STEP = 7;
const FIELD_STEPS = 6;

const form = document.getElementById('application') as HTMLFormElement | null;
const flow = document.querySelector<HTMLElement>('[data-flow]');
const intro = document.querySelector<HTMLElement>('[data-step="0"]');

if (form && flow && intro) {
  const steps = Array.from(form.querySelectorAll<HTMLElement>('.step'));
  const stepEl = (n: number) => (n === 0 ? intro : steps.find((s) => s.dataset.step === String(n)))!;
  const back = form.querySelector<HTMLButtonElement>('[data-back]')!;
  const next = form.querySelector<HTMLButtonElement>('[data-next]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const summary = form.querySelector<HTMLElement>('[data-error-summary]')!;
  const summaryList = form.querySelector<HTMLElement>('[data-error-list]')!;
  const summaryCount = form.querySelector<HTMLElement>('[data-error-count]')!;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const progressLabel = document.querySelector<HTMLElement>('[data-progress-label]')!;
  const progressBar = document.querySelector<HTMLElement>('[data-progress-bar]')!;
  const pip = document.querySelector<HTMLElement>('[data-pip]')!;
  const railLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-rail]'));
  const resume = document.querySelector<HTMLElement>('[data-resume]');
  let current = 0;
  let furthest = 0;

  // ---------- Conditional fields ----------
  // data-show-when='{"name":"org_type","in":["other"]}' shows the element when any
  // checked radio/checkbox named `name` has one of the listed values. Hidden
  // controls are disabled so they're neither validated nor submitted.
  const conditionals = Array.from(form.querySelectorAll<HTMLElement>('[data-show-when]'));
  const checkedValues = (name: string) =>
    Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)).map((i) => i.value);
  const applyConditionals = () => {
    for (const el of conditionals) {
      const rule = JSON.parse(el.dataset.showWhen!) as { name: string; in: string[] };
      const show = checkedValues(rule.name).some((v) => rule.in.includes(v));
      el.hidden = !show;
      el.querySelectorAll<HTMLInputElement>('input, textarea, select').forEach((c) => (c.disabled = !show));
    }
  };

  // ---------- Safeguards flag (internal; never shown to the applicant) ----------
  const updateSafeguards = () => {
    const reasons: string[] = [];
    const data = checkedValues('data_types');
    const funding = checkedValues('funding_sources');
    if (data.includes('health_care_data')) reasons.push('health_care_data');
    if (data.includes('government_data')) reasons.push('government_data');
    if (funding.includes('federal')) reasons.push('federal_funding');
    if (funding.includes('state')) reasons.push('state_funding');
    (form.elements.namedItem('requires_additional_safeguards') as HTMLInputElement).value = String(reasons.length > 0);
    (form.elements.namedItem('safeguard_reasons') as HTMLInputElement).value = reasons.join(', ');
  };

  // ---------- Save on this device ----------
  const SKIP = new Set(['honeypot', 'requires_additional_safeguards', 'safeguard_reasons', 'form', 'consent_terms', 'consent_contact']);
  const save = () => {
    const out: Record<string, string[]> = {};
    for (const el of Array.from(form.elements) as HTMLInputElement[]) {
      if (!el.name || SKIP.has(el.name)) continue;
      if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) continue;
      if (el.value === '') continue;
      (out[el.name] ??= []).push(el.value);
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, step: furthest, data: out })); } catch { /* storage may be unavailable */ }
  };
  const restore = (): boolean => {
    let saved: { step: number; data: Record<string, string[]> } | null = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'); } catch { saved = null; }
    if (!saved?.data) return false;
    for (const el of Array.from(form.elements) as HTMLInputElement[]) {
      const values = saved.data[el.name];
      if (!values) continue;
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = values.includes(el.value);
      else el.value = values[0];
    }
    furthest = Math.min(saved.step ?? 0, FIELD_STEPS);
    return Object.keys(saved.data).length > 0;
  };

  // ---------- Validation ----------
  type Problem = { id: string; message: string; focus: HTMLElement };
  const validateStep = (n: number): Problem[] => {
    const step = stepEl(n);
    const problems: Problem[] = [];
    step.querySelectorAll<HTMLElement>('[data-error-for]').forEach((e) => (e.hidden = true));
    step.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));

    // Single required controls (text, email, select, textarea, consent checkboxes).
    step.querySelectorAll<HTMLInputElement>('[required]:not(:disabled)').forEach((el) => {
      if (el.checkValidity()) return;
      el.setAttribute('aria-invalid', 'true');
      const err = step.querySelector<HTMLElement>(`[data-error-for="${el.name}"]`);
      if (err) err.hidden = false;
      problems.push({ id: el.name, message: err?.textContent ?? 'This field is required.', focus: el });
    });
    // Required radio/checkbox groups.
    step.querySelectorAll<HTMLElement>('[data-required-group]').forEach((group) => {
      if ((group as HTMLElement).closest('[hidden]')) return;
      const name = group.dataset.requiredGroup!;
      if (checkedValues(name).length) return;
      const err = step.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
      if (err) err.hidden = false;
      const first = group.querySelector<HTMLInputElement>('input')!;
      problems.push({ id: name, message: err?.textContent ?? 'Choose an option.', focus: first });
    });
    return problems;
  };
  const showSummary = (problems: Problem[]) => {
    if (!problems.length) { summary.hidden = true; return; }
    summaryCount.textContent = problems.length === 1 ? 'There’s 1 problem with this step' : `There are ${problems.length} problems with this step`;
    summaryList.replaceChildren(
      ...problems.map((p) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = p.message;
        a.addEventListener('click', (e) => { e.preventDefault(); p.focus.focus(); });
        li.append(a);
        return li;
      }),
    );
    summary.hidden = false;
    summary.focus();
  };

  // ---------- Review ----------
  const buildReview = () => {
    const review = form.querySelector<HTMLElement>('[data-review]')!;
    const cards = steps.filter((s) => Number(s.dataset.step) <= FIELD_STEPS).map((s) => {
      const n = Number(s.dataset.step);
      const card = document.createElement('div');
      card.className = 'card review__card';
      const head = document.createElement('div');
      head.className = 'review__head';
      const title = document.createElement('h3');
      title.textContent = s.querySelector('h2')?.textContent ?? '';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn btn--secondary';
      edit.textContent = 'Edit';
      edit.setAttribute('aria-label', `Edit ${title.textContent}`);
      edit.addEventListener('click', () => go(n));
      head.append(title, edit);
      const dl = document.createElement('dl');
      s.querySelectorAll<HTMLElement>('[data-q]').forEach((q) => {
        if (q.closest('[hidden]')) return;
        const values = Array.from(q.querySelectorAll<HTMLInputElement>('input, select, textarea'))
          .filter((c) => !c.disabled && ((c.type !== 'radio' && c.type !== 'checkbox') || c.checked) && c.value)
          .map((c) => {
            if (c instanceof HTMLSelectElement) return c.selectedOptions[0]?.textContent ?? c.value;
            if (c.type === 'radio' || c.type === 'checkbox') { const l = c.closest('label'); return (l?.querySelector('strong')?.textContent ?? l?.textContent)?.trim() ?? c.value; }
            return c.value;
          });
        if (!values.length) return;
        const dt = document.createElement('dt');
        dt.textContent = q.dataset.q!;
        const dd = document.createElement('dd');
        dd.textContent = values.join(', ');
        dl.append(dt, dd);
      });
      if (!dl.children.length) {
        const dd = document.createElement('p');
        dd.className = 'muted small';
        dd.textContent = 'Not answered yet';
        card.append(head, dd);
      } else card.append(head, dl);
      return card;
    });
    review.replaceChildren(...cards);
  };

  // ---------- Navigation ----------
  const titles = steps.map((s) => s.querySelector('h2')?.textContent ?? '');
  const go = (n: number, opts: { focus?: boolean; push?: boolean } = {}) => {
    const { focus = true, push = true } = opts;
    // Can't jump past the first unfinished step.
    n = Math.max(0, Math.min(n, LAST_STEP, furthest + 1));
    current = n;
    summary.hidden = true;
    status.hidden = true;
    intro.classList.toggle('is-current', n === 0);
    flow.classList.toggle('is-active', n > 0);
    steps.forEach((s) => s.classList.toggle('is-current', s.dataset.step === String(n)));
    if (n > 0) {
      const done = Math.min(n - 1, FIELD_STEPS);
      progressLabel.textContent = n === LAST_STEP ? 'Review' : `Step ${n} of ${FIELD_STEPS} · ${titles[n - 1]}`;
      progressBar.style.width = `${Math.round((done / FIELD_STEPS) * 100)}%`;
      pip.textContent = stepEl(n).dataset.pipText ?? '';
      railLinks.forEach((a) => {
        const k = Number(a.dataset.rail);
        if (k === n) a.setAttribute('aria-current', 'step');
        else a.removeAttribute('aria-current');
        a.classList.toggle('is-done', k < n || k <= furthest);
      });
      back.textContent = n === 1 ? 'Back to intro' : 'Back';
      next.hidden = n === LAST_STEP;
      next.textContent = n === FIELD_STEPS ? 'Review my answers' : 'Next';
      submit.classList.toggle('is-visible', n === LAST_STEP);
      if (n === LAST_STEP) buildReview();
    }
    if (push && location.hash !== `#step-${n}`) history.pushState(null, '', `#step-${n}`);
    if (focus) {
      const heading = n === 0 ? intro.querySelector('h1') : stepEl(n).querySelector('h2');
      heading?.setAttribute('tabindex', '-1');
      (heading as HTMLElement | null)?.focus({ preventScroll: true });
      window.scrollTo({ top: n === 0 ? 0 : (flow.getBoundingClientRect().top + window.scrollY - 100), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  next.addEventListener('click', () => {
    const problems = validateStep(current);
    if (problems.length) { showSummary(problems); return; }
    furthest = Math.max(furthest, current);
    save();
    go(current + 1);
  });
  back.addEventListener('click', () => go(current - 1));
  document.querySelectorAll<HTMLAnchorElement>('[data-go]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); go(Number(a.dataset.go)); }),
  );
  window.addEventListener('popstate', () => {
    const m = location.hash.match(/^#step-(\d)$/);
    go(m ? Number(m[1]) : 0, { push: false });
  });
  document.querySelector('[data-clear]')?.addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    form.reset();
    furthest = 0;
    applyConditionals();
    resume?.setAttribute('hidden', '');
  });

  form.addEventListener('change', () => { applyConditionals(); updateSafeguards(); save(); });
  form.addEventListener('input', () => save());

  // ---------- Submit ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const problems = validateStep(LAST_STEP);
    if (problems.length) { showSummary(problems); return; }
    updateSafeguards();
    const endpoint = form.getAttribute('action');
    const showStatus = (text: string, state: string) => { status.hidden = false; status.dataset.state = state; status.textContent = text; };
    if (!endpoint) {
      showStatus('The application isn’t connected yet. Your answers are saved on this device — please email contact@blackberry-py.dev and we’ll follow up.', 'error');
      return;
    }
    submit.disabled = true;
    submit.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, { method: 'POST', body: toPayload(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      const data = new FormData(form);
      try {
        sessionStorage.setItem('bp-apply-received', JSON.stringify({ name: data.get('contact_name'), pref: data.get('contact_pref') }));
        localStorage.removeItem(STORAGE_KEY);
      } catch { /* ignore */ }
      await trackLead('application'); // resolves within 1s even if analytics is blocked
      window.location.href = '/apply/received';
    } catch {
      showStatus('We couldn’t send your application. Your answers are still saved here — try again in a moment, or email contact@blackberry-py.dev.', 'error');
      submit.disabled = false;
      submit.textContent = 'Submit application';
    }
  });

  // ---------- Start ----------
  const hadSaved = restore();
  if (hadSaved && resume) resume.hidden = false;
  applyConditionals();
  updateSafeguards();
  const m = location.hash.match(/^#step-(\d)$/);
  go(m ? Number(m[1]) : 0, { focus: false, push: false });
}
