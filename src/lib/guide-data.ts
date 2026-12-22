import data from '@/data/guide.json';
import type { Product, Brand } from './guide';

export const products: Product[] = data;
export const available = products.filter(p=>p.status!=='discontinued');
export const brands:Brand[] = Array.from(new Map(products.map(p=>[p.brandId,p.brand])),([id,name])=>({
  id,name,count:available.filter(p=>p.brandId===id).length
}));
export const popular = ['jotul','kratki','contura','keddy'].map(id=>brands.find(b=>b.id===id)!);
export const bySlug = new Map(products.map(p=>[p.slug,p]));
// A directory of names without usable dimensions or product images stays out of search.
export const searchableBrands = brands.filter(b=>available.some(p=>p.brandId===b.id && (p.image || (p.width && p.depth && !p.review))));
export const rooms=available.flatMap(p=>p.scene?[{
  slug:p.slug,model:p.brand+' '+p.name,scene:p.scene
}]:[]).sort((a,b)=>a.scene.position-b.scene.position);
