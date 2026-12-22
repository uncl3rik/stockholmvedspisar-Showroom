'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

const options=[
  ['auto','Följ solen i Stockholm'],['dag','Dag'],['skymning','Skymning'],['kvall','Kväll'],['natt','Natt']
];

export function LightPicker({open,toggle}:{open:boolean;toggle:()=>void}){
  const [mode,setMode]=useState('auto');
  const [active,setActive]=useState('');
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const root=document.documentElement;
    const sync=()=>{
      setMode(root.dataset.ljusval||'auto');
      setActive(options.find(([id])=>id===root.dataset.ljus)?.[1]||'Ljus');
    };
    sync();
    const observer=new MutationObserver(sync);
    observer.observe(root,{attributes:true,attributeFilter:['data-ljus','data-ljusval']});
    return ()=>observer.disconnect();
  },[]);
  return <div className="sv-light">
    <button type="button" ref={trigger} className="sv-light-button" aria-expanded={open}
      aria-label={'Välj ljusläge · '+(active||'Stockholmsljus')} onClick={toggle}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="sv-sunset" d="M2 17h20M6 21h12M6 13a6 6 0 1 1 12 0M12 2v2M4.2 5.2l1.5 1.5M19.8 5.2l-1.5 1.5M2 12h1m18 0h1"/>
        <path className="sv-moon" d="M20.5 14.6A9 9 0 0 1 9.4 3.5a9 9 0 1 0 11.1 11.1ZM17 3v6m-3-3h6"/>
      </svg>
      <span>{active||'Ljus'}</span><Icon name="down" size={14}/>
    </button>
    {open&&<div className="sv-dropdown sv-light-options" role="group" aria-label="Ljusläge"
      onKeyDown={e=>{if(e.key==='Escape')trigger.current?.focus()}}>
      {options.map(([id,label])=><button type="button" key={id} aria-pressed={id===mode} onClick={()=>{
        window.dispatchEvent(new CustomEvent('sv:ljus',{detail:id}));
        toggle(); trigger.current?.focus();
      }}>
        <span className={'sv-light-dot '+id} aria-hidden="true"/>{label}
        {id===mode&&<span aria-hidden="true">✓</span>}
      </button>)}
    </div>}
  </div>;
}
