import Link from 'next/link';
import { indexable, measure, type Product } from '@/lib/guide';

// Represent the bounding rectangles to one common scale. Never infer clearances or shapes.
export function Footprints({items,current,front=false}:{items:Product[];current?:string;front?:boolean}){
  const dimension=front?'height':'depth';
  const models=items.filter(p=>indexable(p)&&p.width&&p[dimension]);
  if(models.length<2)return null;
  const scale=Math.max(...models.flatMap(p=>[p.width!,p[dimension]!]));
  return <figure className="sv-plans">
    <figcaption>Bredd × {front?'höjd':'djup'} i mm <span>{front?'Framifrån':'Sett uppifrån'}, samma skala</span></figcaption>
    <div>{models.map(p=>{
      const content=<>
        <svg viewBox={'0 0 '+scale+' '+scale} aria-hidden="true">
          <rect x={(scale-p.width!)/2} y={front?scale-p.height!:0} width={p.width!} height={p[dimension]!} rx={scale*.025}/>
        </svg>
        <strong>{measure(p.width,'')} × {measure(p[dimension],'')}</strong>
        <span>{p.brand} {p.name}</span>
      </>;
      return current===p.slug?<div key={p.slug}>{content}</div>:<Link key={p.slug} href={'/eldstader/'+p.slug}>{content}</Link>;
    })}</div>
    <p>Rektanglarna visar yttermått. Säkerhetsavstånd tillkommer.</p>
  </figure>;
}
