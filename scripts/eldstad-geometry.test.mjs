import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

// Load the same pure TypeScript modules without browser or WebGL dependencies.
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file,'utf8'));
  const testModule = { exports: {} };
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { esModuleInterop: true, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(js, { URL, URLSearchParams, module: testModule, exports: testModule.exports, require: name => load(name.startsWith('@/') ? path.resolve('src',name.slice(2)+'.ts') : path.resolve(path.dirname(file), name.endsWith('.json')?name:name + '.ts')) });
  cache.set(file, testModule.exports);
  return testModule.exports;
}
const { kariConstruction } = load('src/data/kari-construction.ts');
const { calculateGeometry, defaultDimensions, dimensionLimits } = load('src/lib/eldstad/geometry.ts');
const { readEnclosure, visualPreferences, updateEnclosure } = load('src/lib/eldstad/configuration.ts');
const { faceRepeats, splitShell, hollowInsert } = load('src/lib/eldstad/surfaces.ts');
const { encodeDraft, decodeDraft, draftContactHref } = load('src/lib/design-draft.ts');
const { detailDefaults } = load('src/lib/eldstad/details.ts');
const { roomLayout, powerGuidance } = load('src/lib/eldstad/room.ts');
const { conturaConstruction, conturaModel, conturaVariant } = load('src/data/contura-i8.ts');
const { i1Construction, i1Model, i1Variant } = load('src/data/contura-i1.ts');
const { designHref, resolveDesign, designPreferences } = load('src/lib/fireplace-design.ts');
const normal = kariConstruction['variant-retailer-5080'];
const options = data => ({ ...defaultDimensions(data), shelf: false, wood: 'none' });
const plain = value => JSON.parse(JSON.stringify(value));

test('custom modules fit, retain exact niche dimensions and survive contact handoff', () => {
  for (const data of [conturaConstruction,i1Construction]) for (const wood of ['left','right']) for (const shelfLevel of ['above','below']) {
    const {config,adjusted} = updateEnclosure(data,readEnclosure(data,{}),{width:900,height:1200,profile:'stepped',shoulderInset:200,wood,woodWidth:500,woodHeight:1000,woodDivisions:3,shelf:true,shelfLevel,shelfExtension:300,shelfProjection:200,shelfThickness:80});
    assert.ok(adjusted.includes('width'));
    assert.ok(adjusted.includes('height'));
    const geometry=calculateGeometry(data,config);
    assert.equal(geometry.tooSmall,false);
    const rear=geometry.parts.find(p=>p.id===wood+'-back');
    assert.deepEqual(plain(rear.size.slice(0,2)),[.5,1]);
    assert.equal(geometry.parts.filter(p=>p.id.startsWith(wood+'-divider-')).length,3);
    const shelf=geometry.parts.find(p=>p.id==='shelf');
    assert.ok(shelfLevel==='above'?shelf.position[1]-shelf.size[1]/2>=rear.position[1]+.5-1e-9:shelf.position[1]+shelf.size[1]/2<=rear.position[1]-.5+1e-9);
    assert.ok(geometry.parts.every(p=>p.size.every(n=>Number.isFinite(n)&&n>0)&&p.position.every(Number.isFinite)));
    const decoded=decodeDraft(encodeDraft('liggande','variant-contura-i8',visualPreferences(config)));
    assert.deepEqual(plain(readEnclosure(data,decoded)),plain(config));
  }
});

test('stepped profile narrows the roof without changing the insert', () => {
  const base=readEnclosure(conturaConstruction,{});
  const config=updateEnclosure(conturaConstruction,base,{profile:'stepped',shoulderInset:200}).config;
  const parts=calculateGeometry(conturaConstruction,config).parts;
  assert.deepEqual(plain(parts.find(p=>p.id==='insert')),plain(calculateGeometry(conturaConstruction,base).parts.find(p=>p.id==='insert')));
  const roof=parts.filter(p=>p.kind==='shell'&&p.position[1]+p.size[1]/2>2.199);
  assert.ok(roof.length>0);
  assert.ok(roof.every(p=>Math.abs(p.position[0])+p.size[0]/2<=(base.width-400)/2000+1e-9));
  for(const length of [13,14]) assert.ok(decodeDraft(JSON.stringify(JSON.parse(encodeDraft('liggande','variant-contura-i8',{})).slice(0,length))));
});

