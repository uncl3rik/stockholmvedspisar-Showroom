import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { PGlite } from '@electric-sql/pglite';
import { extract } from './catalog/extract.mjs';
import { dataset, dimensions } from './catalog/normalize.mjs';
import { ingest, overview } from './catalog/database.mjs';
import { publicMedia } from './catalog/media.mjs';
import { readFile } from 'node:fs/promises';
import { inspiration } from '../src/lib/inspiration.ts';
import selection from '../catalog/media.json' with {type:'json'};

test('mått kräver uttryckliga enheter och normaliseras utan avrundning till heltal', () => {
  assert.deepEqual(dimensions('52.8 × 103,9 × 42,2 cm'), [528,1039,422]);
  assert.deepEqual(dimensions('495 x 1066 x 440 mm'), [495,1066,440]);
  for (const value of ['51.8 x 126.1 x 52.2', '-', '52 x 42 cm', '1x2x3 tum']) {
    assert.deepEqual(dimensions(value), [null,null,null]);
  }
});

test('Contura hämtar pris i SEK och tekniska värden utan annonstext', () => {
  const url = 'https://www.contura.eu/sv-se/kamin/braskamin/contura-test';
  const p = {'@type':'Product', brand:{name:'Contura'}, url, name:'Test', description:'Text',
    width:{unitText:'mm',value:400}, additionalProperty:[{name:'Effekt',value:'5 kW'}],
    offers:[{priceCurrency:'EUR',price:89,url},{priceCurrency:'SEK',price:'900',url}]};
  const html = '<script type="application/ld+json">'+JSON.stringify(p)+'</script>';
  const result = extract('contura',url,html,'2026-01-02');
  assert.deepEqual(result.specs,{Effekt:'5 kW',width:'400 mm'});
  assert.deepEqual(result.offers,[{url,sek:900}]);
  assert.equal(result.description,undefined);
  assert.throws(()=>extract('contura',url+'-other',html,'2026-01-02'));
});

test('Jøtul kräver uttrycklig arkivmarkering eller giltig produktsida', () => {
  const url='https://www.jotul.com/se/produkter/braskaminer/jotul-f-test-b123';
  const h='<link rel="canonical" href="'+url+'"><h1>JØTUL F TEST</h1>';
  const parse=html=>extract('jotul',url,html,'2026-01-02');
  assert.throws(()=>parse(h));
  assert.equal(parse('<title>Test (Produkt utgått)</title>'+h).status,'discontinued');
  const p={'@type':'Product',name:'JØTUL F TEST',brand:{name:'Jøtul'},sku:'B123',url};
  const result=parse(h+'<script type="application/ld+json">'+JSON.stringify(p)+'</script>'+
    '<dt>Bredd (mm)</dt><dd>455</dd><a href="https://documents.jotulgroup.com/test.pdf">Manual</a>');
  assert.equal(result.specs['Bredd (mm)'],'455');
  assert.equal(result.documents.length,1);
});

