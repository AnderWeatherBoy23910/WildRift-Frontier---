import {CONTINENTS} from '../data/continents/index.js';
import {SeededRandom} from '../core/SeededRandom.js';
import {clamp,smoothstep} from '../core/Maths.js';
export class ContinentSystem{
 constructor(seed){this.continents=CONTINENTS;this.rng=new SeededRandom(seed);this.noiseSeed=seed|0;}
 noise(x,z){const n=Math.sin(x*.00123+this.noiseSeed*.0001)*Math.cos(z*.00171-this.noiseSeed*.0002)+Math.sin((x+z)*.0031)*.28+Math.cos((x-z)*.00043)*.22;return n;}
 sample(x,z){let best=null,bestD=99;for(const c of this.continents){const dx=(x-c.x)/c.rx,dz=(z-c.z)/c.rz;const wobble=this.noise(x,z)*.025;const d=Math.hypot(dx,dz)+wobble;if(d<bestD){bestD=d;best=c;}}
 if(!best||bestD>1.12)return {land:false,region:null,biome:'coast',height:-36,continent:null};
 const edge=1-bestD;const land=smoothstep(-.08,.13,edge);if(land<.1)return {land:false,region:null,biome:'coast',height:-12,continent:null};
 const u=(x-best.x)/best.rx,v=(z-best.z)/best.rz;const biome=this.biomeFor(best,u,v,x,z);const ridge=Math.pow(Math.max(0,1-Math.abs(v*1.1+this.noise(x*.7,z*.7)*.25)),2);const mountain=ridge*best.peak*(.25+Math.abs(this.noise(x*1.2,z*1.2))*.75);const hills=(this.noise(x*1.7,z*1.7)+this.noise(x*.55,z*.55)*.5)*40;const height=land*(24+mountain+hills)-8*(1-land);return {land:true,region:best.name,biome,height,continent:best};}
 biomeFor(c,u,v,x,z){
  const n=this.noise(x*1.5,z*1.5);
  const edge=Math.max(Math.abs(u),Math.abs(v));
  const ridge=Math.abs(v + n*.18 + .015*Math.sin(u*5));
  const river=Math.abs(v-(.38+.07*Math.sin(u*4+n)));
  const edgeCoast=edge>.82;
  if(c.id==='africa'){
   if(ridge<.105)return 'alpine';
   if(river<.115)return 'wetland';
   if(v<-.56||n<-.52)return 'badlands';
   if(u<-.34&&v>-.42)return 'aspen';
   if(u>.28&&v>-.35&&n<.38)return 'hemlock';
   return 'meadow';
  }
  if(c.id==='south-america'){
   if(edgeCoast)return 'coast';
   if(ridge<.12)return 'alpine';
   if(river<.14)return 'wetland';
   if(v<-.58||n<-.48)return 'badlands';
   if(u>.28)return 'aspen';
   if(u<-.28)return 'hemlock';
   return 'meadow';
  }
  if(c.id==='southeast-asia'){
   if(edgeCoast)return 'coast';
   if(river<.34||v>.48)return 'wetland';
   if(u>.3&&n>.0)return 'aspen';
   return 'hemlock';
  }
  if(c.id==='arctic'){
   if(edgeCoast)return 'coast';
   if(ridge<.17)return 'alpine';
   return 'pine';
  }
  if(c.id==='australia-nz'){
   if(edgeCoast)return 'coast';
   if(ridge<.13)return 'alpine';
   if(river<.13)return 'wetland';
   if(v<-.5||n<-.5)return 'badlands';
   return 'meadow';
  }
  if(c.id==='central-asia'){
   if(v<-.18||n<-.55)return 'badlands';
   return ridge<.18?'alpine':'meadow';
  }
  if(c.id==='east-asia-russia'){
   if(edgeCoast)return 'coast';
   if(ridge<.16)return 'alpine';
   if(u<-.32&&v<.4)return 'hemlock';
   if(v>.25)return 'aspen';
   return 'pine';
  }
  if(c.id==='south-asia'){
   if(ridge<.12)return 'alpine';
   if(river<.13||v>.62)return 'wetland';
   if(v<-.55||n<-.58)return 'badlands';
   if(u<-.32)return 'hemlock';
   if(u>.32&&v<.28)return 'aspen';
   if(n>.28)return 'pine';
   return 'meadow';
  }
  if(c.id==='europe'){
   if(edgeCoast)return 'coast';
   if(ridge<.12)return 'alpine';
   if(river<.13)return 'wetland';
   if(v<-.58||n<-.58)return 'badlands';
   if(u>.35&&v<.15)return 'pine';
   if(u<-.25&&v>.05)return 'hemlock';
   if(v>.25)return 'aspen';
   if(n>.05)return 'meadow';
   return 'aspen';
  }
  // North America: a mix of Pacific rain forest, aspen country, boreal woods,
  // alpine ridges, prairie, wetlands and dry badlands.
  if(edgeCoast)return 'coast';
  if(ridge<.12)return 'alpine';
  if(river<.13)return 'wetland';
  if(v<-.55)return 'pine';
  if(u<-.32&&v>-.45)return 'aspen';
  if(u>.3&&v>.12)return 'hemlock';
  if(n<-.28)return 'badlands';
  return 'meadow';
 }
}
