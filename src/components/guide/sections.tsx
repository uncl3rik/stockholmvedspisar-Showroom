import Link from 'next/link';
import { articles, type Brand } from '@/lib/guide';
import { Icon } from './icons';

export function SectionTitle({title,href,action}:{title:string;href:string;action:string}){
  return <div className="sv-section-title"><h2>{title}</h2><Link className="sv-link" href={href}>{action} <Icon/></Link></div>
}
export function Brands({list}:{list:Brand[]}){
  return <div className="sv-brands">{list.map(b=>
    <Link className="belyst varm" key={b.id} href={'/varumarken/'+b.id}>
      <strong className="rubrik">{b.name}</strong><span>{b.count} utföranden</span><Icon/>
    </Link>
  )}</div>
}
export function Articles({limit}:{limit?:number}){
  return <div className="sv-articles">{articles.slice(0,limit).map((a,i)=><Link className="belyst varm" key={a.slug} href={'/guider/'+a.slug}>
    {i<2&&<span aria-hidden="true" className="sv-type-art" data-type={a.type}/>}
    <div><h3 className="rubrik">{a.title}</h3><p>{a.summary}</p><span className="sv-link">Läs guiden <Icon/></span></div>
  </Link>)}</div>
}
export function Crumbs({children}:{children:React.ReactNode}){
  return <nav className="sv-crumbs" aria-label="Brödsmulor"><Link href="/">Start</Link>{children}</nav>
}
