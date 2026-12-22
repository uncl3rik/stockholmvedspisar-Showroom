import { Catalog } from '@/components/guide/catalog';
import { catalogPage } from '@/lib/catalog-pages';
import type { Query } from '@/lib/guide';

type Props={searchParams:Promise<Query>};
export async function generateMetadata({searchParams}:Props){
  return catalogPage(await searchParams).metadata;
}
export default async function Page({searchParams}:Props){
  return <Catalog data={catalogPage(await searchParams)}/>;
}
