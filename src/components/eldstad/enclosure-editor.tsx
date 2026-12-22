'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { parseArea, placementLabels, visualizationNotice, type Placement, type DesignPreferences } from '@/lib/fireplace-design';
import { draftFromHref } from '@/lib/saved-drafts';
import { studioEvent } from '@/lib/studio-events';
import { calculateGeometry, dimensionLimits, type EnclosureDimensions } from '@/lib/eldstad/geometry';
import { colors, finishes, type EnclosureConfig } from '@/lib/eldstad/configuration';
import { changeSketch, cm, createSketch, describe, inserts, overallSize, sketchHref, type Sketch } from '@/lib/eldstad/studio';
import { Header } from '../guide/navigation';
import { Icon } from '../guide/icons';
import type { Brand } from '@/lib/guide';
import QuoteForm from '../quote-form';
import EnclosureViewer from './enclosure-viewer';
import SketchLibrary from './sketch-library';
import { DetailControl, MeasureControl, ProfileControls, PortalControls, ShelfControls, WoodControls } from './enclosure-modules';

const dimensions = { width:'Bredd', height:'Höjd', depth:'Djup', plinth:'Sockelhöjd' };
const glass = {front:'Fram',left:'Fram + vänster',right:'Fram + höger',both:'Tre sidor'};
const keys = <T extends object>(o:T) => Object.keys(o) as (keyof T)[];
type Props = {brands:Brand[]; initialId:string; initialPreferences:DesignPreferences; initialQuote:boolean};

