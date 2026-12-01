import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('the catalogue contains the requested 182 species',async()=>{const src=await readFile(new URL('../data/animal-roster-source.json',import.meta.url),'utf8');const data=JSON.parse(src);assert.equal(data.totalSpecies,182);assert.equal(data.species.length,182)});
test('every species has at least one allowed habitat and a reserved model slot',async()=>{const js=await readFile(new URL('../public/src/data/animal-catalog.js',import.meta.url),'utf8');const match=js.match(/export const ANIMALS = ([\s\S]*);\nexport const ANIMAL_COUNT/);assert.ok(match);const arr=JSON.parse(match[1]);assert.equal(arr.length,182);for(const a of arr){assert.ok(a.habitats.length>0,a.id);assert.ok(a.modelKey,a.id)}});


