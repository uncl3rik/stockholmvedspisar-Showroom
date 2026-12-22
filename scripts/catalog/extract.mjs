import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { readPage, linkPrices } from './pages.mjs';
import { brandsWithPages } from './sources.mjs';

const unique = values => [...new Set(values)];

export function extract(brand, url, html, date) {
  const product = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(m => JSON.parse(m[1])).find(p => p['@type'] === 'Product');
  const discontinued = brand !== 'contura' && /<title>[^<]*\(Produkt utgått\)/i.test(html);
  const title = html.match(/<h1[^>]*>([^<]+)<\/h1>/i)?.[1]?.trim();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  if (discontinued) {
    if (canonical !== url || !(brand==='scan'?/^SCAN /i:/^JØTUL /i).test(title) ||
        (product && (product.url!==url || product.name!==title))) throw Error('Oklar arkivpost ' + url);
  } else if (product?.url !== url || !product.name ||
      product.brand?.name?.toLowerCase() !== (brand === 'jotul' ? 'jøtul' : brand)) {
    throw Error('Kontrollera produktidentiteten på ' + url);
  }

  const offers = discontinued ? [] : [product?.offers ?? []].flat()
    .filter(o => o.priceCurrency === 'SEK' && Number(o.price) > 0 && Number.isFinite(Number(o.price)))
    .map(o => {
      if (o.url.split('?')[0] !== url) throw Error('Pris på annan produkt ' + url);
      return {url: o.url, sek: Number(o.price)};
    });
  const result = {date, url, name: product?.name ?? title, status: discontinued ? 'discontinued' : 'listed'};
  if (brand !== 'contura') {
    const specs = Object.fromEntries([...html.matchAll(/<dt[^>]*>([^<]+)<\/dt>\s*<dd[^>]*>([^<]+)<\/dd>/g)]
      .map(m => [m[1].trim(), m[2].trim()]));
    if (!discontinued && !specs['Bredd (mm)']) throw Error('Saknar teknisk tabell ' + url);
    const documents = unique([...html.matchAll(/href="(https:\/\/documents\.jotulgroup\.com\/[^"]+\.pdf)"/gi)].map(m => m[1]));
    return {...result, sku: product?.sku ?? null, specs, offers, documents};
  }
  const specs = Object.fromEntries(product.additionalProperty.map(p => [p.name, p.value]));
  for (const key of ['height','width','depth','weight']) {
    const q = product[key];
    if (q) specs[key] = [q.value, q.unitText].join(' ').trim();
  }
  return {...result, specs, colors: product.colors, energy: product.hasEnergyConsumptionDetails?.description, offers};
}

async function extractAll(date) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) throw Error('Ange hämtningsdatum YYYY-MM-DD');
  const files = [];
  const selected = process.argv.slice(3);
  for (const brand of selected.length ? selected : brandsWithPages) {
    if (!brandsWithPages.includes(brand)) throw Error('Okänd källa ' + brand);
    const dir = '.qa/catalog/' + date + '/' + brand;
    const urls = JSON.parse(await readFile(dir + '/urls.json', 'utf8'));
    const items = [];
    const linkedPrices = new Map();
    for (const url of urls) {
      const file = dir + '/' + url.replace(/\/$/,'').split('/').slice(-2).join('_') + '.html';
      const html = await readFile(file, 'utf8');
      if (['jotul','scan','contura'].includes(brand)) items.push(extract(brand, url, html, date));
      else items.push(...readPage(brand, url, html, date, linkedPrices));
    }
    if (brand==='nordpeis') linkPrices(items,linkedPrices);
    const lines=items.map(item=>JSON.stringify(item));
    if (!lines.length) throw Error('Tom import ' + brand);
    files.push([brand, lines]);
  }
  await mkdir('catalog/sources', {recursive:true});
  for (const [brand, lines] of files) {
    await writeFile('catalog/sources/' + brand + '.ndjson', lines.join('\n') + '\n');
    console.log(brand, lines.length);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await extractAll(process.argv[2] || new Date().toISOString().slice(0, 10));
}
