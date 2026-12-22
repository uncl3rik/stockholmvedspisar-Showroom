'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { types, type Brand } from '@/lib/guide';
import { LightPicker } from './light';
import { Icon, Logo } from './icons';

type HeaderProps = {brands:Brand[]; studio?:{onContact:()=>void;onEdit:()=>void}};

export function Header({brands,studio}:HeaderProps){
  const [open,setOpen]=useState('');
  const [mobile,setMobile]=useState(false);
  const root=useRef<HTMLElement>(null);
  const path=usePathname();
  function close(){setOpen('');setMobile(false)}
  function contact(className:string){
    const text=<>Kontakt <Icon name="up" size={16}/></>;
    return studio?<button type="button" className={className} onClick={()=>{close();studio.onContact()}}>{text}</button>:
      <Link className={className} href="/kontakt">{text}</Link>;
  }
  useEffect(close,[path]);
  useEffect(()=>{
    function outside(e:PointerEvent){if(!root.current?.contains(e.target as Node)) close()}
    function escape(e:KeyboardEvent){if(e.key==='Escape') close()}
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',escape);
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
  },[]);
  const groups=[
    {label:'Eldstäder',href:'/eldstader',all:'Alla eldstäder',links:types.map(t=>({name:t.label,href:'/typ/'+t.id}))},
    {label:'Varumärken',href:'/varumarken',all:'Alla varumärken',links:brands.map(b=>({name:b.name,href:'/varumarken/'+b.id}))}
  ];
  return <header className="sv sv-header" ref={root} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}} onClick={e=>{if((e.target as Element).closest('a'))close()}}>
    <div className="sv-wrap">
      <Logo/>
      <nav aria-label="Huvudmeny" className={mobile?'expanded':''}>
        {groups.map(g=><div key={g.href}>
          <button aria-expanded={open===g.href} onClick={()=>setOpen(open===g.href?'':g.href)}>{g.label}<Icon name="down" size={14}/></button>
          {open===g.href&&<div className="sv-dropdown">
            <Link href={g.href}>{g.all}<Icon size={16}/></Link>
            {g.links.map(l=><Link key={l.href} href={l.href}>{l.name}</Link>)}
          </div>}
        </div>)}
        <Link href="/guider">Guider</Link><Link href="/inspiration">Inspiration</Link>
        <Link href="/designa" aria-current={path==='/designa'?'page':undefined}
          onNavigate={studio?e=>{e.preventDefault();studio.onEdit()}:undefined}>Designstudio</Link>
        {contact('sv-mobile-contact')}
      </nav>
      <div className="sv-actions">
        <LightPicker open={open==='ljus'} toggle={()=>{setMobile(false);setOpen(open==='ljus'?'':'ljus')}}/>
        <Link href="/sparade" aria-label="Sparade"><Icon name="heart" size={21}/><span>Sparade</span></Link>
        {contact('sv-btn')}
        <button aria-label="Meny" aria-expanded={mobile} onClick={()=>{setOpen('');setMobile(!mobile)}}><Icon name={mobile?'close':'menu'} size={23}/></button>
      </div>
    </div>
  </header>
}
