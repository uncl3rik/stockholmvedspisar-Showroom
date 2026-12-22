// Read gallery links from the saved product pages. This command never downloads or publishes the photos.
import { readFile,writeFile } from 'node:fs/promises';
import { load } from 'cheerio';
import { dataset } from './normalize.mjs';

const selection=JSON.parse(await readFile('catalog/media.json','utf8'));
const snapshot=JSON.parse(await readFile('src/data/kratki-pro/catalog.json','utf8'));
const {rows}=await dataset();
const entries=[];
for(const {variant} of selection){
  const row=rows.find(r=>r.variant.id===variant);
  if(!row)throw Error('Okänt utförande '+variant);
  const {source_url:page,observed_on:date}=row.observation;
  const brand=row.model.brand_id;
  const images=new Map();
  if(brand==='kratki'){
    const p=snapshot.products.find(p=>p.sourceUrl===page);
    for(const id of p.imageIds){
      const image=snapshot.images.find(i=>i.id===id);
      images.set(id,image.url);
    }
  }else{
    const path=new URL(page).pathname.replace(/\/$/,'').split('/').slice(-2).join('_');
    const $=load(await readFile('.qa/catalog/'+date+'/'+brand+'/'+path+'.html','utf8'));
    const selectors={
      aduro:'.product-gallery__media img',jotul:'main img',contura:'main img',
      nordpeis:'.np-product-media-item img',morso:'.woocommerce-product-gallery__image img',
      'josef-davidssons':'.jd-product-gallery__wrapper .woocommerce-product-gallery__image img'
    };
    if(!selectors[brand])throw Error('Bildkälla saknas för '+brand);
    for(const el of $(selectors[brand]).toArray()){
      const src=$(el).attr('data-large_image')||$(el).attr('data-src')||$(el).attr('src');
      if(!src)continue;
      const url=new URL(src,page);
      const alt=$(el).attr('alt')?.trim()||'';
      let key=url.pathname;
      if(brand==='jotul'){
        if(url.hostname!=='cdn.sanity.io'||!alt.startsWith('JØTUL '+row.variant.name))continue;
        url.search='';
      }else if(brand==='contura'||brand==='nordpeis'){
        const host=brand==='contura'?'assetstorecontura.nibe.se':'assetstore.nordpeis.com';
        // The Swedish Davos U page opens with the High variant. Keep that distinction in the register.
        const label=variant==='nordpeis:murspis-eldstad/davos-u'?'Davos U high':row.variant.name;
        if(url.hostname!==host||alt!==label)continue;
        key=url.pathname.match(/\/dam\/(\d+)\//)?.[1]||key;
      }else if(brand==='morso'||brand==='josef-davidssons'){
        if(url.origin!==new URL(page).origin||!url.pathname.startsWith('/wp-content/uploads/'))continue;
      }else{
        if(url.hostname!=='adurofire.com'||!url.pathname.includes('/'+row.variant.sku+'_'))continue;
        url.searchParams.delete('width');
      }
      if(url.protocol==='https:'&&!images.has(key))images.set(key,url.href);
    }
  }
  if(!images.size)throw Error('Tomt galleri '+variant);
  const caption=variant==='nordpeis:murspis-eldstad/davos-u'?'Davos U High':undefined;
  entries.push({variant,page,date,caption,urls:[...images.values()]});
  console.log(variant,images.size);
}
await writeFile('catalog/image-sources.json',JSON.stringify(entries,null,2)+'\n');
