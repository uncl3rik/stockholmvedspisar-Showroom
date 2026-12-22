'use client';
import { useEffect, useState } from 'react';
import type { EnclosureConfig } from '@/lib/eldstad/configuration';
import { detailLimits, profileLabels, type DetailDimension } from '@/lib/eldstad/details';

export function MeasureControl({ id, label, value, min, max, onChange, unit = 'mm' }: {
  id:string; label:string; value:number; min:number; max:number; onChange:(value:number)=>void; unit?:'cm'|'mm';
}) {
  const factor = unit === 'cm' ? 10 : 1;
  const format = (n: number) => String(n / factor).replace('.',',');
  const [text, setText] = useState(format(value));
  useEffect(() => setText(String(value / factor).replace('.',',')), [value, factor]);
  const commit = () => {
    const n = Math.round(Number(text.replace(',','.')) * factor);
    const next = text.trim() && Number.isFinite(n) ? Math.min(max,Math.max(min,n)) : value;
    setText(format(next));
    if (next !== value) onChange(next);
  };
  return <div className="dimension-control">
    <label htmlFor={id}>{label} ({unit})</label>
    <div>
      <input type="range" aria-label={label + ' i ' + unit} min={min/factor} max={max/factor}
        step={1/factor} value={value/factor} onChange={e=>onChange(Math.round(e.target.valueAsNumber*factor))}/>
      <input id={id} type="text" inputMode="decimal" value={text} onChange={e=>setText(e.target.value)}
        onBlur={commit} onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.blur();}}/>
    </div>
  </div>;
}
type Props = {config:EnclosureConfig; onChange:(patch:Partial<EnclosureConfig>)=>void};
const detailLabels: Record<DetailDimension,string> = {shoulderInset:'Indrag per sida',shelfExtension:'Utstick åt sidan',shelfProjection:'Djup framför omramningen',shelfThickness:'Hyllans tjocklek',woodWidth:'Öppningens bredd',woodHeight:'Öppningens höjd',woodDivisions:'Mellanplan',lintelHeight:'Överstyckets höjd',portalProjection:'Hur långt ramen sticker ut',upperRecess:'Indrag på överdelen',plinthProjection:'Sockel framför portalen',plinthExtension:'Sockelutstick per sida'};
export function DetailControl({name,config,onChange}:Props & {name:DetailDimension}) {
  return <MeasureControl id={'detail-'+name} label={detailLabels[name]} value={config[name]} {...detailLimits[name]} onChange={value=>onChange({[name]:value})}/>;
}
export function ProfileControls({config,onChange}:Props) {
  return <fieldset><legend>Omramning</legend><div className="profile-choices">
    {(['straight','stepped','portal'] as const).map(profile=><button type="button" key={profile} aria-pressed={config.profile===profile} onClick={()=>onChange({profile})}>
      <svg viewBox="0 0 38 44" aria-hidden="true">
        <path d={profile==='straight'?'M6 2h26v40H6z M11 24h16v12H11z':profile==='stepped'?'M11 2h16v17h6v23H5V19h6z M11 24h16v12H11z':'M7 18V2h24v16M4 37V18h30v19M10 37V24h18v13M2 37h34v5H2z'}/>
      </svg>{profile==='portal'?'Portal':profileLabels[profile]}
    </button>)}
  </div></fieldset>;
}
export function PortalControls({config,onChange}:Props) {
  return <fieldset><legend>Portalens djup och detaljer</legend>
    <p className="control-help">Utstick och indrag räknas från omramningens framsida. Sockelns extra djup mäts från portalen.</p>
    {(['lintelHeight','portalProjection','upperRecess','plinthProjection','plinthExtension'] as const).map(name=><DetailControl key={name} name={name} config={config} onChange={onChange}/>)}
    <p className="control-help module-help">Sockeln har ett schematiskt ventilationsgaller. Gallrets verkliga mått och placering bestäms för vald insats.</p>
  </fieldset>;
}
export function ShelfControls({config,onChange}:Props) {
  return <fieldset><legend>Hylla / bänk</legend><div className="editor-choices">{[false,true].map(shelf=><button type="button" key={String(shelf)} aria-pressed={config.shelf===shelf} onClick={()=>onChange({shelf})}>{shelf?'Lägg till':'Ingen'}</button>)}</div>{config.shelf&&<div className="module-options">
    <p className="control-label">Placering</p><div className="editor-choices">{(['below','above'] as const).map(shelfLevel=><button type="button" key={shelfLevel} aria-pressed={config.shelfLevel===shelfLevel} onClick={()=>onChange({shelfLevel})}>{shelfLevel==='below'?'Under elden':'Över elden'}</button>)}</div>
    <p className="control-label">Förlängning</p><div className="editor-choices">{(['left','both','right'] as const).map(shelfSide=><button type="button" key={shelfSide} aria-pressed={config.shelfSide===shelfSide} onClick={()=>onChange({shelfSide})}>{{left:'Vänster',both:'Båda håll',right:'Höger'}[shelfSide]}</button>)}</div>
    {(['shelfExtension','shelfProjection','shelfThickness'] as const).map(name=><DetailControl key={name} name={name} config={config} onChange={onChange}/>)}
  </div>}</fieldset>;
}
export function WoodControls({config,onChange,builtIn}:Props & {builtIn:boolean}) {
  return <fieldset><legend>Vedfack</legend>{builtIn?<p className="control-help">Insatsen har ett inbyggt vedfack.</p>:<>
    <div className="editor-choices">{(['none','left','right'] as const).map(wood=><button type="button" key={wood} disabled={wood!=='none'&&(config.glazing==='both'||config.glazing===wood)} aria-pressed={config.wood===wood} onClick={()=>onChange({wood})}>{{none:'Inget',left:'Vänster',right:'Höger'}[wood]}</button>)}</div>
    <p className="control-help module-help">Vedfack placeras på en täckt sida. Sidoglas på samma sida tar bort vedfacket.</p>
    {config.wood!=='none'&&<div className="module-options">{(['woodWidth','woodHeight'] as const).map(name=><DetailControl key={name} name={name} config={config} onChange={onChange}/>)}<p className="control-label">Indelning</p><div className="editor-choices">{[0,1,2,3].map(woodDivisions=><button type="button" key={woodDivisions} aria-pressed={config.woodDivisions===woodDivisions} onClick={()=>onChange({woodDivisions})}>{woodDivisions+1} fack</button>)}</div></div>}
  </>}</fieldset>;
}
