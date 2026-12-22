'use client';
import { useSyncExternalStore, useState } from 'react';
import { Icon } from './icons';

const key='sv:sparade';
function subscribe(update:()=>void){
  window.addEventListener('storage',update);
  window.addEventListener('sv-saved',update);
  return ()=>{
    window.removeEventListener('storage',update);
    window.removeEventListener('sv-saved',update);
  }
}
function read(){
  try{return localStorage.getItem(key) || '[]'}catch{return '[]'}
}
export function useSaved():string[]|null {
  const raw=useSyncExternalStore(subscribe,read,()=>null);
  if(raw===null)return null;
  try{
    const list=JSON.parse(raw);
    if(Array.isArray(list))return list.filter(s=>typeof s==='string');
  }catch{}
  return [];
}
export function Save({slug,name,full=false}:{slug:string;name:string;full?:boolean}){
  const saved=useSaved()||[];
  const active=saved.includes(slug);
  const [failed,setFailed]=useState(false);
  function toggle(){
    try{
      localStorage.setItem(key,JSON.stringify(active?saved.filter(s=>s!==slug):[...saved,slug]));
      window.dispatchEvent(new Event('sv-saved'));
      setFailed(false);
    }catch{setFailed(true)}
  }
  return <button type="button" className={'sv-save'+(full?' sv-full':'')} aria-pressed={active}
    aria-label={(active?'Ta bort från sparade ':'Spara ')+name} onClick={toggle}>
    <Icon name="heart" size={21}/>{full&&(active?'Sparad':'Spara')}
    {failed&&<span role="alert">Webbläsaren kunde inte spara.</span>}
  </button>
}
