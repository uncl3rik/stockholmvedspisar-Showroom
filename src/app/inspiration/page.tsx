import { Trail } from '@/components/guide/trail';
import { Rooms } from '@/components/guide/rooms';
import { rooms } from '@/lib/guide-data';
import { InspirationLinks } from '@/components/guide/inspiration-links';

export const metadata={
  title:'Inspiration för braskaminer i stuga, villa och lägenhet',
  description:'Utforska kaminmiljöer från lantkök till fjällstuga. Se hur färg, material och form påverkar rummet och jämför modeller med liknande uttryck.',
  alternates:{canonical:'/inspiration'}
};

export default function Page(){
  return <div className="sv"><div className="sv-wrap sv-page sv-inspiration">
    <Trail steps={[{name:'Inspiration'}]}/>
    <div className="sv-inspiration-intro">
      <div>
        <h1>Kaminer i olika <em>hem</em></h1>
        <p className="sv-lead">Utforska {rooms.length} rum och hitta kaminer med liknande form. Illustrationerna kan skilja sig från modellernas verkliga utseende och mått.</p>
      </div>
      <InspirationLinks/>
    </div>
    <Rooms entries={rooms}/>
  </div></div>;
}