test('glazing choices open the selected sides through body, lining and shell', () => {
  for (const glazing of ['front','left','right','both']) {
    const config = readEnclosure(conturaConstruction, {glas:glazing});
    const geometry = calculateGeometry(conturaConstruction, config);
    assert.equal(geometry.tooSmall, false);
    const body = geometry.parts.find(p => p.id === 'insert');
    const front = geometry.parts.find(p => p.id === 'glass-front');
    const sides = geometry.parts.filter(p => ['glass-left','glass-right'].includes(p.id));
    const hollow = hollowInsert(body, front, false, sides);
    assert.deepEqual(plain(body.size), [.735,.53,.365]);
    for (const side of ['left','right']) {
      const open = glazing === side || glazing === 'both';
      assert.equal(sides.some(p => p.id === 'glass-'+side), open);
      assert.equal(hollow.some(p => p.id === 'insert-'+side), !open);
      assert.equal(geometry.parts.some(p => p.id === 'board-'+side), !open);
      if (open) {
        // At the centre of the glass no opaque side piece may block the sightline.
        const pane = sides.find(p => p.id === 'glass-'+side);
        for (const part of [...geometry.parts.filter(p => p.id.startsWith(side) || p.id.startsWith('board-'+side)),...hollow.filter(p => p.id.startsWith('insert-'+side))]) {
          const covers = [1,2].every(axis => Math.abs(part.position[axis]-pane.position[axis]) < part.size[axis]/2 - 1e-6);
          assert.equal(covers,false,part.id+' blocks side glass');
        }
      }
    }
    assert.ok(geometry.parts.every(p => p.size.every(n => Number.isFinite(n) && n > 0)));
  }
});

test('glass survives step links, saved drafts and contact handoff; portrait rejects side glass', () => {
  for (const glas of ['front','left','right','both']) {
    const prefs = {...visualPreferences(readEnclosure(conturaConstruction,{glas})),kvm:'28'};
    const href = designHref('rum',conturaModel.slug,conturaVariant.id,prefs);
    const saved = draftFromHref(href);
    assert.equal(new URL(saved.href,'https://example.com').searchParams.get('glas'),glas);
    const decoded = decodeDraft(encodeDraft(conturaModel.slug,conturaVariant.id,prefs));
    const resolved = resolveDesign({...decoded,steg:'rum'},[conturaModel],[conturaVariant]);
    assert.equal(readEnclosure(conturaConstruction,designPreferences(resolved.design)).glazing,glas);
    assert.equal(readEnclosure(i1Construction,{glas}).glazing,'front');
    assert.equal(calculateGeometry(i1Construction,{...options(i1Construction),glazing:glas}).parts.filter(p=>p.kind==='glass').length,1);
  }
  assert.equal(readEnclosure(conturaConstruction,{glas:'__proto__'}).glazing,'front');
});

test('wood compartments cannot obscure selected side glass and old compact drafts still load', () => {
  for (const side of ['left','right']) {
    assert.equal(readEnclosure(conturaConstruction,{glas:side,ved:side}).wood,'none');
    assert.equal(readEnclosure(conturaConstruction,{glas:'both',ved:side}).wood,'none');
    assert.equal(readEnclosure(conturaConstruction,{glas:'front',ved:side}).wood,side);
  }
  const legacy = JSON.parse(encodeDraft('contura-i8',conturaVariant.id,{})).slice(0,13);
  const result = resolveDesign(decodeDraft(JSON.stringify(legacy)),[conturaModel],[conturaVariant]);
  assert.equal(result.design.insert.variantId,conturaVariant.id);
  assert.equal(readEnclosure(conturaConstruction,designPreferences(result.design)).glazing,'front');
});

