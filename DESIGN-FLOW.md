# Designstudio

`/designa` visar redigeraren med liggande eller stående insats. Startsidan visar eldstadsguiden och skickar vidare äldre skisslänkar till studion. `/kollektion` går till `/eldstader`. Studions produktdetaljer finns kvar under `/kollektion/[slug]`. Studions urvalslista finns i `src/data/insert-catalog.ts`.

`src/lib/eldstad/studio.ts` kopplar samman insats, material, omramning och valfria rumsuppgifter. De tre stilarna är förslag som kan ändras. Byten behåller förenliga inställningar, justerar geometrin när utrymme behövs och meddelar vilka moduler som faller bort. Ett steg kan ångras. Huvudmått visas i cm. Geometri, detaljmått och URL-format använder mm.

`src/lib/fireplace-design.ts` behåller äldre steg och modellnamn för delade länkar. Sparade designer normaliseras och valideras på nytt vid läsning. Inga kontaktuppgifter eller rumsbilder finns i delningslänkar. Se [kontaktflödet](docs/contact.md).

3D-vyn visar ett kvadratiskt exempelrum på 25 m² om uppgift saknas. Sidoglas, brandskivor, mått, material och placering är önskemål och illustrationer. Geometrin kontrollerar endast visuell passform. Den utgör varken byggunderlag, effektberäkning eller verifiering av säkerhetsavstånd. Inga priser beräknas i webbläsaren.

Kör `node --test scripts/*.test.mjs`, `pnpm lint`, `pnpm typecheck` och `pnpm build` för kontroll.
