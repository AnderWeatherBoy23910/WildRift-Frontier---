export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,lambda,dt)=>lerp(a,b,1-Math.exp(-lambda*dt));
export const distance2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const nowSeconds=()=>performance.now()/1000;
export function formatTime(hour){const h=Math.floor(hour)%24,m=Math.floor((hour%1)*60),ampm=h>=12?'PM':'AM';return `${String((h%12)||12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${ampm}`}
export function randomId(prefix='id'){return `${prefix}-${Math.random().toString(36).slice(2,9)}`}