test('standing i1 starts step 02 with portrait dimensions and fits its default enclosure', () => {
  const config=readEnclosure(i1Construction,{});
  assert.ok(i1Construction.dimensionsMm.height > i1Construction.dimensionsMm.width);
  assert.deepEqual(plain(i1Construction.dimensionsMm),{width:480,height:550,depth:350});
  assert.equal(calculateGeometry(i1Construction,config).tooSmall,false);
  assert.equal(calculateGeometry(i1Construction,config).parts.find(p=>p.id==='board-left').size[0],0.1);
  const prefs={...visualPreferences(config),kvm:'30',placering:'horn'};
  const href=designHref('utforande',i1Model.slug,i1Variant.id,prefs);
  const restored=resolveDesign(Object.fromEntries(new URL(href,'https://example.com').searchParams),[i1Model],[i1Variant]);
  assert.equal(restored.step,'utforande');
  const contact=new URL(draftContactHref(i1Model.slug,i1Variant.id,prefs),'https://example.com');
  assert.equal(resolveDesign(decodeDraft(contact.searchParams.get('utkast')),[i1Model],[i1Variant]).design.insert.variantId,i1Variant.id);
});

test('Contura i8 uses manufacturer millimetres and works through all guide steps and contact', () => {
  assert.equal(conturaModel.brand, '');
  assert.equal(conturaModel.name, 'Liggande');
  assert.deepEqual(plain(conturaConstruction.dimensionsMm), {width:735,height:530,depth:365});
  assert.equal(conturaConstruction.dimensionsStatus, 'verified');
  const config=readEnclosure(conturaConstruction, {});
  assert.equal(calculateGeometry(conturaConstruction, config).tooSmall,false);
  const prefs={...visualPreferences(config),placering:'vagg',anslutning:'vet-ej',kvm:'25'};
  for (const step of ['insats','utforande','rum']) {
    const query=Object.fromEntries(new URL(designHref(step,conturaModel.slug,conturaVariant.id,prefs),'https://example.com').searchParams);
    assert.equal(resolveDesign(query,[conturaModel],[conturaVariant]).step,step);
  }
  const contact=new URL(draftContactHref(conturaModel.slug,conturaVariant.id,prefs),'https://example.com');
  const restored=resolveDesign(decodeDraft(contact.searchParams.get('utkast')),[conturaModel],[conturaVariant]);
  assert.equal(restored.design.insert.variantId,'variant-contura-i8');
  assert.equal(restored.design.room.areaM2,25);
});

test('whole draft survives contact handoff with placement, flue and product configuration', () => {
  const prefs = { dim:'1400.2400.650.200',mat:'kakel',kul:'gra',hy:'1',ved:'left',placering:'horn',anslutning:'ny',kvm:'35.5',konfiguration:'finish-1' };
  const href = draftContactHref('kari','v',prefs);
  const query = new URL(href,'https://example.com').searchParams;
  assert.equal(query.get('konfiguration'),'finish-1');
  const decoded = decodeDraft(query.get('utkast'));
  const restored = resolveDesign({...decoded,steg:'rum'},[{id:'kari',slug:'kari',variantIds:['v']}],[{id:'v',modelId:'kari',configurations:[{id:'finish-1'}]}]);
  assert.equal(restored.design.room.placementKind,'horn');
  assert.equal(restored.design.enclosure.flueConnection,'ny');
  const actual=plain(designPreferences(restored.design));
  assert.deepEqual(actual,prefs);
  assert.equal(decodeDraft(encodeDraft('kari','v',prefs)).variant,'v');
});
test('broken, excessive or unknown-version compact drafts are rejected', () => {
  for (const value of ['', 'no-json', '{}', '[2]', 'x'.repeat(3000), ['bad']]) assert.equal(decodeDraft(value),null);
});
test('placement without an area survives and unknown placements stay unselected', () => {
  const model=[{id:'kari',slug:'kari',variantIds:['v']}], variant=[{id:'v',modelId:'kari'}];
  const result=resolveDesign({modell:'kari',variant:'v',steg:'rum',placering:'mitt',anslutning:'vet-ej'},model,variant);
  assert.equal(result.design.room.placementKind,'mitt');
  assert.equal(result.design.room.areaM2,null);
  assert.equal(result.design.enclosure.flueConnection,'vet-ej');
  assert.equal(resolveDesign({modell:'kari',variant:'v',placering:'ceiling'},model,variant).design.room,null);
});
test('room plan uses area, moves walls and rotates only a corner placement', () => {
  const wall=roomLayout(25,'vagg',1400,600), corner=roomLayout(25,'horn',1400,600), middle=roomLayout(25,'mitt',1400,600);
  assert.equal(wall.side,5);
  assert.equal(corner.rotation,Math.PI/4);
  assert.equal(middle.rear,-2.5);
  assert.ok(wall.rear>middle.rear);
  assert.ok(corner.left>wall.left);
  assert.equal(roomLayout(0.1,'vagg',1400,600).illustrationTooSmall,true);
  assert.equal(roomLayout(null,undefined,1400,600).side,5);
});
test('power guidance handles high, low, unknown and missing-area cases without approvals', () => {
  assert.match(powerGuidance(25,'8 kW'),/320 W\/m²/);
  assert.match(powerGuidance(25,'8 kW'),/övervärme/);
  assert.match(powerGuidance(500,'8 kW'),/låg/);
  assert.match(powerGuidance(null,'8 kW'),/Ange rumsyta/);
  assert.match(powerGuidance(25,'6–12 kW'),/inte entydig/);
});