test('katalogen kan återimporteras och skiljer arkiv från aktuella utföranden', async t => {
  const db=new PGlite();
  t.after(()=>db.close());
  const data=await dataset();
  await ingest(db,data);
  await ingest(db,data);
  const {rows,brands}=await overview(db);
  const withImages=rows.filter(r=>r.media);
  assert.equal(withImages.length,selection.length);
  for(const row of withImages){
    const preview=publicMedia(row.media,row.media[0].slug);
    const selected=selection.find(e=>e.variant===row.variant_id);
    assert.equal(preview.scene?.src,selected.scene.review==='approved'?'/images/miljoer/'+selected.scene.file:undefined);
    assert.equal(preview.photos?.length??0,row.brand==='Kratki'?4:0);
    assert.equal(row.media.filter(m=>m.kind==='illustration').length,1);
    assert.equal(JSON.stringify(preview).includes('https:'),false);
  }
  assert.equal(rows.length,data.rows.length);
  assert.equal(brands.length,data.brands.length);
  assert.equal(new Set(rows.map(r=>r.variant_id)).size,rows.length);
  for (const brand of ['Contura','Jøtul','Kratki']) assert.ok(rows.some(r=>r.brand===brand));
  assert.ok(rows.every(r=>r.source_url.startsWith('https://') && r.date));
  const priceCount=async()=> (await db.query('select count(*)::int as n from catalog.prices')).rows[0].n;
  const n=await priceCount();
  assert.equal(n,data.rows.flatMap(r=>r.prices).length);
  assert.ok(rows.filter(r=>r.status==='discontinued').every(r=>!r.from_sek));
  assert.ok(rows.some(r=>r.status==='discontinued' && r.documents.length));
  const generations=rows.filter(r=>r.brand==='Jøtul'&&r.model==='F 361 ADVANCE');
  assert.equal(new Set(generations.map(r=>r.model_id)).size,1);
  assert.equal(new Set(generations.map(r=>r.status)).size,2);
  const i1=rows.find(r=>r.variant==='i1');
  if (i1.raw_specs.height==='540 mm') {
    assert.equal(i1.height_mm,null);
    assert.ok(i1.issues.some(i=>i.includes('Måttkonflikt')));
  }
  assert.equal(rows.find(r=>r.variant==='Sven').width_mm,null);
  assert.equal(rows.find(r=>r.variant==='Erik').width_mm,'528');
  assert.equal(rows.reduce((n,r)=>n+r.configurations,0),72);

  const changed=structuredClone(data.rows.find(r=>r.prices.length));
  const o=changed.observation;
  o.id=o.id.replace(o.observed_on,'2099-01-01');
  o.observed_on='2099-01-01';
  changed.prices=[{url:changed.prices[0].url,sek:12345}];
  const update=()=>ingest(db,{brands:data.brands,rows:[changed]});
  await update();
  const current=async()=> (await overview(db)).rows.find(r=>r.variant_id===o.variant_id);
  assert.equal(Number((await current()).from_sek),12345);
  assert.equal(await priceCount(),n+1);
  o.efficiency_pct=110;
  await assert.rejects(update(),/check constraint/);
  assert.equal(Number((await current()).from_sek),12345);
  assert.equal(await priceCount(),n+1);
});

test('vedspisar har separata anslutningar och ugnsmått', async () => {
  const {rows}=await dataset();
  const variants=rows.filter(r=>r.model.name==='Smålandsspisen 1896');
  assert.equal(variants.length,2);
  assert.equal(new Set(variants.map(r=>r.model.id)).size,1);
  assert.equal(new Set(variants.map(r=>r.variant.id)).size,2);
  assert.equal(variants.find(r=>r.observation.outlet==='Bak').observation.depth_mm,620);
  assert.equal(variants.find(r=>r.observation.outlet==='Topp').observation.depth_mm,560);
  assert.deepEqual(variants[0].oven,{width_mm:320,height_mm:185,depth_mm:490});
  assert.ok(rows.filter(r=>r.model.name==='JD 320').every(r=>!r.oven));
});

test('enheter, underlag och priser stannar på rätt utförande', async () => {
  const {rows}=await dataset();
  const find=(brand,name)=>rows.find(r=>r.model.brand_id===brand && r.variant.name===name);
  const morso=find('morso','6140').observation;
  assert.deepEqual([morso.width_mm,morso.height_mm,morso.depth_mm],[451,753,386]);
  assert.equal(morso.source_kind,'retailer');
  assert.equal(find('aduro','9').observation.efficiency_pct,null);
  assert.equal(find('aduro','9').prices.length,0);
  const hwam=find('hwam','2610m på sockel · Svart').observation;
  assert.equal(hwam.depth_mm,null);
  assert.equal(hwam.height_mm,700);
  assert.ok(hwam.issues.some(issue=>issue.includes('Måttkonflikt')));
  assert.equal(find('hwam','2620c på piedestal · Svart').observation.height_mm,null);
  assert.equal(find('westbo','WeRa M1').observation.width_mm,null);
  assert.ok(find('westbo','WeRa M1').observation.issues.length);
  const k600=find('keddy','K600 hög svart');
  assert.equal(k600.observation.weight_kg,155);
  assert.equal(k600.prices[0].sek,50990);
  assert.equal(find('keddy','K600 hög täljsten').observation.weight_kg,180);
  assert.ok(rows.filter(r=>r.model.brand_id==='keddy').every(r=>!r.variant.name.match(/tillval|tillbehör/i)));
  for (const {observation:o,prices,resources} of rows) {
    if (o.status==='discontinued') assert.equal(prices.length,0);
    if (o.raw_specs.Underlag) assert.ok(resources.some(d=>d.url===o.raw_specs.Underlag.split('#')[0]));
    if (o.source_url.includes('nordpeis.com') && prices.length) {
      assert.ok(o.raw_specs.Priskälla.startsWith('https://www.nordpeis.com/se/'));
      assert.equal(prices[0].url,o.source_url);
    }
  }
});

