import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bySlug, available } from '@/lib/guide-data';
import { measure, power, price, status, indexable, types } from '@/lib/guide';
import { Icon } from '@/components/guide/icons';
import { Trail } from '@/components/guide/trail';
import { Reading } from '@/components/guide/reading';
import { Footprints } from '@/components/guide/footprints';
import { alternatives, measured, variants } from '@/lib/comparison';
import { ChoiceList, GlassSeries, PriceContext } from '@/components/guide/comparison';
import { Results } from '@/components/guide/results';
import { Save } from '@/components/guide/save';
import { Gallery } from '@/components/guide/gallery';
import { inspiration } from '@/lib/inspiration';

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){
  const p=bySlug.get((await params).slug)??notFound();
  const title=p.brand+' '+p.name;
  const attributes=['mått'];
  if(p.price)attributes.push('pris');
  if(p.power||p.powerRange)attributes.push('effekt');
  return {
    title:title+' – '+new Intl.ListFormat('sv-SE').format(attributes),
    description:[p.category+' '+title,p.glazing||p.door,p.width&&'Bredd '+measure(p.width),p.depth&&'Djup '+measure(p.depth),(p.power||p.powerRange)&&'Effekt '+power(p),p.price&&price(p),p.documents.length?'Se dokument och jämför modeller.':'Se produktuppgifter och källa.'].filter(Boolean).join(' · '),
    alternates:{canonical:'/eldstader/'+p.slug},robots:{index:indexable(p),follow:true}
  };
}

