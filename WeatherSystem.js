import {SeededRandom} from '../core/SeededRandom.js';
export class WeatherSystem{
 constructor(seed){this.rng=new SeededRandom(seed^0xa9d3);this.current='CLEAR';this.timer=0;this.windAngle=this.rng.range(0,Math.PI*2);this.windSpeed=this.rng.range(1.5,4.5);this.temperature=18;this.rain=0}
 update(dt,biome,hour){this.timer+=dt;if(this.timer>160){this.timer=0;const p=this.rng.next();this.current=p>.82?'STORM':p>.62?'RAIN':p>.38?'CLOUDY':'CLEAR';this.rain=this.current==='STORM'?1:this.current==='RAIN'?.55:0;this.windSpeed=this.current==='STORM'?this.rng.range(7,14):this.rng.range(1,6);this.windAngle+=this.rng.range(-.6,.6)}const night=hour<6||hour>19;this.temperature=(biome.definition.temperature||14)+(night?-7:2)-this.rain*4;return this}
}
