import Link from 'next/link';
import { siteUrl } from '@/lib/site';

type Step = {name:string; href?:string};
export function Trail({steps}:{steps:Step[]}){
  const all=[{name:'Start',href:'/'},...steps];
  const schema={
    '@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement:all.map(({name,href},i)=>({
      '@type':'ListItem',position:i+1,name,item:href?siteUrl+href:undefined
    }))
  };
  return <>
    <nav className="sv-crumbs" aria-label="Brödsmulor">{all.map(({name,href},i)=>href
      ? <Link key={i} href={href}>{name}</Link>
      : <span aria-current="page" key={i}>{name}</span>)}</nav>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
  </>;
}
