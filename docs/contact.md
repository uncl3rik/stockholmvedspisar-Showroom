# Kontakt, delning och mätning

Studion ligger på `/designa`. Äldre skisslänkar till startsidan skickas vidare dit. Skissen finns i länkens parametrar och kräver inget konto. ”Spara & dela” ger upp till tio skisser i den aktuella webbläsaren samt jämförelse, PNG från 3D-vyn, textfil och länk. En kopierad länk innehåller inga kontaktuppgifter.

”Be om prisförslag” och ”Kontakt” i studion öppnar samma panel. Kunden ser den aktuella modellen och kan gå tillbaka och ändra den. Vid inskick följer skissens text och en återöppningslänk med. `/kontakt` fungerar även för fristående frågor utan skiss. Gamla kontaktlänkar med giltigt utkast öppnar offertpanelen.

Webbplatsen är byggd av jeanbaptiste/KEZAB. Den gemensamma kontaktadressen i `src/lib/contact.ts` är `karl-erik@jeanbaptiste.se`. Som standard öppnar formuläret ett utkast i besökarens mejlapp. Besökaren skickar själv mejlet. Webbplatsen visar ingen leveransbekräftelse för ett öppnat utkast.

För automatisk leverans behöver [Formsprees e-postinställningar](https://help.formspree.io/articles/form-and-project-settings/changing-a-form-email-address) stämma med kontaktadressen. Verifiera adressen i kontot och kontrollera att formulärets enda e-postmottagare under Workflow är `karl-erik@jeanbaptiste.se`. Sätt därefter `NEXT_PUBLIC_FORMSPREE_FORM_ID` till det kontrollerade formulärets ID och bygg om. Ett ID kopplar till ett formulär och anger inte i sig vilken inkorg som tar emot meddelandena.

Med Formspree skickas vanlig text som JSON. En valfri rumsbild (JPG, PNG eller WebP upp till 5 MB) använder multipart med fältet attachment. Aktivera med `NEXT_PUBLIC_ROOM_PHOTOS=true` vid bygge om kontot har filstöd. Se [Formsprees instruktioner](https://help.formspree.io/articles/building-your-form/file-uploads).

Vid produktion skrivs händelser till serverloggen via `POST /api/studio`. Filtrera på `"source":"eldstad"` och gruppera efter `event` för antalen `design_started`, `design_saved`, `design_shared`, `quote_opened` och `quote_sent`. Händelser räknar handlingar och är inte unika besökare. Ett skickat formulär räknas vid godkänt HTTP-svar. Klick på en mejllänk räknas inte som en levererad förfrågan. Mätanropen utelämnar kakor och referensadress.

Automatiska tester i `node --test scripts/*.test.mjs` använder simulerad leverans. Kontrollera mottagning i Formspree inför lansering.
