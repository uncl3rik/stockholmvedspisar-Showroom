'use client';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Arrow } from './ui-icons';
import { draftStorageKey, parseSavedDrafts, type SavedDraft } from '@/lib/saved-drafts';
import { contactEmail, contactMailto, formspreeEndpoint, submitContact } from '@/lib/contact';
import { hasImageSignature, validateFile } from '@/lib/quote';
import { studioEvent } from '@/lib/studio-events';

type Props = {
  context?: string;
  design?: SavedDraft;
  description?: string;
  active?: boolean;
  onDelivered?: () => void;
  onSending?: (busy: boolean) => void;
};

export default function QuoteForm({ context, design, description, onSending, active=true, onDelivered }: Props) {
  const [saved, setSaved] = useState<SavedDraft[]>([]);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [mailHint, setMailHint] = useState('');
  const direct = !!formspreeEndpoint();
  const draft = design ?? saved.find(item => item.href === selected);
  useEffect(() => {
    if (!design) {
      try { setSaved(parseSavedDrafts(localStorage.getItem(draftStorageKey))); } catch { /* Private browsing */ }
    }
  }, [design]);

  useEffect(()=>{
    if (!active) {
      setSent(false);
      setError('');
      setMailHint('');
    }
  },[active]);

  function fields(form: HTMLFormElement) {
    const data = new FormData(form);
    const photo = data.get('photo');
    const text = (key: string) => String(data.get(key) ?? '').trim();
    return {
      name: text('name'), email: text('email'), website: text('website'), message: text('message'),
      ...(photo instanceof File && photo.size ? { photo } : {}),
      ...(draft ? { draftSummary: draft.summary, draftUrl: new URL(draft.href, window.location.origin).href } : {}),
    };
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    if (!direct) return mail(e.currentTarget);
    const values = fields(e.currentTarget);
    setBusy(true);
    onSending?.(true);
    setError('');
    setMailHint('');
    try {
      if (values.photo) {
        const problem = validateFile(values.photo);
        if (problem) throw new Error(problem);
        const header = new Uint8Array(await values.photo.slice(0,12).arrayBuffer());
        if (!hasImageSignature(header,values.photo.type)) throw new Error('Bilden kunde inte läsas. Välj en annan fil.');
      }
      await submitContact(values);
      setSent(true);
      onDelivered?.();
      if (draft) studioEvent('quote_sent');
    } catch (err) {
      setError(err instanceof Error && err.name === 'Error' ? err.message : 'Vi kunde inte bekräfta att meddelandet kom fram. Kontrollera anslutningen eller mejla oss direkt.');
    } finally { setBusy(false); onSending?.(false); }
  }
  function mail(form: HTMLFormElement) {
    if (!form.reportValidity()) return;
    setError('');
    setMailHint('');
    try {
      const values = fields(form);
      window.location.href = contactMailto(values);
      setMailHint('Skicka mejlet i din mejlapp.' + (values.photo ? ' Lägg till bilden där också.' : '') + ' Om appen inte öppnas kan du kopiera uppgifterna och mejla ' + contactEmail + '.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Kontrollera uppgifterna.'); }
  }

  if (sent) return <div className="quote-status" role="status">
    <h2>Tack för din förfrågan!</h2><p>{draft ? 'Din skiss har skickats med. ' : ''}Vi återkommer till din e-postadress.</p>
    {!design && <Link href="/designa" className="line-link">Till designverktyget <Arrow/></Link>}
  </div>;

  return <form className="quote-form" method="post" onSubmit={send}>
    {saved.length > 0 && <div className="field full"><label htmlFor="saved-draft">Bifoga en sparad skiss (valfritt)</label>
      <select id="saved-draft" value={selected} onChange={e => setSelected(e.target.value)} disabled={busy}>
        <option value="">Ingen skiss</option>
        {saved.map((d,i)=><option key={d.href} value={d.href}>{i+1}. {d.title} · {new Date(d.savedAt).toLocaleDateString('sv-SE')}</option>)}
      </select>
    </div>}
    {draft && <div className="quote-draft full"><strong>Din skiss följer med</strong>
      <p>{description ?? draft.summary}</p>
      {!design && <Link href={draft.href}>Öppna skissen</Link>}
    </div>}
    <div className="field"><label htmlFor="name">Namn</label><input id="name" name="name" autoComplete="name" required maxLength={100} disabled={busy}/></div>
    <div className="field"><label htmlFor="email">E-post</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy}/></div>
    <div className="field full">
      <label htmlFor="message">{draft ? 'Något mer vi ska veta? (valfritt)' : 'Din fråga'}</label>
      <textarea id="message" name="message" required={!draft} rows={3} maxLength={5000} disabled={busy}
        defaultValue={context ? 'Jag är intresserad av ' + context + '. ' : ''} placeholder="Berätta vad du vill ha hjälp med."/>
    </div>
    {direct && process.env.NEXT_PUBLIC_ROOM_PHOTOS === 'true' && <div className="field full">
      <label htmlFor="photo">Rumsbild (valfritt) · JPG, PNG eller WebP, max 5 MB</label>
      <input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}/>
    </div>}
    <div aria-hidden="true" style={{position:'absolute',left:'-10000px',width:1,height:1,overflow:'hidden'}}><label htmlFor="website">Webbplats</label><input id="website" name="website" tabIndex={-1} autoComplete="off"/></div>
    <p className="privacy-note full">{direct
      ? <>Dina uppgifter{draft && ' och din skiss'} skickas via Formspree.</>
      : <>Du granskar och skickar mejlet{design && <> till <span className="mail-address">{contactEmail}</span></>} i din mejlapp.</>} <Link target="_blank" href="/integritet">Om integritet</Link></p>
    {error && <p className="full" role="alert">{error}</p>}
    {mailHint && <p className="full" role="status">{mailHint}</p>}
    <button type="submit" className="button dark full" disabled={busy}>{!direct ? 'Öppna i min mejlapp' : busy ? 'Skickar…' : 'Skicka förfrågan'} <Arrow/></button>
    {direct && <button type="button" className="mail-link full" disabled={busy} onClick={e=>{if(e.currentTarget.form) mail(e.currentTarget.form);}}>Öppna i min mejlapp</button>}
  </form>;
}