import { filters, indexable, measure, power, search, types } from '../src/lib/guide.ts';

test('mått och effekter visas med svensk gruppering och decimaler', () => {
  assert.equal(measure(1165),'1\u00a0165 mm');
  assert.equal(measure('54,25',''),'54,25');
  assert.equal(measure('125–148','kg'),'125–148 kg');
  assert.equal(measure(null),'–');
  assert.equal(power({power:6}),'6,0 kW');
  assert.equal(power({power:5.25}),'5,25 kW');
  assert.equal(power({powerRange:'4–7 kW'}),'4–7 kW');
});

async function lightPage(localStorage) {
  const source=await readFile(new URL('../src/lib/stockholmsljus.js',import.meta.url),'utf8');
  const dataset={}, events={};
  let time='2026-06-21T10:00Z', refresh;
  runInNewContext(source,{
    Date:class extends Date { constructor(){super(time)} },
    document:{documentElement:{dataset}},localStorage,
    window:{addEventListener:(name,fn)=>{events[name]=fn}},
    setInterval:(fn,delay)=>{assert.equal(delay,300000);refresh=fn}
  });
  return {dataset, events, at(utc){time=utc;refresh();return dataset.ljus}};
}

test('Stockholmsljuset följer solen, minns valt läge och kan återgå till automatik',async()=>{
  const storage=new Map([['ljus','ogiltigt']]);
  const page=await lightPage({
    getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)
  });
  assert.deepEqual(page.dataset,{ljus:'dag',ljusval:'auto'});
  assert.equal(page.at('2026-12-21T14:00Z'),'skymning');
  assert.equal(page.at('2026-12-21T19:00Z'),'kvall');
  assert.equal(page.at('2026-12-21T22:30Z'),'natt');
  page.events['sv:ljus']({detail:'dag'});
  assert.equal(storage.get('ljus'),'dag');
  assert.equal(page.at('2026-12-21T23:30Z'),'dag');
  storage.set('ljus','kvall');
  page.events.storage({key:'ljus'});
  assert.equal(page.dataset.ljus,'kvall');
  page.events['sv:ljus']({detail:'auto'});
  assert.equal(storage.has('ljus'),false);
  assert.deepEqual(page.dataset,{ljus:'natt',ljusval:'auto'});
});

test('ljusläget går att ändra även när lokal lagring är spärrad',async()=>{
  const page=await lightPage(undefined);
  assert.equal(page.dataset.ljus,'dag');
  page.events['sv:ljus']({detail:'natt'});
  assert.equal(page.dataset.ljus,'natt');
});
import products from '../src/data/guide.json' with { type: 'json' };

