import { readFile } from 'node:fs/promises';
import { brandsWithPages } from './sources.mjs';
import { families } from '../../src/data/kratki-pro/families.ts';
import { i1Variant } from '../../src/data/contura-i1.ts';
import { conturaVariant } from '../../src/data/contura-i8.ts';

const categories = {
  braskamin: 'Braskamin', braskaminer: 'Braskamin', taljstenskamin: 'Täljstenskamin',
  gjutjarnskamin: 'Gjutjärnskamin', 'eldstad-och-murspis': 'Eldstad och murspis',
  'spiskassett-och-kamininsats': 'Kassett och insats', insatser: 'Insats',
  spiskassetter: 'Spiskassett', murspisar: 'Murspis',
};

function amount(value, unit = '') {
  const match = String(value).trim().match(/^(\d+(?:[.,]\d+)?)\s*([^\d\s]*)$/);
  if (!match || match[2] !== unit) return null;
  const n = Number(match[1].replace(',', '.'));
  return n > 0 && Number.isFinite(n) ? n : null;
}

export function dimensions(value) {
  const match = String(value).match(/^\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(cm|mm)\s*$/i);
  if (!match) return [null, null, null];
  const factor = match[4].toLowerCase() === 'cm' ? 10 : 1;
  return match.slice(1,4).map(n => Number((amount(n) * factor).toFixed(4)) || null);
}

function base(brand, item, model, key, variant, sku = null) {
  const modelId = brand + ':' + model.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-');
  const id = brand + ':' + key;
  return {
    model: {id: modelId, brand_id: brand, name: model},
    variant: {id, model_id: modelId, name: variant, sku},
    observation: {
      id: [id, item.date, item.url].join('|'), variant_id: id,
      source_url: item.url, source_kind: brand === 'kratki' ? 'retailer' : 'manufacturer',
      observed_on: item.date, status: item.status, category: categories[item.url.split('/').at(-2)],
      raw_specs: item.specs, issues: [],
    },
    prices: item.offers ?? [], resources: [], configurations: [],
  };
}

function manufacturer(brand, item) {
  const s = item.specs;
  const contura = brand === 'contura';
  const name = item.name.replace(/^(JØTUL|SCAN) /i, '').trim();
  const key = contura ? item.url.split('/').at(-1) : item.sku ?? item.url.match(/-(b\d+)$/i)?.[1].toUpperCase();
  if (!key || !name) throw Error('Saknar produktidentitet ' + item.url);
  const row = base(brand, item, name, key, name, item.sku);
  const o = row.observation;
  if (!o.category) throw Error('Okänd kategori ' + item.url);
  row.resources = (item.documents ?? []).map(url => ({kind:'pdf',url}));
  if (item.status === 'discontinued') return row;
  if (contura) {
    Object.assign(o, {
      width_mm: amount(s.width, 'mm'), height_mm: amount(s.height, 'mm'), depth_mm: amount(s.depth, 'mm'),
      weight_kg: amount(s.weight, 'kg'), power_kw: amount(s.Effekt, 'kW'),
      efficiency_pct: amount(s.Verkningsgrad, '%'), energy_class: item.energy?.toUpperCase(),
      glazing: s.Eldsynlighet, colors: item.colors,
    });
    const studio = [i1Variant, conturaVariant].find(v => v.sourceUrl === item.url);
    if (studio) {
      const original = studio.specifications['Bredd × höjd × djup'];
      const expected = dimensions(original);
      for (const [i, field] of ['width_mm','height_mm','depth_mm'].entries()) {
        if (o[field] !== expected[i]) {
          o.issues.push('Måttkonflikt. Tillverkaren anger ' + [s.width,s.height,s.depth].join(' × ') +
            '. Studion anger ' + original + ' (' + studio.verifiedOn + '). Kontrollera utförandet.');
          o[field] = null;
        }
      }
    }
  } else {
    Object.assign(o, {
      width_mm: amount(s['Bredd (mm)']), height_mm: amount(s['Höjd (mm)']), depth_mm: amount(s['Djup (mm)']),
      weight_kg: amount(s['Vikt (kg)']), power_kw: amount(s['Nominell effekt (kW)']),
      efficiency_pct: amount(s['Verkningsgrad (%)']), log_length_cm: amount(s['Vedlängd, upp till (cm)']),
      outlet: s.Rökrörsanslutning,
    });
    const max = amount(s['Max. effekt (kW)']);
    if (max && max < o.power_kw) o.issues.push('Källans maximala effekt är lägre än nominell effekt.');
  }
  if (o.power_kw) o.power_kind = contura ? 'unspecified' : 'nominal';
  if (!o.issues.length && (!o.width_mm || !o.height_mm || !o.depth_mm)) o.issues.push('Kontrollera mått och enhet.');
  if (!o.power_kw || !o.weight_kg || !o.efficiency_pct) o.issues.push('Ofullständig teknisk specifikation.');
  return row;
}

