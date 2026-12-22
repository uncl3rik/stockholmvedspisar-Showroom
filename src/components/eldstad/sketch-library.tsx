'use client';
import { useEffect, useState, type RefObject } from 'react';
import { draftStorageKey, parseSavedDrafts, upsertDraft, type SavedDraft } from '@/lib/saved-drafts';
import { describe, examples, loadSketch, type Sketch } from '@/lib/eldstad/studio';
import { studioEvent } from '@/lib/studio-events';
import { CloseIcon } from '../ui-icons';
import SketchFront from './sketch-front';

type Props = {
  draft: SavedDraft;
  sketch: Sketch;
  capture: RefObject<(() => string) | null>;
  dialog: RefObject<HTMLDialogElement | null>;
  mode: 'examples' | 'save';
  openExample: (sketch: Sketch) => void;
};

export default function SketchLibrary({draft,sketch,capture,dialog,mode,openExample}:Props) {
  const [saved,setSaved] = useState<SavedDraft[]>([]);
  const [compare,setCompare] = useState<SavedDraft>();
  const [status,setStatus] = useState('');
  const [manual,setManual] = useState('');
  useEffect(()=>{
    function refresh() {
      try { setSaved(parseSavedDrafts(localStorage.getItem(draftStorageKey))); } catch { setSaved([]); }
    }
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  const close = () => dialog.current?.close();
  const url = () => new URL(draft.href, window.location.origin).href;
  function save() {
    try {
      const updated = upsertDraft(parseSavedDrafts(localStorage.getItem(draftStorageKey)),{...draft,savedAt:new Date().toISOString()});
      localStorage.setItem(draftStorageKey,JSON.stringify(updated));
      setSaved(updated);
      setStatus('Skissen finns nu i den här webbläsaren.');
      studioEvent('design_saved');
    } catch { setStatus('Kunde inte spara i webbläsaren. Kopiera länken i stället.'); }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setStatus('Länken är kopierad. Mottagaren kan öppna och ändra en egen kopia.');
      setManual('');
      studioEvent('design_shared');
    } catch { setManual(url()); setStatus('Kopiera länken nedan.'); }
  }
  function download(image:boolean) {
    setStatus('');
    const a = document.createElement('a');
    if (image) {
      const src = capture.current?.();
      if (!src) return setStatus('Bilden är inte tillgänglig. Vänta tills 3D-vyn har laddats eller välj textfil.');
      a.href=src;
      a.download='min-eldstad.png';
    } else {
      a.href=URL.createObjectURL(new Blob(['\uFEFFMin eldstad\n\n',draft.summary,'\n\nÖppna skissen\n',url(),'\n\nIdéskiss – inte ett byggunderlag.'],{type:'text/plain;charset=utf-8'}));
      a.download='min-eldstad.txt';
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
    a.click();
  }
  const other = compare && loadSketch(compare.href);
  return <dialog className="sketch-library" ref={dialog} aria-labelledby="library-title"
    onClose={()=>{setCompare(undefined);setStatus('');setManual('');}}>
    <header><h2 id="library-title">{mode==='examples'?'Prova en färdig stil':other?'Jämför skisser':'Spara och dela'}</h2>
      <button type="button" aria-label="Stäng" onClick={close}><CloseIcon/></button></header>
    {mode==='examples'?<>
      <p>Välj en utgångspunkt och anpassa den. Du kan ångra bytet.</p>
      <div className="sketch-samples">{examples.map(item=><button type="button" key={item.title}
        onClick={()=>{openExample(item.sketch);close();}}><SketchFront sketch={item.sketch}/>{item.title}</button>)}</div>
    </>:other && compare ? <>
      <div className="sketch-samples">
        <div><SketchFront sketch={sketch}/><strong>Aktuell</strong><p>{describe(sketch,loadSketch(draft.href).prefs)}</p></div>
        <div><SketchFront sketch={other.sketch}/><strong>Sparad</strong><p>{describe(other.sketch,other.prefs)}</p></div>
      </div>
      <div className="editor-choices"><button onClick={()=>setCompare(undefined)}>Tillbaka</button><a href={compare.href}>Öppna sparad skiss</a></div>
    </> : <>
      <div className="editor-choices">
        <button type="button" onClick={save}>Spara min skiss</button>
        <button type="button" onClick={copy}>Kopiera länk</button>
        <button type="button" onClick={()=>download(true)}>Ladda ner bild</button>
        <button type="button" onClick={()=>download(false)}>Ladda ner text</button>
      </div>
      <p role="status">{status}</p>
      {manual && <input readOnly aria-label="Delbar länk" value={manual} onFocus={e=>e.target.select()}/>}
      <h3>Sparade skisser</h3>
      <p>De tio senaste skisserna finns i den här webbläsaren. Länken går att dela utan kontaktuppgifter.</p>
      {saved.map(item=>{
        const {sketch:previous,prefs}=loadSketch(item.href);
        return <div key={item.href} className="saved-item"><SketchFront sketch={previous}/>
          <div><strong>{describe(previous,prefs)}</strong>
            <div className="saved-actions">
              {item.href===draft.href ? 'Aktuell skiss' : <><button onClick={()=>setCompare(item)}>Jämför</button><a href={item.href}>Öppna</a></>}
            </div>
          </div>
        </div>;
      })}
    </>}
  </dialog>;
}
