import { permanentRedirect } from 'next/navigation';
import { Catalog } from '@/components/guide/catalog';
import { catalogPage } from '@/lib/catalog-pages';
import type { Query } from '@/lib/guide';

type Props={params:Promise<{marke:string}>;searchParams:Promise<Query>};
async function brandPage({params,searchParams}:Props){
  const {marke}=await params;
  if(/^j(ö|ø|o|%c3%b6|%c3%b8)tul$/i.test(marke)&&marke!=='jotul')permanentRedirect('/varumarken/jotul');
  return catalogPage(await searchParams,{brandId:marke});
}
export async function generateMetadata(props:Props){
  return (await brandPage(props)).metadata;
}
export default async function Page(props:Props){
  return <Catalog data={await brandPage(props)}/>;
}