test('physical texture repeats retain tile size on all six box faces', () => {
  assert.deepEqual(plain(faceRepeats([2.4, 1.2, 0.6], [0.6, 0.6])), [[1,2],[1,2],[4,1],[4,1],[4,2],[4,2]]);
});
test('inspection split preserves shell volume and cuts exactly at the middle', () => {
  const part = { id: 'top', kind: 'shell', size: [2,1,0.6], position: [0.2,2,0] };
  const halves = splitShell(part);
  assert.equal(halves.length, 2);
  assert.equal(halves.reduce((sum, p) => sum + p.size[0], 0), 2);
  assert.equal(halves[0].position[0] + halves[0].size[0] / 2, 0);
  assert.equal(halves[1].position[0] - halves[1].size[0] / 2, 0);
  assert.equal(splitShell({ ...part, position: [2,2,0] }).length, 1);
});
test('schematic fire chamber is hollow and tunnel has no opaque back', () => {
  const parts = calculateGeometry(normal, options(normal)).parts;
  const body = parts.find(p => p.id === 'insert');
  const glass = parts.find(p => p.id === 'glass-front');
  assert.equal(hollowInsert(body, glass, false).length, 5);
  assert.equal(hollowInsert(body, glass, true).length, 4);
  assert.ok(hollowInsert(body, glass, false).every(p => p.size.every(n => n > 0)));
});

