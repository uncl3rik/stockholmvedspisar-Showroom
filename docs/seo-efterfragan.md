# Vad vill svenska kaminköpare få svar på?

Beslutsunderlag för Stockholm Vedspisar, 22 december 2026. [113 testfraser med tänkt målsida och aktuellt sökutfall](seo-sokfraser.tsv) · [Lanseringskontroller](seo-lansering.md) · [Teknisk uppföljning](seo.md)

**Välj en fråga att bli bäst på. Vilka eldstäder är värda att gå vidare med i just mitt hus, och vad skulle ändra urvalet?** För varje köpfråga ska läsaren få ett kort svar, kunna jämföra alternativen med samma mått och se vad som fortfarande behöver kontrolleras. Bygg nationell räckvidd med jämförelser. Följ lokal efterfrågan på genomförda projekt separat.

## Vilka belägg har vi?

- **Sökord i en svensk jämförelsetjänst.** I stickprovet från [Prisjakt](https://www.prisjakt.nu/c/kaminer?95207=31028) visades ”braskamin aduro 9” och ”öppen spis” bland trendande sökningar. Bland relaterade uttryck fanns exempelvis ”vedeldad kamin” och ”fristående kamin”. Listorna ändras. De visar ordval på Prisjakt och säger inget säkert om antalet Google-sökningar.
- **Frågor från husägare.** På första sidan för [vedspis hos Byggahus](https://www.byggahus.se/forum/tags/vedspis/) rörde fem av tio rubriker och ingresser vägg, bänk, skåp eller anslutning. I motsvarande urval för [braskamin](https://www.byggahus.se/forum/tags/braskamin/) rörde fem av tio installation, återinstallation eller rökkanal. Manuell klassning av de första tio i respektive visad version, position 1, 3, 4, 9, 10 respektive 1, 2, 7, 9, 10. Olika insamlingsdatum och litet urval. Använd frågorna för att förstå problemen, inte för att uppskatta marknadsandelar.
- **Konkurrenternas svar.** [Prisjakt](https://www.prisjakt.nu/c/kaminer?95207=31028) har redan måttfilter. [Kaminkompassen](https://kaminkompassen.se/guider/liten-braskamin/) kombinerar bredd och nominell effekt. [Elda](https://eldabutiken.se/produktkategori/spiskassetter/) har ett riktat sortiment för öppna spisar. [Offerta](https://offerta.se/guider/bygg-och-renovering/vad-kostar-installation-av-kamin) skiljer på befintlig och ny skorsten. En lista med produkter eller generella prisintervall ger därför begränsad särprägel.
- **Sajtens förmåga att svara.** I [sökprovet](seo-sokfraser.tsv) är tio formuleringar valda från Prisjakt för att de berör vårt sortiment. Fyra gav noll produkter. För en femte kom fel modell först. Övriga 103 är egna testformuleringar, bland annat jämförelser, installationsfrågor och avsiktligt svåra frågor. De är inte en export av kunders sökhistorik. Alla kördes mot [katalogens sökfunktion](../src/lib/guide.ts) med standardfiltren. Det här mäter varken ranking eller andelen verkliga besökare som misslyckas.

## Så kan ett bättre svar se ut

### 1. Hur mycket vinner jag på lite större bredd?

Förslag till första stycke på [guiden om små kaminer](http://127.0.0.1:3000/guider/smala-braskaminer).

> Om kaminen får vara högst 45 cm bred och 40 cm djup har vi 30 utföranden att jämföra. Ökar du maxbredden till 46,5 cm tillkommer 26. Har du samtidigt ett pristak på 20 000 kr tillkommer bara ett med känt frånpris, Contura 810 Style.

| Maxbredd vid maxdjup 40 cm | Utföranden | Med pris | Med frånpris högst 20 000 kr |
|---|---:|---:|---:|
| [40 cm](http://127.0.0.1:3000/typ/braskaminer?bredd=400&djup=400&status=matt) | 6 | 6 | 2 |
| [45 cm](http://127.0.0.1:3000/typ/braskaminer?bredd=450&djup=400&status=matt) | 30 | 26 | 3 |
| [46,5 cm](http://127.0.0.1:3000/typ/braskaminer?bredd=465&djup=400&status=matt) | 56 | 52 | 4 |
| [50 cm](http://127.0.0.1:3000/typ/braskaminer?bredd=500&djup=400&status=matt) | 74 | 69 | 4 |

Beräknat på katalogens 243 jämförbara braskaminsutföranden. Tio tillkommande Morsø är 451 mm breda och 16 Contura är 465 mm. Vid 45 × 40 cm har 17 av 30 uttrycklig nominell effekt, varav nio högst 5 kW. Övriga 13 har okänd nominell effekt i våra data. Separera små yttermått från låg effekt och undvik att dimensionera ett hus enbart efter kvadratmeter. Se [husägarens fråga om en 40 m² stuga](https://www.byggahus.se/forum/threads/liten-kamin.370415/).

**Bygg in detta i sidans innehåll.** Visa tabellen i sidans HTML. Låt besökaren ändra ett villkor i taget, se vad som tillkommer och behålla det egna urvalet tills ändringen bekräftas. Visa de nya modellerna först i en egen grupp. Erbjud nästa exakta gräns, exempelvis 451 mm. Avrunda aldrig nedåt. Använd en gemensam beräkning för guide, tabell och filter. Ange tydligt att måtten avser produkten och att installationsutrymmet måste kontrolleras separat.

### 2. Vilken kassett ska jag undersöka för min öppna spis?

En [husägare jämför Keddys två storlekar](https://www.byggahus.se/forum/threads/utvidga-utrymme-i-oppen-spis-for-kassett.533901/) och vill få mer glas utan att bygga om i onödan. Det är en bra utgångspunkt för den första nya köpguiden. Sökningen ”öppen spis” är bredare. Fråga först om läsaren har en befintlig öppen spis eller vill bygga en ny eldstad.

- Låt [insatser och kassetter](http://127.0.0.1:3000/typ/insatser) skilja på de två projekten ovanför filtren. Bland 63 jämförbara utföranden är 13 klassade som spiskassett, 14 som kassett och insats och 36 som insats. Verifiera användningen per utförande.
- Börja med Keddy SK1001, SK1002, SK2001 och SK2002. Visa yttermått, skillnader mellan luckor, varianter med sidoglas och vad totalpriset behöver omfatta. Lägg till Jøtul C 400 och relevanta Contura först efter dokumentkontroll.
- Skilj produktens bredd, höjd och djup från krav på öppning, anslutning och montagesätt. Registrera dokument, sidnummer, version och granskare per utförande. Se exempel på modellberoende villkor i [Conturas installationsanvisning för i6, sidan 7](https://www.contura.eu/download/18.788720f1843c48d89d4d/1791795719600/iav_contura_i6_se.pdf#page=7).
- Visa tre möjliga besked. ”Värd att kontrollera”, ”överskrider angivet mått” och ”underlag saknas”. Ge aldrig ett godkännande utifrån yttermått eller typskiss. Erbjud en sammanställning med modell, mått och obesvarade frågor att ta vidare till installatören.

### 3. Vilken version menar jag när jag söker på modellnamnet?

| Sökning | Svar att placera före den långa specifikationslistan | Dataarbete |
|---|---|---|
| Aduro 9 | Träffa [grundmodellen](http://127.0.0.1:3000/eldstader/aduro-9) först. Länka till en jämförelse av seriens 13 katalogposter. Exempelvis är 9 och 9.5 lika breda och djupa i katalogen, men 9.5 är 242 mm högre. | [Aduro beskriver serien](https://adurofire.com/sv-se/collections/aduro-9-serie-1) och [den högre brännkammaren](https://adurofire.com/sv-se/collections/braskaminer/products/aduro-9-5). Alla 13 saknar pris och direkta dokument i vår katalog. Kontrollera svensk prisuppgift för exakt modell hos återförsäljaren. [Prisjakt](https://www.prisjakt.nu/produkt.php?p=4495648) kan ge uppslag. |
| Aduro 15.2 | Lyft fram vedfack, upp till 50 cm ved och att rökutgången sitter enbart på toppen enligt [Aduro](https://adurofire.com/sv-se/collections/braskaminer/products/aduro-15-2). Jämför med [väggmodellen 15.3](https://adurofire.com/sv-se/collections/braskaminer/products/aduro-15-3). | 15, 15 Lux och 15.2 har identiska yttermått i katalogen. Komplettera med kontrollerade egenskaper och namngiven manual. |
| Contura 810 eller 856 | Samma yttermått i katalogen, 465 × 950 × 365 mm. Sidoglas skiljer modellerna åt och frånpriserna skiljer 7 000 kr i stickprovet. | Länka till [810 Style](https://www.contura.eu/sv-se/kamin/braskamin/contura-810-style) och [856 Style](https://www.contura.eu/sv-se/kamin/braskamin/contura-856-style). Visa datum och vad respektive pris omfattar. Skillnaden är inte ett pris på ett enskilt tillval. |

På en produktsida ska ”manual” leda till ett identifierat dokument för rätt modell och generation. Om manual saknas, länka till källan och säg vad som saknas. Undvik en separat sida för varje kombination av modell och ord som pris, mått och manual.

### 4. Vilken vedspis ger den ugn jag behöver?

De 21 jämförbara vedspisutförandena motsvarar nio modellfamiljer från **en** tillverkare. Lyft upp höjd, bredd, anslutning och ugn i [kategorin](http://127.0.0.1:3000/typ/vedspisar). Visa valen [30 cm bred](http://127.0.0.1:3000/guider/smalspis-30-cm) och [med ugn](http://127.0.0.1:3000/guider/vedspisar-med-ugn) direkt.

Högst 60 cm produktbredd ger fyra modellfamiljer med dokumenterade ugnsmått. Vid 61,5 cm tillkommer Smålandsspisen 1896. Dess ugn är 32 cm bred jämfört med 27 cm på JD 27. Visa topp- och bakanslutning eftersom de ändrar djupet på 1896. Jämför med [tillverkarens uppgifter](https://josefdavidssons.se/produkt/vedspisar-och-kaminer/smalandsspisen-1896/). Erbjud en enkel jämförelse med läsarens ugnsform och påminn om lucköppningen.

Nästa märke att undersöka är Wamsler. [Eldkraft listar en 60 cm bred modell](https://www.eldkraft.se/produkt/wamsler-vedspis-k118s-standard---60-cm-bred-6kw4288) och [husägare efterfrågar jämförelser med Viking](https://www.byggahus.se/forum/threads/erfarenheter-av-wamsler-40-resp-viking-40-koksspis.267927/). Bekräfta aktuellt svenskt sortiment, mått och pris innan publicering.

### 5. Vad kommer hela projektet att kosta?

[Här jämför en husägare en offert med andra installationer](https://www.byggahus.se/forum/threads/vad-kostar-det-att-satta-in-kamin.435571/). Behåll [prisguiden](http://127.0.0.1:3000/guider/braskamin-pris) för själva kaminen. Länka från prisdiagrammen till en separat projektkalkyl på `/installation`, som i dag skickar läsaren till katalogen.

Samla tre anonymiserade, godkända kalkyler för befintlig skorsten, ny skorsten och kassett i öppen spis. Visa ort, månad, modell, vad som ingår, produkt, arbete, material, frakt, övriga kostnader, moms och totalsumma på jämförbar grund. Skilj offert från slutnota. Visa osäkra belopp som okända. Publicera inga påhittade kundfall eller generella schabloner som egna priser.

En lokal sida om Stockholm blir meningsfull när erbjudande och arbetsområde är bekräftade. Visa kontaktperson, verkligt uppdrag, bilder med tillstånd och [Stockholms stads aktuella anvisningar](https://bygglov.stockholm/nar-behovs-bygglov/andra-inomhus/eldstad-braskamin-och-skorsten/). Börja med en sida för hela området. Undvik kopior med utbytta ortsnamn.

## Vad ska vi bygga först?

Prioriteringen väger ihop hur nära besökaren är ett köp, hur tydligt problemet syns i svenska källor, kvaliteten på våra egna uppgifter och möjligheten att visa ett bättre svar. Den bygger inte på skattade sökvolymer.

| När | Leverans | Godkänt när |
|---|---|---|
| Före första publicering | Tydlig avsändare, erbjudande, mottagare för förfrågningar, domänkontroll och fungerande mätning enligt [lanseringslistan](seo-lansering.md). | Besökaren kan skilja kataloguppgifter från det företaget erbjuder. Kontroll av kontakt och domän är dokumenterad. |
| Första utvecklingsomgången | Förbättra de befintliga guiderna om mått, pris och kök. Länka från startsidan och berörd kategori före formuläret. | En läsare når rätt tabell genom en vanlig länk även utan att använda sökrutan. Samma urval ger samma antal i tabell och katalog. |
| Samtidigt | Rätta sajtens sökförslag och fulla sökresultat. Lägg till guider och kategorier jämte produkter. | ”Aduro 9” före ”Aduro 19”, ”vedspis kök” matchar mer än kokplattor, ”smalspis 30 cm” ger rätt guide och fyra utföranden, ”öppen spis” ger ett begripligt vägval. |
| Nästa redaktionella omgång | Publicera kassettguiden med verifierade dokument. Testa en seriejämförelse för Aduro 9. | Varje svar anger källa och begränsning. Priser och modeller hämtas ur samma katalog som produktsidan. |
| När underlaget finns | Publicera faktiska projektkostnader, tjänsteområde och jämförelsematerial vid kaminbyte. Börja samla denna information direkt. | En redaktör kan styrka varje belopp och en fackkunnig har kontrollerat installationsuppgifter. |
| Efter första mätperioden | Välj mellan utökade köksspisar, fler modellserier och en guide om vedlängd efter observerad efterfrågan. | Det finns en särskiljbar fråga, eget underlag och ett mätbart nästa steg för besökaren. |

### En sökfråga kan behöva flera funktioner på en enda sida

- Ge ett tillverkarnamn följt av ett exakt modellnummer företräde. Tillåt Jøtul, Jötul och Jotul. Använd separata siffror och suffix vid rangordning. Låt ”pris”, ”mått” och ”manual” styra till rätt avsnitt. Visa begripliga val om ”40 cm” kan avse både bredd och vedlängd.
- En förbättrad intern sökfunktion hjälper kunderna när de väl är på sajten. För att samma svar ska kunna upptäckas i sök behövs också en egen läsbar sida med interna länkar, ett konkret svar och jämförelsedata i HTML. Behåll fria sökningar och filter utanför webbplatskartan. Se [Googles vägledning om filteradresser](https://developers.google.com/crawling/docs/faceted-navigation).
- Använd samma kategori för närliggande synonymer och samma modell för pris, mått och dokument. Skapa en ny guide när frågan kräver ett eget beslut och ett eget underlag. Välj mellan köpguide, produkt och inspiration genom att titta på vilka sökfrågor respektive sida får. Låt nuvarande Jøtul I 520-guide vara förebild.
- Länka i båda riktningarna mellan guide och relevanta modeller. Exempelvis kan Aduro 15.2 visa att det finns fem jämförbara braskaminer med minst 50 cm angiven vedlängd och högst 40 cm djup. Alla fem är Aduro och saknar pris i vårt underlag. Av 243 braskaminer har 131 angiven vedlängd. Visa täckningen och utöka den innan en bred marknadsjämförelse görs.

### Datainsamling som ger fler användbara svar

1. **Dokument.** Av 420 produktsidor i webbplatskartan har 180 produktblad eller dokumentlänk. Alla 121 Contura, 82 Nordpeis och 33 Aduro i detta urval saknar sådana direktlänkar. Det betyder att länkar saknas hos oss. Börja med svenska produktblad, ritningar och manualer för frågorna ovan. Spara vilken sida och vilken modellversion som styrker varje nytt mått.
2. **Kaminbyte.** Ett särskilt användbart register är höjd till rökrörets centrum vid bakanslutning. [En husägare beskriver exakt det problemet](https://www.byggahus.se/forum/threads/byta-kamin-till-en-hogre-hur-gor-man-nytt-hal-i-murstock.450821/). Prova tio aktuella utföranden med verifierad måttskiss. Ange referenspunkt, sockel eller ben, diameter och dokumentversion. Använd aldrig kaminens totalhöjd som närmevärde. Erbjud vidare kontroll av installationen.
3. **Kategorier och material.** I dag kommer alla 21 jämförbara täljstenskaminer i kategorin från ett märke. Bland övriga produktnamn finns exempelvis Keddy K600 Täljsten och Scan 84 Soapstone. Kontrollera vilken del som faktiskt består av täljsten innan materialfiltret breddas. Samma princip för gjutjärn, sidoglas och kokplatta.
4. **Kratki.** Behåll de 28 obekräftade kaminerna utanför produkturvalet för Google. Börja med att verifiera Erik-varianterna. Det finns också [svenska säljare av Nadia-insatser](https://www.spisochkamin.se/produkt/kratki-spisinsats-nadia-12/). Matcha insatserna separat mot dokumenterade artikelnummer på svenska marknaden.
5. **Hänvisningar från andra sajter.** Publicera en daterad tabell över hur många utföranden som ryms vid givna produktmått och budgetar. Erbjud export med modell, källänk, datum och täckning. Köksplanerare kan hänvisa till ugnsmått och byggredaktioner till prisjämförelsen. Redovisa prisutveckling först när samma utföranden följts vid flera tillfällen. Dokumentera vem som gjort arbetet och hur urvalet går till, i linje med [Googles kvalitetsfrågor](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

## Så avgör vi om prioriteringen håller

**Före lansering.** Använd kolumnen Sökfras i [arbetsfilen](seo-sokfraser.tsv) som underlag för [Sökordsplaneraren](https://support.google.com/google-ads/answer/3022575?hl=sv) med Sverige, svenska och Google. Separera Stockholm från riket vid lokal analys. Jämför månadsdata över helst två hela år, kontrollera säsong och gruppera närliggande varianter utan att dubbelräkna. Annonskonkurrens mäter annonsmarknaden. Granska de organiska träffarna separat. [Jämför fem ämnen i Google Trends för Sverige](https://trends.google.se/trends/explore?date=today%205-y&geo=SE&q=braskamin,vedspis,spiskassett,t%C3%A4ljstenskamin,kamininsats) för relativ säsong enligt [Googles metodbeskrivning](https://support.google.com/trends/answer/4365533?hl=sv).

**Efter lansering.** Följ [Search Console](https://support.google.com/webmasters/answer/17010961?hl=sv) för Sverige i 28-dagarsperioder. Dela upp egna namnet, tillverkare och modeller, generiska köpfrågor, installation och lokala frågor. Håll bildsök och webbsök isär så att skissernas bidrag går att följa. Visningar mäter när vi själva syntes i resultat, inte hela marknaden.

| Signal | Beslut |
|---|---|
| Sidan syns knappt | Kontrollera indexering, vald huvudadress, länkar och att sidan svarar på rätt fråga innan vi skriver fler texter. |
| En grupp har återkommande visningar på plats 4–15 | Förbättra ett svar i taget. Anteckna datum och jämför samma grupp, land och enhet efter 28 dagar. |
| Besökare når guiden men få går vidare | Kontrollera att tabell och filter går att använda i mobilen och att läsaren får med sig sina villkor till nästa sida. |
| Många modellval men få relevanta frågor | Granska vad vi faktiskt erbjuder, täckning i kundens område, kontaktväg och om besökaren redan fick hela svaret. |
| Flera sidor får samma sökningar | Kontrollera om de fyller olika behov. Slå bara ihop sidor som konkurrerar om samma svar utan eget värde. |

Följ **kvalificerade förfrågningar och vunna projekt** för företagets tjänster. För den nationella guiden följs även klick från generiska sökningar och andelen guidebesök som leder till jämförelse, sparad modell eller öppnat dokument. Mät första landningssida och nästa steg med godkänd integritetslösning. Undvik att samla in rå fritext, foton och kontaktuppgifter i analysen. Fram till dess rapporteras söktrafik och inkomna ärenden var för sig.
