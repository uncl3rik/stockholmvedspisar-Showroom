'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from './icons';

export function Search(){
  const [query,setQuery]=useState('');
  const [focused,setFocused]=useState(false);
  const [links,setLinks]=useState<{name:string;href:string}[]>([]);
  useEffect(()=>{
    setLinks([]);
    if(!focused || !query.trim())return;
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      try{
        const res=await fetch('/api/sok?q='+encodeURIComponent(query),{signal:controller.signal});
        if(res.ok) setLinks(await res.json());
      }catch{/* The full search form still works without suggestions. */}
    },150);
    return ()=>{clearTimeout(timer);controller.abort()};
  },[query,focused]);
  return <form className="sv-search" role="search" action="/eldstader" onBlur={e=>{
    if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)
  }} onKeyDown={e=>{if(e.key==='Escape')setFocused(false)}}>
    <Icon name="search" size={23}/>
    <input type="search" aria-label="Sök eldstäder" autoComplete="off" maxLength={100} name="q" onFocus={()=>setFocused(true)}
      onChange={e=>{setQuery(e.target.value);setFocused(true)}} placeholder="Sök modell eller märke"/>
    <button className="sv-btn sv-accent">Sök <Icon/></button>
    {focused && links.length>0&&<div className="sv-suggestions">{links.map(l=><Link key={l.href} href={l.href}>
      {l.name} <Icon size={16}/></Link>)}</div>}
  </form>
}
