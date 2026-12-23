// Check the production HTML on loopback. Never request the public site or submit forms.
import { createServer } from 'node:http';
import { once } from 'node:events';
import { load } from 'cheerio';
import next from 'next';
import data from '../src/data/guide.json' with {type:'json'};
import { articles, indexable } from '../src/lib/guide.ts';
import { insert520, measured, priceContext, variants } from '../src/lib/comparison.ts';
import { inspiration } from '../src/lib/inspiration.ts';
import { contactEmail, contactHref } from '../src/lib/contact.ts';
import { siteCreator } from '../src/lib/site.ts';

const app=next({dev:false,hostname:'127.0.0.1'});
const handle=app.getRequestHandler();
const server=createServer((req,res)=>handle(req,res));
const problems=[];
const check=(ok,message)=>{if(!ok)problems.push(message)};
try {
  await app.prepare();
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const local='http://127.0.0.1:'+server.address().port;
  const get=path=>fetch(local+path,{redirect:'manual',headers:{'user-agent':'Googlebot'}});
  const base=new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://stockholmvedspisar.se').origin;
  const xml=load(await (await get('/sitemap.xml')).text(),{xml:true});
  const urls=xml('loc').map((_,el)=>new URL(xml(el).text()).href).get();
  const sitemap=new Set(urls.map(url=>url.slice(base.length)||'/'));
  check(sitemap.size===urls.length&&urls.every(url=>url.startsWith(base+'/')),'Fel värd eller dubbla adresser i sitemap');
  check(sitemap.has('/')&&sitemap.has('/eldstader'),'Startsida eller katalog saknas');
  for(const t of inspiration)check(sitemap.has('/inspiration/'+t.slug),'Saknas i sitemap '+t.slug);
  for(const p of data)check(sitemap.has('/eldstader/'+p.slug)===indexable(p),'Fel produkturval '+p.slug);
  const links=new Map(),titles=new Map(),descriptions=new Map(),pages=new Set();
  const models=new Map(data.map(p=>['/eldstader/'+p.slug,p]));
  let trails=0,comparisons=0,priceCharts=0,sketches=0;
  async function inspect(path){
    const res=await get(path);
    check(res.status===200,path+' HTTP '+res.status);
    const $=load(await res.text());
    check($('footer').text().includes('Byggd av '+siteCreator) && $('meta[name=creator]').attr('content')===siteCreator,path+' saknar webbplatsens skapare');
    check($('footer a[href^="mailto:"]').text()===contactEmail &&
      $('a[href^="mailto:"]').toArray().every(el=>$(el).attr('href').split('?')[0]===contactHref),path+' har fel kontaktuppgifter');
    if(path==='/kontakt'||path==='/integritet')check($('main a[href^="mailto:"]').text()===contactEmail,path+' saknar kontaktadress');
    const canonical=$('link[rel=canonical]');
    const title=$('title').text();
    const description=$('meta[name=description]').attr('content');
    check(canonical.length===1&&new URL(canonical.attr('href')).href===base+path,path+' canonical '+canonical.attr('href'));
    check(!$('meta[name=robots][content*=noindex]').length,path+' har noindex');
    check($('h1').length===1&&$('h1').text().trim(),path+' saknar unik H1');
    check(title&&!titles.has(title),path+' saknar unik titel, se '+titles.get(title));
    check(description&&!descriptions.has(description),path+' saknar unik beskrivning, se '+descriptions.get(description));
    titles.set(title,path); descriptions.set(description,path);
    if($('.sv-gallery').length||path==='/integritet'){
      const labels=$('[alt],[aria-label]').map((_,el)=>$(el).attr('alt')||$(el).attr('aria-label')).get();
      check(!/\bAI\b/i.test([$('main').text(),...labels].join(' ')),path+' har en gammal bildmärkning');
    }
    if(path==='/inspiration'){
      const rooms=data.filter(p=>p.scene&&p.status!=='discontinued');
      check($('.sv-rooms article').length===rooms.length,'Fel antal miljöer');
      for(const p of rooms){
        const card=$('.sv-rooms article').filter((_,el)=>$(el).find('a[href="/eldstader/'+p.slug+'"]').length>0);
        const img=card.find('.sv-picture img');
        const src=new URL(img.attr('src')||'/',base);
        check(card.length===1&&(src.searchParams.get('url')||src.pathname)===p.scene.src&&
          img.attr('alt')==='Illustration. '+p.scene.alt&&
          card.find('.sv-picture .sv-image-label').text()==='Illustration','Kontrollera miljö '+p.slug);
      }
    }
    const topic=inspiration.find(t=>path==='/inspiration/'+t.slug);
    if(topic){
      check($('.sv-picture .sv-image-label').filter((_,el)=>$(el).text()==='Illustration').length===4,path+' saknar illustrationer');
      check($('.sv-plans svg').length===3&&$('#jamfor').length===1,path+' saknar måttjämförelse');
      for(const slug of [topic.cover,...topic.examples.map(e=>e.slug)]){
        check($('a[href="/eldstader/'+slug+'"]').length>0,path+' saknar länk till '+slug);
      }
    }
    if(/^\/(eldstader|varumarken|typ|guider|inspiration)([/?]|$)/.test(path)){
      const trail=JSON.parse($('script[type="application/ld+json"]').first().html()||'{}');
      const steps=trail.itemListElement||[];
      check(trail['@type']==='BreadcrumbList'&&steps.length>=2&&steps.every((step,i)=>
        step.position===i+1&&step.name&&(i===steps.length-1||step.item?.startsWith(base+'/'))
      ),path+' har fel i brödsmulorna');
      trails++;
    }
    const hrefs=$('a[href^="/"]').map((_,el)=>$(el).attr('href').split('#')[0]).get();
    if(path==='/guider'){
      for(const {slug} of articles){
        const url='/guider/'+slug;
        check(sitemap.has(url)&&hrefs.includes(url),'Guide saknas i webbplatskartan eller på /guider '+url);
      }
    }
    if(path.startsWith('/guider/')){
      for(const href of hrefs){
        if(/^\/(guider|eldstader)\//.test(href))check(sitemap.has(href.split('?')[0]),path+' länkar till en okänd guide eller modell '+href);
      }
    }
    if(path==='/'){
      const schema=JSON.parse($('script[type="application/ld+json"]').first().html()||'{}');
      check(schema['@type']==='WebSite'&&schema.name==='Stockholm Vedspisar'&&schema.url===base+'/','Fel webbplatsnamn eller URL');
      check(schema.creator?.name===siteCreator,'Fel skapare i webbplatsens strukturerade data');
    }
    if(path==='/guider/bygglov-anmalan-kamin'){
      const rows=$('#kommunavgifter tbody tr');
      const names=rows.find('td:first-child a[href^="https://"]').map((_,a)=>$(a).text()).get();
      check(rows.length>=41&&new Set(names).size===rows.length,path+' saknar kommuner eller källor i sidans HTML');
      check(/avgifter/i.test($('h1').text())&&/avgifter/i.test($('title').text()),path+' saknar avgifter i rubrik eller titel');
    }
    if(path==='/guider/jotul-i-520'){
      check($('.sv-glass-series a').length===4&&insert520.every(slug=>hrefs.includes('/eldstader/'+slug)),path+' saknar glasalternativ');
    }
    const model=models.get(path);
    if(model?.sketch){
      const img=$('.sv-detail .sv-gallery img[src="'+model.sketch+'"]');
      check(img.length===1&&img.closest('button').hasClass('sketch'),path+' saknar typskiss');
      if(!model.scene&&!model.image)check(img.attr('alt')?.includes(model.brand+' '+model.name),path+' saknar modellnamn för skissen');
      sketches+=img.length;
    }
    $('.sv-row a').each((_,el)=>{
      const row=models.get($(el).attr('href'));
      if(row?.sketch&&!row.image)check($(el).find('img').attr('src')===row.sketch,path+' saknar miniatyr för '+row.slug);
    });
    if(model&&measured(model)){
      const choices=$('#jamfor .sv-comparison a').map((_,el)=>$(el).attr('href')).get();
      check(choices.length>0&&choices.every(url=>url!==path&&sitemap.has(url)),path+' har fel i jämförelselänkarna');
      check(variants(model,data).every(p=>choices.includes('/eldstader/'+p.slug)),path+' saknar likvärdigt alternativ');
      check(!model.glazing||$('.sv-specs dd').toArray().some(el=>$(el).text()===model.glazing),path+' saknar glasuppgift');
      const chart=$('.sv-price-context');
      check(chart.length===Number(!!priceContext(model,data)),path+' har fel prisurval');
      check(!model.powerRange||title.includes('effekt')&&description.includes(model.powerRange),path+' saknar effektintervall');
      comparisons++;priceCharts+=chart.length;
    }
    links.set(path,hrefs);
    for(const href of hrefs)if(/^\/(eldstader|typ\/[a-z-]+|varumarken\/[a-z-]+)\?sida=\d+$/.test(href)&&sitemap.has(href.split('?')[0]))pages.add(href);
  }
  async function batch(paths){
    const queue=[...paths];
    await Promise.all(Array.from({length:5},async()=>{while(queue.length)await inspect(queue.shift())}));
  }
  await batch(sitemap);
  await batch(pages);
  const distance=new Map([['/',0]]);
  for(const [path,depth] of distance){
    for(const href of links.get(path)||[]){
      if(links.has(href)&&!distance.has(href))distance.set(href,depth+1);
    }
  }
  for(const path of sitemap)check(distance.has(path)&&distance.get(path)<=3,path+' kräver fler än tre klick från startsidan');
  for(const path of ['/eldstader?q=jotul','/typ/braskaminer?bredd=400','/varumarken/jotul?status=arkiv','/sparade','/kollektion/staende','/kollektion/liggande','/eldstader/kratki-erik']){
    const res=await get(path);
    const $=load(await res.text());
    check(res.status===200&&$('meta[name=robots][content*=noindex]').length,path+' ska vara noindex');
  }
  for(const path of ['/typ/okand','/eldstader?sida=9999','/varumarken/jotul?sida=0','/eldstader/finns-inte','/inspiration/finns-inte']){
    check((await get(path)).status===404,path+' ska ge 404');
  }
  const old=await get('/eldstader?typ=vedspisar');
  const install=await get('/installation');
  check([307,308].includes(install.status)&&install.headers.get('location')==='/eldstader','Fel omdirigering för installation');
  check(old.status===308&&old.headers.get('location')==='/typ/vedspisar','Fel omdirigering för tidigare typadress');
  console.log({sitemap:sitemap.size,products:data.filter(indexable).length,pagination:pages.size,
    breadcrumbs:trails,comparisons,priceCharts,sketches,maxClicks:Math.max(...distance.values()),errors:problems.length});
  if(problems.length){
    console.error(problems.slice(0,20).join('\n'));
    process.exitCode=1;
  }
} catch (error) {
  process.exitCode=1;
  console.error(error);
} finally {
  server.close();
  await app.close();
}