function retailer(snapshot, product, images) {
  const family = families.find(f => product.name.startsWith(f.prefix));
  if (!family) throw Error('Okänd Kratki-familj ' + product.name);
  const s = product.specifications;
  const item = {date:snapshot.retrievedOn, url:product.sourceUrl, status:'unknown', specs:{...s, power:product.power}};
  const row = base('kratki', item, family.name, 'norrtelje-' + product.id, product.name, product.sku);
  const o = row.observation;
  o.category = 'Braskamin';
  [o.width_mm, o.height_mm, o.depth_mm] = dimensions(s['Mått (B×H×D)']);
  o.weight_kg = amount(s.Vikt, 'kg');
  o.power_kw = product.power.length === 1 ? amount(product.power[0], 'kW') : null;
  if (o.power_kw) o.power_kind = 'unspecified';
  if (!o.width_mm || !o.height_mm || !o.depth_mm) o.issues.push('Mått eller måttenhet saknas.');
  if (!o.weight_kg) o.issues.push('Vikt eller viktenhet saknas.');
  if (!o.power_kw) o.issues.push('Effekt saknas eller är tvetydig.');
  if (!product.sku) o.issues.push('Verifiera artikelnummer hos tillverkaren.');
  row.configurations = product.configurations.map(c => ({source_id:c.id, attributes:c.attributes}));
  const imageIds = [...product.imageIds, ...product.configurations.map(c => c.assetId).filter(Boolean)];
  const urls = new Set(imageIds.map(id => images.get(id)));
  row.resources = [...product.documentLinks.map(d => ({kind:'product', url:d.url})),
    ...[...urls].map(url => ({kind:'image', url}))];
  return row;
}

export async function dataset() {
  const [header, ...lines] = (await readFile('catalog/market.tsv','utf8')).trim().split('\n');
  const fields = header.split('\t');
  const brands = lines.map(line => Object.fromEntries(line.split('\t').map((v,i) => [fields[i],v])));
  const rows = [];
  const sheets = JSON.parse(await readFile('catalog/pdf-specs.json','utf8'));
  for (const brand of brandsWithPages) {
    const data = await readFile('catalog/sources/' + brand + '.ndjson', 'utf8');
    for (const line of data.trim().split('\n')) {
      const item = JSON.parse(line);
      rows.push(['contura','jotul','scan'].includes(brand) ? manufacturer(brand,item) : fromPage(brand,item,sheets));
    }
  }
  const snapshot = JSON.parse(await readFile('src/data/kratki-pro/catalog.json','utf8'));
  const images = new Map(snapshot.images.map(i => [i.id, i.url]));
  for (const product of snapshot.products) rows.push(retailer(snapshot, product, images));
  return {brands, rows};
}
function mm(value) {
  const cm = amount(value,'cm');
  return cm ? Number((cm*10).toFixed(3)) : amount(value,'mm');
}

