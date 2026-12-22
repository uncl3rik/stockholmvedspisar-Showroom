export const studioEvents = ['design_started','quote_opened','quote_sent','design_saved','design_shared'] as const;
export type StudioEvent = typeof studioEvents[number];

export function studioEvent(event: StudioEvent) {
  window.dispatchEvent(new CustomEvent('stockholmvedspisar', { detail: { event } }));
  if (process.env.NODE_ENV !== 'production') return;
  // Only the event name. Omit cookies and the referrer containing the design.
  void fetch('/api/studio', {
    method:'POST', headers:{ 'X-Studio-Event':event }, credentials:'omit',
    referrerPolicy:'no-referrer', keepalive:true,
  }).catch(()=>{ /* Metrics must not interrupt design or contact. */ });
}
