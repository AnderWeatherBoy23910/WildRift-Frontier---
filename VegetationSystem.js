import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import {SeededRandom} from '../core/SeededRandom.js';
import {TREE_MODELS} from '../data/animal-models.js';

const BIOME_TREES = {
  hemlock:['spruce','pine','oak','deadTree'], aspen:['birch','oak','autumnMaple','youngTree'], pine:['pine','spruce','scotsPine','deadTree'],
  coast:['willow','birch','cypress','boxHedge'], alpine:['snowySpruce','scotsPine','deadTree'],
  wetland:['willow','birch','youngTree'], savanna:['acacia','deadTree','fanPalm'], tropical:['fanPalm','acacia','willow'],
  desert:['saguaro','deadTree'], tundra:['snowySpruce','deadTree'], mangrove:['fanPalm','willow'],
  badlands:['acacia','deadTree','saguaro'], meadow:['oak','birch','apple','youngTree']
};

export class VegetationSystem {
  constructor(scene,modelLibrary,continentSystem,seed) {
    this.scene=scene; this.library=modelLibrary; this.continents=continentSystem;
    this.rng=new SeededRandom(seed^0x8842); this.group=new THREE.Group(); scene.add(this.group);
    this.instances=[]; this.disposed=false; this.models={}; this.build();
  }
  async build() {
    // Load distinct broadleaf, conifer, wetland, tropical and desert assets.
    // The first valid source is cached and cloned for every placement.
    const keys=['oak','pine','birch','willow','snowySpruce','cypress','acacia','apple','fanPalm','autumnMaple','deadTree','saguaro','shrub','bush','boxHedge','stump','fern','wildflower','mushroom','grassTuft','youngTree','spruce','scotsPine'];
    // Bounded parallel loading makes the world start much faster than waiting
    // for 23 remote GLBs one by one, without flooding the browser with requests.
    for(let i=0;i<keys.length;i+=4){
      const batch=keys.slice(i,i+4);
      const loaded=await Promise.all(batch.map(async key=>{
        try{return [key,await this.library.loadFirst([`/assets/vegetation/${key}.glb`,TREE_MODELS[key]])]}
        catch(error){console.warn('Tree model unavailable:',key,error.message);return [key,null]}
      }));
      for(const [key,asset] of loaded)if(asset)this.models[key]=asset;
      if(this.disposed)return;
    }
    if(this.disposed)return;
    let placed=0;
    for(const continent of this.continents.continents){
      let attempts=0;
      while(!this.disposed&&attempts<220&&placed<520){
        attempts++;
        const x=continent.x+this.rng.range(-continent.rx*.88,continent.rx*.88);
        const z=continent.z+this.rng.range(-continent.rz*.88,continent.rz*.88);
        const sample=this.continents.sample(x,z);
        if(!sample.land||sample.height<8||this.rng.next()>.80)continue;
        if(['desert','badlands','tundra','coast'].includes(sample.biome)&&this.rng.next()>.20)continue;
        const choices=BIOME_TREES[sample.biome]||['oak','pine'];
        const available=choices.filter(k=>this.models[k]);
        const key=available.length?available[Math.floor(this.rng.next()*available.length)]:choices[0];
        const asset=this.models[key];
        if(asset){
          const g=cloneSkeleton(asset.scene); const bounds=new THREE.Box3().setFromObject(g),size=new THREE.Vector3();
          bounds.getSize(size); const small=['saguaro','shrub','bush','boxHedge','stump','fern','wildflower','mushroom','grassTuft'].includes(key);const desired=small?this.rng.range(.65,3.8):this.rng.range(7,16);
          const scale=desired/Math.max(size.y,.01);g.scale.setScalar(scale);
          g.position.set(x,sample.height-bounds.min.y*scale,z);g.rotation.y=this.rng.range(0,Math.PI*2);
          g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
          g.userData.modelSource=key;this.group.add(g);this.instances.push(g);
        }else this.addTreeProxy(x,sample.height,z,choices[0]||'oak');
        placed++;
      }
    }
  }
  addTreeProxy(x,y,z,type) {
    if(this.disposed)return;
    const group=new THREE.Group();
    const trunkMaterial=new THREE.MeshStandardMaterial({color:0x51402d,roughness:1});
    const leafMaterial=new THREE.MeshStandardMaterial({color:type==='saguaro'?0x47734b:type==='willow'?0x38553b:0x1f4334,roughness:1});
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.48,7,9),trunkMaterial);trunk.position.y=3.5;trunk.castShadow=true;group.add(trunk);
    if(type==='saguaro'){const stem=new THREE.Mesh(new THREE.CylinderGeometry(.35,.42,4,10),leafMaterial);stem.position.y=2;group.add(stem);}
    else if(['pine','spruce','snowySpruce','scotsPine'].includes(type)){for(let i=0;i<4;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(3.5-i*.55,5.4,9),leafMaterial);crown.position.y=6+i*1.55;crown.castShadow=true;group.add(crown)}}
    else{const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(4.6,2),leafMaterial);crown.scale.set(1.15,.8,1.2);crown.position.y=8;crown.castShadow=true;group.add(crown)}
    group.position.set(x,y,z);group.rotation.y=this.rng.range(0,Math.PI*2);group.userData.proxy=true;this.group.add(group);this.instances.push(group);
  }
  dispose(){this.disposed=true;this.scene.remove(this.group);this.group.clear();this.instances.length=0;this.models={};}
}
