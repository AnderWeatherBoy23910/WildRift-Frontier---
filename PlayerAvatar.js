import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import {HUMAN_MODELS} from '../data/animal-models.js';

function hash(text){let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function animKey(clip){const name=clip.name.toLowerCase();return name.includes('run')?'run':name.includes('walk')?'walk':'idle'}

export class PlayerAvatar{
 constructor(scene,library){this.scene=scene;this.library=library;this.cache=new Map()}
 async create(id,gender='hunterMale'){
  if(this.cache.has(id)){const cached=this.cache.get(id);if(!cached.root.parent)this.scene.add(cached.root);return cached;}
  const isFemale=gender==='hunterFemale';
  const local=isFemale?'/assets/characters/hunter_female.glb':'/assets/characters/hunter_male.glb';
  const sources=HUMAN_MODELS[gender]||HUMAN_MODELS.hunterMale;
  const offset=hash(id)%sources.length;
  const rotated=[...sources.slice(offset),...sources.slice(0,offset)];
  let root,mixer=null,actions={},modelSource='fallback';
  try{
   const asset=await this.library.loadFirst([local,...rotated]);
   if(!asset)throw new Error('No licensed character GLB could be loaded');
   root=cloneSkeleton(asset.scene);modelSource=asset.url||'remote GLB';
   const bounds=new THREE.Box3().setFromObject(root),size=new THREE.Vector3();bounds.getSize(size);
   const targetHeight=isFemale?1.68:1.78,scale=targetHeight/Math.max(size.y,.01);root.scale.setScalar(scale);
   const aligned=new THREE.Box3().setFromObject(root);root.position.y-=aligned.min.y;
   root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   const clips=asset.animations||[];
   if(clips.length){mixer=new THREE.AnimationMixer(root);for(const clip of clips){const key=animKey(clip);if(!actions[key])actions[key]=mixer.clipAction(clip)}}
  }catch(error){console.warn('Character GLB unavailable; using visible safety fallback:',error.message);root=this.makeFallback(isFemale);}
  root.userData.modelSource=modelSource;root.userData.modelAccuracy='licensed rigged character model';
  const holder={root,mixer,actions,position:new THREE.Vector3(),yaw:0,modelSource};
  this.scene.add(root);this.cache.set(id,holder);return holder;
 }
 makeFallback(female){const root=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color:female?0x526c63:0x3e5143,roughness:.9}),skin=new THREE.MeshStandardMaterial({color:0xb78f70});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.26,.8,6,10),cloth);body.position.y=1.2;root.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.18,16,14),skin);head.position.y=1.84;root.add(head);return root;}
 update(holder,dt,moving){if(holder.mixer){const name=moving?'walk':'idle',a=holder.actions[name]||holder.actions.idle;if(a&&!a.isRunning())a.reset().fadeIn(.2).play();for(const [key,b] of Object.entries(holder.actions))if(key!==name)b.fadeOut(.2);holder.mixer.update(dt)}}
}
