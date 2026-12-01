import * as THREE from 'three';import {formatTime,clamp} from '../core/Maths.js';
export class DayNightSystem{
 constructor(scene,sun,ambient,startHour=7){this.scene=scene;this.sun=sun;this.ambient=ambient;this.hour=startHour;this.day=1;this.speed=7;this.color=new THREE.Color()}
 update(dt){this.hour+=dt*this.speed/3600;if(this.hour>=24){this.hour-=24;this.day++}const a=(this.hour/24)*Math.PI*2-Math.PI/2;const h=Math.sin(a);this.sun.position.set(Math.cos(a)*9000,Math.max(30,h*8500),Math.sin(a)*6000);const daylight=clamp((h+.12)/.45,0,1);this.sun.intensity=.12+daylight*2.4;this.ambient.intensity=.25+daylight*.9;this.scene.fog.density=.000035+(1-daylight)*.000055;this.color.setRGB(.18+daylight*.37,.24+daylight*.38,.36+daylight*.27);this.scene.background.copy(this.color);}
 get text(){return formatTime(this.hour)}
}
