import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import {VEHICLE_MODELS} from '../data/animal-models.js';
import {Vehicle} from './Vehicle.js';

export class VehicleSystem {
  constructor(scene,library,world,events,startPosition=new THREE.Vector3(-6100,0,-900)) {
    this.scene=scene; this.library=library; this.world=world; this.events=events;
    this.vehicles=[]; this.disposed=false;
    this.spawnInitial(startPosition);
  }
  async spawnInitial(origin) {
    const specs=[
      ['pickup','/assets/vehicles/pickup.glb',VEHICLE_MODELS.pickup,0,38,'land'],
      ['expedition','/assets/vehicles/expedition.glb',VEHICLE_MODELS.expedition,22,54,'land'],
      ['atv','/assets/vehicles/atv.glb',VEHICLE_MODELS.atv,-23,35,'land'],
      ['sideBySide','/assets/vehicles/side-by-side.glb',VEHICLE_MODELS.sideBySide,27,25,'land'],
      ['dirtBike','/assets/vehicles/dirt-bike.glb',VEHICLE_MODELS.dirtBike,-30,20,'land'],
      ['speedboat','/assets/vehicles/speedboat.glb',VEHICLE_MODELS.speedboat,-20,190,'water'],
      ['rowboat','/assets/vehicles/rowboat.glb',VEHICLE_MODELS.rowboat,3,205,'water'],
      ['kayak','/assets/vehicles/kayak.glb',VEHICLE_MODELS.kayak,22,215,'water'],
      ['jetSki','/assets/vehicles/jet-ski.glb',VEHICLE_MODELS.jetSki,-42,218,'water']
    ];
    for(const [type,local,url,dx,dz,surface] of specs){
      if(this.disposed)return;
      const x=origin.x+dx,z=origin.z+dz;
      let root=null;
      try { const asset=await this.library.loadFirst([local,url]); if(asset){root=cloneSkeleton(asset.scene);root.userData.modelSource=asset.url;root.userData.modelAccuracy='licensed vehicle GLB';} }
      catch(error) { console.warn('Vehicle model unavailable:',type,error.message); }
      if(this.disposed)return;
      if(!root)root=this.makeProxy(type);
      const bounds=new THREE.Box3().setFromObject(root);
      if(Number.isFinite(bounds.min.y))root.position.y-=bounds.min.y;
      const waterY=this.world.water?.water?.position.y ?? this.world.terrain.heightAt(x,z);
      const y=surface==='water'?waterY-.32:this.world.terrain.heightAt(x,z);
      const vehicle=new Vehicle(this.scene,root,type,new THREE.Vector3(x,y,z));
      vehicle.modelSource=root.userData.modelSource||url||local;
      vehicle.surface=surface;
      this.vehicles.push(vehicle);
    }
  }
  makeProxy(type){
    const group=new THREE.Group();
    const boat=['speedboat','rowboat','kayak','jetSki'].includes(type);
    const material=new THREE.MeshStandardMaterial({color:boat?0x9f6439:0x4b5e42,roughness:.55});
    const body=new THREE.Mesh(new THREE.BoxGeometry(boat?2.4:2.1,1.2,boat?5.5:4.8),material);
    body.position.y=.8;group.add(body);group.userData.proxy=true;return group;
  }
  dispose(){this.disposed=true;for(const v of this.vehicles)this.scene.remove(v.group);this.vehicles.length=0;}
  findNearest(position,max=4){let found=null,distance=max;for(const v of this.vehicles){const d=v.group.position.distanceTo(position);if(d<distance){found=v;distance=d}}return found?{vehicle:found,distance}:null}
}
