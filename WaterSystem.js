import * as THREE from 'three';import {GAME} from '../core/Config.js';
export class WaterSystem{
 constructor(scene){this.scene=scene;const g=new THREE.PlaneGeometry(GAME.world.halfSize*2.2,GAME.world.halfSize*2.2,1,1);g.rotateX(-Math.PI/2);const m=new THREE.MeshPhysicalMaterial({color:0x315e68,roughness:.22,metalness:.08,transparent:true,opacity:.88,clearcoat:1,clearcoatRoughness:.1});this.water=new THREE.Mesh(g,m);this.water.position.y=GAME.world.waterLevel;this.water.receiveShadow=true;this.scene.add(this.water);}
 dispose(){this.scene.remove(this.water);this.water.geometry.dispose();this.water.material.dispose()}
}
