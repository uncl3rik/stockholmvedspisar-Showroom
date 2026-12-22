import { readdir, readFile, writeFile } from 'node:fs/promises';
import { publicMedia } from './media.mjs';
import details from '../../catalog/model-details.json' with {type:'json'};

const slugify = s => s.toLowerCase().replaceAll('ø','o').normalize('NFKD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export function comparisonFields(row,slug){
  if(row.issues.length||row.status!=='listed')return {};
  const extra=Object.hasOwn(details,slug)?details[slug]:undefined;
  if(extra&&extra.sku!==row.sku)throw Error('Kontrollera ändrat artikelnummer för '+slug);
  const glass=extra?.glazing??row.glazing;
  const limit=row.raw_specs.Verkningsgrad?.match(/^>\s*(\d{1,2})\s*%$/);
  return {
    glazing:glass==='Front and side glass'?'Frontglas med sidoglas':glass||undefined,
    finish:row.colors?.split(',').map(s=>s.trim()).join(', ')||undefined,
    door:extra?.door,
    detailSource:extra?.source!==row.source_url?extra?.source:undefined,
    efficiencyLimit:!row.efficiency_pct&&limit?'Över '+limit[1]+' %':undefined,
  };
}

// Check the visible labels in the supplied typskisser. Never import specs from an illustration.
export async function attachSketches(products) {
  const bySlug=new Map(products.map(p=>[p.slug,p]));
  const dir='/images/skisser/';
  const mm=n=>String(n).replace('.',',');
  for(const file of await readdir('public'+dir)){
    if(!file.endsWith('.svg'))continue;
    const p=bySlug.get(file.slice(0,-4));
    if(!p||p.status==='discontinued')throw Error('Kontrollera skissens modell '+file);
    const svg=await readFile('public'+dir+file,'utf8');
    const labels=Array.from(svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g),m=>m[1]);
    const height=p.height?mm(p.height):p.heightRange?.replace(/\s|mm/g,'').replace('-','–').replace(/^\(850\)\//,'');
    const depth=labels[2]?.replace(/^Typskiss\. Mått i mm\. Djup /,'');
    if(!p.width||!p.depth||!height||labels[0]!==height||labels[1]!==mm(p.width)||depth!==mm(p.depth)){
      throw Error('Kontrollera skissens mått '+file);
    }
    p.sketch=dir+file;
  }
}

// Only export public fields. The database, issues and raw data stay off the client.
export async function exportGuide({rows,brands}) {
  const snapshot = JSON.parse(await readFile('src/data/kratki-pro/catalog.json','utf8'));
  const products = rows.map(r => {
    const brandId = brands.find(b=>b.name===r.brand).id;
    const slug = brandId+'-'+slugify(r.variant)+(r.status==='discontinued'?'-arkiv':'');
    const p = snapshot.products.find(p=>r.variant_id==='kratki:norrtelje-'+p.id);
    const image = p && snapshot.images.find(i=>i.id===p.imageIds[0]);
    const media=publicMedia(r.media,slug);
    const specs = r.raw_specs;
    const heightRange = !r.height_mm && !r.issues.length && /^\(?\d[\d()/ –-]+mm$/.test(specs.Höjd) ? specs.Höjd : null;
    const powerRange = !r.power_kw && !r.issues.length && /^[\d–-]+ kw$/i.test(specs.Effekt) ? specs.Effekt.replace(/kw/i,'kW') : null;
    return {
      slug, brandId, brand:r.brand, name:r.variant, model:r.model_id, category:r.category, status:r.status,
      sku:r.sku, price:r.from_sek && Number(r.from_sek), width:r.width_mm && Number(r.width_mm),
      height:r.height_mm && Number(r.height_mm), depth:r.depth_mm && Number(r.depth_mm),
      power:r.power_kw && Number(r.power_kw), heightRange, powerRange, nominal:r.power_kind==='nominal',
      weight:r.weight_kg, efficiency:r.efficiency_pct, logs:r.log_length_cm, outlet:r.outlet,
      oven:r.oven_width_mm?[r.oven_width_mm,r.oven_height_mm,r.oven_depth_mm]:null,
      review:!!r.issues.length, date:r.date, source:r.source_url, retailer:r.source_kind==='retailer',
      documents:r.documents, image:r.media?media.photos?.[0]?.src:image?.src, ...media,
      priceSource:specs.Priskälla, sheet:specs.Underlag, ...comparisonFields(r,slug),
    };
  });
  const seen = new Set();
  for (const product of products) {
    if (seen.has(product.slug)) throw Error('Duplicerad adress '+product.slug);
    seen.add(product.slug);
  }
  await attachSketches(products);
  await writeFile('src/data/guide.json', '[\n'+products.map(p=>JSON.stringify(p)).join(',\n')+'\n]\n');
}
