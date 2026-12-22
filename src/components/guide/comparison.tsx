import Link from 'next/link';
import { difference, priceContext, priceDifference, type Measured } from '@/lib/comparison';
import { available } from '@/lib/guide-data';
import { measure, power, price } from '@/lib/guide';
import { Icon } from './icons';
import { Save } from './save';

const kr=(value:number)=>measure(value,'kr');
const title=(p:Measured)=>p.brand+' '+p.name;
const href=(p:Measured)=>'/eldstader/'+p.slug;

export function PriceContext({current}:{current:Measured}){
  const stats=priceContext(current,available);
  if(!stats||!current.price)return null;
  const {low,high,middle,label,count}=stats;
  const position=(n:number)=>((n-low)/(high-low)*100)+'%';
  return <aside className="sv-price-context" aria-label="Prisjämförelse">
    <strong>{label}</strong>
    <div aria-hidden="true" className="sv-price-track">
      <span style={{left:position(middle)}}/><b style={{left:position(current.price)}}/>
    </div>
    <div className="sv-price-range"><span>Från {kr(low)}</span><span>Upp till {kr(high)}</span></div>
    <p>Medianen är {kr(middle)} bland {count} prissatta utföranden i kategorin {current.category.toLocaleLowerCase('sv-SE')}. <Link href="/om-katalogen#priser">Så räknar vi</Link></p>
  </aside>;
}

// A short explanation of the actual difference, in the direction of the linked model.
function changes(option:Measured,current:Measured){
  const equalBase=current.width===option.width&&current.depth===option.depth;
  const diffs:string[]=[];
  function change(by:number,more:string,less:string){
    if(by)diffs.push(measure(Math.abs(by))+' '+(by>0?more:less));
  }
  change(option.width-current.width,'bredare','smalare');
  change(option.depth-current.depth,'djupare','grundare');
  if(equalBase)diffs.push('Samma bredd och djup');
  if(current.height&&option.height)change(option.height-current.height,'högre','lägre');
  return diffs.join(' · ');
}

export function ChoiceList({items,current,heading}:{items:Measured[];current:Measured;heading:string}){
  if(!items.length)return null;
  const first=items[0];
  const sameBase=current.width===first.width&&current.depth===first.depth;
  return <section className="sv-comparison">
    <h2>{heading}</h2>
    <p>{sameBase?<>{title(current)} och {title(first)} har samma bredd och djup.
      {differentFeature(current,first)}</>:difference(first,current)}</p>
    <p className="sv-comparison-base">Alla skillnader i listan avser <strong>{title(current)}</strong>.</p>
    <ul>{items.map(option=>{
      const delta=priceDifference(option,current);
      const features=[option.glazing,option.door,option.finish].filter(Boolean).join(' · ');
      return <li key={option.slug}>
        <div>
          <Link href={href(option)}>{title(option)} <Icon size={16}/></Link>
          {features&&<span>{features}</span>}
        </div>
        <div>
          <strong>{measure(option.width,'')} × {measure(option.depth)} · {power(option)}</strong>
          <span>{changes(option,current)}</span>
        </div>
        <div>
          <strong>{option.price?price(option):'Pris saknas'}</strong>
          {delta&&<span>{delta}</span>}
        </div>
        <Save slug={option.slug} name={title(option)}/>
      </li>;
    })}</ul>
  </section>;
}

function differentFeature(a:Measured,b:Measured){
  if(a.glazing&&b.glazing&&a.glazing!==b.glazing)
    return ' Glaset skiljer dem åt. För '+a.name+' anges ”'+a.glazing+'” och för '+b.name+' ”'+b.glazing+'”.';
  if(a.door&&b.door&&a.door!==b.door)
    return ' '+a.name+' har '+a.door.toLowerCase()+' och '+b.name+' har '+b.door.toLowerCase()+'.';
  if(a.finish&&b.finish&&a.finish!==b.finish)
    return ' För '+a.name+' anges utförandet ”'+a.finish+'” och för '+b.name+' ”'+b.finish+'”.';
  if(a.price&&b.price&&a.price!==b.price)return ' Frånpriserna skiljer sig med '+kr(Math.abs(a.price-b.price))+'.';
  return '';
}

// Schematic plan. The lower edge is the front. Only documented glass positions
// are highlighted, and the same information is always present in the text.
function GlassPlan({glass}:{glass:string}){
  const left=glass==='Front och vänster sida'||glass==='Front och båda sidor';
  const right=glass==='Front och höger sida'||glass==='Front och båda sidor';
  return <svg viewBox="0 0 100 74" aria-hidden="true" fill="none" strokeLinecap="round">
    <rect x="10" y="6" width="80" height="52" rx="4" fill="var(--bg)" stroke="var(--sub)" strokeWidth="2"/>
    <g stroke="var(--accent)" strokeWidth="6">
      <path d="M17 58H83"/>
      {left&&<path d="M10 15V51"/>}
      {right&&<path d="M90 15V51"/>}
    </g>
    <path d="M46 35c0-5 5-6 4-13 9 8 11 19 1 20-7 0-11-6-8-12z" fill="var(--accent)"/>
  </svg>;
}

export function GlassSeries({models,current}:{models:Measured[];current?:Measured}){
  return <figure className="sv-glass-series">
    <figcaption>Sett uppifrån. Fronten är nedåt och den tjocka linjen visar glaset.</figcaption>
    <div>{models.map(p=>{
      const content=<>
        <GlassPlan glass={p.glazing!}/>
        <strong>{p.name}</strong>
        <span>{p.glazing}</span>
        <span>{measure(p.width)} bred</span>
        <b>{p.price?price(p):'Pris saknas'}</b>
      </>;
      return p.slug===current?.slug?<div key={p.slug} aria-current="page">{content}<small>Vald modell</small></div>:
        <Link key={p.slug} href={href(p)}>{content}<small>Se modell <Icon size={14}/></small></Link>;
    })}</div>
  </figure>;
}
