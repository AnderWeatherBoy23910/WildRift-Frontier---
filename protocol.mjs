const ALLOWED_BUILD=new Set(['trailCamera','tent','campfire','blind']);
export function isValidRoomCode(s){return /^[A-F0-9]{5}$/.test(String(s||''))}
export function sanitizeName(s){return String(s||'Ranger').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,16)||'Ranger'}
export function sanitizeChat(s){return String(s||'').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,220)}
export function validatePosition(p){const x=Number(p.x),z=Number(p.z),yaw=Number(p.yaw);if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>12000||Math.abs(z)>12000)return null;return {x,z,yaw:Number.isFinite(yaw)?Math.max(-100,Math.min(100,yaw)):0}}
export function validatePlacement(o){if(!o||!ALLOWED_BUILD.has(String(o.type)))return null;const x=Number(o.x),z=Number(o.z);if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>12000||Math.abs(z)>12000)return null;return {type:o.type,x,z,y:Number.isFinite(Number(o.y))?Number(o.y):0}}
