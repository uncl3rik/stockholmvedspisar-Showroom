import { Trail } from '@/components/guide/trail';
import { Brands } from '@/components/guide/sections';
import { brands } from '@/lib/guide-data';

export const metadata={title:'Varumärken för kaminer och vedspisar',description:'Utforska eldstäder från Jøtul, Kratki, Contura och fler märken. Jämför mått och priser och sök även i arkivet över utgångna modeller.',alternates:{canonical:'/varumarken'}};
export default function Page(){
  return <div className="sv"><div className="sv-wrap sv-page">
    <Trail steps={[{name:'Varumärken'}]}/>
    <h1>Varumärken</h1>
    <p className="sv-lead">Utforska eldstäder från {brands.length} varumärken. Antalet utföranden inkluderar modeller med obekräftad status. Utgångna modeller hittar du i respektive arkiv.</p>
    <Brands list={brands}/>
  </div></div>
}
