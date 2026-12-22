import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/guide';
import { measure, power, price, status } from '@/lib/guide';
import { Save } from './save';

export type Row=Pick<Product,'slug'|'name'|'brand'|'category'|'status'|'review'|'width'|'height'|'heightRange'|'depth'|'price'|'power'|'powerRange'|'nominal'|'sketch'|'image'>;
export function Results({items}:{items:Row[]}){
  return <div className="sv-results">
    <div className="sv-columns"><span>Modell</span><span>Bredd</span><span>Höjd</span><span>Djup</span><span>Effekt</span><span>Pris</span></div>
    {items.map(p=><div key={p.slug} className="sv-row">
      <Link href={'/eldstader/'+p.slug} prefetch={false}>
        {(p.image||p.sketch)&&<Image className="sv-model-thumb" src={(p.image||p.sketch)!} alt="" width={84} height={96} unoptimized/>}
        <span><strong>{p.brand} {p.name}</strong>
        <small>{p.category}{p.status!=='listed'&&' · '+status(p)}{p.review&&p.status==='listed'&&' · Under granskning'}</small>
        </span>
      </Link>
      <span data-label="Bredd">{measure(p.width)}</span><span data-label="Höjd">{p.heightRange||measure(p.height)}</span>
      <span data-label="Djup">{measure(p.depth)}</span><span data-label="Effekt" title={p.nominal?'Nominell effekt':'Angiven effekt'}>{power(p)}</span>
      <span data-label="Pris">{price(p)}</span>
      <Save slug={p.slug} name={p.brand+' '+p.name}/>
    </div>)}
  </div>
}
