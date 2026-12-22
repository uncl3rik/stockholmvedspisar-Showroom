import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bySlug } from '@/lib/guide-data';
import { measure, type Product } from '@/lib/guide';
import { measured, type Measured } from '@/lib/comparison';
import { inspiration } from '@/lib/inspiration';
import { Gallery } from '@/components/guide/gallery';
import { Icon } from '@/components/guide/icons';
import { Trail } from '@/components/guide/trail';
import { Footprints } from '@/components/guide/footprints';
import { InspirationLinks } from '@/components/guide/inspiration-links';

type Props={params:Promise<{slug:string}>};
const topicFor=(slug:string)=>inspiration.find(t=>t.slug===slug)??notFound();
const name=(p:Product)=>p.brand+' '+p.name;
export const generateStaticParams=()=>inspiration.map(({slug})=>({slug}));

export async function generateMetadata({params}:Props){
  const {slug,title,description,cover}=topicFor((await params).slug);
  const scene=bySlug.get(cover)?.scene;
  return {
    title,description,alternates:{canonical:'/inspiration/'+slug},
    openGraph:{title,description,type:'article',locale:'sv_SE',siteName:'Stockholm Vedspisar',
      images:scene?[{url:scene.src,alt:'Illustration. '+scene.alt}]:[]}
  };
}

function RoomPicture({product,priority=false}:{product:Product;priority?:boolean}){
  if(!product.scene)return null;
  return <Gallery title={name(product)} modelHref={'/eldstader/'+product.slug} scene={product.scene} priority={priority} compact={!priority}/>;
}

function Comparison({items,slug}:{items:Measured[];slug:string}){
  const [a,b,c]=items;
  if(!a||!b||!c)return null;
  if(slug==='modern-svart-braskamin'){
    if(a.width!==c.width||a.depth!==c.depth||!a.height||!c.height)return null;
    return <p>{name(a)} och {name(c)} har samma yttermått på golvet, {measure(a.width,'')} × {measure(a.depth)}.
      På höjden skiljer det <strong>{measure(Math.abs(c.height-a.height)/10,'cm')}</strong>.</p>;
  }
  const [wide,narrow]=a.width>b.width?[a,b]:[b,a];
  if(wide.depth>=narrow.depth)return null;
  return <p>{name(wide)} är {measure((wide.width-narrow.width)/10,'cm')} bredare än {name(narrow)} men
    samtidigt <strong>{measure((narrow.depth-wide.depth)/10,'cm')} grundare</strong>.</p>;
}

export default async function Page({params}:Props){
  const topic=topicFor((await params).slug);
  const cover=bySlug.get(topic.cover);
  const examples=topic.examples.flatMap(e=>{
    const product=bySlug.get(e.slug);
    return product&&measured(product)?[{...e,product}]:[];
  });
  const items=examples.map(e=>e.product);
  const front=topic.slug==='modern-svart-braskamin';
  return <div className="sv"><article className="sv-wrap sv-page sv-story">
    <Trail steps={[{name:'Inspiration',href:'/inspiration'},{name:topic.title}]}/>
    <header className="sv-story-top">
      <div>
        <span className="sv-kicker">Rumsinspiration</span>
        <h1>{topic.title.slice(0,topic.title.lastIndexOf(' ')+1)}<em>{topic.title.split(' ').at(-1)}</em></h1>
        <p className="sv-lead">{topic.lead}</p>
        <a className="sv-link" href="#jamfor">Jämför {front?'bredd och höjd':'bredd och djup'} <Icon name="down"/></a>
      </div>
      {cover?.scene&&measured(cover)&&<figure>
        <RoomPicture product={cover} priority/>
        <figcaption><Link className="sv-link" href={'/eldstader/'+cover.slug}>Liknande modell · {name(cover)} <Icon/></Link></figcaption>
      </figure>}
    </header>
    <section>
      <h2>{topic.heading}</h2>
      <p className="sv-note">Rummen är illustrationer. Utseende och proportioner kan skilja sig från modellerna vi länkar till.</p>
      <div className="sv-story-grid">
        {examples.map(({product:p,title,copy})=><div key={p.slug}>
          <RoomPicture product={p}/>
          <h3>{title}</h3>
          <p>{copy}</p>
          <Link className="sv-link" href={'/eldstader/'+p.slug}>{name(p)} <Icon/></Link>
          <span>{measure(p.width,'')} × {measure(front?p.height:p.depth)} · bredd × {front?'höjd':'djup'}</span>
        </div>)}
      </div>
    </section>
    <section className="sv-story-comparison" id="jamfor">
      <div>
        <h2>{topic.question}</h2>
        <Comparison items={items} slug={topic.slug}/>
        <p>{topic.tip}</p>
        <Link href={topic.href} className="sv-link">{topic.action} <Icon/></Link>
      </div>
      <Footprints items={items} front={front}/>
    </section>
    <p className="sv-note">Måtten gäller själva kaminen. På modellsidorna hittar du källa och datum. Kontrollera alltid installation och avstånd i tillverkarens aktuella anvisningar.</p>
    <InspirationLinks exclude={topic.slug}/>
  </article></div>;
}
