import Link from 'next/link';
import { Hearth } from '@/components/guide/hearth';
import { redirect } from 'next/navigation';
import { types, type Query } from '@/lib/guide';
import { popular, brands, rooms } from '@/lib/guide-data';
import { Rooms } from '@/components/guide/rooms';
import { Search } from '@/components/guide/search';
import { Articles, Brands, SectionTitle } from '@/components/guide/sections';
import { siteCreator, siteUrl } from '@/lib/site';

export const metadata={alternates:{canonical:'/'}};

export default async function Home({searchParams}:{searchParams:Promise<Query>}){
  const query=await searchParams;
  if(query.modell||query.variant||query.steg||query.offert||query.format||query.konfiguration){
    const params=new URLSearchParams();
    for(const [key,value] of Object.entries(query)){
      if(value) for(const v of [value].flat())params.append(key,v);
    }
    redirect('/designa?'+params);
  }
  return <div className="sv">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      '@context':'https://schema.org','@type':'WebSite',name:'Stockholm Vedspisar',
      url:siteUrl+'/',inLanguage:'sv-SE',creator:{'@type':'Organization',name:siteCreator}
    }).replace(/</g,'\\u003c')}}/>
    <section className="sv-hero">
      <div className="sv-wrap">
      <div className="sv-hero-copy">
        <p className="sv-kicker">Sveriges eldstadsguide</p>
        <h1 className="rubrik">Hitta rätt <em>eldstad</em></h1>
        <p className="sv-intro">Jämför mått, effekt och priser på kaminer, vedspisar och insatser från {brands.length} varumärken.</p>
        <Search/>
        <div className="sv-popular"><span>Populärt</span>{popular.map(b=>
          <Link href={'/varumarken/'+b.id} key={b.id}>{b.name}</Link>)}</div>
      </div>
      <Hearth/>
      </div>
    </section>
    <div className="sv-wrap sv-home">
      <section>
        <SectionTitle title="Utforska efter typ" action="Alla eldstäder" href="/eldstader"/>
        <div className="sv-types">
          {types.map(t=><Link className="belyst varm" key={t.id} href={'/typ/'+t.id}>
            <span aria-hidden="true" className="sv-type-art" data-type={t.id}/>
            <span>{t.label}</span>
          </Link>)}
        </div>
      </section>
      <section>
        <SectionTitle title="Populära varumärken" action="Alla varumärken" href="/varumarken"/>
        <Brands list={popular}/>
      </section>
      {rooms.length>0&&<section>
        <SectionTitle title="Rumsinspiration" action="Alla rum" href="/inspiration"/>
        <Rooms entries={rooms.slice(0,3)} preview/>
      </section>}
      <section>
        <SectionTitle title="Guider inför ditt val" action="Alla guider" href="/guider"/>
        <Articles limit={6}/>
      </section>
    </div>
  </div>
}
