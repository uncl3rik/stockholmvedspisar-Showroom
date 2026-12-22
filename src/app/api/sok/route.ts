import { available, brands } from '@/lib/guide-data';
import { matches, normalize } from '@/lib/guide';

export function GET(request:Request){
  const q = new URL(request.url).searchParams.get('q')?.trim().slice(0,100);
  if(!q||!normalize(q))return Response.json([]);
  const brandLinks=brands.filter(b=>normalize(b.name).startsWith(normalize(q))).map(b=>({
    href:'/varumarken/'+b.id,name:'Alla från '+b.name
  }));
  const items=available.filter(p=>matches(p,q)).slice(0,4).map(p=>({
    href:'/eldstader/'+p.slug,name:p.brand+' '+p.name
  }));
  return Response.json([...brandLinks,...items].slice(0,5));
}
