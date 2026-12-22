import type { Product } from './guide';

export type Measured = Product & {width:number; depth:number};
export function measured(p:Product):p is Measured {
  return p.status==='listed'&&!p.review&&!!p.width&&!!p.depth;
}

// Use declared groups, never assume that similar product codes are interchangeable.
export const insert520=['jotul-i-520-f','jotul-i-520-fl','jotul-i-520-fr','jotul-i-520-frl'];
const series=[
  insert520,
  ['jotul-i-620-f','jotul-i-620-fl','jotul-i-620-fr','jotul-i-620-frl'],
  ['jotul-c-400-harmony','jotul-c-400-panorama'],
  ['jotul-i-400-harmony','jotul-i-400-panorama'],
  ['scan-5103-fl','scan-5103-fr'],
  ['scan-5107-fl','scan-5107-fr'],
  ['contura-810-style','contura-856-style','contura-810g-style','contura-856g-style'],
  ['contura-510-style','contura-556-style','contura-510g-style','contura-556g-style'],
  ['contura-i41a','contura-i41aa','contura-i41an'],
  ['contura-i51a','contura-i51aa','contura-i51an'],
];
const distance=(a:Measured,b:Measured)=>Math.abs(a.width-b.width)+Math.abs(a.depth-b.depth);
const differentGlass=(a:Measured,b:Measured)=>!!a.glazing&&!!b.glazing&&a.glazing!==b.glazing;

export function variants(current:Measured,products:Product[]){
  const group=series.find(g=>g.includes(current.slug));
  const candidates=products.filter(measured).filter(p=>p.brandId===current.brandId&&
    p.category===current.category&&p.slug!==current.slug);
  if(group)return candidates.filter(p=>group.includes(p.slug)).sort((a,b)=>group.indexOf(a.slug)-group.indexOf(b.slug));

  // Also surface alternatives hidden by the distance calculation, including
  // models with different doors, colours or connections on the same base.
  const family=candidates.filter(p=>p.model===current.model);
  const same=candidates.filter(p=>p.model!==current.model&&distance(current,p)===0)
    .sort((a,b)=>Number(b.height===current.height)-Number(a.height===current.height)
      ||Number(b.price===current.price)-Number(a.price===current.price)
      ||Number(differentGlass(current,b))-Number(differentGlass(current,a)));
  return [...family,...same.slice(0,Math.max(0,3-family.length))];
}

// Compare the nearest other footprint, then prioritise a price or size gain.
export function alternatives(current:Measured,products:Product[],exclude:Product[]=[]){
  const sorted=products.filter(measured).filter(p=>p.category===current.category&&distance(current,p)>0&&
    !exclude.some(x=>x.slug===p.slug))
    .sort((a,b)=>distance(current,a)-distance(current,b)||Number(a.brand===current.brand)-Number(b.brand===current.brand)
      ||(a.price??Infinity)-(b.price??Infinity));
  const first=sorted[0];
  if(!first)return [];
  const rest=sorted.filter(p=>distance(first,p)>0);
  const cheaper=(p:Measured)=>current.price!=null&&p.price!=null&&p.price<current.price;
  const second=(!cheaper(first)&&rest.find(cheaper))||
    (first.depth>=current.depth&&rest.find(p=>p.depth<current.depth))||
    (first.width>=current.width&&rest.find(p=>p.width<current.width))||rest[0];
  return second?[first,second]:[first];
}

const mm=(n:number)=>Math.abs(n).toLocaleString('sv-SE')+' mm';
const money=(n:number)=>Math.abs(n).toLocaleString('sv-SE')+' kr';
export function difference(a:Measured,b:Measured){
  const w=a.width-b.width,d=a.depth-b.depth;
  const width=w?mm(w)+' '+(w>0?'bredare':'smalare'):'lika bred';
  const depth=d?mm(d)+' '+(d>0?'djupare':'grundare'):'lika djup';
  return a.brand+' '+a.name+' är '+width+' och '+depth+' jämfört med '+b.brand+' '+b.name+'.';
}

export function priceDifference(option:Measured,current:Measured){
  if(option.price==null||current.price==null)return null;
  const diff=option.price-current.price;
  return diff===0?'Samma frånpris':money(diff)+(diff>0?' högre frånpris':' lägre frånpris');
}

export function median(prices:number[]){
  const sorted=prices.slice().sort((a,b)=>a-b);
  const n=sorted.length;
  return n?(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2:null;
}

export function priceContext(current:Measured,products:Product[]){
  const sample=products.filter(measured).filter(x=>x.category===current.category&&x.price!=null);
  const prices=sample.map(p=>p.price!);
  const middle=median(prices);
  if(current.price==null||middle===null||prices.length<2)return null;
  const low=Math.min(...prices),high=Math.max(...prices);
  if(high===low)return null;
  const delta=current.price-middle;
  return {low,high,middle,count:sample.length,
    label:delta===0?'Samma som medianpriset':money(delta)+(delta<0?' under':' över')+' medianpriset'};
}
