import { insertModels, insertVariants } from '@/data/insert-catalog';
import { designHref, designPreferences, placementLabels, resolveDesign, type DesignPreferences } from '../fireplace-design';
import { colors, finishes, readEnclosure, updateEnclosure, visualPreferences, type EnclosureConfig } from './configuration';
import { profileLabels } from './details';

export const inserts = insertModels.map(model => ({
  slug: model.slug,
  ...insertVariants.find(v => v.id === model.variantIds[0])!,
})).sort((a,b) => a.slug.localeCompare(b.slug));

export function createSketch(id: string, preferences: DesignPreferences = {}) {
  const insert = inserts.find(v => v.id === id) ?? inserts[0];
  return { insert, config: readEnclosure(insert.construction, preferences)! };
}
export type Sketch = ReturnType<typeof createSketch>;

export function changeSketch(current: Sketch, patch: Partial<EnclosureConfig>, insert = current.insert) {
  const { config, adjusted } = updateEnclosure(insert.construction, current.config, patch);
  if (!config) return { sketch: current, message: 'Insatsens mått saknas.' };
  const labels = { width:'bredd', height:'höjd', depth:'djup', plinth:'sockelhöjd' };
  const removed = [
    current.config.wood !== 'none' && config.wood === 'none' && patch.wood === undefined && 'vedfack',
    current.config.shelf && !config.shelf && patch.shelf === undefined && 'hylla',
    current.config.glazing !== 'front' && config.glazing === 'front' && !patch.glazing && 'sidoglas',
  ].filter(Boolean);
  if (config.plinth !== current.config.plinth && patch.plinth === undefined) adjusted.push('plinth');
  const message = [
    removed.length ? 'Valet tar bort ' + removed.join(' och ') + '.' : '',
    adjusted.length ? 'Anpassade mått – ' + adjusted.map(k => labels[k] + ' ' + cm(config[k]) + ' cm').join(', ') + '.' : '',
  ].filter(Boolean).join(' ');
  return { sketch: { insert, config }, message };
}
export function cm(mm: number) { return (mm / 10).toLocaleString('sv-SE'); }
export function overallSize(config: EnclosureConfig) {
  const portal = config.profile === 'portal';
  const width = config.width + (portal ? 2 * config.plinthExtension : config.shelf ? config.shelfExtension * (config.shelfSide === 'both' ? 2 : 1) : 0);
  const depth = config.depth + (portal ? config.portalProjection + config.plinthProjection : config.shelf ? config.shelfProjection : 0);
  return { width, height:config.height, depth };
}
export function describe({insert,config}: Sketch, prefs: DesignPreferences = {}) {
  return [insert.name, profileLabels[config.profile], finishes[config.finish].label + ' (' + colors[config.color].label + ')',
    'ca ' + cm(overallSize(config).width) + ' cm bred', prefs.placering && placementLabels[prefs.placering], prefs.kvm && prefs.kvm.replace('.',',') + ' m²'].filter(Boolean).join(' · ');
}
export function loadSketch(href: string) {
  const query = Object.fromEntries(new URL(href,'https://sketch.invalid').searchParams);
  const { design } = resolveDesign(query,insertModels,insertVariants);
  const prefs = designPreferences(design);
  return { sketch:createSketch(design.insert?.variantId ?? '',prefs), prefs };
}
export function sketchHref({insert,config}: Sketch, prefs: DesignPreferences) {
  return designHref('utforande',insert.slug,insert.id,{ ...prefs, ...visualPreferences(config) });
}
export const examples = [
  { title:'Ljus och rak', sketch:createSketch('variant-contura-i8') },
  { title:'Sand med vedfack', sketch:createSketch('variant-contura-i1',{dim:'1350.2200.500.250',profil:'stepped.200',kul:'sand',ved:'right'}) },
  { title:'Mörk portal', sketch:createSketch('variant-contura-i8',{dim:'1300.2200.500.240',profil:'portal.160',kul:'svart',mat:'natursten'}) },
];
