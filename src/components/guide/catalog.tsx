import Link from 'next/link';
import { brands, products } from '@/lib/guide-data';
import { indexable, search, types } from '@/lib/guide';
import { pageSize, type catalogPage } from '@/lib/catalog-pages';
import { Trail } from './trail';
import { Results } from './results';
import { Icon } from './icons';
import { Reading } from './reading';

type CatalogData=ReturnType<typeof catalogPage>;

function Highlights({data}:{data:CatalogData}){
  const {brand,type,items,url}=data;
  const measured=items.filter(p=>indexable(p)&&p.width&&p.depth);
  const prices=measured.flatMap(p=>p.price?[p.price]:[]);
  const groups=types.map(t=>({...t,count:items.filter(p=>t.categories.includes(p.category)).length})).filter(t=>t.count);
  if(!brand&&!type)return <div className="sv-topics">{types.map(t=><Link key={t.id} href={'/typ/'+t.id}>{t.label}</Link>)}</div>;
  if(brand?.id==='kratki'){
    return <div className="sv-topics">
      {['Erik','Kari','Bjorn','Ren'].map(q=><Link key={q} href={url({q})}>Kratki {q} ({items.filter(p=>p.name.startsWith(q)).length})</Link>)}
    </div>;
  }
  if(!measured.length)return null;
  return <div className="sv-facts">
    <p>{measured.length} utföranden med jämförbara mått{prices.length>0&&<> · {prices.length} med pris · lägsta frånpris {Math.min(...prices).toLocaleString('sv-SE')} kr</>} · <Link href="/om-katalogen">Så jämför vi</Link></p>
    {brand&&groups.length>1&&<div className="sv-topics">{groups.map(t=><Link key={t.id} href={url({typ:t.id})}>{t.label} ({t.count})</Link>)}</div>}
  </div>;
}

export function Catalog({data}:{data:CatalogData}){
  const {base,url,f,brand,type,title,suffix,lead,filtered,items,page,pages}=data;
  const archive=f.status==='arkiv';
  const archived=search(products,{...f,status:'arkiv'}).length;
  const steps=brand?[{name:'Varumärken',href:'/varumarken'}]:type?[{name:'Eldstäder',href:'/eldstader'}]:[];
  const topics=type?[type.id]:brand?types.filter(t=>items.some(p=>t.categories.includes(p.category))).map(t=>t.id):[];
  return <div className="sv"><div className="sv-wrap sv-page">
    <Trail steps={[...steps,{name:title+suffix}]}/>
    <h1>{title}{archive&&' – arkiv'}{suffix}</h1>
    <p className="sv-lead">{archive?'Här hittar du utgångna utföranden och deras produktuppgifter.':lead}</p>
    {!filtered&&page===1&&<Highlights data={data}/>}
    <form className="sv-filters" action={brand?base:'/eldstader'} key={JSON.stringify(f)}>
      <label>Sök<input type="search" maxLength={100} name="q" defaultValue={f.q} placeholder="Sökord"/></label>
      {!brand&&<label>Varumärke<select name="marke" defaultValue={f.marke}>
        <option value="">Alla märken</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
      </select></label>}
      <label>Typ<select name="typ" defaultValue={f.typ}>
        <option value="">Alla typer</option>{types.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
      </select></label>
      <label>Maxbredd (mm)<input type="number" min="1" max="99999999" name="bredd" placeholder="Alla bredder" defaultValue={f.bredd}/></label>
      <label>Maxdjup (mm)<input type="number" min="1" max="99999999" name="djup" placeholder="Alla djup" defaultValue={f.djup}/></label>
      <label>Maxpris (kr)<input type="number" min="1" max="99999999" name="pris" placeholder="Alla priser" defaultValue={f.pris}/></label>
      <label>Status<select name="status" defaultValue={f.status}>
        <option value="">Exkl. utgångna</option><option value="listade">Endast listade</option><option value="matt">Jämförbara mått</option><option value="arkiv">Utgångna</option>
      </select></label>
      <label>Sortera efter<select name="sort" defaultValue={f.sort}>
        <option value="">Namn</option><option value="bredd">Smalast först</option><option value="djup">Minst djup</option><option value="pris">Lägst pris</option>
      </select></label>
      <button className="sv-btn sv-accent">Visa <Icon/></button>
    </form>
    <div className="sv-summary"><strong>{items.length} {items.length===1?'utförande':'utföranden'}</strong>
      {!archive&&archived>0&&<Link href={url({status:'arkiv'})}>Visa utgångna ({archived})</Link>}
      <Link href={base}>Rensa filter</Link>
    </div>
    {items.length?<Results items={items.slice((page-1)*pageSize,page*pageSize)}/>:<p className="sv-info">Inga träffar. Prova ett annat sökord eller ta bort ett filter.</p>}
    {pages>1&&<nav className="sv-pages" aria-label="Resultatsidor">
      {page>1&&<Link rel="prev" href={url({sida:String(page-1)})}>← Föregående</Link>}
      {Array.from({length:pages},(_,i)=>i+1).map(n=>n===page?<strong aria-current="page" key={n}>{n}</strong>:
        <Link prefetch={false} key={n} aria-label={'Sida '+n} href={url({sida:String(n)})}>{n}</Link>)}
      {page<pages&&<Link rel="next" href={url({sida:String(page+1)})}>Nästa →</Link>}
    </nav>}
    <p className="sv-note">Streck betyder att uppgiften saknas. Priser är frånpriser vid insamlingstillfället. Effekt kan avse nominell effekt eller annan angiven effekt. Se respektive modell för källa och datum.</p>
    {!filtered&&page===1&&<Reading topics={topics}/>}
  </div></div>
}
