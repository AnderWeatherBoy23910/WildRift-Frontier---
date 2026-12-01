import test from 'node:test';
import assert from 'node:assert/strict';
import {ANIMALS} from '../public/src/data/animal-catalog.js';
import {CONTINENTS} from '../public/src/data/continents/index.js';
import {ContinentSystem} from '../public/src/world/ContinentSystem.js';

test('all 182 species have at least one real spawnable habitat in their assigned continent',()=>{
  const system=new ContinentSystem(42);
  const available=new Map();
  for(const continent of CONTINENTS){
    const biomes=new Set();
    for(let ix=0;ix<=45;ix++) for(let iz=0;iz<=45;iz++){
      const x=continent.x-continent.rx*.96+2*continent.rx*.96*ix/45;
      const z=continent.z-continent.rz*.96+2*continent.rz*.96*iz/45;
      const sample=system.sample(x,z);
      if(sample.land&&sample.region===continent.name)biomes.add(sample.biome);
    }
    available.set(continent.name,biomes);
  }
  assert.equal(ANIMALS.length,182);
  for(const species of ANIMALS){
    const biomeSet=available.get(species.region);
    assert.ok(biomeSet,`missing continent ${species.region} for ${species.id}`);
    assert.ok(species.habitats.some(h=>biomeSet.has(h)),`${species.name} has no matching generated biome in ${species.region}; allowed: ${species.habitats.join(', ')}`);
  }
});
