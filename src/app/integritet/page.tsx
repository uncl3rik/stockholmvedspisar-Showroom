import { Crumbs } from '@/components/guide/sections';
import { contactEmail, contactHref, formspreeEndpoint } from '@/lib/contact';
import { siteCreator } from '@/lib/site';
export const metadata={title:'Integritet & bildinformation',description:'Om dina uppgifter vid kontakt, lokalt sparade skisser och favoriter samt bilder i katalogen.',alternates:{canonical:'/integritet'}};
export default function Page(){return <div className="sv"><article className="sv-wrap sv-page sv-article">
<Crumbs><span>Integritet & bilder</span></Crumbs>
<h1>Integritet & bilder</h1>
<h2>Kontaktformuläret</h2>
{formspreeEndpoint() ? <p>När du skickar formuläret överförs namn, e-postadress och meddelande via Formspree till oss för att vi ska kunna besvara din förfrågan. Om du bifogar en bild skickas också bilden via Formspree. Du kan också välja att skicka uppgifterna i din egen mejlapp.</p> :
  <p>Formuläret öppnar ett utkast med namn, e-postadress och meddelande i din mejlapp. Du väljer själv när du vill skicka det.</p>}
<p>Vid en prisförfrågan följer en sammanfattning och länk till skissen med automatiskt. Kontaktuppgifterna sparas inte i webbläsarens skisser.</p>
<p>Kontakta {siteCreator} på <a className="sv-email" href={contactHref}>{contactEmail}</a> om du har frågor om dina uppgifter eller vill be oss radera en förfrågan.</p>
<h2>Sparade eldstäder</h2><p>När du trycker på hjärtat sparas modellens adress lokalt i din webbläsare. Tryck igen eller rensa webbplatsdata för att ta bort den.</p>
<h2>Ljusläge</h2><p>Färgerna följer solen i Stockholm. Väljer du ett annat ljusläge sparas det i den här webbläsaren tills du väljer ”Följ solen i Stockholm”. Din plats används aldrig.</p>
<h2>Sparade designer och länkar</h2><p>Med ”Spara min skiss” lagras upp till tio utkast lokalt i den webbläsare du använder. De kan försvinna om du rensar webbplatsdata. En nedladdad bild eller textfil sparas på din enhet.</p><p>Designens val finns i den delbara länken. Alla som får länken kan öppna designen. Namn, e-postadress och meddelande ingår inte i länken. Att spara en skiss skickar ingen förfrågan.</p>
<h2>Användning av designverktyget</h2><p>För att förbättra verktyget räknar vi hur ofta besökare börjar designa, sparar en skiss, kopierar en länk eller öppnar och skickar en prisförfrågan. Mätningen skickar bara händelsens namn till vår webbserver, utan kakor, kontaktuppgifter eller skissens innehåll.</p>
<h2>Produktbilder och miljöer</h2><p>Miljöbilder och typbilder är illustrationer. Även kaminen i en miljöbild är illustrerad och kan skilja sig från den föreslagna modellen. Bilderna visar inga utförda installationer. Kratkis produktbilder kommer från Norrtelje Eldstäder.</p><p>Rummet, materialproverna och eldstaden i designverktyget är illustrationer. Utseende och proportioner kan skilja sig från det färdiga resultatet.</p>
<h2>Design och tekniska uppgifter</h2><p>Designverktyget är endast till för inspiration och är inte ett bygg- eller installationsunderlag. Kontrollera alltid mått, säkerhetsavstånd och tillverkarens dokumentation för vald modell inför köp och installation.</p>
</article></div>}
