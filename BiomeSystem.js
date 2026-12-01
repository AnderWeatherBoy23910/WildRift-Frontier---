import {BIOMES} from '../data/biomes.js';
export class BiomeSystem{constructor(continentSystem){this.continents=continentSystem}at(x,z){const s=this.continents.sample(x,z);return {...s,definition:BIOMES[s.biome]||BIOMES.coast}}}
