import { Trail } from '@/components/guide/trail';
import { Articles } from '@/components/guide/sections';

export const metadata={title:'Guider till kaminer och vedspisar',description:'Jämför smala braskaminer, priser, smalspisar för köket och ugnsmått med våra guider till eldstäder.',alternates:{canonical:'/guider'}};
export default function Page(){
  return <div className="sv"><div className="sv-wrap sv-page">
    <Trail steps={[{name:'Guider'}]}/>
    <h1>Guider inför ditt <em>val</em></h1>
    <p className="sv-lead">Jämför modeller utifrån utrymmet du har och hur du vill använda eldstaden.</p>
    <Articles/>
  </div></div>
}
