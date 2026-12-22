'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Gallery } from './gallery';
import { Icon } from './icons';
import type { Room } from '@/lib/guide';

export type RoomEntry={slug:string;model:string;scene:Room};

export function Rooms({entries,preview=false}:{entries:RoomEntry[];preview?:boolean}){
  const [theme,choose]=useState('Alla rum');
  const themes=['Alla rum',...new Set(entries.map(a=>a.scene.theme))];
  const shown=theme==='Alla rum'?entries:entries.filter(a=>a.scene.theme===theme);
  return <>
    {!preview&&<div className="sv-room-filter" role="group" aria-label="Välj miljö">
      {themes.map(t=><button type="button" key={t} aria-pressed={t===theme} onClick={()=>choose(t)}>{t}</button>)}
      <span role="status">{shown.length} rum</span>
    </div>}
    <div className={'sv-rooms'+(preview?' preview':'')}>
      {shown.map(({slug,model,scene},i)=>{
        const href='/eldstader/'+slug;
        const Title=preview?'h3':'h2';
        return <article key={slug}>
          <Gallery scene={scene} title={model} modelHref={href} priority={!preview&&i===0} compact={preview||i>0}/>
          <div className="sv-room-text">
            {!preview&&<span className="sv-kicker">{scene.theme}</span>}
            <Title>{scene.title}</Title>
            {!preview&&<p>{scene.copy}</p>}
            <Link href={href} className="sv-link">Liknande modell · {model}<Icon/></Link>
          </div>
        </article>;
      })}
    </div>
  </>;
}
