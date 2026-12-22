// Download only the Swedish product pages listed by each manufacturer.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const sources = {
  morso: ['https://www.nspab.se/product-sitemap.xml', /^https:\/\/www\.nspab\.se\/produkt\/morso-(\d+|2b-classic|s81-91)\/$/],
  rais: [['https://www.rais.com/se/braskaminer','https://www.rais.com/se/insatser'],
    /^https:\/\/www\.rais\.com\/se\/(braskaminer|insatser)\/(?!utgangna-modeller)[\w-]+$/],
  aduro: ['https://adurofire.com/sv-se/collections/braskaminer',
    /^https:\/\/adurofire\.com\/sv-se\/collections\/braskaminer\/products\/aduro-[\w-]+$/],
  hwam: ['https://hwam.se/kategorier/alla-braskaminer', /^https:\/\/hwam\.se\/hwam-\d+[\w-]*$/],
  'josef-davidssons': [['','2','3'].map(n => 'https://josefdavidssons.se/product-sitemap' + n + '.xml'),
    /^https:\/\/josefdavidssons\.se\/produkt\/vedspisar-och-kaminer\/[\w-]+\/$/],
  westbo: ['https://www.westbo.net/ved', /^https:\/\/www\.westbo\.net\/produkter\/p\/[\w-]+$/],
  keddy: ['https://keddy.se/page-sitemap.xml', /^https:\/\/keddy\.se\/(murspisar|spiskassetter|braskaminer)\/[\w-]+\/$/],
  nordpeis: ['https://www.nordpeis.com/sv-se/sitemap.xml',
    /^https:\/\/www\.nordpeis\.com\/se\/(murspis-eldstad|braskamin|insats)\/(utgangna-[\w-]+\/[\w-]+|varmelagrande-kamin\/salzburg-[\w-]+|(?!(?:utgangna-|faq-|murspis-eldstad-faq|hangande-eldstad|hornkamin|vagghangd-kamin|fristaende-spis|varmelagrande-kamin|platsbesparande-eldstader))[\w-]+)$/],
  scan: ['https://www.jotul.com/sitemap.xml', /^https:\/\/www\.jotul\.com\/se\/produkter\/(braskaminer|insatser|murspisar|spiskassetter)\/scan-[\w-]+$/],
  contura: ['https://www.contura.eu/sv-se/sitemap.xml', /^https:\/\/www\.contura\.eu\/sv-se\/kamin\/(braskamin|gjutjarnskamin|taljstenskamin|eldstad-och-murspis|spiskassett-och-kamininsats)\/contura-[\w-]+$/],
  jotul: ['https://www.jotul.com/sitemap.xml', /^https:\/\/www\.jotul\.com\/se\/produkter\/(braskaminer|insatser|murspisar|spiskassetter)\/jotul-[\w-]+$/],
};
const date = new Date().toISOString().slice(0, 10);
const root = '.qa/catalog/' + date;
const get = async url => (await promisify(execFile)('curl', [
  '--location', '--max-redirs', '3', '--proto-redir', '=https', '--fail', '--silent', '--show-error', '--max-time', '30', '--max-filesize', '12000000',
  '--user-agent', 'StockholmVedspisar-Catalog/1.0', url
], { maxBuffer: 12000000 })).stdout;

const selected = process.argv.slice(2);
for (const name of selected) if (!Object.hasOwn(sources, name)) throw Error('Okänd källa ' + name);
await Promise.all(Object.entries(sources).filter(([brand]) => !selected.length || selected.includes(brand)).map(async ([brand, [sitemap, pattern]]) => {
  const dir = root + '/' + brand;
  await mkdir(dir, {recursive: true});
  let xml = '';
  for (const url of [sitemap].flat()) xml += await get(url);
  const links = ['westbo','rais','aduro','hwam'].includes(brand)
    ? [...xml.matchAll(/href="(\/[^/"][^"]*)"/g)].map(m => new URL(m[1],[sitemap].flat()[0]).href)
    : [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const urls = [...new Set(links.filter(u => pattern.test(u)))].sort();
  if (!urls.length) throw Error('Tom webbplatskarta för ' + brand);
  await writeFile(dir + '/urls.json', JSON.stringify(urls));
  console.log(brand, urls.length);
  for (const url of urls) {
    const file = dir + '/' + url.replace(/\/$/,'').split('/').slice(-2).join('_') + '.html';
    if (await readFile(file, 'utf8').catch(() => '')) continue;
    await sleep(900);
    try {
      const html = await get(url);
      if (!html.includes('</html>')) throw Error('Ofullständig sida');
      await writeFile(file, html);
    } catch (error) {
      console.error(url, error.message);
      process.exitCode = 1;
      if (/403|429/.test(error.stderr || '')) break;
    }
  }
}));
