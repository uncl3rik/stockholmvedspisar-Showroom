import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { dataset } from './normalize.mjs';
import { ingest, overview } from './database.mjs';
import { exportGuide } from './export.mjs';
import { mediaReport } from './media-report.mjs';

await mkdir('.catalog-data', {recursive:true});
const db = new PGlite('.catalog-data/postgres');
try {
  await ingest(db, await dataset());
  const data = await overview(db);
  await exportGuide(data);
  await mediaReport(data.rows);
  console.table(data.brands.filter(b => b.total).map(b => {
    const rows = data.rows.filter(r => r.brand === b.name);
    return {märke:b.name, modeller:new Set(rows.map(r => r.model_id)).size, utföranden:rows.length,
      utgångna:rows.filter(r => r.status === 'discontinued').length,
      med_pris:rows.filter(r => r.from_sek).length, granska:rows.filter(r => r.issues.length).length};
  }));
  const template = await readFile('scripts/catalog/report.html','utf8');
  const html = template.replace('/*CATALOG_DATA*/', () => JSON.stringify(data).replaceAll('<','\\u003c'));
  await writeFile('.catalog-data/oversikt.html', html);
  console.log('Öppna .catalog-data/oversikt.html');
} finally {
  await db.close();
}
