# Produktregistret för Stockholm Vedspisar

Första svenska kartläggningen den 21 december 2026. [Marknadsregistret](market.tsv) listar 31 märken och leverantörer, inklusive skorstenar och tillbehör. Det är en arbetslista. En länk kan gå till ett varumärke, en importör, en branschorganisation eller en återförsäljare. Den innebär inget samarbete.

## Uppgifter för jämförelser

Vid export följer glas och ytutförande med för listade varianter utan öppna granskningsflaggor. Källornas gränsvärden för verkningsgrad behålls som text. [Manuella uppgifter om glas och luckor](model-details.json) kopplas till både modelladress och artikelnummer. Om artikelnumret ändras behöver källan granskas igen. För I 520 används tillverkarens manual för glasets placering. Modellens svenska produktsida styr mått och pris.

## Täckning

Vid import skriver [exportskriptet](../scripts/catalog/export.mjs) den senaste observationen för varje utförande till `src/data/guide.json`. Katalogen visar listade och obekräftade utföranden som standard. Utgångna finns via statusfiltret. Webbplatskartan tar bara med produktsidor för listade utföranden utan granskningsflaggor, med känd bredd och minst ett av måtten höjd och djup. Sökningar, arkiv och kombinerade filter har `noindex`. Guiderna under `/guider` använder tre lokala Markdown-filer samt beräkningar från exporten. Kontrollera de redaktionella texterna vid nya importer. Se [SEO-planen](../docs/seo.md).

