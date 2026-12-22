'use client';
import Link from 'next/link';
import { Results, type Row } from '@/components/guide/results';
import { useSaved } from '@/components/guide/save';
import { Crumbs } from '@/components/guide/sections';

export function Saved({rows}:{rows:Row[]}){
  const saved=useSaved();
  const items=rows.filter(p=>saved?.includes(p.slug));
  return <div className="sv"><div className="sv-wrap sv-page">
    <Crumbs><span>Sparade</span></Crumbs>
    <h1>Sparade <em>eldstäder</em></h1>
    <p className="sv-lead">Dina favoriter sparas i den här webbläsaren. Tryck på ett fyllt hjärta för att ta bort en modell.</p>
    {!saved?<p>Hämtar sparade modeller …</p>:items.length?<Results items={items}/>:<p className="sv-info">Du har inga sparade eldstäder ännu. Tryck på hjärtat intill en modell för att spara den här.</p>}
    <Link className="sv-btn" href="/eldstader">Utforska eldstäder</Link>
  </div></div>
}
