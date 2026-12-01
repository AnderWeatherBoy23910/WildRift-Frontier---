import * as THREE from 'three';import {GAME} from '../core/Config.js';
export class CameraRig{
 constructor(camera,player,input){this.camera=camera;this.player=player;this.input=input;this.yaw=player.yaw||0;this.pitch=-.04;this.third=false;this.aim=false;this.wasThirdBeforeAim=false;this.sensitivity=1;this.input.pointer=(dx,dy)=>{this.yaw-=dx*.002*this.sensitivity;this.pitch=Math.max(-1.15,Math.min(1.1,this.pitch-dy*.002*this.sensitivity));};}
 toggleView(){this.third=!this.third;this.aim=false;return this.third}
 setAim(v){const next=!!v;if(next&&!this.aim){this.wasThirdBeforeAim=this.third;this.third=false;}if(!next&&this.aim&&this.wasThirdBeforeAim){this.third=true;this.wasThirdBeforeAim=false;}this.aim=next;this.camera.fov=this.aim?28:GAME.camera.fov;this.camera.updateProjectionMatrix()}
 update(){const p=this.player.position;this.player.yaw=this.yaw;this.player.avatar.visible=this.third&&!this.player.inVehicle;const dir=new THREE.Vector3(Math.sin(this.yaw),0,Math.cos(this.yaw));this.camera.rotation.order='YXZ';this.camera.rotation.y=this.yaw;this.camera.rotation.x=this.pitch;if(this.third){const back=dir.clone().multiplyScalar(-GAME.camera.thirdDistance);this.camera.position.set(p.x+back.x,p.y+2.5,p.z+back.z);this.camera.lookAt(p.x,p.y+1.25,p.z)}else{this.camera.position.set(p.x,p.y+GAME.camera.firstHeight,p.z)} }
}
