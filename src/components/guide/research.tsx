import Link from 'next/link';
import { available, bySlug } from '@/lib/guide-data';
import { insert520, measured, median } from '@/lib/comparison';
import { measure, type Product } from '@/lib/guide';
import { Footprints } from './footprints';
import { GlassSeries } from './comparison';

const stoves=available.filter(measured).filter(p=>p.category==='Braskamin');
const priced=stoves.filter(p=>p.price).sort((a,b)=>a.price!-b.price!);
const narrow=stoves.filter(p=>p.width<=450);
const compact=narrow.filter(p=>p.depth<=400);
const budget=priced.filter(p=>p.price!<=20000);
const money=(n:number)=>n.toLocaleString('sv-SE')+' kr';
const get=(slug:string)=>bySlug.get(slug);

export function InsertStudy(){
  const models=insert520.map(slug=>{
    const p=get(slug);
    if(!p||!measured(p)||!p.glazing||!p.height)throw Error('Kontrollera glas och mått för '+slug);
    return p;
  });
  const [front,left,right,both]=models;
  const dates=models.map(p=>p.date).sort();
  return <>
    <h1>Jøtul I 520 – F, FL, FR eller FRL?</h1>
    <p>Stockholm Vedspisar · Produktuppgifter från {dates[0]}{dates.at(-1)!==dates[0]&&' till '+dates.at(-1)}</p>
    <p>Vilken väg ser du elden från soffan? Om du sitter rakt framför insatsen kan <strong>I 520 F</strong> med glas i fronten räcka. För att också se elden från matbordet till vänster finns <strong>FL</strong>. Ligger matbordet till höger är det <strong>FR</strong> du ska titta på. <strong>FRL</strong> har glas åt båda hållen.</p>
    <GlassSeries models={models}/>
    <h2>Vad skiljer FL och FR?</h2>
    <p>Ställ dig vänd mot fronten. FL har sidoglaset till vänster och FR till höger. Bokstäverna visar var glaset sitter. Hur luckan öppnas behöver du kontrollera separat.</p>
    {left.width===right.width&&left.height===right.height&&left.depth===right.depth&&<p>
      Båda är {measure(left.width)} breda, {measure(left.height)} höga och {measure(left.depth)} djupa.
      {left.price&&left.price===right.price?' De har också samma frånpris på '+money(left.price)+'.':''}
      {' '}På en måttritning kan det därför vara lätt att förväxla dem. Kontrollera modellnamnet mot den sida du vill se elden från.
    </p>}
    <h2>Hur ändras bredden med fler glas?</h2>
    {front.width>both.width&&<p>Modellen med glas på tre sidor är faktiskt <strong>{measure(front.width-both.width)} smalare</strong> än modellen med enbart frontglas.
      {front.price&&both.price&&both.price>front.price?' Skillnaden i frånpris är '+money(both.price-front.price)+'.':''}</p>}
    <div className="sv-table"><table>
      <thead><tr><th>Modell</th><th>Bredd</th><th>Höjd</th><th>Djup</th><th>Artikelnummer</th></tr></thead>
      <tbody>{models.map(p=><tr key={p.slug}>
        <th scope="row"><Link href={'/eldstader/'+p.slug}>{p.name}</Link></th>
        <td>{measure(p.width)}</td><td>{measure(p.height)}</td><td>{measure(p.depth)}</td><td>{p.sku}</td>
      </tr>)}</tbody>
    </table></div>
    <p>Här jämför vi själva insatserna. Yttermåtten säger inte hur stor den färdiga omramningen blir. Kontrollera ritningen för rätt artikelnummer innan du bestämmer placeringen.</p>
    <h2>Källor hos Jøtul</h2>
    <p>Jämför tillverkarens uppgifter om {models.map((p,i)=><span key={p.slug}>
      {i===0?'':i===models.length-1?' och ':', '}<a href={p.source}>{p.name}</a>
    </span>)}. {front.detailSource&&<a href={front.detailSource}>Se glasens placering i Jøtuls manual, sidan 16.</a>}</p>
  </>;
}

export function SizeStudy(){
  const examples=['jotul-f-602-eco','morso-1412','contura-110'].map(get).filter((p):p is Product=>!!p);
  return <>
    <h2>Vilka är både smala och grunda?</h2>
    <p>Av {stoves.length} braskaminer med jämförbara mått är <strong>{narrow.length} högst 45 cm breda</strong>. Med en gräns på 40 cm i djup återstår {compact.length} utföranden från {new Set(compact.map(p=>p.brand)).size} märken. {compact.filter(p=>p.price).length} av dem har ett frånpris i katalogen.</p>
    <Footprints items={examples}/>
    <p><Link href="/typ/braskaminer?bredd=450&djup=400&sort=djup&status=matt">Visa braskaminer upp till 45 × 40 cm, grundast först</Link></p>
  </>;
}