test('all seven measured variants fit their defaults; missing dimensions create no invented model', () => {
  for (const data of Object.values(kariConstruction)) {
    assert.equal(data.minimumEnclosureMm, null);
    assert.equal(data.glbPath, null);
    if (!data.dimensionsMm) {
      assert.equal(defaultDimensions(data), null);
      assert.equal(readEnclosure(data, {}), null);
      const geometry = calculateGeometry(data, options(normal));
      assert.equal(geometry.missing, true);
      assert.equal(geometry.parts.length, 0);
    } else {
      assert.equal(data.dimensionsStatus, 'unverified');
      assert.equal(calculateGeometry(data, options(data)).tooSmall, false);
    }
  }
});
test('every known insert keeps its own physical size when enclosure dimensions change', () => {
  for (const data of [...Object.values(kariConstruction),conturaConstruction].filter(d=>d.dimensionsMm)) {
    const normalGeometry=calculateGeometry(data,options(data));
    const expanded=calculateGeometry(data,{...options(data),width:2400,height:2700,depth:800});
    const body=normalGeometry.parts.find(p=>p.id==='insert');
    assert.deepEqual(plain(body.size),[data.dimensionsMm.width/1000,data.dimensionsMm.height/1000,data.dimensionsMm.depth/1000]);
    assert.deepEqual(plain(expanded.parts.find(p=>p.id==='insert').size),plain(body.size));
  }
});
test('W sketch uses the corresponding firebox proportions above its wood compartment', () => {
  for(const [baseId,wId] of [['5080','5067'],['5047','5033'],['5020','5006']]) {
    const base=kariConstruction['variant-retailer-'+baseId], w=kariConstruction['variant-retailer-'+wId];
    const a=calculateGeometry(base,options(base)).parts.find(p=>p.id==='glass-front');
    const parts=calculateGeometry(w,options(w)).parts;
    const b=parts.find(p=>p.id==='glass-front');
    const wood=parts.find(p=>p.id==='integrated-wood');
    assert.deepEqual(plain(a.size),plain(b.size));
    assert.ok(wood.position[1]+wood.size[1]/2 < b.position[1]-b.size[1]/2);
  }
});
test('50 mm boards surround the measured opening and emitted sizes are in metres', () => {
  const result = calculateGeometry(normal, options(normal));
  const part = id => result.parts.find(p => p.id === id);
  assert.deepEqual(plain(part('insert').size), [0.68, 0.574, 0.5]);
  assert.equal(part('board-left').size[0], 0.05);
  assert.equal(part('board-bottom').size[1], 0.05);
  assert.equal(result.requiredMm.width, 780);
  assert.equal(result.requiredMm.depth, 562);
  assert.equal(part('board-back').size[2], 0.05);
  assert.equal(calculateGeometry({ ...normal, fireboard: { thicknessMm: 80, verified: true } }, options(normal)).requiredMm.width, 840);
});
test('too-small dimensions warn on every axis and never emit negative or nonfinite boxes', () => {
  const large = kariConstruction['variant-retailer-5006'];
  const result = calculateGeometry(large, { width: 900, height: 1200, depth: 450, plinth: 600, wood: 'left', shelf: true });
  assert.equal(result.warnings.length, 3);
  assert.equal(result.tooSmall, true);
  for (const data of Object.values(kariConstruction).filter(d => d.dimensionsMm)) {
    for (let mask = 0; mask < 16; mask++) {
      const dimensions = Object.fromEntries(Object.entries(dimensionLimits).map(([key, limits], i) => [key, mask & (1 << i) ? limits.min : limits.max]));
      for (const wood of ['none', 'left', 'right']) {
        const geometry = calculateGeometry(data, { ...dimensions, wood, shelf: true });
        for (const part of geometry.parts) {
          assert.ok(part.size.every(n => Number.isFinite(n) && n > 0));
          assert.ok(part.position.every(Number.isFinite));
        }
      }
    }
  }
});
test('manufacturer minima take precedence over visual fit', () => {
  const data = { ...normal, minimumEnclosureMm: { width: 1500, height: 2500, depth: 700 } };
  assert.equal(calculateGeometry(data, options(normal)).warnings.length, 3);
});
test('wood niches mirror; W variants suppress extra niches; only tunnels have rear glass', () => {
  const left = calculateGeometry(normal, { ...options(normal), wood: 'left', shelf: true });
  const right = calculateGeometry(normal, { ...options(normal), wood: 'right' });
  assert.equal(left.parts.find(p => p.id === 'insert').position[0], -right.parts.find(p => p.id === 'insert').position[0]);
  assert.ok(left.parts.some(p => p.id === 'shelf'));
  const w = kariConstruction['variant-retailer-5067'];
  assert.deepEqual(plain(calculateGeometry(w, { ...options(w), wood: 'left' })), plain(calculateGeometry(w, options(w))));
  assert.equal(readEnclosure(w, { ved: 'left' }).wood, 'none');
  assert.equal(left.parts.some(p => p.id === 'glass-back'), false);
  const tunnel = kariConstruction['variant-retailer-5189'];
  assert.ok(calculateGeometry(tunnel, options(tunnel)).parts.some(p => p.id === 'glass-back'));
});
test('every visual selection survives URL round-trip and step 03 links', () => {
  const chosen = { ...plain(detailDefaults), glazing: 'front', width: 1400, height: 2400, depth: 650, plinth: 250, shelf: true, wood: 'right', finish: 'stal', color: 'sand' };
  const prefs = { ...visualPreferences(chosen), anslutning: 'bak', kvm: '35.5' };
  const query = Object.fromEntries(new URL(designHref('rum', 'kari', 'v', prefs), 'https://example.com').searchParams);
  const result = resolveDesign(query, [{ id: 'kari', slug: 'kari', variantIds: ['v'] }], [{ id: 'v', modelId: 'kari' }]);
  assert.equal(result.step, 'rum');
  assert.deepEqual(plain(readEnclosure(normal, designPreferences(result.design))), chosen);
  assert.equal(result.design.room.areaM2, 35.5);
  assert.equal(result.design.enclosure.flueConnection, 'bak');
});
test('invalid URL values fall back safely, valid numbers clamp to supported ranges', () => {
  const bad = readEnclosure(normal, { dim: 'NaN.1.2.3', mat: '__proto__', kul: 'unknown', hy: 'yes', ved: 'back' });
  assert.equal(bad.width, defaultDimensions(normal).width);
  assert.equal(bad.finish, 'puts');
  assert.equal(bad.color, 'vit');
  assert.equal(bad.shelf, false);
  assert.equal(bad.wood, 'none');
  const clamped = readEnclosure(normal, { dim: '1.9999.1.9999' });
  assert.deepEqual([clamped.width, clamped.height, clamped.depth, clamped.plinth], [900, 2700, 450, 600]);
});



