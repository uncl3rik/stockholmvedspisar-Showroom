import { access,readFile } from 'node:fs/promises';

const load=async path=>JSON.parse(await readFile(path,'utf8'));

// A source link alone never authorizes publication. Display permissions do not authorize edits.
export async function mediaRows(rows){
  const [selection,sources,snapshot]=await Promise.all([
    load('catalog/media.json'),load('catalog/image-sources.json'),load('src/data/kratki-pro/catalog.json')
  ]);
  const items=[];
  for(const entry of selection){
    const row=rows.find(r=>r.variant.id===entry.variant);
    if(!row)continue;
    const source=sources.find(s=>s.variant===entry.variant);
    if(!source || source.page!==row.observation.source_url)throw Error('Kontrollera bildkällan för '+entry.slug);
    const origin={observation_id:row.observation.id, slug:entry.slug};
    const {file,title,theme,copy,alt,position,review}=entry.scene;
    if(!/^[a-z0-9-]+\.webp$/.test(file)||!title||!alt||!copy||!theme)throw Error('Ofullständig miljö '+entry.slug);
    const src='/images/miljoer/'+file;
    await access('public'+src);
    items.push({...origin,kind:'illustration',rights:'generated',review,src,alt,position,
      evidence:'OpenAI ImageGen · eget textunderlag',details:{title,theme,copy}});
    const photos=(entry.photos||[]).map(([id,label])=>{
      const photo=snapshot.images.find(i=>i.id==='norrtelje-'+id);
      if(!photo||!source.urls.includes(photo.url)||!entry.evidence||entry.rights!=='display-only'||!label){
        throw Error('Kontrollera rättigheter och modell för '+id);
      }
      return {...photo,label};
    });
    for(const url of source.urls){
      const photo=photos.find(p=>p.url===url);
      if(photo)await access('public'+photo.src);
      items.push({...origin,kind:'source',source_url:url,source_date:source.date,rights:entry.rights,
        evidence:entry.evidence,review:photo?'approved':'pending',src:photo?.src,alt:photo?.label||source.caption,position:photos.indexOf(photo)});
    }
  }
  return items;
}

export function publicMedia(rows,slug){
  if(!rows?.length)return {};
  if(rows.some(r=>r.slug!==slug))throw Error('Kontrollera ändrad modelladress för '+slug);
  const scene=rows.find(r=>r.kind==='illustration'&&r.rights==='generated'&&r.review==='approved');
  const photos=rows.filter(r=>r.kind==='source'&&r.rights==='display-only'&&r.review==='approved'&&r.src&&r.evidence)
    .sort((a,b)=>a.position-b.position).map(({src,alt})=>({src,alt}));
  return {
    scene:scene?{src:scene.src,alt:scene.alt,position:scene.position,...scene.details}:undefined,
    photos:photos.length?photos:undefined
  };
}
