'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

function normalize(value:string){
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
}

// Keep the Markdown tables readable before hydration and without JavaScript.
export function FeeSearch({children}:{children:ReactNode}){
  const tables=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  const [query,setQuery]=useState('');
  const [count,setCount]=useState(0);

  useEffect(()=>{
    const term=normalize(query).replace(/ (kommun|stad)$/,'');
    let matches=0;
    tables.current?.querySelectorAll<HTMLElement>('.sv-table').forEach(group=>{
      let found=false;
      group.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach(row=>{
        row.hidden=!normalize(row.cells[0].textContent??'').includes(term);
        if(!row.hidden){
          matches++;
          found=true;
        }
      });
      group.hidden=!found;
      const heading=group.previousElementSibling;
      if(heading instanceof HTMLHeadingElement)heading.hidden=!found;
    });
    // Include separately documented municipalities without a confirmed price.
    tables.current?.querySelectorAll('p').forEach(note=>{
      const name=note.querySelector('strong')?.textContent;
      if(!name)return;
      note.hidden=!normalize(name).includes(term);
      if(term&&!note.hidden)matches++;
    });
    setCount(matches);
    setReady(true);
  },[query]);

  return <section className="sv-fees" id="kommunavgifter" aria-label="Kommunala avgifter">
    {ready&&<div className="sv-fee-search">
      <label htmlFor="kommun">Sök kommun</label>
      <input id="kommun" type="search" value={query} placeholder="Till exempel Nacka" onChange={event=>setQuery(event.target.value)}/>
      <div role="status">{count===0?'Ingen träff i tabellerna.':count===1?'1 kommun':count+' kommuner'}</div>
      {query&&<button type="button" onClick={()=>{
        setQuery('');
        document.getElementById('kommun')?.focus();
      }}>Visa alla</button>}
    </div>}
    <div ref={tables}>{children}</div>
  </section>;
}
