import { toPayload } from './payload';
import { trackLead } from './track';

// Progressive enhancement for simple forms (contact, sponsorship).
// Without JS the form POSTs normally to its `action`. With JS we validate,
// send with fetch, and show an inline status instead of leaving the page.

export function enhanceForm(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const setStatus = (state: 'ok' | 'error' | 'sending', text: string) => {
    if (!status) return;
    status.hidden = false;
    status.dataset.state = state;
    status.textContent = text;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Native validation, but with our own visible messages on each field.
    let firstInvalid: HTMLElement | null = null;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[required]').forEach((el) => {
      const error = form.querySelector<HTMLElement>(`[data-error-for="${el.name}"]`);
      const valid = el.checkValidity();
      el.setAttribute('aria-invalid', String(!valid));
      if (error) error.hidden = valid;
      if (!valid && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      (firstInvalid as HTMLElement).focus();
      setStatus('error', 'Please fix the fields marked in red.');
      return;
    }

    const endpoint = form.getAttribute('action');
    if (!endpoint) {
      setStatus('error', `This form isn't connected yet. Please email us at ${form.dataset.fallbackEmail ?? 'contact@blackberry-py.dev'}.`);
      return;
    }

    button?.setAttribute('disabled', '');
    setStatus('sending', 'Sending…');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: toPayload(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      if (form.dataset.leadSource) void trackLead(form.dataset.leadSource);
      setStatus('ok', form.dataset.success ?? 'Thanks — we’ll reply within 72 business hours.');
    } catch {
      setStatus('error', `Something went wrong sending this. Your answers are still here — try again, or email ${form.dataset.fallbackEmail ?? 'contact@blackberry-py.dev'}.`);
    } finally {
      button?.removeAttribute('disabled');
    }
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-enhance]').forEach(enhanceForm);
