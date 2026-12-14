// Shape a form's data for Formgrid before sending.
// - Checkbox groups (same name, several values) are joined into one
//   comma-separated value so no answers are lost.
// - Empty optional fields are left out.
// - The `honeypot` spam trap is always sent (empty for real visitors);
//   Formgrid silently drops any submission where it's filled in.
export function toPayload(form: HTMLFormElement): FormData {
  const raw = new FormData(form);
  const out = new FormData();
  for (const name of new Set(raw.keys())) {
    if (name === 'honeypot') { out.set('honeypot', String(raw.get('honeypot') ?? '')); continue; }
    const values = raw.getAll(name).map(String).filter((v) => v.trim() !== '');
    if (values.length) out.set(name, values.join(', '));
  }
  return out;
}
