import Link from 'next/link';
import { Trail } from '@/components/guide/trail';
import { products, available } from '@/lib/guide-data';
import { indexable } from '@/lib/guide';

export const metadata={
  title:'Så jämför vi eldstäder – urval, priser och källor',
  description:'Se vilka uppgifter vi hämtar, hur mått och priser jämförs och hur du kan rapportera fel i Stockholm Vedspisars katalog.',
  alternates:{canonical:'/om-katalogen'}
};
export default function Method(){
  const comparable=available.filter(indexable);
  const dated=available.map(p=>p.date).sort();
  const prices=comparable.filter(p=>p.price);
  return <div className="sv"><article className="sv-wrap sv-page sv-article">
    <Trail steps={[{name:'Så jämför vi'}]}/>
    <h1>Så jämför vi eldstäder</h1>
    <p>Stockholm Vedspisar · Källor insamlade {dated[0]} till {dated.at(-1)}</p>
    <p>Vi hjälper dig att jämföra eldstäder och tar också emot förfrågningar om eldstadsprojekt. Att en produkt finns i katalogen innebär inget löfte om leverans eller lagerstatus.</p>
    <h2>Vad ingår i urvalet?</h2>
    <p>Vi samlar produktuppgifter från tillverkare, leverantörer och återförsäljare med information för den svenska marknaden. Urvalet är ofullständigt. Se <Link href="/varumarken">alla märken i katalogen</Link>.</p>
    <p>De {products.length} utförandena inkluderar {products.length-available.length} utgångna i arkivet och {available.filter(p=>p.status==='unknown').length} med obekräftad status. Färg, lucka eller anslutning kan ge flera utföranden av samma modell. Listad betyder att produkten förekom i källans sortiment vid insamlingen.</p>
    <h2>Vilka uppgifter går att jämföra?</h2>
    <p>Våra beräkningar använder {comparable.length} listade utföranden utan öppna granskningsflaggor, med bredd samt höjd eller djup. Varje jämförelse kräver dessutom att de mått som används finns angivna. Vanliga sökresultat visar även poster under granskning.</p>
    <p>Vi räknar om mått med känd enhet till millimeter. Tomma fält räknas aldrig som noll. Modeller med samma bredd och djup kan ha olika form. Figurerna visar yttermått uppifrån och utelämnar säkerhetsavstånd. Använd tillverkarens aktuella ritning för det exakta utförandet inför installation.</p>
    <p>Vi skiljer på nominell effekt och annan angiven effekt på produktsidorna. När källan bara anger ett intervall visar vi det där det går att tolka. Vi har inte själva proveldat produkterna.</p>
    <h2>Vad visar skisserna?</h2>
    <p>Typskisserna visar bredd, höjd och djup i millimeter. De är förenklade och har olika skala. Jämför måttsiffrorna och titta på tillverkarens bilder för att se glasets placering, luckor och material. För installation behöver du tillverkarens måttritning.</p>
    <h2 id="alternativ">Hur väljer vi alternativ?</h2>
    <p>Först visar vi andra utföranden i samma serie, eller jämför modeller från samma märke med samma bredd och djup. Här kan till exempel glas, färg, höjd eller anslutning skilja sig.</p>
    <p>För andra storlekar väljer vi bland de återstående utförandena i samma produktkategori. Vi summerar skillnaden i bredd och djup i millimeter och visar den närmaste storleken först. För det andra alternativet prioriterar vi ett lägre frånpris, mindre djup eller mindre bredd om det första alternativet saknar den fördelen. Jämförelsen gäller yttermått. Kontrollera alltid varje modells ritning och installationskrav.</p>
    <h2 id="priser">Hur beräknas priset?</h2>
    <p>För {prices.length} av de {comparable.length} utförandena har vi ett frånpris i svenska kronor. Det är det lägsta pris vi har registrerat för utförandet i källan. Det kan bero på färg och utrustning. En median avser mitten av den sorterade prislistan, där varje utförande med pris räknas en gång.</p>
    <p>Priserna är ögonblicksbilder. Frakt, tillbehör, skorsten och installation kan tillkomma. Kontrollera alltid datumet och länken till prisuppgiften på modellsidan.</p>
    <p>På produktsidan jämför vi frånpriset med medianen bland utföranden som har pris, bredd och djup i samma produktkategori. Vi räknar även med modellen du tittar på. I prislinjen står pricken för modellens frånpris och strecket för medianen. Kategorierna kan vara smalare än sortimentet i menyn. Exempelvis räknas insatser och spiskassetter var för sig.</p>
    <h2>Har du hittat ett fel?</h2>
    <p>Välj ”Fråga om modellen” på produktsidan för att få med modellnamnet. Beskriv gärna vad som behöver ändras och länka till underlaget. Du kan också <Link href="/kontakt">kontakta Stockholm Vedspisar</Link> direkt.</p>
  </article></div>;
}
