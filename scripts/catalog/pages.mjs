import { load } from 'cheerio';

const clean = value => value.normalize('NFC').replace(/\s+/g,' ').trim();
const numericPrice = (url, sek) => Number.isFinite(sek) && sek > 0 ? [{url,sek}] : [];
const slug = url => url.replace(/\/$/,'').split('/').at(-1);

export function readPage(brand, url, html, date, linkedPrices) {
  const $ = load(html);
  const title = clean($('h1').first().text());
  const canonical = $('link[rel=canonical]').attr('href');
  const actual = canonical && new URL(canonical,url).href;
  const isAduro = brand === 'aduro';
  const expected = isAduro ? url.replace('/collections/braskaminer','') : url;
  if (actual !== expected && !['hwam','rais'].includes(brand)) throw Error('Avvikande URL ' + url);
  const specs = {};
  const documents = [...new Set($('a[href*=".pdf"]').toArray().map(a=>new URL($(a).attr('href'),url))
    .filter(u=>u.protocol === 'https:' && /\.pdf$/i.test(u.pathname)).map(u=>u.href))];
  const row = {url:expected,date,name:title,status:'listed',specs,documents};
  const pairs = (selector,label,value,filter) => {
    $(selector).each((_,e)=>{
      const key = clean($(e).find(label).first().text());
      const val = clean($(e).find(value).last().text());
      if (key && val && (!filter || filter.test(key))) specs[key] = val;
    });
  };
  const product = () => $('script[type="application/ld+json"]').toArray()
    .map(e=>JSON.parse($(e).text())).find(p=>p['@type']==='Product');
  if (brand==='nordpeis') {
    const archive = url.includes('/utgangna-');
    if (!title && archive) return []; // Empty archive shells have no usable product data.
    row.status = archive ? 'discontinued' : 'listed';
    row.category = url.includes('/insats/')?'Insats':url.includes('/braskamin/')?'Braskamin':
      url.includes('/varmelagrande-kamin/')?'Värmelagrande kamin':'Murspis';
    pairs('.np-product-technical-specification-item','.name','.spec');
    if (!archive && !specs.Bredd) throw Error('Saknar tekniska data ' + url);
    $('.np-product-list-item[href]').each((_,a)=>{
      const target = new URL($(a).attr('href'),url).href;
      const price = clean($(a).find('.np-product-list-price').text()).match(/^Från ([\d ]+) kr$/);
      if (!price) return;
      const quotes = linkedPrices.get(target) ?? [];
      quotes.push({sek:Number(price[1].replaceAll(' ','')), source:url, name:clean($(a).find('.np-product-list-heading').text())});
      linkedPrices.set(target, quotes);
    });
  } else if (brand==='josef-davidssons') {
    const p = product();
    if (p?.url !== url || !p.sku || clean(p.name)!==title) throw Error('Kontrollera artikel ' + url);
    row.sku = String(p.sku);
    const price = p.offers.find(o=>o.url===url && o.priceCurrency==='SEK');
    row.offers = numericPrice(url,Number(price?.price));
    pairs('tr','td','td',/^(Effekt|Nominell effekt|Verkningsgrad|Höjd|Bredd|Djup|Vikt|Ugn |Rökrörs|Vedlängd)/);
    if (specs.Höjd?.endsWith(' Bredd '+specs.Bredd)) specs.Höjd=specs.Höjd.split(' Bredd ')[0];
    row.category = title.includes('Oden')?'Braskamin':'Vedspis';
    row.model = title.split(' |')[0].replace(/^(\S+kamin|Vedspis|Smalspis) /,'');
    const connection = (title+' '+slug(url)).toLowerCase().match(/(bak|topp)anslut/)?.[1];
    if (connection) {
      specs.Anslutning = connection==='bak'?'Bak':'Topp';
      if (/Heimdall/.test(title)) row.name += ' | '+specs.Anslutning;
    }
  } else if (brand==='westbo') {
    if (!title.startsWith('Westbo ')) throw Error('Okänd Westbo-produkt ' + url);
    row.name = title.slice(7);
    row.category = /^(30\/|Standard|HVA|Ornament)/.test(row.name)?'Vedspis':'Braskamin';
    row.pdf = documents.find(u=>u.includes('-ved-Sv-'));
  } else if (brand==='keddy') {
    const model = clean($('title').text().split(' - ')[0]);
    const cassette = url.includes('/spiskassetter/');
    row.category = cassette?'Spiskassett':url.includes('/murspisar/')?'Murspis':'Braskamin';
    pairs('.product_2col_facts','.product_2col_facts_title','.product_2col_facts_text');
    const variants = [];
    $('.product_price_item').each((_,e)=>{
      const option = clean($(e).find('.product_price_item_title').text());
      if (/^till(val|behör)/i.test(option)) return;
      const price = clean($(e).find('.product_price_item_price').text()).match(/^([\d ]+)[:.]-$/);
      if (!price || !/^(?:svart|t[äa]ljsten|S?K\d)/i.test(option)) throw Error('Okänt prisval ' + option);
      const family = cassette ? option.split(' ')[0] : model;
      const name = cassette || model===option ? option : model+' '+option.toLowerCase();
      const code = cassette ? option.replace(/ (\d) sidoglas/,'S$1') :
        /^K[69]00/.test(model) ? model.split(' ')[0]+'-'+(model.includes('hög')?'Hog':'Lag')+'-'+
        (/sten/i.test(option)?'taljsten':'svart') : model;
      const pdf = documents.find(u=>u.split('/').at(-1).startsWith(code+'-') && u.endsWith('A4.pdf'));
      variants.push({...row, model:family, name, key:slug(url)+'-'+option.toLowerCase(), pdf,
        documents:documents.filter(u=>!u.endsWith('A4.pdf') || u===pdf),
        offers:numericPrice(url,Number(price[1].replaceAll(' ','')))});
    });
    if (!variants.length) throw Error('Tom prislista ' + url);
    return variants;
  } else if (isAduro) {
    const p=product();
    if (!p?.sku || !/^Aduro /i.test(title) || clean(p.name)!==title) throw Error('Fel produkt ' + url);
    row.sku=String(p.sku);
    row.name=title.replace(/^Aduro /i,'');
    row.category='Braskamin';
    pairs('.product-spec__item','.product-spec__label','.product-spec__value',/^(Nominell effekt|Driftsområde|Verkningsgrad|Höjd$|Bredd$|Djup$|Vikt$|Vedlängd|Rökutgång diameter|Energieffektivitetsklass)/);
  } else if (brand==='hwam') {
    const color=/grå|grey/i.test($('title').text())?'Grå':/svart|black|sort/i.test($('title').text())?'Svart':null;
    if (!color || !/^HWAM \d+/.test(title) || !$('.specifications__heading').text().includes('Produktmått (cm)')) throw Error('Kontrollera HWAM ' + url);
    row.model=title.split(' ')[1].replace(/[cm]$/,'');
    row.name=title.slice(5)+' · '+color;
    row.category='Braskamin';
    specs.Färg=color;
    pairs('.spec-row','.spec-label','.spec-value',/^(Höjd$|Bredd$|Djup$|Stålbeklädnad|Nominell effekt|Verkningsgrad)/);
    for(const k of ['Höjd','Bredd','Djup']) if (specs[k]) specs[k]+=' cm';
    // Some HWAM pages also contain a technical table. Retain conflicting
    // dimensions for review instead of choosing one of the two sources.
    const table=html.match(/technical_data:'(<div class="specs">[^']+)'/);
    if(table){
      const tech=load(table[1]);
      tech('.spec-row').each((_,row)=>{
        const key=clean(tech(row).find('.spec-label').text()).match(/^(Höjd|Bredd|Djup) \(cm\)$/)?.[1];
        const value=clean(tech(row).find('.spec-value').text());
        if(key&&/^\d+(?:[,.]\d+)?$/.test(value))specs[key+' i teknisk tabell']=value+' cm';
      });
    }
  } else if (brand==='morso') {
    if (!/^Mors[öø] /i.test(title)) throw Error('Okänd Morsø-modell '+url);
    row.name=title.slice(6);
    row.category=/^(5660|S81-91)$/.test(row.name)?'Insats':'Braskamin';
    const price=clean($('.price').first().text()).match(/^kr (\d{1,3}(?:,\d{3})+|\d+)\.00$/);
    row.offers=numericPrice(url,Number(price?.[1].replaceAll(',','')));
    $('p').each((_,e)=>{
      if (!/Storlek höjd\/bredd\/djup/i.test(clean($(e).text()))) return;
      $(e).find('br').replaceWith('\n');
      for (const line of $(e).text().split('\n')) {
        const [label,value]=line.split(':').map(clean);
        if (value && /^(Färg|Effekt|Verkningsgrad|Vikt|Storlek höjd)/i.test(label)) specs[label]=value;
      }
    });
  } else if (brand==='rais') {
    row.category=url.includes('/insatser/')?'Insats':'Braskamin';
    row.name=title.replace(/^RAIS /i,'').replace(/ Wood$/,'');
    if (actual!==url) row.canonical=actual;
    pairs('tr','td','td',/^(Yttermått|Inbyggnadsmått|Vikt i kg|Rated Output|Verkningsgrad|Effekt|Rökutgång)/);
  } else throw Error('Okänd källa ' + brand);
  if (!row.name || (!Object.keys(specs).length && row.status==='listed' && brand!=='westbo')) throw Error('Ofullständig sida ' + url);
  return [row];
}

export function linkPrices(items, linkedPrices) {
  for (const item of items) {
    if (item.status!=='listed') continue;
    const matches=(linkedPrices.get(item.url)??[]).filter(p=>p.name===item.name);
    if (!matches.length) continue;
    if (new Set(matches.map(p=>p.sek)).size!==1) throw Error('Motstridiga priser ' + item.url);
    item.offers=numericPrice(item.url,matches[0].sek);
    item.specs.Priskälla=matches[0].source;
  }
}
