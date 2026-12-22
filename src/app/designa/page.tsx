import EnclosureEditor from '@/components/eldstad/enclosure-editor';
import { insertModels, insertVariants } from '@/data/insert-catalog';
import { brands } from '@/lib/guide-data';
import { designPreferences, resolveDesign, type DesignQuery } from '@/lib/fireplace-design';
import './enclosure.css';

export const metadata = { title: 'Designa din eldstad', robots: { index: false, follow: true } };

export default async function Studio({ searchParams }: {
  searchParams: Promise<DesignQuery & { offert?: string }>;
}) {
  const query = await searchParams;
  const { design } = resolveDesign(query, insertModels, insertVariants);
  const initialId = design.insert?.variantId ?? 'variant-contura-i8';
  const preferences = designPreferences(design);
  return <EnclosureEditor key={JSON.stringify([initialId, preferences, query.offert])}
    brands={brands} initialId={initialId} initialPreferences={preferences} initialQuote={query.offert === '1'}/>;
}