const { draftFromHref, parseSavedDrafts, upsertDraft } = load('src/lib/saved-drafts.ts');
test('saved designs preserve all choices and rebuild untrusted stored summaries',()=>{
 const href='/designa?steg=utforande&modell=contura-i1&variant=variant-contura-i1&dim=1400.2400.600.200&mat=puts&kul=vit&hy=1&ved=none&kvm=35&placering=horn&anslutning=bak';
 const draft=draftFromHref(href);assert.ok(draft);
 const restored=parseSavedDrafts(JSON.stringify([{...draft,title:'bad',summary:'bad'}]));
 assert.equal(restored[0].href,draft.href);assert.equal(restored[0].summary,draft.summary);
 const q=new URL(draft.href,'https://example.com').searchParams;
 for(const key of ['dim','mat','kul','hy','ved','kvm','placering','anslutning'])assert.equal(q.get(key),new URL(href,'https://example.com').searchParams.get(key));
 assert.equal(upsertDraft([draft],draft).length,1);
 assert.equal(upsertDraft(Array.from({length:12},(_,i)=>({...draft,href:draft.href+'&x='+i})),draft).length,10);
});
test('broken storage and external or unknown designs are ignored',()=>{
 assert.equal(parseSavedDrafts('broken').length,0);
 for(const href of ['https://example.com/designa?modell=kari','/designa?modell=unknown','javascript:alert(1)',null])assert.equal(draftFromHref(href),null);
});


test('portal keeps symmetric sides, recessed upper body and an integrated vented base', () => {
  const config = updateEnclosure(conturaConstruction, readEnclosure(conturaConstruction, {}), {profile:'portal', width:1200, plinth:240, portalProjection:100, upperRecess:70, plinthProjection:60, plinthExtension:50}).config;
  const geometry = calculateGeometry(conturaConstruction, config);
  assert.equal(geometry.tooSmall, false);
  const part = id => geometry.parts.find(p => p.id === id);
  const front = p => (p.position[2] + p.size[2] / 2) * 1000;
  assert.deepEqual(plain(part('portal-left').size), plain(part('portal-right').size));
  assert.equal(part('portal-left').position[0], -part('portal-right').position[0]);
  assert.ok(Math.abs(front(part('portal-lintel')) - front(part('portal-upper')) - 170) < 1e-8);
  assert.ok(Math.abs(front(part('portal-base-top')) - front(part('portal-lintel')) - 60) < 1e-8);
  assert.equal(part('portal-base-top').size[0], 1.3);
  const vent = part('portal-vent-back');
  // No opaque shell can cover the centre of the grille opening in front of its backing.
  assert.ok(geometry.parts.filter(p => p.kind === 'shell' && front(p) > front(vent)).every(p => ![0,1].every(axis => Math.abs(p.position[axis] - vent.position[axis]) < p.size[axis] / 2 - 1e-8)));
  assert.deepEqual(plain(part('insert').size), [.735,.53,.365]);
  assert.equal(geometry.parts.some(p=>p.id==='shelf'), false);
});

test('portal details survive step links, local saved designs and compact contact drafts', () => {
  const config = updateEnclosure(conturaConstruction, readEnclosure(conturaConstruction, {}), {profile:'portal', lintelHeight:230, portalProjection:110, upperRecess:90, plinthProjection:130, plinthExtension:75}).config;
  const prefs = visualPreferences(config);
  for (const step of ['utforande','rum']) {
    const href = designHref(step,conturaModel.slug,conturaVariant.id,prefs);
    const resolved = resolveDesign(Object.fromEntries(new URL(href,'https://example.com').searchParams),[conturaModel],[conturaVariant]);
    assert.deepEqual(plain(readEnclosure(conturaConstruction,designPreferences(resolved.design))),plain(config));
    assert.deepEqual(plain(readEnclosure(conturaConstruction,Object.fromEntries(new URL(draftFromHref(href).href,'https://example.com').searchParams))),plain(config));
  }
  const contact = new URL(draftContactHref(conturaModel.slug,conturaVariant.id,prefs),'https://example.com');
  assert.deepEqual(plain(readEnclosure(conturaConstruction,decodeDraft(contact.searchParams.get('utkast')))),plain(config));
  const legacy = JSON.parse(encodeDraft(conturaModel.slug,conturaVariant.id,{})).slice(0,17);
  assert.equal(readEnclosure(conturaConstruction,decodeDraft(JSON.stringify(legacy))).profile,'straight');
});

