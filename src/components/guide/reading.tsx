import Link from 'next/link';
import { articles } from '@/lib/guide';
import { Icon } from './icons';

export function Reading({topics,exclude}:{topics:string[];exclude?:string}){
  const list=articles.filter(a=>topics.includes(a.type)&&a.slug!==exclude);
  if(!list.length)return null;
  return <section className="sv-reading">
    <h2>Fördjupa dig</h2>
    {list.map(a=><Link key={a.slug} href={'/guider/'+a.slug}>{a.title}<Icon/></Link>)}
  </section>;
}
