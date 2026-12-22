# SEO inför första publiceringen av Stockholm Vedspisar

Granskning den 22 december 2026 · Lokal produktionsversion · [Arbetslista per utförande](seo-arbetslista.tsv) · [90-dagarsplan](seo.md)

**Rekommendation.** Lansera när avsändaren, kontaktvägen, de viktigaste jämförelserna och domänens inställningar är kontrollerade. Behåll de 420 produktsidor som uppfyller dagens urval. Satsa först på att svara på frågan *vilka modeller ryms inom mina mått och min budget?* Låt svenska jämförelser ge räckvidd i hela landet. Mät lokala uppdrag separat om Stockholm är ett bekräftat verksamhetsområde.

## Genomfört efter granskningen

I den nya lokala versionen finns [Jøtul I 520-guiden](http://127.0.0.1:3000/guider/jotul-i-520), 420 produktsidor med jämförelser och 361 prisdiagram. 200 utföranden visar glasuppgifter. De två skissidorna har fått noindex, /installation går direkt till katalogen och startsidan anger webbplatsnamn med WebSite. De tre sökexemplen längre ned ger nu träffar. SEO-testet kontrollerar 454 adresser i kartan och 56 fortsättningssidor.

Arbetslistan och siffrorna i den ursprungliga granskningen nedan visar utgångsläget före dessa ändringar. Kontroll av källor, kontaktuppgifter och domän inför publicering kvarstår.

## Före publicering

| Vem | Åtgärd | Klart när |
|---|---|---|
| Verksamheten | Visa vem som driver Stockholm Vedspisar, vad ni faktiskt erbjuder, var ni arbetar och hur ni nås. Länka från kontakt och metodsidan. Ange vem som granskar guiderna och hur ev. ersättning påverkar urvalet. | En besökare kan skilja en katalogpost från en produkt ni själva säljer och vet vem som svarar. Uppgifterna är bekräftade. |
| Verksamheten | Kontrollera att mejllänkar och eventuell automatisk leverans via Formspree går till karl-erik@jeanbaptiste.se enligt [kontaktflödet](contact.md). | Ett godkänt prov från en modellsida når rätt inkorg med modellnamnet. Inget formulär skickades vid denna granskning. |
| Redaktionen | Börja med de **19 utföranden** som de fyra guiderna länkar till. Kontrollera modell, måttenhet, frånpris, datum, dokument och källa. Märk illustrerade miljöer som i dag. | Uppgifterna i artikel, tabell, produkt och filtrerat urval stämmer överens. Avvikelser rättas eller tas ur jämförelsen. Signera i arbetslistan. |
| Teknik | Kontrollera slutdomän, HTTPS, eventuella gamla adresser, åtkomst, robots.txt, huvudlänkar och webbplatskarta på den verkliga värden. Behåll .shop separat. | Avsedd .se-adress ger 200, övriga avsedda domänvarianter går direkt dit och en testad produktsida får indexeras. Ingen testmiljö blandas in. |
| Teknik | Avgör om de två gamla skissidorna ska synas i sök. Jag rekommenderar `noindex` om de finns kvar som verktygssteg. Se över den gamla installationslänken. | Både gamla bokmärken och sökbesök får en rimlig destination. Uppdatera testerna med det beslutet. |

Bilder till alla produkter, fullständig Kratki-täckning och fler artiklar kan vänta. [Googles frågor för att bedöma innehåll](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) är användbara vid slutgranskningen. Kan besökaren förstå källan, få ett eget underbyggt svar och välja nästa steg?

## Så kan vi ge ett bättre svar än sökträffarna

[Kaminkompassen](https://kaminkompassen.se/guider/braskamin-pris/) visar listpriser och en jämförelsetabell. [Elda](https://eldabutiken.se/produkt/jotul-f-602-eco/) visar modellpris, mått och exempel på tillkommande kostnader. En ny specifikationslista har svårt att skilja sig från dem. Vår fördel är att kunna använda **flera villkor samtidigt** och visa hur urvalet ändras när kunden ändrar ett enda mått.

### 1. Lyft fram de faktiska alternativen i prisguiden

På [Vad kostar en braskamin?](http://127.0.0.1:3000/guider/braskamin-pris) finns redan underlaget. Lägg följande slutsats överst och låt siffrorna följa databasen.

> Medianpriset är 35 990 kr bland de 199 braskaminer med frånpris i vårt urval. Sex utföranden har ett frånpris på högst 20 000 kr. Om själva kaminen får vara högst 45 cm bred och 40 cm djup återstår tre. Sänker du bredden till 40 cm återstår två.

| Modell | Bredd × djup | Frånpris i urvalet | Källa |
|---|---:|---:|---|
| [Morsø 1412](http://127.0.0.1:3000/eldstader/morso-1412) | 388 × 368 mm | 15 995 kr | [NSP](https://www.nspab.se/produkt/morso-1412/) |
| [Contura 110](http://127.0.0.1:3000/eldstader/contura-110) | 390 × 355 mm | 18 900 kr | [Contura](https://www.contura.eu/sv-se/kamin/braskamin/contura-110) |
| [Morsø 1442](http://127.0.0.1:3000/eldstader/morso-1442) | 432 × 368 mm | 18 995 kr | [NSP](https://www.nspab.se/produkt/morso-1442/) |

[Jøtul F 602 ECO](http://127.0.0.1:3000/eldstader/jotul-f-602-eco) är 5 kr billigare än Morsø 1412 i urvalet. Den är 68 mm smalare men 172 mm djupare. Det förklarar varför den försvinner när kunden sätter gränsen vid 40 cm djup. Måtten gäller produkten. Priserna avser själva kaminen och varierar med tid och utförande. Kontrollera [urvalet med tre träffar](http://127.0.0.1:3000/typ/braskaminer?bredd=450&djup=400&pris=20000&sort=pris&status=matt).

Låt [guiden om smala braskaminer](http://127.0.0.1:3000/guider/smala-braskaminer) äga frågan om mått även när budget saknas. Där ryms 30 utföranden inom 45 × 40 cm, varav 26 har pris. Länka mellan guiderna vid den relevanta tabellen. Undvik en egen adress för varje filterkombination.

### 2. Gör vedspisar till det första kompletta ämnet

Låt [kategorin](http://127.0.0.1:3000/typ/vedspisar) leda direkt till två val. För en smal köksplats passar [Viking 30 mot JD 320](http://127.0.0.1:3000/guider/smalspis-30-cm). För den som vill baka passar [jämförelsen av fem ugnar](http://127.0.0.1:3000/guider/vedspisar-med-ugn). Länka till både topp- och bakanslutna utföranden där djupet ändras. Visa vilka modellvarianter som har samma ugnsmått. Koppla bilder på verkliga detaljer till rätt artikelnummer när underlaget finns.

[Viking 30](https://josefdavidssons.se/produkt/vedspisar-och-kaminer/viking-30/) och [JD 320](https://josefdavidssons.se/produkt/vedspisar-och-kaminer/jd-320/) har i stickprovet samma bredd och djup, men 1 000 kr skiljer de bakanslutna varianterna. Det är ett bättre underlag för ett köpbeslut än två nästan likadana produkttexter.

### 3. Nästa guide bör förklara Jøtul I 520

Det finns 63 utföranden i kategorin insatser och kassetter. Den har ingen egen köpguide. [Jøtul](http://127.0.0.1:3000/varumarken/jotul) har dessutom 63 egna produktsidor i webbplatskartan, fördelade på flera kategorier. Börja med en konkret fråga där de nuvarande jämförelserna missar skillnaden.

**Föreslagen rubrik**  
Jøtul I 520 F, FL, FR eller FRL – vilket glas passar rummet?

| Modell och källa | Glas | Bredd | Frånpris |
|---|---|---:|---:|
| [I 520 F](https://www.jotul.com/se/produkter/insatser/jotul-i-520-f) | Fram | 670 mm | 30 990 kr |
| [I 520 FL](https://www.jotul.com/se/produkter/insatser/jotul-i-520-fl) | Fram och vänster | 632 mm | 34 490 kr |
| [I 520 FR](https://www.jotul.com/se/produkter/insatser/jotul-i-520-fr) | Fram och höger | 632 mm | 34 490 kr |
| [I 520 FRL](https://www.jotul.com/se/produkter/insatser/jotul-i-520-frl) | Fram och båda sidor | 594 mm | 37 990 kr |

Höjden är 499 mm och djupet 431 mm för alla fyra. FL och FR har samma pris och mått. [Jøtuls manual, sidan 16](https://media.eldabutiken.se/c6dbf18c-85ae-4c0b-a991-3ebd21bffc38/J%C3%98TUL%20I%20520%20F_monteringsanvisning.pdf#page=16) förklarar glassidorna. Kontrollera aktuell ritning och markera betraktarens riktning i en enkel vy ovanifrån. Länka mellan de fyra utförandena. I dag länkar både FL och FR till två Scan-modeller eftersom jämförelsen hoppar över identiska bottenmått.

### 4. Få ut mer av det insamlade underlaget

- **Glastyp.** Bland utförandena i webbplatskartan finns 110 Contura med uppgiften Eldsynlighet och 80 Nordpeis med uppgiften Innsyn i källfilerna. Kontrollera begreppen innan de slås ihop. Exempelvis har [Contura 810 Style](https://www.contura.eu/sv-se/kamin/braskamin/contura-810-style) och [856 Style](https://www.contura.eu/sv-se/kamin/braskamin/contura-856-style) samma yttermått. Den senare har sidoglas. Visa skillnaden intill pris och mått. 54 Contura-utföranden har flera prisnivåer i rådata. Koppla inget specifikt tillval till det lägsta priset utan stöd.
- **Kratki.** [Märkessidan](http://127.0.0.1:3000/varumarken/kratki) får indexeras. Alla 28 produktsidor har obekräftad status och saknar artikelnummer. Börja med Erik, Erik Hel Keramik, Erik Keramik och Erik Pelare. De har redan mått med enhet. Matcha bilder och data mot exakt svenskt utförande och verifiera status innan sökurvalet öppnas. Märket omfattar i dag braskaminer i vår katalog. Vänta med en landningssida för Kratki-insatser.
- **Sajtsök.** Testet gav noll träffar på ”vedspis med ugn”, ”kamininsats” och ”spisinsats”. Det finns nio vedspisutföranden med ugnsmått. Använd dokumenterad egenskap och relevanta kategoriord i sökförslagen. Låt även den vanliga sökrutan leda till rätt guide eller kategori. Detta hjälper besökare efter klicket. Interna sökresultat bör fortsätta ha `noindex`.
- **Lokalt.** [Åkersberga Vedspisar](https://www.akersbergavedspisar.se/tjanster/installation/) visar vilka installationer som erbjuds. Om ni tar uppdrag i Stockholm, bygg ut [Om våra eldstäder](http://127.0.0.1:3000/om-eldstader) med område, arbetsgång, ansvarig och ett verkligt referensprojekt. Skilj projektfoton från illustrationer. Utvärdera [Google-företagsprofil](https://support.google.com/business/answer/7091) om verksamheten är berättigad. Undvik kopior för varje stadsdel.

## Vad den tekniska granskningen visade

Den vanliga kontrollen med `pnpm seo:audit` gav noll fel på 453 adresser i webbplatskartan och 56 fortsättningssidor. Alla adresser i kartan gick att nå inom tre klick från startsidan. Den utökade lokala kontrollen läste 894 olika adresser inklusive alla 735 produktadresser, äldre länkar, filter och två avsiktliga 404-test. De 315 produktadresser som hålls utanför kartan hade också `noindex`.

| Iakttagelse | Beslut |
|---|---|
| 417 av 420 produktsidor har en skalenlig jämförelse. Alla 420 har en länk till sin registrerade källa. | Behåll urvalet. Lägg till vad besökaren faktiskt vinner eller ger upp vid bytet av modell. Länkmålen har bara kontrollerats externt i stickprov. |
| 48 av 420 har en rumsillustration. 213 saknar både bild och dokumentlänk. Av dessa saknar 116 även en inkommande länk från en annan produktsida i kartan, en guide eller en inspirationsartikel. | De går att nå genom listorna. Prioritera riktiga produktbilder eller ritningar och relevanta jämförelser för de modeller som får sökvisningar. Undvik massproducerad utfyllnad. |
| 21 par har inom samma märke och kategori samma jämförda mått, pris, vikt, effekt, verkningsgrad, vedlängd, anslutning och ugnsuppgifter. Även tomma fält kan matcha. | Behandla som granskningskandidater. Behåll skilda adresser om exempelvis glasets placering påverkar valet. Samla rent kosmetiska varianter där innehållet är likvärdigt. Ändra då [huvudadress](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), interna länkar och kartan samordnat. |
| `/kollektion/staende` och `/kollektion/liggande` svarar 200 utan indexeringsbegränsning eller angiven huvudadress. `/installation` går via två tillfälliga omdirigeringar till katalogen. | Sätt [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) på verktygssteg som ska vara åtkomliga men inte sökbara. Välj en direkt permanent omdirigering för en flyttad tjänst bara om en motsvarande sida finns. |
| 14 jämförelsetexter visar decimalpunkt före mm. 19 Keddy-titlar utelämnar effekt trots att sidan visar ett effektintervall. | Formatera differenser på svenska och beakta effektintervall i sidtiteln. Kontrollera ett exempel av varje i byggd HTML. |
| Brödsmulor finns. Startsidan saknar strukturerad uppgift om webbplatsnamn. | Lägg till [WebSite](https://developers.google.com/search/docs/appearance/site-names) och bekräftade [organisationsuppgifter](https://developers.google.com/search/docs/appearance/structured-data/organization). Undvik att märka externa prisobservationer som egna butikserbjudanden eller skapa påhittade omdömen. Se [krav för produktutdrag](https://developers.google.com/search/docs/appearance/structured-data/product-snippet). |

## Första månaden

1. **Vid publicering.** Verifiera domänen i Search Console, lämna webbplatskartan och inspektera startsidan, kategorin vedspisar, prisguiden, Jøtul F 602 ECO samt en filtrerad adress. Kontrollera vald huvudadress och indexeringsstatus. [En webbplatskarta garanterar varken indexering eller synlighet.](https://developers.google.com/search/help/crawling-index-faq)
2. **Vecka 1–2.** Följ upptäckta och indexerade sidor per sidtyp, fel och vilka sökningar som ger visningar. Testa verklig mobilprestanda på startsida, guide, produkt och inspiration. Kontrollera [LCP, INP och CLS](https://web.dev/articles/defining-core-web-vitals-thresholds) när fältdata finns.
3. **Efter 28 dagar.** Jämför [visningar, klick och klickfrekvens](https://support.google.com/webmasters/answer/17010961) per sida och fråga. Välj första omarbetningen där vi syns och kan besvara frågan bättre. Separera egna varumärket från tillverkarna. Följ kvalificerade förfrågningar parallellt. Dagens studiomätning kan inte tillskriva ett inskick en organisk landningssida.
4. **När priserna uppdateras.** Spara daterade observationer. Publicera en återkommande jämförelse som en köksplanerare eller byggnadsvårdsredaktion har skäl att hänvisa till. Visa prisförändring för identiska utföranden och särredovisa nytillkomna modeller.

### Så läses underlaget

[Arbetslistan](seo-arbetslista.tsv) är en ögonblicksbild av 420 produktsidor i kartan och 28 Kratki-utföranden. Sorteringen ger varje rad ett första arbetsmoment. Filtrera på kolumnen **Par** för samtliga 42 rader och på kolumnen **Saknar både bild och dokument …** för samtliga 116. Grupperna överlappar. Tomt fält betyder att uppgiften saknas eller inte är tillämplig. Förhandsvisningen kräver den lokala servern.

Uppgifterna bygger på produktionsversionens HTML, katalogexporten, källfilerna och stickprov i svenska webbsökningar. Sökresultaten är exempel på konkurrerande svar. Vi saknar verifierade sökvolymer, mätningar från besökare och data från domänens Search Console. Den publika .se-domänen kunde inte verifieras här. Ingen prognos för positioner eller trafik ingår.