test('portal bounds fit at extremes, enforce front glass and keep unsupported inserts on existing profiles', () => {
  for (const data of [conturaConstruction,i1Construction,normal]) for (const high of [false,true]) {
    const limits = {...detailDefaults};
    Object.assign(limits, high ? {lintelHeight:300, portalProjection:160, upperRecess:160, plinthProjection:180, plinthExtension:150} : {lintelHeight:100,portalProjection:40,upperRecess:0,plinthProjection:20,plinthExtension:0});
    const config = updateEnclosure(data,readEnclosure(data,{}),{...limits,profile:'portal',width:900,height:1200,depth:450,plinth:0,glazing:'both',wood:'left',shelf:true}).config;
    assert.equal(config.glazing,'front');
    assert.equal(config.wood,'none');
    assert.equal(config.shelf,false);
    assert.equal(config.plinth,160);
    const geometry = calculateGeometry(data,config);
    assert.equal(geometry.tooSmall,false);
    assert.ok(geometry.parts.every(p=>p.size.every(n=>Number.isFinite(n)&&n>0)));
    assert.ok(geometry.parts.find(p=>p.id==='portal-upper').size[1] >= .2 - 1e-9);
  }
  for (const id of ['variant-retailer-5067','variant-retailer-5189']) assert.equal(readEnclosure(kariConstruction[id],{profil:'portal.160'}).profile,'straight');
  const invalid=readEnclosure(conturaConstruction,{profil:'portal.160',portalm:'9999.1.9999.1.9999'});
  assert.deepEqual([invalid.lintelHeight,invalid.portalProjection,invalid.upperRecess,invalid.plinthProjection,invalid.plinthExtension],[300,40,160,20,150]);
});

const { createSketch, changeSketch, examples, sketchHref, loadSketch, overallSize } = load('src/lib/eldstad/studio.ts');
test('studio presets fit and survive saved links with optional room preferences',()=>{
  for (const {sketch} of examples) {
    const {insert,config}=sketch;
    assert.equal(calculateGeometry(insert.construction,config).tooSmall,false);
    const saved=draftFromHref(sketchHref(sketch,{kvm:'32.5',placering:'horn'}));
    assert.ok(saved);
    const restored=loadSketch(saved.href);
    assert.deepEqual(plain(restored.sketch.config),plain(config));
    assert.equal(restored.prefs.kvm,'32.5');
    assert.equal(restored.prefs.placering,'horn');
  }
});
test('switching to portal retains finishes and reports incompatible modules',()=>{
  const before=createSketch('variant-contura-i8',{mat:'kakel',kul:'svart',hy:'1',glas:'right'});
  const {sketch,message}=changeSketch(before,{profile:'portal'});
  assert.equal(sketch.config.finish,'kakel');
  assert.equal(sketch.config.color,'svart');
  assert.equal(sketch.config.glazing,'front');
  assert.match(message,/hylla/);
  assert.match(message,/sidoglas/);
  assert.equal(overallSize(sketch.config).width,sketch.config.width + 2*sketch.config.plinthExtension);
  assert.equal(before.config.glazing,'right');
});
test('front texture remains continuous over the split used for the cutaway',()=>{
  const {faceOffsets}=load('src/lib/eldstad/surfaces.ts');
  const [a,b]=splitShell({id:'slab',position:[.1,1,0],size:[1.2,1,.4],kind:'shell'});
  const scale=[2.4,2.4];
  const edge=(p,sign)=>faceOffsets(p.position,scale)[4][0]+sign*faceRepeats(p.size,scale)[4][0]/2;
  assert.ok(Math.abs(edge(a,1)-edge(b,-1))<1e-10);
});
