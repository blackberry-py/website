import { toPayload } from './payload';

// Send a form to its Formgrid endpoint. Resolves on a 2xx reply and throws on
// anything else, after logging the reason to the browser console under
// "[forms]" so failures can be diagnosed from DevTools. Only the endpoint,
// status and Formgrid's reply are logged, never what the visitor typed.

export async function sendForm(endpoint: string, form: HTMLFormElement): Promise<Response> {
  const name = form.dataset.leadSource || form.id || 'form';
  let res: Response;
  try {
    res = await fetch(endpoint, { method: 'POST', body: toPayload(form), headers: { Accept: 'application/json' } });
  } catch (err) {
    // fetch only rejects when no readable reply came back: offline, DNS/TLS
    // failure, or the browser blocking the reply under CORS.
    console.error(
      `[forms] ${name}: no readable reply from ${endpoint}. ` +
        `If the submission still appears in Formgrid, the browser blocked the reply (CORS): ` +
        `add ${location.origin} to this form's Allowed Domains, and make sure only one ` +
        `Access-Control-Allow-Origin header is sent (not one from Formgrid and another from Traefik). ` +
        `The Network tab shows the exact request.`,
      err,
    );
    throw err;
  }

  if (res.redirected) {
    console.warn(
      `[forms] ${name}: Formgrid redirected to ${res.url} instead of replying with JSON. ` +
        `The site sends "Accept: application/json"; check the endpoint honours it.`,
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
