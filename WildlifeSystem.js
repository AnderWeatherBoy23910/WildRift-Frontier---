import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import {ANIMALS} from '../data/animal-catalog.js';
import {MODEL_ASSIGNMENTS,LOCAL_ANIMAL_SLOT,getAnimalModelCandidates} from '../data/animal-models.js';
import {SeededRandom} from '../core/SeededRandom.js';
import {Animal} from './Animal.js';

/**
 * Region-aware wildlife manager. Species are selected from the 182-entry roster,
 * then filtered by both their assigned continent and their allowed habitat.
 * The host owns the simulation in co-op; clients interpolate host snapshots.
 */
export class WildlifeSystem {
  constructor(scene, modelLibrary, world, seed, events, startPosition = new THREE.Vector3(-6100, 0, -900)) {
    this.scene = scene;
    this.library = modelLibrary;
    this.world = world;
    this.seed = seed;
    this.rng = new SeededRandom(seed ^ 0x5512);
    this.animals = [];
    this.events = events;
    this.harvested = new Set();
    this.loadedModels = new Map();
    this.currentRegion = this.world.continents.sample(startPosition.x, startPosition.z).region || 'North America';
    this.spawnOrigin = new THREE.Vector3(startPosition.x, 0, startPosition.z);
    this.regionCheck = 0;
    this.networkTargets = new Map();
    this.pendingModels = new Set();
    this.spawnedHerds = new Set();
    this.animalSerial = 0;
    this.generation = 0;
    this.disposed = false;
    this.currentBiome = this.world.biomes.at(startPosition.x, startPosition.z).biome;
    this.visitedZones = new Set([this.zoneKey(this.currentRegion,this.currentBiome,startPosition.x,startPosition.z)]);
    this.spawnPromise = this.spawnRegion(this.currentRegion, this.spawnOrigin, true);
  }

  async spawnRegion(regionName, center, clear = false) {
    if (this.disposed) return;
    if (clear) {
      this.generation++;
      this.spawnedHerds.clear();
      this.animalSerial = 0;
      this.visitedZones.clear();
      const startSample=this.world.biomes.at(center.x,center.z);
      this.visitedZones.add(this.zoneKey(regionName,startSample.biome,center.x,center.z));
      for (const a of this.animals) this.scene.remove(a.group);
      this.animals.length = 0;
      this.networkTargets.clear();
    }
    const generation = this.generation;
    const areaKey = this.zoneKey(regionName,this.world.biomes.at(center.x,center.z).biome,center.x,center.z);
    const region = this.world.continents.continents.find(c => c.name === regionName);
    if (!region) return;
    const candidates = ANIMALS.filter(a => a.region === regionName);
    let index = 0;
    let added = 0;
    // Try every species in this region. Only species whose actual sampled position
    // belongs to one of their listed habitats are allowed to enter the world.
    for (const species of candidates) {
      if (this.disposed || generation !== this.generation) return;
      if (this.animals.length >= 64 || added >= 18) break;
      const herdKey = `${areaKey}:${species.id}`;
      if (this.spawnedHerds.has(herdKey)) continue;
      let found = null;
      for (let attempt = 0; attempt < 18; attempt++) {
        const x = center.x + this.rng.range(-Math.min(1150, region.rx * .32), Math.min(1150, region.rx * .32));
        const z = center.z + this.rng.range(-Math.min(1150, region.rz * .32), Math.min(1150, region.rz * .32));
        const zone = this.world.biomes.at(x, z);
        if (zone.land && zone.region === regionName && species.habitats.includes(zone.biome)) {
          found = {x, z};
          break;
        }
      }
      if (!found) continue;
      this.spawnedHerds.add(herdKey);
      const herdSize = species.family === 'ungulate' ? 2 + Math.floor(this.rng.next() * 3) : species.family === 'bird' ? 2 + Math.floor(this.rng.next() * 3) : species.family === 'small' ? 1 + Math.floor(this.rng.next() * 2) : 1;
      for (let n = 0; n < herdSize && this.animals.length < 64; n++) {
        const x = found.x + this.rng.range(-13, 13);
        const z = found.z + this.rng.range(-13, 13);
        const zone = this.world.biomes.at(x, z);
        if (!zone.land || zone.region !== regionName || !species.habitats.includes(zone.biome)) continue;
        const animalIndex = this.animalSerial++;
        index++;
        const sex = this.rng.next() > .5 ? 'male' : 'female';
        await this.spawnAnimal(species, x, z, animalIndex, null, sex, generation);
        if (this.disposed || generation !== this.generation) return;
        added++;
      }
    }
  }

