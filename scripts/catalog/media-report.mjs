import { writeFile } from 'node:fs/promises';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localImage=item=>'<img alt="'+escape(item.alt)+'" src="../public'+escape(item.src)+'">';
const sourceLink=(url,title)=>'<a target="_blank" rel="noreferrer" href="'+escape(url)+'">'+escape(title)+' ↗</a>';

export async function mediaReport(rows){
  const models=rows.filter(r=>r.media?.length);
  const sources=models.flatMap(r=>r.media.filter(m=>m.kind==='source'));
  const published=sources.filter(m=>m.review==='approved'&&m.rights==='display-only');
  const pending=sources.filter(m=>m.rights==='pending');
  const cards=models.map(r=>{
    const scene=r.media.find(m=>m.kind==='illustration');
    const originals=r.media.filter(m=>m.kind==='source');
    const photos=originals.filter(m=>m.review==='approved'&&m.rights==='display-only');
    const note=originals[0]?.rights==='pending'?'Tillstånd saknas i registret. Endast källänkar.':
      'Tillstånd för visning. Produktbilderna visas i original. '+originals[0].evidence;
    return '<article><figure>'+localImage(scene)+'<figcaption>Illustration · '+(scene.review==='approved'?'Granskad':'Väntar på granskning')+'</figcaption></figure>'+
      '<div><h2>'+escape(r.brand+' '+r.variant)+'</h2><p>'+escape(scene.details.title)+' · '+escape(r.variant_id)+'</p>'+
      '<p>'+escape(note)+'</p><div class="strip">'+photos.map(localImage).join('')+'</div>'+
      '<p>'+sourceLink(r.source_url,'Produktsida')+' · '+sourceLink('http://127.0.0.1:3000/eldstader/'+scene.slug,'Lokal modellvy')+'</p>'+
      '<details><summary>'+originals.length+' källänkar från '+escape(originals[0]?.source_date)+'</summary>'+
      originals.map((m,i)=>sourceLink(m.source_url,'Bild '+(i+1)+(m.alt?' · '+escape(m.alt):'')+' · '+(m.review==='approved'?'Vald':'Ej vald'))).join(' &nbsp; ')+'</details></div></article>';
  });
  const html='<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Bildregister · Stockholm Vedspisar</title>'+
    '<style>body{background:#fcfbf8;color:#24241f;margin:50px auto;max-width:980px;padding-inline:5%;font:16px/1.5 system-ui}a{color:#9e3b15}h1,h2{font:normal 40px/1 Georgia,serif}h2{font-size:30px;margin:0}article{display:grid;grid-template-columns:1fr 1.4fr;gap:32px;padding:32px 0;border-top:1px solid #d6d3ce}figure{margin:0}img{width:100%;border-radius:8px}.strip{display:flex;gap:8px}.strip img{width:20%;height:90px;object-fit:contain;background:white}figcaption,p{font-size:14px;color:#625c52}summary{cursor:pointer}details a{display:inline-block}@media(max-width:620px){article{grid-template-columns:1fr}}</style>'+
    '<a href="oversikt.html">Till produktregistret</a><h1>Bildregister</h1><p>'+models.length+' utföranden · '+sources.length+' bildlänkar · '+pending.length+' utan bekräftat tillstånd · '+published.length+' valda produktbilder</p>'+
    '<p>Arbetskopia. Miljöerna är skapade från text. Externa bilder hämtas först när du öppnar en källänk.</p>'+cards.join('')+'</html>';
  await writeFile('.catalog-data/bilder.html',html);
}
