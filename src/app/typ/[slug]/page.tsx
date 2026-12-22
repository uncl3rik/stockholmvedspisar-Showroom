import { Catalog } from '@/components/guide/catalog';
import { catalogPage } from '@/lib/catalog-pages';
import type { Query } from '@/lib/guide';

type Props={params:Promise<{slug:string}>;searchParams:Promise<Query>};
async function category({params,searchParams}:Props){
  return catalogPage(await searchParams,{typeId:(await params).slug});
}
export async function generateMetadata(props:Props){
  return (await category(props)).metadata;
}
export default async function Page(props:Props){
  return <Catalog data={await category(props)}/>;
}
