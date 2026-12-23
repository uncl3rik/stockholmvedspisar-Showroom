import { Trail } from '@/components/guide/trail';
import { Articles } from '@/components/guide/sections';

export const metadata={title:'Guider till kaminer, vedspisar och spiskassetter',description:'Jämför mått, effekt och priser på braskaminer, vedspisar och spiskassetter. Läs om täljsten, bygglov och anmälan inför installationen.',alternates:{canonical:'/guider'}};
export default function Page(){
  return <div className="sv"><div className="sv-wrap sv-page">
    <Trail steps={[{name:'Guider'}]}/>
    <h1>Guider inför ditt <em>val</em></h1>
    <p className="sv-lead">Jämför mått, värme och pris. Se också vad du behöver kontrollera innan du installerar en eldstad.</p>
    <Articles/>
  </div></div>
}
