export const types = [
  {id:'braskaminer', label:'Braskaminer', categories:['Braskamin']},
  {id:'vedspisar', label:'Vedspisar', categories:['Vedspis']},
  {id:'insatser', label:'Insatser & kassetter', categories:['Kassett och insats','Spiskassett','Insats']},
  {id:'murspisar', label:'Murspisar', categories:['Murspis','Eldstad och murspis','Värmelagrande kamin']},
  {id:'taljstenskaminer', label:'Täljstenskaminer', categories:['Täljstenskamin']},
  {id:'gjutjarnskaminer', label:'Gjutjärnskaminer', categories:['Gjutjärnskamin']},
];
export const articles = [
  {slug:'smala-braskaminer', type:'braskaminer', title:'Smala braskaminer upp till 45 cm', summary:'Se hur många modeller som också är högst 40 cm djupa och jämför yttermåtten.'},
  {slug:'vedspisar-med-ugn',type:'vedspisar',title:'Vedspis med ugn – vilken passar i köket?', summary:'Se hur stora formar som får plats i fem vedspisar från Josef Davidssons.'},
  {slug:'spiskassett-oppen-spis',type:'insatser',title:'Vilken spiskassett passar i min öppna spis?',summary:'Mät öppningen och jämför sju kassetter. Se hur ramen, luftspalten och rökkanalen påverkar ditt val.'},
  {slug:'hur-manga-kw-kamin',type:'braskaminer',title:'Hur många kW behöver min kamin?',summary:'Uppskatta värmebehovet utifrån yta och isolering. Jämför effekt och frånpris för sex kaminer.'},
  {slug:'braskamin-pris',type:'braskaminer',title:'Vad kostar en braskamin?',summary:'Se medianpriset i katalogen och vilka modeller som ryms inom 20 000 kr.'},
  {slug:'smalspis-30-cm',type:'vedspisar',title:'Smalspis 30 cm – Viking 30 eller JD 320?',summary:'Samma yttermått, olika luckor och handtag. Jämför fyra utföranden från Josef Davidssons.'},
  {slug:'kamin-utan-skorsten',type:'braskaminer',title:'Kamin utan befintlig skorsten – vad krävs?',summary:'Jämför skorsten genom taket och längs fasaden. Se vad kamin och skorsten kan kosta och vilka delar som behöver ingå i offerten.'},
  {slug:'gammal-skorsten-ny-kamin',type:'braskaminer',title:'Kan jag använda min gamla skorsten till en ny kamin?',summary:'Se vad sotaren behöver kontrollera, hur du jämför rökkanalens mått och vad insatsrör eller glidgjutning kan kosta.'},
  {slug:'jotul-i-520',type:'insatser',title:'Jøtul I 520 – F, FL, FR eller FRL?',summary:'Se var glaset sitter på de fyra insatserna och jämför bredd, djup och frånpris.'},
  {slug:'taljstenskamin-eller-braskamin',type:'taljstenskaminer',title:'Täljstenskamin eller vanlig braskamin?',summary:'Jämför pris och vikt i sex modellpar och se hur mycket värme täljsten kan lagra.'},
  {slug:'contura-810-eller-856',type:'braskaminer',title:'Contura 810 eller 856 – vad är skillnaden?',summary:'Jämför pris, sidoglas och avstånd till brännbar vägg för Contura 810 Style och 856 Style.'},
  {slug:'bygglov-anmalan-kamin',type:'braskaminer',title:'Bygglov, anmälan och avgifter för kamin',summary:'Behöver du bygglov för en kamin? Sök bland 41 kommuner, jämför avgifter och se vilka handlingar du behöver för att anmäla en eldstad.'},
];
export type Brand = {id:string; name:string; count:number};
export type Photo={src:string;alt:string};
export type Room=Photo & {position:number;title:string;theme:string;copy:string};
export type Product = {
  slug:string; brandId:string; brand:string; name:string; model:string; category:string;
  status:string; sku:string|null; price:number|null; width:number|null; height:number|null;
  depth:number|null; power:number|null; heightRange:string|null; powerRange:string|null; nominal:boolean;
  weight:string|null; efficiency:string|null; logs:string|null; outlet:string|null; oven:string[]|null;
  review:boolean; date:string; source:string; retailer:boolean; documents:string[];
  image?:string; photos?:Photo[]; scene?:Room; sketch?:string; priceSource?:string; sheet?:string;
  glazing?:string; finish?:string; door?:string; detailSource?:string; efficiencyLimit?:string;
};
export function normalize(value:string){
  return value.toLowerCase().replaceAll('ø','o').normalize('NFKD').replace(/[^a-z0-9]/g,'');
}
export function matches(p:Product, q:string) {
  const type = types.find(t=>t.categories.includes(p.category));
  const brand=p.brandId==='kratki'?'Kratki Pro':p.brand;
  const terms = [brand,p.name,p.category,type?.label||'',p.sku||'',p.brand+p.name,
    p.glazing||'',p.door||'',p.finish||''];
  if(p.oven)terms.push('ugn');
  if(type?.id==='insatser')terms.push('kamininsatser','spisinsatser');
  if(p.glazing&&['Tre sidor','Front och vänster sida','Front och höger sida','Front och båda sidor'].includes(p.glazing))terms.push('sidoglas');
  const normalized=terms.map(normalize);
  // Keep the model prefix tied to its number (I 520 and F 520 are different products).
  const words=q.trim().replace(/\b([ifc])\s+(?=\d)/gi,'$1').split(/\s+/).map(normalize).filter(Boolean);
  if(words.length===0&&q.trim())return false;
  return words.every(word => (word==='med'&&words.length>1)||normalized.some(term=>term.includes(word)));
}
const decimal = new Intl.NumberFormat('sv-SE', {maximumFractionDigits: 8});
const kilowatts = new Intl.NumberFormat('sv-SE', {minimumFractionDigits: 1, maximumFractionDigits: 8});
export function measure(n:string|number|null, unit='mm'){
  if(n==null)return '–';
  const raw=String(n).trim();
  const format=unit==='kW'?kilowatts:decimal;
  const value=/^\d+(?:[.,]\d+)?$/.test(raw)?format.format(Number(raw.replace(',','.'))):raw;
  return unit?value+' '+unit:value;
}
export function power(p:Pick<Product,'powerRange'|'power'>){return p.powerRange || measure(p.power,'kW')}
export function price(p:Pick<Product,'price'>){return p.price ? 'Från '+p.price.toLocaleString('sv-SE')+' kr' : '–'}
export function status(p:Pick<Product,'status'>){
  return p.status==='unknown'?'Status obekräftad':p.status==='discontinued'?'Utgången':'Listad';
}
export const indexable = (p:Product)=>p.status==='listed' && !p.review && !!p.width && !!(p.depth||p.height);
export type Query = Record<string,string|string[]|undefined>;
export function filters(query: Query){
  const read=(key:string)=>typeof query[key]==='string'?query[key].trim().slice(0,100):'';
  return {q:read('q'),typ:read('typ'),marke:read('marke'),bredd:read('bredd'),djup:read('djup'),pris:read('pris'),sort:read('sort'),status:read('status')};
}
export function search(products:Product[],f:ReturnType<typeof filters>){
  const type = types.find(t=>t.id===f.typ);
  const items = products.filter(p=>
    (f.status!=='matt'||(indexable(p)&&p.depth)) &&
    (f.status==='arkiv'?p.status==='discontinued':f.status==='listade'?p.status==='listed':p.status!=='discontinued') &&
    (!f.marke||p.brandId===f.marke) && (!type||type.categories.includes(p.category)) &&
    (!Number(f.bredd)||(p.width!==null && p.width<=Number(f.bredd))) &&
    (!Number(f.djup)||(p.depth!==null && p.depth<=Number(f.djup))) &&
    (!Number(f.pris)||(p.price!==null && p.price<=Number(f.pris))) && (!f.q||matches(p,f.q))
  );
  if (f.sort==='pris'||f.sort==='bredd'||f.sort==='djup'){
    const key = f.sort==='pris'?'price':f.sort==='djup'?'depth':'width';
    items.sort((a,b)=>(a[key]??Infinity)-(b[key]??Infinity));
  }
  return items;
}