export default async function Page({params}:Props){
  const p=bySlug.get((await params).slug)??notFound();
  const title=p.brand+' '+p.name;
  const type=types.find(t=>t.categories.includes(p.category))!;
  const topic=inspiration.find(t=>t.cover===p.slug||t.examples.some(e=>e.slug===p.slug));
  const current=measured(p)?p:null;
  const choices=current?variants(current,available):[];
  const nearby=current?alternatives(current,available,choices):[];
  const glassSeries=current&&/^jotul-i-(520|620)-/.test(p.slug)&&choices.length===3&&
    [current,...choices].every(x=>x.glazing)?[current,...choices].sort((a,b)=>a.slug.localeCompare(b.slug)):[];
  const siblings=available.filter(x=>x.slug!==p.slug&&x.model===p.model&&!choices.some(n=>n.slug===x.slug)&&!nearby.some(n=>n.slug===x.slug));
  const related=current?[]:available.filter(x=>x.model!==p.model&&x.category===p.category&&indexable(x)).slice(0,3);
  const specs=[
    ['Bredd',measure(p.width)],['Höjd',p.heightRange||measure(p.height)],['Djup',measure(p.depth)],
    [p.nominal?'Nominell effekt':'Angiven effekt',power(p)],['Vikt',measure(p.weight,'kg')],
    ['Verkningsgrad',p.efficiencyLimit||measure(p.efficiency,'%')],['Vedlängd',measure(p.logs,'cm')],
    ['Glas',p.glazing],['Lucka',p.door],['Färg och yta',p.finish],
    ['Rökanslutning',p.outlet?.replace(/Topp?/g,'Topp').replace('Rear','Bak')],
    ['Ugn (B × H × D)',p.oven&&p.oven.join(' × ')+' mm'],['Artikelnummer',p.sku],
  ].filter(([,value])=>value&&value!=='–');
  const docs=[...new Set([...(p.sheet?[p.sheet]:[]),...p.documents])];
  return <div className="sv"><div className="sv-wrap sv-page">
    <Trail steps={[{name:'Varumärken',href:'/varumarken'},{name:p.brand,href:'/varumarken/'+p.brandId},{name:p.name}]}/>
    <div className="sv-detail">
      <div>
        <Link className="sv-kicker" href={'/typ/'+type.id}>{p.category}</Link>
        <h1>{title}</h1>
        {current&&(nearby.length>0||choices.length>0)&&<a className="sv-compare-jump" href="#jamfor">
          {glassSeries.length?'Jämför glas på fyra utföranden':'Jämför med '+(nearby.length+choices.length)+' alternativ'} <Icon name="down" size={16}/>
        </a>}
        {p.status!=='listed'&&<p className="sv-warning">{status(p)}. {p.retailer?'Uppgifterna kommer från en återförsäljare. Kontrollera aktuellt utförande hos tillverkaren.':'Modellen finns i arkivet.'}</p>}
        {p.review&&p.status!=='unknown'&&<p className="sv-warning">Under granskning. Vissa uppgifter är ofullständiga eller behöver bekräftas.</p>}
        <Gallery key={p.slug} scene={p.scene} title={title} sketch={p.sketch}
          photos={p.photos??(p.image?[{src:p.image,alt:'Produktbild'}]:[])} source={p.source} priority/>
        {p.price&&<p className="sv-price">{price(p)} <small>enligt källan {p.date}</small></p>}
        {current&&<PriceContext current={current}/>}
        <div className="sv-choices">
          <Save slug={p.slug} name={title} full/>
          <Link className="sv-btn" href={'/kontakt?produkt='+p.slug}>Fråga om modellen <Icon name="up" size={16}/></Link>
        </div>
        {!p.scene&&!p.sketch&&nearby.length>0&&<Footprints items={[p,...nearby]} current={p.slug}/>}
      </div>
      <section className="sv-specs belyst">
        <h2>Produktuppgifter</h2>
        {specs.length?<dl>{specs.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>:<p>Tekniska uppgifter saknas för det här utförandet.</p>}
        <p className="sv-note">Uppgifter hämtade {p.date}. Kontrollera alltid mått och installation i tillverkarens aktuella dokumentation.</p>
        <a className="sv-link" href={p.source}>{p.retailer?'Till återförsäljaren':'Till tillverkaren'} <Icon name="up" size={16}/></a>
        {p.priceSource&&<a href={p.priceSource} className="sv-link">Priskälla <Icon name="up"/></a>}
        {p.detailSource&&<a href={p.detailSource} className="sv-link">Källa för glasets placering <Icon name="up"/></a>}
        {docs.length>0&&<details><summary>Dokument ({docs.length})</summary>{docs.map((url,i)=>
          <a key={url} href={url}>{i+1}. {url===p.sheet?'Produktblad':/manual/i.test(url)?'Manual':/dop[_-]/i.test(url)?'Prestandadeklaration':'Produktdokument'} <Icon name="up" size={15}/></a>
        )}</details>}
      </section>
    </div>
    {siblings.length>0&&<><h2>Andra utföranden</h2><Results items={siblings}/></>}
    {current?<div id="jamfor">
      {glassSeries.length?<section className="sv-comparison">
        <h2>Vilken sida ska ha glas?</h2>
        <GlassSeries models={glassSeries} current={current}/>
      </section>:<ChoiceList current={current} items={choices} heading={'Jämför med andra modeller från '+p.brand}/>}
      {nearby.length>0&&<>
        {(p.scene||p.sketch)&&<div className="sv-wide-plans"><Footprints items={[p,...nearby]} current={p.slug}/></div>}
        <ChoiceList current={current} items={nearby} heading="Andra mått och priser"/>
      </>}
      <p className="sv-note">Måtten anges som bredd × djup. Frånpriserna gäller själva produkten. Utrustning, frakt och installation kan tillkomma. <Link href="/om-katalogen#alternativ">Så väljer vi alternativ</Link></p>
    </div>:related.length>0&&<><h2>Fler {type.label.toLocaleLowerCase('sv-SE')}</h2><Results items={related}/></>}
    {p.scene&&<Link href={topic?'/inspiration/'+topic.slug:'/inspiration'} className="sv-link">
      {topic?topic.title+' – se rum och jämför mått':'Se fler kaminmiljöer'} <Icon/>
    </Link>}
    <Reading topics={[type.id]}/>
  </div></div>
}
