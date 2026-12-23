import { readFile } from 'node:fs/promises';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { articles, indexable, types } from '@/lib/guide';
import { available } from '@/lib/guide-data';
import { Trail } from '@/components/guide/trail';
import { Icon } from '@/components/guide/icons';
import { Reading } from '@/components/guide/reading';
import { FeeSearch } from '@/components/guide/fee-search';
import { InsertStudy, PriceStudy, SizeStudy } from '@/components/guide/research';

type Props={params:Promise<{slug:string}>};
export const generateStaticParams=()=>articles.map(({slug})=>({slug}));
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  const article=articles.find(a=>a.slug===slug)??notFound();
  return {title:article.title,description:article.summary,alternates:{canonical:'/guider/'+slug}};
}

async function Editorial({slug}:{slug:string}){
  const markdown=await readFile('catalog/'+slug+'.md','utf8');
  // Keep the source links in editorial copy. In comparison tables, link to the
  // corresponding model page only when the match is unambiguous.
  const text=markdown.replace(/Redaktionellt utkast[^.]*\. /,'')
    .replace('för att se tillverkarens uppgifter','för att se produktuppgifter och källa')
    .replace(/^\|.*$/gm,row=>row.replace(/\]\((https:[^)]+)\)/g,(link,href)=>{
      const matches=available.filter(p=>indexable(p)&&p.source===href);
      return matches.length===1?'](/eldstader/'+matches[0].slug+')':link;
    }));
  const render=(content:string)=><Markdown remarkPlugins={[gfm]} components={{
    table:({children})=><div className="sv-table"><table>{children}</table></div>
  }}>{content}</Markdown>;
  const [before,fees,after]=text.split(/<!-- \/?kommunavgifter -->/);
  if(!fees)return render(text);
  return <>{render(before)}<FeeSearch>{render(fees)}</FeeSearch>{render(after)}</>;
}

export default async function Page({params}:Props){
  const {slug}=await params;
  const article=articles.find(a=>a.slug===slug)??notFound();
  return <div className="sv"><article className="sv-wrap sv-page sv-article">
    <Trail steps={[{name:'Guider',href:'/guider'},{name:article.title}]}/>
    {slug==='braskamin-pris'?<PriceStudy/>:slug==='jotul-i-520'?<InsertStudy/>:<Editorial slug={article.slug}/>}
    {slug==='smala-braskaminer'&&<SizeStudy/>}
    <p className="sv-note">På varje modellsida finns källa och datum. <Link href="/om-katalogen">Läs hur vi gör urvalet och jämför priser.</Link></p>
    <Link className="sv-btn" href={'/typ/'+article.type}>Se alla {types.find(t=>t.id===article.type)?.label.toLowerCase()} <Icon/></Link>
    <Reading topics={[article.type]} exclude={slug}/>
  </article></div>
}
