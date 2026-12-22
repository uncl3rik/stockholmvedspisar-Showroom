import { redirect } from 'next/navigation';
import { bySlug } from '@/lib/guide-data';
import { contactEmail, contactHref } from '@/lib/contact';
import { siteCreator } from '@/lib/site';
import { Crumbs } from '@/components/guide/sections';
import QuoteForm from '@/components/quote-form';
import { insertModels, insertVariants } from '@/data/insert-catalog';
import { decodeDraft } from '@/lib/design-draft';
import { designHref, designPreferences, resolveDesign, type DesignQuery } from '@/lib/fireplace-design';

export const metadata = { title: 'Kontakt', description:'Ställ en fråga om en modell i katalogen eller berätta om ditt eldstadsprojekt för Stockholm Vedspisar.', alternates:{canonical:'/kontakt'} };

export default async function Page({ searchParams }: {
  searchParams: Promise<DesignQuery & { produkt?: string; utkast?: string | string[] }>;
}) {
  const query = await searchParams;
  const product=typeof query.produkt==='string'?bySlug.get(query.produkt):undefined;
  const name=product?product.brand+' '+product.name:'';
  const { design } = resolveDesign(decodeDraft(query.utkast) ?? {}, insertModels, insertVariants);
  const selected = insertModels.find(m => m.id === design.insert?.modelId);
  if (design.insert && selected) {
    redirect(designHref('utforande', selected.slug, design.insert.variantId, designPreferences(design)) + '&offert=1');
  }
  const model = insertModels.find(m => m.slug === query.modell);
  return <div className="sv"><section className="sv-page sv-wrap sv-contact">
    <Crumbs><span>Kontakt</span></Crumbs>
    <h1>{name?'Fråga om '+name:'Prata med oss om din idé'}</h1>
    <p className="sv-contact-direct">Kontakta {siteCreator} på <a className="sv-email" href={contactHref}>{contactEmail}</a> eller använd formuläret här nedanför.</p>
    {query.utkast && <p role="status">Skissen kunde inte öppnas. Kontrollera länken eller välj en sparad skiss.</p>}
    <QuoteForm context={name || (model ? model.name.toLowerCase() + ' insats' : '')}/>
  </section></div>;
}
