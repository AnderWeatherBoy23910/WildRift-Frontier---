import * as THREE from 'three';import {GAME} from '../core/Config.js';import {BIOMES} from '../data/biomes.js';
const col=c=>new THREE.Color(c);
export class Terrain{
 constructor(scene,continents){this.scene=scene;this.continents=continents;this.mesh=null;this.build()}
 build(){const N=GAME.world.segments,S=GAME.world.halfSize*2,geo=new THREE.PlaneGeometry(S,S,N,N);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,colors=[];for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),s=this.continents.sample(x,z);pos.setY(i,s.height);const c=col(BIOMES[s.biome]?.color||0x49624c);const patch=(Math.sin(x*.013)*Math.cos(z*.009)+1)*.035;c.offsetHSL(0,0,patch);colors.push(c.r,c.g,c.b);}geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0});this.mesh=new THREE.Mesh(geo,mat);this.mesh.receiveShadow=true;this.mesh.name='GlobalWorldTerrain';this.scene.add(this.mesh);}
 heightAt(x,z){return this.continents.sample(x,z).height}
 dispose(){if(this.mesh){this.scene.remove(this.mesh);this.mesh.geometry.dispose();this.mesh.material.dispose();this.mesh=null}}
}