export function PriceStudy(){
  const middle=median(priced.map(p=>p.price!));
  const cheapest=priced[0];
  const sample=budget.filter(p=>p.width<=450&&p.depth<=400);
  const dates=priced.map(p=>p.date).sort();
  const first=get('jotul-f-602-eco'),second=get('morso-1412');
  return <>
    <h1>Vad kostar en braskamin?</h1>
    <p>Stockholm Vedspisar · {dates[0]}{dates.at(-1)!==dates[0]&&' till '+dates.at(-1)}</p>
    {middle!==null&&<p>Medianen av de {priced.length} frånpriserna i vårt urval är <strong>{money(middle)}</strong>. Det lägsta är {money(cheapest.price!)} för <Link href={'/eldstader/'+cheapest.slug}>{cheapest.brand} {cheapest.name}</Link>. Priserna gäller själva kaminen. Skorsten, frakt och installation kan tillkomma.</p>}
    <h2>Braskaminer upp till 20 000 kr</h2>
    <p>{budget.length} utföranden ligger inom den prisgränsen. Begränsar du också bredden till 45 cm och djupet till 40 cm återstår <Link href="/typ/braskaminer?bredd=450&djup=400&pris=20000&sort=pris&status=matt">{sample.length} utföranden</Link>. Vid högst 40 cm i båda riktningarna återstår <Link href="/typ/braskaminer?bredd=400&djup=400&pris=20000&sort=pris&status=matt">{sample.filter(p=>p.width<=400).length}</Link>.</p>
    <div className="sv-table"><table>
      <thead><tr><th>Modell</th><th>Bredd</th><th>Djup</th><th>Frånpris</th></tr></thead>
      <tbody>{budget.map(p=><tr key={p.slug}>
        <td><Link href={'/eldstader/'+p.slug}>{p.brand} {p.name}</Link></td>
        <td>{p.width} mm</td><td>{p.depth} mm</td><td>{money(p.price!)}</td>
      </tr>)}</tbody>
    </table></div>
    {first&&second&&measured(first)&&measured(second)&&first.price&&second.price&&first.price<=20000&&second.price<=20000&&<>
      <h2>Vad skiljer Jøtul F 602 ECO från Morsø 1412?</h2>
      <p>Prisskillnaden är {money(Math.abs(first.price-second.price))}. {first.width<second.width&&first.depth>second.depth&&<>Jøtul F 602 ECO är {measure(second.width-first.width)} smalare men {measure(first.depth-second.depth)} djupare än Morsø 1412. </>}Om utrymmet är avgörande kan du <Link href="/guider/smala-braskaminer">jämföra fler smala och grunda braskaminer</Link>.</p>
      <Footprints items={[first,second]}/>
    </>}
    <h2>Hur långt räcker budgeten?</h2>
    <p>Med ytterligare 5 000 kr ökar urvalet från {budget.length} till {priced.filter(p=>p.price!<=25000).length} utföranden. Välj ett antal för att se exakt vilka kaminer som ryms inom budgeten. I sista kolumnen begränsar vi även bredd och djup till 45 × 40 cm.</p>
    <div className="sv-table"><table>
      <thead><tr><th>Maxpris</th><th>Alla mått</th><th>Max 45 × 40 cm</th></tr></thead>
      <tbody>{[20000,25000,30000,40000,50000].map(limit=>{
        const within=priced.filter(p=>p.price!<=limit);
        const small=within.filter(p=>p.width<=450&&p.depth<=400);
        const url='/typ/braskaminer?pris='+limit+'&sort=pris&status=matt';
        return <tr key={limit}>
          <th scope="row">{money(limit)}</th>
          <td><Link href={url}>{within.length} st</Link></td>
          <td><Link href={url+'&bredd=450&djup=400'}>{small.length} st</Link></td>
        </tr>;
      })}</tbody>
    </table></div>
    <h2>Vilka priser räknas med?</h2>
    <p>Vi utgår från {stoves.length} listade braskaminer med jämförbara yttermått. {stoves.length-priced.length} saknar pris i kronor och är utelämnade ur prisberäkningen. Varje utförande räknas en gång, även om samma modell finns i flera utföranden. Märken med många utföranden påverkar därför medianen mer. Resultaten gäller vårt urval.</p>
  </>;
}
