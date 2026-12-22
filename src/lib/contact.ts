export const contactEmail = 'karl-erik@jeanbaptiste.se';
export const contactHref = 'mailto:' + contactEmail;
// The recipient is configured in Formspree, not in the submitted fields.
// Only enable direct submission for a form verified for the address above.
export function formspreeEndpoint() {
  const id = process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID?.trim();
  return id && /^[a-z0-9]+$/i.test(id) ? 'https://formspree.io/f/' + id : null;
}
export type ContactFields = { name: string; email: string; message: string; draftSummary?: string; draftUrl?: string; website?: string; photo?: File };

export function contactPayload(fields: ContactFields) {
  const name = fields.name.trim(), email = fields.email.trim();
  const message = fields.message.trim() || (fields.draftSummary ? 'Jag vill ha ett prisförslag på min skiss.' : '');
  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !message || message.length > 5000) {
    throw new Error('Kontrollera namn, e-postadress och meddelande.');
  }
  return {
    name, email, message, _subject: fields.draftSummary ? 'Prisförslag – Stockholm Vedspisar' : 'Förfrågan – Stockholm Vedspisar',
    _gotcha: fields.website ?? '',
    ...(fields.draftSummary ? { utkast:fields.draftSummary, utkast_lank: fields.draftUrl ?? '' } : {}),
  };
}

export function contactMailto(fields: ContactFields) {
  const { name, email, message, _subject, utkast, utkast_lank } = contactPayload(fields);
  const body = [name, email, message, utkast, utkast_lank].filter(Boolean).join('\n\n');
  return contactHref + '?subject=' + encodeURIComponent(_subject) + '&body=' + encodeURIComponent(body);
}

export async function submitContact(fields: ContactFields, request: typeof fetch = fetch) {
  const payload = contactPayload(fields);
  const endpoint = formspreeEndpoint();
  if (!endpoint) throw new Error('Öppna förfrågan i din mejlapp för att skicka den.');
  let body: BodyInit = JSON.stringify(payload);
  const headers: Record<string, string> = { Accept:'application/json' };
  if (fields.photo) {
    const form = new FormData();
    for (const [key, value] of Object.entries(payload)) form.append(key, value);
    form.append('attachment', fields.photo);
    body = form;
  } else headers['Content-Type'] = 'application/json';
  const response = await request(endpoint, { method:'POST', headers, body, signal:AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(response.status === 429 ? 'För många försök. Vänta en stund eller mejla oss direkt.' : 'Meddelandet kunde inte skickas. Försök igen eller använd din mejlapp.');
}