function fromPage(brand, item, sheets) {
  const key = item.sku ?? item.key ?? new URL(item.url).pathname.split('/').filter(Boolean).slice(-2).join('/');
  const row = base(brand,item,item.model ?? item.name,key,item.name,item.sku);
  const o = row.observation;
  o.category = item.category;
  if (brand==='morso') o.source_kind = 'retailer';
  row.resources = item.documents.map(url=>({kind:'pdf',url}));
  if (item.status==='discontinued') return row;
  const s = item.specs;
  const sheet = sheets[item.pdf];
  if (sheet && item.documents.includes(item.pdf)) {
    s.Underlag=item.pdf+'#page='+sheet.page;
    s['PDF kontrollerad']='2026-12-21';
    for (const [k,v] of Object.entries(sheet.specs)) {
      if (s[k] && s[k]!==v) s[k+' (webb)']=s[k];
      s[k]=v;
    }
  } else if (brand==='westbo' || brand==='keddy') {
    o.issues.push('Kontrollera mått i aktuellt produktblad.');
  }

  o.width_mm = mm(s.Bredd);
  o.height_mm = mm(s.Höjd);
  o.depth_mm = mm(s.Djup);
  o.weight_kg = amount(s.Vikt,'kg');
  o.efficiency_pct = amount(s.Verkningsgrad,'%');
  o.power_kw = amount(s['Nominell effekt'],'kW') ?? amount(s.Effekt,'kW');
  o.outlet = s.Anslutning ?? s['Anslutning till skorsten'];
  o.colors = s.Färg;
  o.glazing = s.Innsyn;
  o.log_length_cm = amount(s.Vedlängd ?? s['Vedlängd max'],'cm');
  let nominal = Boolean(s['Nominell effekt']);

  if (brand==='josef-davidssons') {
    const depth = s['Djup (bak/upp)'];
    const pair = depth?.match(/^(\d+)\/(\d+) mm$/);
    if (pair && ['Bak','Topp'].includes(o.outlet)) o.depth_mm=Number(pair[o.outlet==='Bak'?1:2]);
    else if (depth) o.depth_mm=mm(depth);
    const logs = s.Vedlängd?.match(/^Max (\d+) mm$/);
    if (logs) o.log_length_cm=Number(logs[1])/10;
    const [width_mm,height_mm,depth_mm]=dimensions(s['Ugn (BxHxD)']);
    if (width_mm && height_mm && depth_mm) row.oven={width_mm,height_mm,depth_mm};
    if (/Heimdall/.test(item.name)) o.colors=item.name.split(' | ')[1];
  }
  if (brand==='westbo' && sheet) {
    const [length,height,width] = dimensions(s['Tekniskt datablad (L,H,W)']);
    if (length!==o.depth_mm || height!==o.height_mm || width!==o.width_mm || !width) {
      o.issues.push('Kontrollera måttordning och utförande mot ritningen. Manualens tabeller ger olika eller ofullständiga mått.');
      o.width_mm=o.height_mm=o.depth_mm=null;
    }
    if (s.Vikt!==s['Vikt i datablad']) {
      o.weight_kg=null;
      o.issues.push('Kontrollera vikten i manualen.');
    }
  }
  if (brand==='keddy' && sheet) {
    [o.width_mm,o.height_mm,o.depth_mm] = dimensions(s['Bredd X Höjd X Djup']);
    if (/^K900|^K700/.test(item.name)) {
      o.issues.push('Motstridiga uppgifter om verkningsgrad. Kontrollera produktblad och modell.');
      o.efficiency_pct=null;
    }
  }
  if (brand==='morso') {
    const [height,width,depth] = s['Storlek höjd/bredd/djup (cm)']?.split(/\s*[x×]\s*/i) ?? [];
    [o.width_mm,o.height_mm,o.depth_mm]=[width,height,depth].map(n=>mm(n+' cm'));
    o.weight_kg=amount(s['Vikt (kg)']);
    o.power_kw=amount(s['Effekt (Kw)']);
  }
  if (brand==='hwam') {
    for (const [label,field] of [['Bredd','width_mm'],['Höjd','height_mm'],['Djup','depth_mm']]){
      const extra=mm(s[label+' i teknisk tabell']);
      if(extra&&o[field]&&extra!==o[field]){
        o[field]=null;
        o.issues.push('Måttkonflikt mellan produktsida och teknisk tabell för '+label.toLowerCase()+'.');
      }
    }
    o.weight_kg=amount(s['Stålbeklädnad, c/m lucka']);
    o.power_kw=amount(s['Nominell effekt, HWAM® Autopilot™ (kW)']);
    o.efficiency_pct=amount(s['Verkningsgrad, HWAM® Autopilot™ (%)']);
    nominal=true;
  }
  if (brand==='rais') {
    o.weight_kg=amount(s['Vikt i kg']);
    o.power_kw=amount(s['Rated Output (kW)']);
    nominal=true;
    o.issues.push('Kontrollera måttenhet och måttyp mot ritning.');
    if (item.canonical) o.issues.push('Tillverkarens huvudlänk pekar på ett annat utförande.');
  }
  if (o.power_kw) o.power_kind=nominal?'nominal':'unspecified';
  if (!o.issues.length && (!o.width_mm || !o.depth_mm || (!o.height_mm && !/\d\s*[-–]\s*\d/.test(s.Höjd)))) {
    o.issues.push('Ofullständiga yttermått.');
  }
  if (!o.issues.length && !o.power_kw && !/\d[-–]\d+ kw/i.test(s.Effekt)) o.issues.push('Kontrollera effekt.');
  return row;
}