| Källa | Modeller eller familjer | Utföranden | Utgångna | Med pris | Att granska |
|---|---:|---:|---:|---:|---:|
| [Contura](https://www.contura.eu/sv-se/sitemap.xml) | 122 | 122 | 0 | 122 | 1 |
| [Jøtul](https://www.jotul.com/se/produkter) | 100 | 112 | 48 | 61 | 1 |
| [Kratki Pro hos Norrtelje Eldstäder](https://norrteljeeldstader.se/varum%C3%A4rke/kratki-pro/) | 12 | 28 | 0 | 0 | 28 |
| [Josef Davidssons](https://josefdavidssons.se/kategori/vedspisar-och-kaminer/) | 10 | 26 | 0 | 26 | 0 |
| [Westbo](https://www.westbo.net/ved) | 20 | 20 | 0 | 0 | 19 |
| [Scan](https://www.jotul.com/se/produkter) | 101 | 101 | 73 | 28 | 0 |
| [Keddy](https://keddy.se/) | 13 | 28 | 0 | 28 | 9 |
| [Nordpeis](https://www.nordpeis.com/se/braskamin) | 172 | 174 | 92 | 64 | 0 |
| [HWAM](https://hwam.se/kategorier/alla-braskaminer) | 2 | 9 | 0 | 0 | 5 |
| [Morsø hos NSP](https://www.nspab.se/produkt/morso-6140/) | 44 | 44 | 0 | 44 | 1 |
| [Aduro](https://adurofire.com/sv-se/collections/braskaminer) | 33 | 33 | 0 | 0 | 0 |
| [RAIS](https://www.rais.com/se/braskaminer) | 38 | 38 | 0 | 0 | 38 |
| **Totalt** | **667** | **735** | **213** | **373** | **102** |

Av 667 modeller och familjer har 456 minst ett listat utförande. 494 utföranden är listade, 213 utgångna och 28 obekräftade. En modell kan ha både nya och äldre utföranden. Underlaget omfattar 1 443 unika PDF-länkar. Urvalet är partiellt, särskilt för HWAM där endast ett urval av den första resultatsidan ingår.

### Hur uppgifterna ska tolkas

- För HWAM finns ibland ett separat fält `technical_data` i den sparade sidan. Tre djup och tre höjder skiljer sig från de synliga produktmåtten. Fem utföranden påverkas. Vi behåller båda värdena i rådata och utelämnar det omtvistade måttet tills rätt ritning är kontrollerad.
- Josef Davidssons grupperas efter modell med separata artiklar för färg, anslutning och häll. Tabellen `catalog.ovens` innehåller kompletta ugnsmått. Saknade mått ger ingen slutsats om ugn finns. [Jämförelsen av fem vedspisar](vedspisar-med-ugn.md) bygger på nio utföranden.
- [PDF-underlaget](pdf-specs.json) innehåller utvalda tekniska uppgifter från Westbo och Keddy avlästa den 21 december. Uppgifter kopplas bara till en matchande dokumentlänk. Westbos tabeller använder delvis olika ordning eller värden för mått. Berörda mått undantas från numeriska filter. Keddys prisrader för utrustning och tillval är bortsorterade. Vid nya manualer behöver underlaget granskas igen, även om dokumentadressen är oförändrad.
- Nordpeis visar priser på länkar till relaterade produkter. Ett pris kräver matchning på både exakt måladress och produktnamn, och den separata priskällan finns i detaljvyn. Två tomma arkivsidor har utelämnats. För Scan har utgången status företräde framför eventuellt kvarvarande pris i sidans metadata.
- Morsø kommer från den svenska leverantören NSP. Mått anges som höjd, bredd och djup i cm och räknas om till mm. Aduros europriser utelämnas. RAIS saknar tydliga enheter för flera mått och vissa huvudlänkar leder till ett annat utförande. Alla RAIS-poster behöver därför kontrolleras. Intervall och gränsvärden behålls i källvärdena.

Contura och Jøtul hämtades från utvalda kategorier för inomhuseldstäder i de svenska webbplatskartorna. I Jøtuls fall ingår 553 unika PDF-länkar. Dokumentens innehåll har inte granskats. Conturas olika erbjudanden saknar entydig koppling till färg och andra val i det hämtade underlaget. De sparas som prisobservationer per erbjudandelänk. Lägsta pris per utförande är ett observerat frånpris i SEK.

Kratki bygger på [projektets sparade återförsäljaruppgifter](../src/data/kratki-pro/catalog.json) från 2 oktober 2026, inklusive 72 materialkombinationer. Alla 28 produktlänkar fanns på kategorisidan den 21 december. Teknisk information och försäljningsstatus behöver bekräftas med [Spis & Kaminboden](https://www.spisochkamin.se/kategorier/kratki-sverige/). Av 28 måttfält har 23 tal utan enhet och ett saknar mått. De fälten lämnas tomma i jämförelser.

Prioritera kontroll av mått och källor innan uppgifter används publikt. Stäm av nya märken mot [Svenska Brasvärmeföreningen](https://brasvarmeforeningen.se/for-medlemmar/medlemsforetag/) och [Pelletsförbundet](https://www.pelletsforbundet.se/pelletskamin/).

## Kör lokalt

Från projektroten med Node 22.13+ och pnpm. Efter installation av beroenden fungerar import och tester utan nätverk.

```sh
pnpm install --frozen-lockfile
pnpm catalog:import
pnpm test:catalog
```

Öppna `.catalog-data/oversikt.html` i en webbläsare. Översikten är en lokal kopia som skapas om vid import. Sök på variant, varumärke eller artikelnummer, sortera kolumner och öppna en rad för att granska uppgifter och källor. Fliken *Att granska* visar upptäckta avvikelser. Övriga rader är fortfarande maskinellt inlästa.

PostgreSQL körs lokalt med PGlite i `.catalog-data/postgres`. Databasen, översikten och hämtade HTML-sidor ligger utanför Git. Källfilerna med utvalda fakta finns i Git-underlaget. Webbplatsen läser inget från databasen. Inget har skickats till Supabase.

## Uppdatera tillverkaruppgifter

Granska webbplatsernas villkor, robotregler och aktuella källor inför ny insamling. Föredra avtalade produktflöden vid återkommande import. Från projektroten med curl installerat körs följande steg.

```sh
pnpm catalog:fetch
pnpm catalog:extract
git diff --stat -- catalog/sources
pnpm test:catalog
pnpm catalog:import
```

Hämtaren sparar sidor i `.qa/catalog/YYYY-MM-DD` (UTC) och återanvänder dagens sidor. Kör om för att återuppta avbruten hämtning. Enstaka källor kan uppdateras med exempelvis `pnpm catalog:fetch westbo keddy` följt av `pnpm catalog:extract YYYY-MM-DD westbo keddy` med hämtningens datum. Extraktionen kräver samtliga hämtade sidor från valda listor och ersätter respektive NDJSON-fil. Granska ändringar i namn, ID, källor och antal före import. Kratki läses separat från den befintliga filen. Hämtaren ändrar inga showroomfiler.

[SQL-schemat](schema.sql) skiljer märke, modell, utförande, observation, konfiguration, pris och dokument- eller bildlänk. Underliggande källvärden sparas med datum och URL. Tillverkarnas effektbegrepp skiljer sig. Enbart tydligt angiven nominell effekt får typen `nominal`. Återimport för samma källa, utförande och datum ersätter den dagens uppgifter i en transaktion. Äldre datum ligger kvar i den lokala databasen. Säkerhetskopiera databasen om historiken behövs på annan dator.

Modeller grupperas per märke och namn, med projektets familjeindelning för Kratki. Utföranden använder Conturas produktsökväg, Jøtuls artikelnummer eller arkivkod och Norrteljes produkt-ID. URL- och namnbyten kräver manuell avstämning. Vyn `catalog.latest` väljer senaste observation per utförande. Uteblivna sidor får behålla sitt senaste datum och markeras aldrig automatiskt som utgångna. Kontrollera äldre observationer mot den senaste listan före publicering. Bilder kräver separat rättighetskontroll.

## Första SEO-testet

[Utkastet om smala braskaminer](smala-braskaminer.md) jämför bredd med djup och höjd. Följande urval gav 21 listade utföranden i första importen och 64 efter utökningen och kontrollen av HWAM.

```sql
select brand, variant, width_mm, depth_mm, height_mm, source_url
from catalog.latest
where category = 'Braskamin' and status = 'listed'
  and width_mm <= 450 and cardinality(issues) = 0
order by width_mm, depth_mm, variant;
```

Granska varje utvalt utförande mot ritningar före publicering. Contura i1 har en höjdkonflikt mellan den fyrsidiga ramen i studion och tillverkarens generella mått. Jøtul F 368 Advance har högre nominell effekt än uppgiften för maximal effekt. Båda är flaggade.

Guidens adress är `/guider/smala-braskaminer`. Sökvolymen är ännu okänd. Följ upp sökfrågor, visningar och klick i Search Console och mät relevanta offertförfrågningar per ingångssida. Bedöm om besökare går vidare till produktsidor och kontakt innan fler filterkombinationer får egna sidor.

## Bildregister och miljöer

Öppna [bildregistret](../.catalog-data/bilder.html) efter `pnpm catalog:import`. Där visas miljöer, använda produktbilder och källänkar per utförande. Filen är en intern arbetskopia. Publik förhandsvisning finns på [inspirationssidan](http://127.0.0.1:3000/inspiration).

Typskisserna från `kaminskisser-v2.zip` ligger separat i `public/images/skisser/<slug>.svg`. Katalogimporten läser de synliga måttetiketterna och stoppar vid avvikelser. För Heimdall visar skissen intervallet 880–920 mm. Katalogen behåller även tillverkarens alternativa 850 mm. Skisserna styr varken produktuppgifterna eller indexeringen. [Granskningslistan](skisser-granskning.tsv) innehåller de utelämnade filerna och skälet per modell. När en skiss har kontrollerats och vid behov rättats, lägg in den i skissmappen, ta bort raden från granskningslistan och kör katalogimporten och testerna igen.

Urvalet omfattar 50 modeller från sju märken. De 40 som tillkom efter pilotomgången har både bredd och djup, är listade och saknar öppna granskningsflaggor. Form, rumstyp och tillgång till mått har styrt urvalet. Sökvolym per modell saknas.

- [Urvalet](media.json) kopplar varje miljö till ett stabilt variant-ID och kontrollerar att produktadressen fortfarande stämmer. Bilder i `public/images/miljoer` är fristående illustrationer skapade från text med Imagegen. Märkningen i gränssnittet är ”Illustration”. Originalfilerna i WebP har IPTC DigitalSourceType. Se [bildunderlaget för de 40 nya miljöerna](bildunderlag.md). Granskningen gäller illustrationen som rumsinspiration. Den styrker varken en identisk modell eller en utförd installation.
- [Källförteckningen](image-sources.json) innehåller externa bildadresser från de sparade produktsidorna och Kratkis katalog. Importen hämtar inga externa bildfiler. Särskilda utföranden som Davos U High anges i registret. Länkarna kan uppdateras lokalt med `pnpm catalog:images` när respektive daterad HTML-kopia finns under `.qa/catalog/YYYY-MM-DD`. För en vanlig import räcker de incheckningsbara källfilerna.
- Tabellen `catalog.media` sparar källa, datum, användningsstatus och granskningsbeslut per observation. Källbilder med `pending` stannar i arbetsregistret. Kratki-bilderna har `display-only` och kopplas till befintliga, godkända lokala filer. Endast uttryckligen valda bilder med dokumenterat tillstånd exporteras till gallerierna. Tillstånd att visa en bild medför ingen automatisk rätt till bearbetning.
- För att ta bort en miljö från den publika vyn sätts `scene.review` till `pending`. För att stoppa visningen av en produktbild tas den bort ur `photos`. Kör därefter `pnpm catalog:import`, `pnpm test:catalog`, `pnpm build` och `pnpm seo:audit`. Bildfiler i public är fortfarande åtkomliga via direktlänk och behöver hanteras separat om en licens dras tillbaka.