  async spawnAnimal(data, x, z, seedIndex, forcedId = null, sex = 'male', generation = this.generation) {
    const animalId = forcedId || `${data.id}-${seedIndex}`;
    if (this.animals.length + this.pendingModels.size >= 64 || this.harvested.has(animalId) || this.pendingModels.has(animalId)) return null;
    this.pendingModels.add(animalId);
    const assignment = MODEL_ASSIGNMENTS[data.id];
    let root = null;
    let animations = [];
    let sourceLoaded = false;
    const localUrl = LOCAL_ANIMAL_SLOT(data.id, sex);
    try {
      const candidates = [...getAnimalModelCandidates(data.id, sex), assignment?.shared].filter(Boolean);
      const asset = await this.library.loadFirst([localUrl, ...candidates]);
      if (asset) { sourceLoaded = true; root = cloneSkeleton(asset.scene); animations = asset.animations || []; root.userData.modelAccuracy = assignment?.accuracy || 'unknown'; root.userData.modelSource = assignment?.sourceName || 'model source'; root.userData.modelAnimated = assignment?.animated !== false; }
    } catch (error) { console.warn(`Model load failed for ${data.id}:`, error.message); }
    if (this.disposed || generation !== this.generation || this.harvested.has(animalId)) { this.pendingModels.delete(animalId); return null; }
    if (!root) root = this.proxy(data);
    root.userData.speciesId = data.id;
    root.userData.modelAccuracy ||= 'fallback-proxy';
    root.userData.modelAnimated ??= false;
    if (assignment?.scale) root.scale.multiplyScalar(assignment.scale);
    const height = this.world.terrain.heightAt(x, z);
    const animal = new Animal({data, root, animations, position: new THREE.Vector3(x, height, z), seedIndex, id: animalId, sex});
    this.pendingModels.delete(animalId);
    if (this.animals.some(a => a.id === animalId)) return null;
    this.animals.push(animal);
    this.scene.add(animal.group);

    // Search public CC0 catalogues when the current source is only a family
    // fallback OR its source failed to load. A result is accepted only when its
    // actual catalogue title matches this species; a different animal is never renamed.
    if ((assignment?.accuracy !== 'species-specific' || !sourceLoaded) && this.library?.findExactAnimalModel) {
      this.library.findExactAnimalModel(data.id).then(async discovered => {
        if (!discovered || this.disposed || animal.harvested || !this.animals.includes(animal)) return;
        try {
          const exactAsset = await this.library.load(discovered.url);
          if (this.disposed || animal.harvested || !this.animals.includes(animal)) return;
          if (animal.replaceModel(exactAsset, discovered)) {
            animal.root.userData.modelAccuracy = 'species-specific';
            animal.root.userData.modelSource = discovered.title;
            animal.root.userData.modelLicense = discovered.license;
            animal.root.userData.modelProvider = discovered.provider;
            this.events.emit('wildlife:model-upgraded', { animalId, speciesId: data.id, title: discovered.title, provider: discovered.provider });
          }
        } catch (error) { console.warn(`Exact CC0 model could not load for ${data.id}:`, error.message); }
      });
    }
    return animal;
  }

