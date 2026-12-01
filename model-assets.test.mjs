import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ANIMALS} from '../public/src/data/animal-catalog.js';
import {MODEL_ASSIGNMENTS,MODEL_COVERAGE,HUMAN_MODELS,TREE_MODELS,VEHICLE_MODELS,PROP_MODELS,WORLD_PROP_MODELS,WEAPON_MODELS,SURVIVAL_GEAR_MODELS,FISH_MODELS} from '../public/src/data/animal-models.js';

test('all 182 wildlife species have male and female GLB source assignments',()=>{
  assert.equal(ANIMALS.length,182);
  assert.equal(Object.keys(MODEL_ASSIGNMENTS).length,182);
  for(const animal of ANIMALS){
    const model=MODEL_ASSIGNMENTS[animal.id];
    assert.ok(model,`missing assignment: ${animal.id}`);
    for(const gender of ['male','female']){
      assert.match(model[gender],/^https:\/\/.+\.glb$/i,`${animal.id} ${gender} source is not a GLB URL`);
    }
    assert.ok(['species-specific','family-match'].includes(model.accuracy),`missing accuracy label: ${animal.id}`);
  }
  assert.equal(MODEL_COVERAGE.assigned,182);
  assert.equal(MODEL_COVERAGE.species,182);
  assert.equal(MODEL_COVERAGE.exactBothSexes+MODEL_COVERAGE.related,182);
});

test('player, tree, vehicle, prop and weapon categories have real GLB sources',()=>{
  assert.ok(Object.values(HUMAN_MODELS).flat().every(url=>url.endsWith('.glb')));
  for(const registry of [TREE_MODELS,VEHICLE_MODELS,PROP_MODELS,WORLD_PROP_MODELS,WEAPON_MODELS,SURVIVAL_GEAR_MODELS,FISH_MODELS]){
    assert.ok(Object.keys(registry).length>0);
    assert.ok(Object.values(registry).every(url=>typeof url==='string'&&url.endsWith('.glb')));
  }
});

test('the field camp has modeled cabin and campsite assets wired into Game',async()=>{
  const src=await readFile(new URL('../public/src/Game.js',import.meta.url),'utf8');
  const camp=await readFile(new URL('../public/src/world/CampSystem.js',import.meta.url),'utf8');
  assert.ok(src.includes('new CampSystem('));
  for(const key of ['huntingCabin','tent','campfire','campTable','campChair','lantern','cooler']) assert.ok(camp.includes(key),`missing field-camp model: ${key}`);
});

test('every registered wildlife source uses an approved free licence and known provider',()=>{
  const approvedHosts=['vinish-models.pages.dev','models.vinish.dev','cdn.3dassets.dev','gobkit.com'];
  for(const animal of ANIMALS){
    const model=MODEL_ASSIGNMENTS[animal.id];
    assert.ok(['CC BY 4.0 (verify pack attribution)','CC0 1.0 Universal'].includes(model.license),`${animal.id} licence is not approved`);
    for(const url of [model.male,model.female]) assert.ok(approvedHosts.some(host=>url.includes(host)),`${animal.id} uses an unreviewed host: ${url}`);
  }
});
