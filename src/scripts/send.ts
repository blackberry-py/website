import { toPayload } from './payload';

// Send a form to its Formgrid endpoint. Resolves on a 2xx reply and throws on
// anything else, after logging the reason to the browser console under
// "[forms]" so failures can be diagnosed from DevTools. Only the endpoint,
// status and Formgrid's reply are logged, never what the visitor typed.
//
// Why JSON: Formgrid answers every form-encoded POST with a redirect (it
// ignores the Accept header), and a fetch that follows a cross-origin redirect
// can't read the result. A JSON body gets Formgrid's 201 JSON reply instead.
// Formgrid expects { formData: {...fields}, honeypot }. Its spam check reads
// the honeypot from inside formData, so it goes there too when a bot fills it
// (left out when empty, so real submissions don't show an empty field).
// JSON needs a CORS preflight: Apache in front of Formgrid must allow this
// site's origin (see README, "Formgrid (self-hosted) setup").
// Without JS, the browser still posts the form normally and follows
// Formgrid's redirect to the thank-you page.

function toJsonBody(form: HTMLFormElement): string {
  const fields = toPayload(form);
  const honeypot = String(fields.get('honeypot') ?? '');
  const formData: Record<string, string> = {};
  fields.forEach((value, key) => {
    if (key !== 'honeypot') formData[key] = String(value);
  });
  if (honeypot.trim()) formData.honeypot = honeypot;
  return JSON.stringify({ formData, honeypot });
}

export async function sendForm(endpoint: string, form: HTMLFormElement): Promise<Response> {
  const name = form.dataset.leadSource || form.id || 'form';
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      body: toJsonBody(form),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
  } catch (err) {
    // fetch only rejects when no readable reply came back: offline, DNS/TLS
    // failure, or the browser blocking the reply under CORS.
    console.error(
      `[forms] ${name}: no readable reply from ${endpoint}. ` +
        `Most likely CORS: ${location.origin} isn't in the SetEnvIf Origin pattern in Formgrid's Apache ` +
        `vhost (Formgrid's own "Allowed Domains" field doesn't do anything when self-hosted). ` +
        `Also check that only one Access-Control-Allow-Origin header comes back. ` +
        `The Network tab shows the preflight (OPTIONS) and the POST.`,
      err,
    );
    throw err;
  }

  if (res.redirected) {
    console.warn(
      `[forms] ${name}: Formgrid redirected to ${res.url} instead of replying with JSON. ` +
        `It should only redirect form-encoded posts; check the endpoint URL.`,
    );
  }

  if (!res.ok) {
    let body = '';
    try { body = (await res.clone().text()).slice(0, 300); } catch { /* ignore */ }
    console.error(
      `[forms] ${name}: ${endpoint} replied ${res.status} ${res.statusText}` +
        ` (content-type: ${res.headers.get('content-type') ?? 'none'}).`,
      body ? `Reply: ${body}` : '',
    );
    throw new Error(`HTTP ${res.status}`);
  }

  return res;
}