export default function EnclosureEditor({brands,initialId,initialPreferences,initialQuote}:Props) {
  const [sketch,setSketch] = useState(()=>createSketch(initialId,initialPreferences));
  const [previous,setPrevious] = useState<Sketch>();
  const [note,setNote] = useState('');
  const [areaText,setArea] = useState(initialPreferences.kvm?.replace('.',',') ?? '');
  const [placement,setPlacement] = useState(initialPreferences.placering);
  const [quote,setQuote] = useState(initialQuote);
  const [sent,setSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [mode,setMode] = useState<'examples'|'save'>('save');
  const dialog = useRef<HTMLDialogElement>(null);
  const capture = useRef<(() => string) | null>(null);
  const started = useRef(false);
  const {insert,config} = sketch;
  const data = insert.construction;
  const portal = config.profile === 'portal';
  const geometry = calculateGeometry(data,config);
  const size = overallSize(config);
  const area = parseArea(areaText);
  const invalid = !!areaText.trim() && !area;
  const prefs = {...initialPreferences,placering:placement,kvm:area?.toString()};
  const href = sketchHref(sketch,prefs);
  const draft = useMemo(()=>draftFromHref(href)!,[href]);

  useEffect(()=>{
    // Preserve campaign parameters on the landing page. Share only the normalized sketch.
    const timer=setTimeout(()=>{
      if (!started.current) return;
      const url = new URL(window.location.href);
      const params = new URL(href,url).searchParams;
      for (const key of ['kvm','placering','offert']) url.searchParams.delete(key);
      params.forEach((value,key)=>url.searchParams.set(key,value));
      window.history.replaceState(null,'',url);
    },180);
    return ()=>clearTimeout(timer);
  },[href]);

  function begin() {
    if (!started.current) studioEvent('design_started');
    started.current=true;
  }
  function apply(next:Sketch, message='') {
    if (sketchHref(next,prefs) === href) return;
    begin();
    setPrevious(sketch);
    setSketch(next);
    setNote(message);
  }
  function update(patch:Partial<EnclosureConfig>, nextInsert=insert) {
    const next=changeSketch(sketch,patch,nextInsert);
    apply(next.sketch,next.message);
  }
  function show(which:'save'|'examples') {
    setMode(which);
    dialog.current?.showModal();
  }
  function switchPanel(open:boolean) {
    if (sending) return;
    if (open && !quote) { begin(); studioEvent('quote_opened'); }
    if (!open) setSent(false);
    setQuote(open);
    window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(()=>document.getElementById('studio-title')?.focus({preventScroll:true}));
  }
  return <>
    <Header brands={brands} studio={{onContact:()=>switchPanel(true),onEdit:()=>switchPanel(false)}}/>
    <main id="main" className="sv sv-wrap studio">
      <div className="studio-top">
        <div>
          <p className="sv-kicker">Designstudio</p>
          <h1 className="rubrik" id="studio-title" tabIndex={-1}>{quote?
            (sent?'Förfrågan skickad':<>Be om <em>prisförslag</em></>):<>Designa din <em>eldstad</em></>}</h1>
        </div>
        <div className="studio-toolbar">
          {!quote && <button type="button" onClick={()=>show('examples')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" aria-hidden="true">
              <path d="M12 2 1.5 7.5 12 13l10.5-5.5L12 2ZM2 12l10 5.3L22 12M2 16.5l10 5.3 10-5.3"/>
            </svg>Prova en stil
          </button>}
          {quote && <button type="button" className="studio-back" disabled={sending} onClick={()=>switchPanel(false)}>
            <Icon/>{sent?'Tillbaka till skissen':'Ändra min skiss'}
          </button>}
          <button type="button" onClick={()=>show('save')}>
            <svg width="17" height="19" viewBox="0 0 20 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3h14v18l-7-5-7 5z"/></svg>Spara & dela
          </button>
        </div>
      </div>
      <div className="studio-main">
        <EnclosureViewer sketch={sketch} capture={capture} room={{area,placement}}/>
        <section hidden={quote} className="studio-panel" aria-label="Designval">
          <div className="studio-first">
            <h2>Insats</h2>
            <button type="button" disabled={!previous} onClick={()=>{if(previous)setSketch(previous);setPrevious(undefined);setNote('');}}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12h-2"/></svg>Ångra
            </button>
          </div>
          <fieldset aria-label="Insats">
            <div className="insert-choices">
              {inserts.map(v=><button type="button" key={v.id} aria-pressed={insert.id===v.id} onClick={()=>{if(insert!==v)update({},v);}}>
                <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
                  {v.slug==='liggande'?<rect x="1" y="4" width="26" height="16" rx="2"/>:<rect x="6" y="1" width="16" height="22" rx="2"/>}
                  <path className="studio-flame" d="M13 17c-4-1-3-4-2-6 0 1 1 2 1 2 2-2 2-4 1-6 3 2 3 4 3 5l1-2c2 4 1 6-2 7 1-1 0-3-1-4 0 2-2 2-1 4Z"/>
                </svg>{v.name}
              </button>)}
            </div>
          </fieldset>
          <ProfileControls config={config} onChange={update}/>
          <div className="studio-finish">
            <label>Material<span className="studio-select"><select value={config.finish} onChange={e=>update({finish:e.target.value as EnclosureConfig['finish']})}>
              {keys(finishes).map(k=><option key={k} value={k}>{finishes[k].label}</option>)}
            </select><Icon name="down" size={16}/></span></label>
            <fieldset><legend>Färg <span>{colors[config.color].label}</span></legend>
              <div className="palette">{keys(colors).map(k=><button type="button" key={k} aria-label={colors[k].label}
                aria-pressed={config.color===k} onClick={()=>update({color:k})}>
                <span style={{background:colors[k].hex,color:k==='svart'?'white':'black'}}>{config.color===k&&<Icon name="check" size={18}/>}</span>
              </button>)}</div>
            </fieldset>
          </div>
          {note && <p className="studio-warning" role="status">{note}</p>}
          {geometry.tooSmall && <p role="alert" className="studio-warning">{geometry.warnings.join(' ')}</p>}
          <div className="studio-options">
            <details name="options"><summary>{portal?'Portal och sockel':'Glas, hylla och vedfack'}</summary>
              {portal ? <>
                <p>Portalen har frontglas och integrerad sockel. Välj Rak eller Avtrappad för hylla och vedfack.</p>
                <PortalControls config={config} onChange={update}/>
              </> : <>
                {data.sideGlazing ? <fieldset><legend>Glas sett framifrån</legend>
                  <div className="editor-choices">{keys(glass).map(k=><button type="button" key={k} aria-pressed={config.glazing===k} onClick={()=>update({glazing:k})}>{glass[k]}</button>)}</div>
                </fieldset> : <p>Den stående insatsen har frontglas.</p>}
                <ShelfControls config={config} onChange={update}/>
                <WoodControls config={config} onChange={update} builtIn={data.builtInWoodCompartment}/>
              </>}
            </details>
            <details name="options"><summary>Mått och placering</summary>
              <fieldset><legend>Omramningens mått</legend>
                <p>Höjden mäts från golvet. Hylla och utskjutande delar tillkommer.</p>
                {keys(dimensions).map((name:keyof EnclosureDimensions)=><MeasureControl key={name} id={'dimension-'+name}
                  label={dimensions[name]} unit="cm" value={config[name]} max={dimensionLimits[name].max}
                  min={name==='plinth' ? (portal ? 160 : 0) : Math.max(dimensionLimits[name].min,geometry.requiredMm?.[name]??0)}
                  onChange={value=>update({[name]:value})}/>)}
                {config.profile==='stepped' && <DetailControl name="shoulderInset" config={config} onChange={update}/>}
                <p>Totalt med utstick (B × H × D) {cm(size.width)} × {cm(size.height)} × {cm(size.depth)} cm.</p>
              </fieldset>
              <div className="room-inputs">
                <label>Placering<select value={placement??''} onChange={e=>{begin();setPlacement((e.target.value||undefined) as Placement|undefined);}}>
                  <option value="">Inte bestämd</option>
                  {keys(placementLabels).map(k=><option key={k} value={k}>{placementLabels[k]}</option>)}
                </select></label>
                <label>Rumsyta (m²)<input inputMode="decimal" placeholder="T.ex. 25" value={areaText} aria-invalid={invalid} onChange={e=>{begin();setArea(e.target.value);}}/></label>
              </div>
              {invalid && <p role="alert">Ange 0,01–10 000 m² med högst två decimaler. Ogiltig yta följer inte med.</p>}
              <p>Rummet visas som en kvadrat. Utan egna val visas ett exempel mot vägg i ett rum på 25 m². Vi hjälper dig att bedöma värmebehovet.</p>
              <Link href={'/kollektion/'+insert.slug} target="_blank" className="studio-link">Insatsens produktmått och effekt ↗</Link>
            </details>
          </div>
          <div className="studio-action">
            <button type="button" className="sv-btn" onClick={()=>switchPanel(true)}>Be om prisförslag
              <Icon size={20}/>
            </button>
            <p>En idéskiss räcker. Vi går igenom måtten med dig.</p>
          </div>
        </section>
        <section hidden={!quote} className="studio-panel studio-quote sv-contact" aria-labelledby="studio-title">
          <QuoteForm active={quote} design={draft} description={describe(sketch,prefs)} onSending={setSending} onDelivered={()=>setSent(true)}/>
        </section>
      </div>
      <div className="studio-footer">
        <details><summary>Om idéskissen och måtten <Icon name="down" size={15}/></summary><p>{visualizationNotice} Glas, material och brandskivor visas schematiskt.</p></details>
        <Link href="/om-eldstader" target="_blank">Så fungerar det</Link>
        <Link href="/kontakt" target="_blank">Fråga utan skiss <Icon name="up" size={15}/></Link>
      </div>
      <SketchLibrary mode={mode} dialog={dialog} draft={draft} sketch={sketch} capture={capture}
        openExample={next=>apply(next,'Du provar en färdig stil.')}/>
    </main>
  </>;
}
