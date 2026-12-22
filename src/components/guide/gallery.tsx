'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Icon } from './icons';
import type { Photo, Room } from '@/lib/guide';

type Slide = Photo & {kind:'original'|'scene'|'sketch'};
const labels={original:'Produktbild',scene:'Illustration',sketch:'Typskiss'};
const notes={
  original:'Produktbild från Norrtelje Eldstäder.',
  scene:'Kaminen i bilden är en illustration. Modellens utseende kan skilja sig.',
  sketch:'Skissen visar yttermått i millimeter. Form, glas och detaljer kan skilja sig från modellen.'
};
type GalleryProps = {
  title:string;
  scene?:Room;
  sketch?:string;
  photos?:Photo[];
  source?:string;
  modelHref?:string;
  priority?:boolean;
  compact?:boolean;
};

export function Gallery({title,scene,sketch,photos=[],source,modelHref,priority=false,compact=false}:GalleryProps){
  const dialog=useRef<HTMLDialogElement>(null);
  const slides:Slide[]=photos.map(p=>({...p,alt:title+' · '+p.alt,kind:'original'}));
  if(scene)slides.push({src:scene.src,alt:'Illustration. '+scene.alt,kind:'scene'});
  if(sketch)slides.push({src:sketch,alt:'Typskiss med yttermått för '+title,kind:'sketch'});
  const [index,select]=useState(0);
  const [zoom,setZoom]=useState(false);
  const current=slides[index];
  if(!current)return null;
  const {alt,kind}=current;
  const count=slides.length;
  const cycle=(step:number)=>select(i=>(i+step+count)%count);
  const note=notes[kind];
  const badge=<span className="sv-image-label">{labels[kind]}</span>;
  return <div className="sv-gallery">
    <button className={'sv-picture varm belyst '+kind} type="button" aria-label={'Förstora bild. '+alt}
      onClick={()=>{setZoom(true);dialog.current?.showModal()}}>
      <Image src={current.src} alt={alt} fill unoptimized={!compact} priority={priority}
        sizes={compact?'(max-width: 780px) 88vw, (max-width: 1020px) 44vw, (max-width: 1600px) 29vw, 460px':undefined}/>
      {badge}
      <span className="sv-enlarge">
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>
        </svg>
      </span>
    </button>
    {count>1&&<div className="sv-thumbs" role="group" aria-label="Välj bild">
      {slides.map((slide,i)=><button type="button" key={slide.src} aria-pressed={i===index}
        aria-label={'Visa '+(slide.kind==='original'?slide.alt:labels[slide.kind].toLowerCase())} className={slide.kind} onClick={()=>select(i)}>
        <Image src={slide.src} alt="" fill sizes="70px"/>
        {slide.kind!=='original'&&<span>{labels[slide.kind]}</span>}
      </button>)}
    </div>}
    {source&&<div className="sv-caption">
      <span aria-live="polite">{note}</span>
      <a href={source}>Se originalbilder hos {photos.length?'återförsäljaren':'tillverkaren'} <Icon name="up" size={14}/></a>
    </div>}
    <dialog ref={dialog} className="sv-lightbox" aria-label={'Bildvisning · '+title} onClose={()=>setZoom(false)}
      onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}
      onKeyDown={event=>{
        if(event.key==='ArrowRight')cycle(1);
        if(event.key==='ArrowLeft')cycle(-1);
      }}>
      <div className="sv-zoom-tools">
        {badge}
        {count>1&&<div>
          <button type="button" aria-label="Föregående bild" onClick={()=>cycle(-1)}>←</button>
          <span aria-live="polite">{index+1} / {count}</span>
          <button type="button" aria-label="Nästa bild" onClick={()=>cycle(1)}>→</button>
        </div>}
        <button type="button" aria-label="Stäng bild" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      </div>
      <div className={'sv-zoom-image '+kind}>
        {zoom&&<Image src={current.src} alt={alt} fill unoptimized loading="eager"/>}
      </div>
      <div className="sv-zoom-foot">
        <p><strong>{kind==='scene'?scene?.title:alt}</strong><br/>{note}</p>
        {modelHref&&<Link href={modelHref} onClick={()=>dialog.current?.close()}>Jämför med {title} <Icon/></Link>}
      </div>
    </dialog>
  </div>;
}
