import { readFile } from 'node:fs/promises';
import { mediaRows } from './media.mjs';

function distinct(items) {
  const values = new Map();
  for (const item of items) {
    if (values.has(item.id) && JSON.stringify(values.get(item.id)) !== JSON.stringify(item)) {
      throw Error('Motstridiga poster för ' + item.id);
    }
    values.set(item.id, item);
  }
  return [...values.values()];
}

export async function ingest(db, {brands, rows}) {
  const schema = await readFile('catalog/schema.sql', 'utf8');
  const models = distinct(rows.map(r => r.model));
  const variants = distinct(rows.map(r => r.variant));
  const observations = rows.map(r => r.observation);
  const media=await mediaRows(rows);
  const related = (key, convert) => rows.flatMap(r =>
    r[key].map(value => ({observation_id:r.observation.id, ...convert(value)})));
  await db.transaction(async tx => {
    await tx.exec(schema);
    // Table names and conflict clauses are internal constants. All source data is bound.
    const add = (table, data, conflict = '') => tx.query(
      'insert into catalog.' + table + ' select * from jsonb_populate_recordset(null::catalog.' +
      table + ', $1::jsonb) ' + conflict, [JSON.stringify(data)]);
    await add('brands', brands, 'on conflict (id) do update set name=excluded.name, focus=excluded.focus, channel=excluded.channel, url=excluded.url');
    await add('models', models, 'on conflict (id) do update set name=excluded.name');
    const saved = await add('variants', variants, `on conflict (id) do update set
      name=excluded.name, sku=coalesce(excluded.sku,variants.sku)
      where variants.model_id=excluded.model_id and
        (variants.sku is null or excluded.sku is null or variants.sku=excluded.sku) returning id`);
    if (saved.rows.length !== variants.length) throw Error('Kontrollera ändrad modell eller artikelnummer.');
    // Replace this day's snapshot only. Older observations and their prices stay intact.
    for (const table of ['configurations','prices','resources','observations']) {
      const field = table === 'observations' ? 'id' : 'observation_id';
      await tx.query('delete from catalog.' + table + ' where ' + field + ' = any($1::text[])',
        [observations.map(o => o.id)]);
    }
    await add('observations', observations);
    await add('media', media);
    await add('ovens', rows.filter(r=>r.oven).map(r=>({observation_id:r.observation.id,...r.oven})));
    await add('configurations', related('configurations', c => c));
    await add('prices', related('prices', p => ({offer_url:p.url, price_sek:p.sek})));
    await add('resources', related('resources', r => r));
  });
}

export async function overview(db) {
  const {rows} = await db.query(`select *, observed_on::text as date,
    (select jsonb_agg(to_jsonb(m) order by position,source_url) from catalog.media m where m.observation_id=l.id) media
    from catalog.latest l
    order by brand, variant, status desc, variant_id`);
  const {rows:brands} = await db.query(`select b.*, count(l.id)::int as total
    from catalog.brands b left join catalog.latest l on l.brand=b.name
    group by b.id order by total desc,b.name`);
  return {rows, brands};
}
