import { siteUrl } from '@/lib/site';
import type { MetadataRoute } from 'next';
import { searchableBrands, products } from '@/lib/guide-data';
import { articles, indexable, types } from '@/lib/guide';
import { inspiration } from '@/lib/inspiration';

export default function sitemap():MetadataRoute.Sitemap{
  return [
    '','/om-eldstader','/kontakt','/integritet','/eldstader','/varumarken','/guider',
    ...types.map(t=>'/typ/'+t.id),
    '/om-katalogen','/inspiration',
    ...inspiration.map(t=>'/inspiration/'+t.slug),
    ...searchableBrands.map(b=>'/varumarken/'+b.id),
    ...articles.map(a=>'/guider/'+a.slug),
    ...products.filter(indexable).map(p=>'/eldstader/'+p.slug),
  ].map(path=>({url:siteUrl+path}));
}
