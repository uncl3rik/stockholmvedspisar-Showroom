// Bundle the inline script with the layout. Serverless runtimes lack the source tree.
export const lightScript = String.raw`
(() => {
const LAT = 59.3293, LON = 18.0686; // Stockholm

/** Solens höjd över horisonten i Stockholm, i grader. */
function solhojd(datum = new Date()) {
  const r = Math.PI / 180;
  const d = (datum.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = q + 1.915 * Math.sin(g * r) + 0.02 * Math.sin(2 * g * r);
  const e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(Math.cos(e * r) * Math.sin(L * r), Math.cos(L * r)) / r;
  const dek = Math.asin(Math.sin(e * r) * Math.sin(L * r));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const H = (gmst * 15 + LON - ra) * r;
  return Math.asin(Math.sin(LAT * r) * Math.sin(dek) + Math.cos(LAT * r) * Math.cos(dek) * Math.cos(H)) / r;
}

/** Vilket av de fyra ljuslägena som gäller i Stockholm just nu. */
function ljuslage(datum = new Date()) {
  const h = solhojd(datum);
  const timme = Number(new Intl.DateTimeFormat('sv-SE', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Stockholm' }).format(datum));
  if (h > 4) return 'dag';
  if (h > -6) return 'skymning';         // borgerlig skymning
  return (timme >= 23 || timme < 5) ? 'natt' : 'kvall';
}


  const root = document.documentElement;
  const valid = value => ['dag','skymning','kvall','natt'].includes(value) ? value : '';
  const read = () => {
    try { return valid(localStorage.getItem('ljus')); } catch { return ''; }
  };
  let override = read();
  function update() {
    const next = override || ljuslage();
    if (root.dataset.ljus !== next) root.dataset.ljus = next;
    root.dataset.ljusval = override || 'auto';
  }
  window.addEventListener('sv:ljus', event => {
    override = valid(event.detail);
    try {
      if (override) localStorage.setItem('ljus',override);
      else localStorage.removeItem('ljus');
    } catch { /* The choice still works for this page. */ }
    update();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'ljus' || event.key === null) { override = read(); update(); }
  });
  window.addEventListener('pageshow',update);
  setInterval(update, 5 * 60 * 1000);
  update();
})();
`;
