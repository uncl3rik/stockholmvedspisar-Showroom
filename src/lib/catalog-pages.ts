import { notFound, permanentRedirect } from 'next/navigation';
import { filters, search, types, type Query } from './guide';
import { brands, products, searchableBrands } from './guide-data';

export const pageSize = 24;
export type Scope = {brandId?:string; typeId?:string};

const descriptions:Record<string,string> = {
  braskaminer:'En smal kamin kan ändå sticka långt ut i rummet. Jämför både bredd och djup, se frånpriser och följ länken till varje tillverkares underlag.',
  vedspisar:'Jämför smalspisar och vedspisar för köket. Granska yttermått, ugnens innermått och hur valet av rökanslutning påverkar djupet.',
  insatser:'Jämför kamininsatser och spiskassetter efter bredd, höjd och effekt. Öppna en modell för att hitta produktblad och måttritningar där de finns.',
  murspisar:'Jämför murspisar och värmelagrande eldstäder. Se hur höjd, bredd och djup varierar och kontrollera vikten på modellsidan.',
  taljstenskaminer:'Jämför täljstenskaminer efter storlek och frånpris. Öppna modellerna för att se vikt och verkningsgrad när tillverkaren anger dem.',
  gjutjarnskaminer:'Här finns modeller som källorna har klassat som gjutjärnskaminer. Fler kaminer i gjutjärn kan finnas bland braskaminerna.',
};
const brandDescriptions:Record<string,string> = {
  jotul:'Jämför Jøtuls braskaminer, spiskassetter och insatser. På modellsidan hittar du nominell effekt, vedlängd och länkar till dokument. Äldre modeller finns i arkivet.',
  kratki:'Jämför Kratki Pro från Norrtelje Eldstäders urval. Öppna modellerna för bilder och angiven effekt. Mått utan enhet utelämnas och aktuell försäljningsstatus behöver bekräftas.',
  rais:'Här hittar du modellnamn och dokument för RAIS. Måtten är under granskning eftersom flera uppgifter saknar enhet.',
  westbo:'Här hittar du modellnamn och produktblad för Westbo. Vi utelämnar mått där ordningsföljden eller värdena skiljer sig mellan källorna.',
  'josef-davidssons':'Jämför vedspisar och kaminer från Josef Davidssons. Topp- och bakanslutning visas separat så att du kan skilja utföranden med olika djup åt.',
};

export function catalogPage(query:Query, scope:Scope={}){
  const brand=brands.find(b=>b.id===scope.brandId);
  const type=types.find(t=>t.id===scope.typeId);
  if((scope.brandId&&!brand)||(scope.typeId&&!type))notFound();
  const base=brand?'/varumarken/'+brand.id:type?'/typ/'+type.id:'/eldstader';
  const f=filters(query);
  if(brand)f.marke=brand.id;
  if(type)f.typ=type.id;
  if(Object.keys({...f,sida:''}).some(k=>Array.isArray(query[k])) ||
     (f.typ&&!types.some(t=>t.id===f.typ)) || (f.marke&&!brands.some(b=>b.id===f.marke)) ||
     (f.status&&!['listade','arkiv','matt'].includes(f.status)) ||
     (f.sort&&!['pris','bredd','djup'].includes(f.sort)) ||
     [f.bredd,f.djup,f.pris].some(n=>n&&!/^[1-9]\d{0,7}$/.test(n)))notFound();

  function url(changes:Query={}){
    const params=new URLSearchParams();
    for(const [key,value] of Object.entries({...f,...changes})){
      if(!value||typeof value!=='string'||(brand&&key==='marke')||(type&&key==='typ'))continue;
      if(key==='sida'&&value==='1')continue;
      params.set(key,value);
    }
    return base+(params.size?'?'+params:'');
  }

  const raw=query.sida;
  if(raw!==undefined&&(typeof raw!=='string'||!(/^[1-9]\d*$/.test(raw))))notFound();
  const page=Number(raw||1);
  const items=search(products,f);
  const pages=Math.max(1,Math.ceil(items.length/pageSize));
  if(page>pages)notFound();

  // Keep old category links and native GET submissions on a single URL.
  const path=url({sida:String(page)});
  const keys=Object.keys(query);
  const known=keys.every(k=>Object.hasOwn(f,k)||k==='sida');
  if(known){
    if(!type&&!brand&&(f.typ||f.marke)){
      const params=new URLSearchParams(path.split('?')[1]);
      params.delete(f.marke?'marke':'typ');
      permanentRedirect((f.marke?'/varumarken/'+f.marke:'/typ/'+f.typ)+(params.size?'?'+params:''));
    }
    if(keys.some(k=>!query[k])||(page===1&&raw)||(brand&&query.marke)||(type&&query.typ))permanentRedirect(path);
  }

  const filtered=path!==base+(page===1?'':'?sida='+page);
  const title=brand?.name||type?.label||'Alla eldstäder';
  const suffix=page>1?' – sida '+page:'';
  const kind=brand&&types.filter(t=>items.some(p=>t.categories.includes(p.category))).slice(0,2).map(t=>t.label.toLocaleLowerCase('sv-SE')).join(' och ');
  const lead=brand?(brandDescriptions[brand.id]||'Här finns '+items.length+' utföranden från '+brand.name+'. Jämför mått, effekt och tillgängliga frånpriser.'):
    type?descriptions[type.id]:'Jämför mått, effekt och priser. Tryck på hjärtat för att jämföra dina favoriter under Sparade.';
  const metadata={
    title:(brand?brand.name+' – '+(kind||'eldstäder'):title+' – mått, effekt och priser')+suffix,
    description:(page>1?'Sida '+page+' av '+pages+'. ':'')+lead,
    alternates:filtered?undefined:{canonical:path},
    robots:{index:!filtered&&(!brand||searchableBrands.includes(brand)),follow:true}
  };
  return {base,url,f,brand,type,title,suffix,lead,metadata,filtered,items,page,pages};
}
