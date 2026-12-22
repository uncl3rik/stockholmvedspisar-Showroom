import Link from 'next/link';
import { inspiration } from '@/lib/inspiration';
import { Icon } from './icons';

export function InspirationLinks({exclude}:{exclude?:string}){
  return <nav className="sv-inspiration-links" aria-label="Fler idéer för kaminer">
    {inspiration.filter(t=>t.slug!==exclude).map(t=>
      <Link key={t.slug} href={'/inspiration/'+t.slug}>{t.title}<Icon size={17}/></Link>
    )}
    {exclude&&<Link href="/inspiration">Alla kaminmiljöer<Icon size={17}/></Link>}
  </nav>;
}