test('katalogens utföranden har unika adresser, källa och en typ', () => {
  assert.equal(new Set(products.map(p=>p.slug)).size, products.length);
  for (const p of products) {
    assert.match(p.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(types.filter(t=>t.categories.includes(p.category)).length,1);
    assert.match(p.source,/^https:\/\//);
    if(p.review||p.status!=='listed')assert.equal(indexable(p),false);
  }
});

test('Jøtul, Jötul och Jotul hittar samma utföranden och skiljer ut arkivet', () => {
  const expected=products.filter(p=>p.brandId==='jotul'&&p.status!=='discontinued');
  assert.ok(expected.length);
  for(const q of ['Jøtul','Jötul','JOTUL']){
    assert.deepEqual(search(products,filters({q})),expected);
  }
  const archive=search(products,filters({marke:'jotul',status:'arkiv'}));
  assert.ok(archive.length);
  assert.ok(archive.every(p=>p.status==='discontinued'&&p.brandId==='jotul'));
  assert.ok(search(products,filters({q:'jötul f602'})).some(p=>p.slug==='jotul-f-602-eco'));
});

test('Kratki finns i standardsökning även när försäljningsstatus är okänd', () => {
  const rows=search(products,filters({q:'Kratki Pro'}));
  assert.ok(rows.length);
  assert.deepEqual(rows,products.filter(p=>p.brandId==='kratki'&&p.status!=='discontinued'));
  assert.ok(search(products,filters({q:'Kratki',status:'listade'})).every(p=>p.status==='listed'));
});

test('breddfilter utesluter saknade mått och sorterar numeriskt', () => {
  const rows=search(products,filters({typ:'braskaminer',bredd:'450',sort:'bredd'}));
  assert.ok(rows.length);
  assert.ok(rows.every((p,i)=>p.category==='Braskamin'&&p.width>0&&p.width<=450&&(!i||p.width>=rows[i-1].width)));
});

import { alternatives, measured, difference, median } from '../src/lib/comparison.ts';

test('pristabellens länkar och måtturvalet ger samma utföranden',()=>{
  for(const pris of ['20000','25000','30000','40000','50000']){
    const result=search(products,filters({pris,typ:'braskaminer',status:'matt',bredd:'450',djup:'400',sort:'pris'}));
    const expected=products.filter(measured).filter(p=>p.category==='Braskamin'&&p.width<=450&&p.depth<=400&&p.price&&p.price<=Number(pris));
    assert.deepEqual(result,expected.sort((a,b)=>a.price-b.price));
  }
  assert.equal(median([]),null);
  assert.equal(median([40,90,10]),40);
  assert.equal(median([40,90,10,20]),30);
});

test('storleksjämförelser använder samma kategori och olika yttermått utan granskningsflaggor',()=>{
  for(const p of products.filter(measured)){
    const picks=alternatives(p,products);
    assert.ok(picks.length<=2);
    assert.equal(new Set([p,...picks].map(x=>[x.width,x.depth].join('x'))).size,picks.length+1);
    assert.ok(picks.every(x=>measured(x)&&x.category===p.category));
  }
  const sample=difference({brand:'A',name:'1',width:320,depth:540},{brand:'B',name:'2',width:390,depth:355});
  assert.equal(sample,'A 1 är 70 mm smalare och 185 mm djupare jämfört med B 2.');
});

test('bildlänkar kräver både rättigheter och granskning, miljöer kan stoppas separat',()=>{
  const entry={kind:'source',slug:'test',rights:'display-only',evidence:'källa',review:'approved',src:'/images/original.webp',alt:'Original'};
  const scene={kind:'illustration',slug:'test',rights:'generated',review:'pending',src:'/images/miljoer/test.webp'};
  assert.equal(publicMedia([scene],'test').scene,undefined);
  assert.throws(()=>publicMedia([entry],'annan-modell'));
  for(const blocked of [{rights:'pending'},{review:'pending'},{evidence:null}]){
    assert.equal(publicMedia([{...entry,...blocked}],'test').photos,undefined);
  }
  assert.equal(publicMedia([entry],'test').photos.length,1);
});

test('unika illustrationer har källmetadata och väntande originalbilder stannar i registret',async()=>{
  const rooms=products.filter(p=>p.scene);
  assert.ok(selection.length>=50);
  assert.equal(rooms.length,selection.filter(e=>e.scene.review==='approved').length);
  assert.ok(new Set(rooms.map(p=>p.brandId)).size>=7);
  for(const field of ['src','position','title','alt']){
    assert.equal(new Set(rooms.map(p=>p.scene[field])).size,rooms.length);
  }
  for(const p of rooms){
    assert.ok(p.scene.alt&&p.scene.title&&p.scene.theme&&p.scene.copy);
    const bytes=await readFile('public'+p.scene.src);
    assert.equal(bytes.subarray(8,12).toString(),'WEBP');
    assert.ok(bytes.includes('digitalsourcetype/trainedAlgorithmicMedia'));
    if(p.brandId!=='kratki')assert.ok(!p.image&&!p.photos);
  }
});

test('varje inspirationssida har fyra olika rum med jämförbara modeller',()=>{
  assert.equal(new Set(inspiration.map(t=>t.slug)).size,3);
  for(const t of inspiration){
    const slugs=[t.cover,...t.examples.map(e=>e.slug)];
    assert.equal(new Set(slugs).size,4);
    for(const slug of slugs){
      const p=products.find(p=>p.slug===slug);
      assert.ok(p?.scene&&measured(p)&&p.height&&p.category==='Braskamin',slug);
    }
  }
});

import { insert520, priceContext, priceDifference, variants } from '../src/lib/comparison.ts';
import { attachSketches, comparisonFields } from './catalog/export.mjs';

test('typskisser matchar katalogens modell och tryckta mått även efter ny import',async()=>{
  const rows=products.map(p=>({...p,sketch:undefined}));
  await attachSketches(rows);
  assert.deepEqual(rows.map(p=>p.sketch),products.map(p=>p.sketch));
  const pending=(await readFile('catalog/skisser-granskning.tsv','utf8')).trim().split('\n').slice(1);
  const held=new Set(pending.map(line=>line.split('\t')[1]));
  const visible=rows.filter(p=>p.sketch);
  assert.equal(visible.length+held.size,448);
  for(const p of visible){
    assert.equal(p.sketch,'/images/skisser/'+p.slug+'.svg');
    assert.ok(!held.has(p.slug+'.svg'));
    const svg=await readFile('public'+p.sketch,'utf8');
    assert.doesNotMatch(svg,/<(?!\/?(?:svg|g|text|defs|linearGradient|path|rect|stop|style)\b)|href=|\bon\w+\s*=|url\((?!#)|@import/i);
  }
  visible[0].width++;
  await assert.rejects(attachSketches(rows),/skissens mått/);
});

test('glasuppgifter är knutna till artikelnumret och visas bara för granskade data',()=>{
  const p=products.find(x=>x.slug==='jotul-i-520-fl');
  const row={status:'listed',issues:[],raw_specs:{},sku:p.sku};
  assert.equal(comparisonFields(row,p.slug).glazing,'Front och vänster sida');
  assert.throws(()=>comparisonFields({...row,sku:'annat'},p.slug),/artikelnummer/);
  assert.deepEqual(comparisonFields({...row,issues:['osäker']},p.slug),{});
  assert.equal(comparisonFields({...row,raw_specs:{Verkningsgrad:'>78%'}},'aduro-test').efficiencyLimit,'Över 78 %');
  assert.ok(products.filter(p=>p.detailSource).every(p=>p.detailSource.startsWith('https://')&&measured(p)));
});

test('sök skiljer I 520 från F 520 och hittar kamininsatser, sidoglas och ugnar',()=>{
  const find=q=>search(products,filters({q}));
  assert.deepEqual(find('Jötul I 520').map(p=>p.slug),insert520);
  assert.deepEqual(find('vedspis med ugn'),products.filter(p=>p.oven&&p.category==='Vedspis'&&p.status!=='discontinued'));
  for(const q of ['spisinsats','kamininsats'])assert.ok(find(q).some(p=>p.slug==='jotul-i-520-f'));
  assert.ok(find('Braskamin med sidoglas').some(p=>p.slug==='contura-856-style'));
  assert.ok(!find('Braskamin med sidoglas').some(p=>p.slug==='contura-810-style'));
});

test('jämförelser skiljer serier från andra storlekar och tar inte med sig själva',()=>{
  for(const p of products.filter(measured)){
    const group=variants(p,products),other=alternatives(p,products,group);
    const all=[p,...group,...other];
    assert.ok(group.every(x=>x.brandId===p.brandId));
    assert.ok(all.every(x=>measured(x)&&x.category===p.category));
    assert.equal(new Set(all.map(x=>x.slug)).size,all.length);
    assert.equal(new Set([p,...other].map(x=>x.width+'x'+x.depth)).size,1+other.length);
    if(insert520.includes(p.slug))assert.deepEqual(group.map(x=>x.slug),insert520.filter(slug=>slug!==p.slug));
  }
  const p=products.find(x=>x.slug==='contura-856-style');
  assert.ok(variants(p,products).some(x=>x.slug==='contura-810-style'));
});

test('prisjämförelsen använder bara frånpriser för jämförbara modeller i samma kategori',()=>{
  const p={status:'listed',review:false,width:300,depth:400,category:'Vedspis',price:25000};
  const items=[p,{...p,price:20000},{...p,price:null},{...p,price:10,review:true},{...p,category:'Braskamin',price:30},{...p,depth:null,price:10}];
  const stats=priceContext(p,items);
  assert.deepEqual([stats.count,stats.low,stats.middle,stats.high],[2,20000,22500,25000]);
  assert.equal(priceContext(items[2],items),null);
  assert.equal(priceContext(p,[p]),null);
  assert.equal(priceDifference(p,items[2]),null);
  assert.match(priceDifference(items[1],p),/lägre frånpris/);
  assert.match(difference({...p,width:312.5},p),/12,5 mm bredare/);
});
