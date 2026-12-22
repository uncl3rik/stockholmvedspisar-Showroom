'use client';
import Link from 'next/link';
import BrandLogo from './brand-logo';
import { Arrow, MenuIcon } from './ui-icons';
import { usePathname } from 'next/navigation';
import { useEffect,useRef,useState } from 'react';
export default function Header(){const [open,setOpen]=useState(false);const path=usePathname();const toggle=useRef<HTMLButtonElement>(null);useEffect(()=>{const close=(e:KeyboardEvent)=>{if(open&&e.key==='Escape'){setOpen(false);toggle.current?.focus()}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[open]);return <header className="site-header"><Link href="/" className="wordmark" aria-label="Stockholm Vedspisar, startsida" onClick={()=>setOpen(false)}><BrandLogo priority/></Link><button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="main-navigation" onClick={()=>setOpen(!open)}>{open?'Stäng':'Meny'} <MenuIcon open={open}/></button><nav id="main-navigation" className={open?'open':''} aria-label="Huvudnavigation">{[['/','Designa din eldstad'],['/om-eldstader','Så fungerar det']].map(([href,label])=><Link key={href} href={href} aria-current={path===href?'page':undefined} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="header-contact" href="/kontakt" aria-current={path==='/kontakt'?'page':undefined} onClick={()=>setOpen(false)}>Kontakt <Arrow/></Link></nav></header>}
