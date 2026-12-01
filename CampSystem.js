import * as THREE from 'three';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {PROP_MODELS} from '../data/animal-models.js';

// A compact, visible field camp is placed beside the selected region's spawn.
// It uses licensed cabin/camping GLBs; no primitive stand-in is advertised as
// a finished asset when a remote model cannot be loaded.
export class CampSystem {
  constructor(scene, world, library, continent) {
    this.scene = scene;
    this.world = world;
    this.library = library;
    this.continent = continent;
    this.group = new THREE.Group();
    this.group.name = 'WILDRIFT modeled field camp';
    this.scene.add(this.group);
    this.disposed = false;
    this.ready = this.build();
  }

  async build() {
    if (!this.continent) return;
    const [sx, sz] = this.continent.spawn;
    const layout = [
      {key:'huntingCabin', x:18, z:14, scale:1, yaw:Math.PI},
      {key:'tent', x:-9, z:12, scale:1.2, yaw:-.35},
      {key:'campfire', x:7, z:-3, scale:1, yaw:0},
      {key:'campTable', x:12, z:-5, scale:1, yaw:-.2},
      {key:'campChair', x:6, z:-8, scale:1, yaw:.5},
      {key:'lantern', x:12, z:5, scale:1, yaw:0},
      {key:'cooler', x:15, z:-7, scale:1, yaw:.4}
    ];
    const results = await Promise.all(layout.map(async item => {
      const url = PROP_MODELS[item.key];
      if (!url) return null;
      try {
        const asset = await this.library.loadFirst([`/assets/props/${item.key}.glb`, url]);
        return asset ? {item, asset} : null;
      } catch (error) {
        console.warn('Field-camp model unavailable:', item.key, error.message);
        return null;
      }
    }));
    if (this.disposed) return;
    for (const result of results) {
      if (!result) continue;
      const {item, asset} = result;
      const root = cloneSkeleton(asset.scene);
      root.scale.setScalar(item.scale);
      const bounds = new THREE.Box3().setFromObject(root);
      if (Number.isFinite(bounds.min.y)) root.position.y -= bounds.min.y;
      const x = sx + item.x;
      const z = sz + item.z;
      const sample = this.world.continents.sample(x, z);
      if (!sample.land) continue;
      root.position.x += x;
      root.position.z += z;
      root.position.y += this.world.terrain.heightAt(x, z);
      root.rotation.y = item.yaw;
      root.traverse(node => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });
      root.userData.modelSource = asset.url;
      root.userData.assetType = item.key;
      this.group.add(root);
    }
  }

  dispose() {
    this.disposed = true;
    this.scene.remove(this.group);
    this.group.clear();
  }
}
