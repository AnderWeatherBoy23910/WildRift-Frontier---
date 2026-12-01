import {formatTime} from '../core/Maths.js';
export class TrailCameraSystem{
 constructor(placement,wildlife,world,events){this.placement=placement;this.wildlife=wildlife;this.world=world;this.events=events;this.logs=new Map();this.cooldowns=new Map();this.active=null;this.acc=0;this.offPlacement=events.on('placement:added',({obj})=>{if(obj.type==='trailCamera'&&!this.logs.has(obj.id))this.logs.set(obj.id,[])});}
 update(dt){this.acc+=dt;if(this.acc<2)return;this.acc=0;for(const [id,g] of this.placement.objects){const obj=g.userData.deployed;if(obj.type!=='trailCamera')continue;const list=this.logs.get(id)||[];for(const a of this.wildlife.animals){if(a.down||a.harvested)continue;const d=Math.hypot(a.group.position.x-obj.x,a.group.position.z-obj.z);const key=`${id}:${a.id}`;if(d<36&&Date.now()-(this.cooldowns.get(key)||0)>30000){list.unshift({species:a.data.name,sex:a.sex,distance:Math.round(d),time:formatTime(this.world.clock.hour),behavior:a.state});this.cooldowns.set(key,Date.now())}}this.logs.set(id,list.slice(0,40));}}
 open(id){this.active=id;const obj=this.placement.objects.get(id)?.userData.deployed;this.events.emit('camera:open',{id,obj,logs:this.logs.get(id)||[]})}
 close(){this.active=null}
 dispose(){this.offPlacement?.();this.logs.clear();this.cooldowns.clear();this.active=null}
}