  proxy(data) {
    // Explicit development fallback for species without an assigned GLB.
    // It is intentionally marked so the wildlife index can report model coverage.
    const group = new THREE.Group();
    const palette = {bear:0x49372b,bird:0x6a6653,cat:0x9a7455,canid:0x82765c,ungulate:0x8b7757,boar:0x514233,reptile:0x56604c,mustelid:0x5b4c3f,small:0x88745b};
    const material = new THREE.MeshStandardMaterial({color:palette[data.family]||0x85745b,roughness:1});
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.43,.82,5,9),material);
    torso.rotation.x = Math.PI/2;
    torso.position.y = data.family === 'bird' ? .68 : .95;
    group.add(torso);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(.38,14,12),material);
    chest.scale.set(.95,1.05,.85);
    chest.position.set(0,data.family === 'bird' ? .78 : 1.02,.36);
    group.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.23,14,12),material);
    head.scale.set(.9,.82,1.2);
    head.position.set(0,data.family === 'bird' ? 1.0 : 1.42,.72);
    group.add(head);
    const legHeight = data.family === 'bird' ? .32 : .6;
    for (const lx of [-.27,.27]) for (const lz of [-.36,.38]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.065,.055,legHeight,8),material);
      leg.position.set(lx,legHeight/2,lz);
      group.add(leg);
    }
    if (data.family === 'ungulate') {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(.08,.22,7),material);
      ear.position.set(-.16,1.62,.66); group.add(ear);
      const ear2 = ear.clone(); ear2.position.x = .16; group.add(ear2);
    }
    group.userData.proxy = true;
    group.userData.speciesId = data.id;
    return group;
  }

  zoneKey(region,biome,x,z){return `${region}:${biome}:${Math.floor(x/1400)}:${Math.floor(z/1400)}`;}

  ensureRegion(playerLike) {
    const position = playerLike?.position || playerLike;
    if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.z)) return;
    const sample = this.world.continents.sample(position.x, position.z);
    if (!sample.region) return;
    const zoneKey = this.zoneKey(sample.region,sample.biome,position.x,position.z);
    if (this.visitedZones.has(zoneKey)) return;
    this.visitedZones.add(zoneKey);
    this.spawnOrigin.set(position.x, 0, position.z);
    // Keep earlier regions alive so co-op hunters can split up across continents.
    // The shared world still has a fixed wildlife budget to protect performance.
    this.currentRegion = sample.region;
    this.currentBiome = sample.biome;
    this.spawnPromise = this.spawnRegion(sample.region, this.spawnOrigin, false);
  }

  update(dt, player, weather, teammates = []) {
    if (this.disposed) return;
    this.regionCheck += dt;
    if (this.regionCheck > 4) {
      this.regionCheck = 0;
      this.ensureRegion(player);
      for (const teammate of teammates) this.ensureRegion(teammate);
    }
    const players = [
      {...player, local:true},
      ...teammates.map(t => ({...t, local:false}))
    ];
    const context = {
      player, players, weather, playerNoise:player.noise, scentMasked:player.scentMasked,
      continents:this.world.continents, terrain:this.world.terrain, worldWater:0,
      damage:n => player.takeDamage(n), animals:this.animals
    };
    for (const animal of this.animals) animal.update(dt, context);
    this.animals = this.animals.filter(a => !a.harvested);
  }

  updateRemote(dt) {
    if (this.disposed) return;
    for (const animal of this.animals) {
      const target = this.networkTargets.get(animal.id);
      if (target) {
        const blend = Math.min(1, dt * 10);
        animal.group.position.lerp(target.position, blend);
        animal.group.rotation.y += (target.yaw - animal.group.rotation.y) * blend;
        animal.state = target.state;
        animal.down = target.down;
        animal.health = target.health;
      }
      animal.mixer?.update(dt);
    }
  }

  exportState() {
    return this.animals.slice(0, 80).map(a => ({
      id:a.id, species:a.data.id, region:a.data.region,
      x:a.group.position.x,y:a.group.position.y,z:a.group.position.z,
      yaw:a.group.rotation.y,health:a.health,down:a.down,harvested:a.harvested,
      state:a.state,sex:a.sex
    }));
  }

  applyNetworkState(records = []) {
    if (this.disposed) return;
    const keep = new Set();
    for (const record of records.slice(0, 80)) {
      if (!record?.id || !record.species) continue;
      keep.add(record.id);
      let animal = this.animals.find(a => a.id === record.id);
      if (!animal) {
        const data = ANIMALS.find(a => a.id === record.species);
        if (data) {
          const match = record.id.match(/-(\d+)$/);
          const idx = match ? Number(match[1]) : this.animals.length;
          this.spawnAnimal(data, record.x, record.z, idx, record.id, record.sex || 'male');
        }
      }
      const position = new THREE.Vector3(record.x, record.y, record.z);
      this.networkTargets.set(record.id, {position,yaw:record.yaw||0,state:record.state||'GRAZE',down:!!record.down,health:record.health??100});
      if (animal) {
        animal.down = !!record.down;
        animal.health = record.health ?? 100;
        if (record.state) animal.state = record.state;
      }
    }
    for (const animal of [...this.animals]) {
      if (!keep.has(animal.id)) {
        this.scene.remove(animal.group);
        this.animals = this.animals.filter(a => a !== animal);
        this.networkTargets.delete(animal.id);
      }
    }
  }

  getNearest(position, max = 4) {
    let best = null, bestDistance = max;
    for (const animal of this.animals) {
      const d = animal.group.position.distanceTo(position);
      if (d < bestDistance) { bestDistance = d; best = animal; }
    }
    return best ? {animal:best,distance:bestDistance} : null;
  }

  hit(id, amount) { const animal = this.animals.find(a => a.id === id); if (animal) animal.hit(amount); return animal; }

  harvest(id) {
    const animal = this.animals.find(a => a.id === id);
    if (!animal || !animal.down) return null;
    animal.harvested = true;
    this.harvested.add(id);
    this.events?.emit('animal:harvested',{animalId:id,species:animal.data.id,region:animal.data.region});
    this.scene.remove(animal.group);
    return {...animal.data, animalId:id, sex:animal.sex};
  }

  removeRemote(id) {
    this.harvested.add(id);
    const animal = this.animals.find(a => a.id === id);
    if (animal) { animal.harvested = true; this.scene.remove(animal.group); }
    this.networkTargets.delete(id);
  }

  dispose() {
    this.disposed = true;
    this.generation++;
    for (const animal of this.animals) this.scene.remove(animal.group);
    this.animals.length = 0;
    this.networkTargets.clear();
    this.pendingModels.clear();
    this.spawnedHerds.clear();
    this.visitedZones.clear();
  }

}
