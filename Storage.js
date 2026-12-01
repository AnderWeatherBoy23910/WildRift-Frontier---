const KEY='wildrift_frontier3_save_v1';
const BASE={version:3,player:{x:-6100,z:-900,yaw:0,health:100},survival:{hunger:94,thirst:92,rest:100,warmth:100},inventory:{water:3,rations:3,medkits:1,ammo:35,wood:12,metal:4},placements:[],harvests:[],mapPins:[],journal:[],settings:{sensitivity:1,fov:78,quality:'high'}};
export function loadSave(){try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');return {...structuredClone(BASE),...raw,player:{...BASE.player,...raw.player},survival:{...BASE.survival,...raw.survival},inventory:{...BASE.inventory,...raw.inventory},settings:{...BASE.settings,...raw.settings}}}catch{return structuredClone(BASE)}}
export function saveNow(state){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){console.warn('WILDRIFT save failed',e)}}
