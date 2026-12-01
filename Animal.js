import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { clamp } from '../core/Maths.js';
import { SeededRandom } from '../core/SeededRandom.js';

function isPredator(data) {
  return data.behavior === 'predator' || /wolf|coyote|wolverine|bear|mountain_lion|bobcat|lynx|fox|lion|leopard|jaguar|hyena|caracal|cheetah|snow_leopard|tiger|dingo|crocodile|caiman/i.test(data.id);
}
function actionKey(clip) {
  const name = clip.name.toLowerCase();
  if (/death|dead/.test(name)) return 'DEATH';
  if (/run|gallop|sprint/.test(name)) return 'RUN';
  if (/walk|trot|amble/.test(name)) return 'WALK';
  if (/attack|bite|charge/.test(name)) return 'ATTACK';
  return 'IDLE';
}
function heightFor(data) {
  const id = data.id;
  if (/elephant/.test(id)) return 3.0;
  if (/giraffe/.test(id)) return 4.5;
  if (/moose|camel|bison|buffalo|gaur|yak|takin/.test(id)) return 1.9;
  if (/rhino|hippo|bear/.test(id)) return 1.45;
  if (/elk|red_deer|waterbuck|wildebeest|eland|kudu|zebra|horse|reindeer|caribou/.test(id)) return 1.5;
  if (/deer|antelope|gazelle|sheep|goat|ibex/.test(id)) return 1.15;
  if (/bird|eagle|goose|turkey|grouse|quail|pheasant|ptarmigan|dove/.test(id)) return 0.75;
  if (/reptile|crocodile|alligator|python|caiman/.test(id)) return 0.65;
  if (/small|hare|rabbit|squirrel|paca|capybara|raccoon|beaver|fox|cat|dog|wolf|coyote|lynx|wolverine|sable/.test(id)) return 0.7;
  return data.family === 'small' ? 0.35 : data.family === 'bird' ? 0.72 : 1.0;
}

export class Animal {
  constructor({ data, root, animations, position, seedIndex = 0, id = null, sex = 'male' }) {
    this.data = data;
    this.root = root;
    this.group = new THREE.Group();
    this.group.add(root);
    this.group.position.copy(position);
    this.id = id || `${data.id}-${seedIndex}`;
    this.state = 'GRAZE';
    this.health = 100;
    this.down = false;
    this.harvested = false;
    this.alert = 0;
    this.alertMemory = 0;
    this.velocity = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.speed = 0;
    this.sex = sex;
    this.behavior = isPredator(data) ? 'predator' : 'prey';
    this.rng = new SeededRandom((seedIndex + 1) * 7919 + data.id.length * 131);
    this.routineTimer = 2 + this.rng.next() * 5;
    this.pauseTimer = 0;
    this.threatDirection = new THREE.Vector3();
    this.group.userData.animal = this;
    this.configureVisual(root, animations || []);
    const family = data.family;
    this.sense = {
      sight: family === 'ungulate' ? 88 : family === 'bird' ? 105 : family === 'bear' || family === 'canid' ? 75 : 62,
      hearing: family === 'bird' || family === 'ungulate' ? 110 : 82,
      scent: family === 'bear' || family === 'canid' ? 115 : 72
    };
    this.movementScale = root.userData.modelAnimated === false ? 0.72 : 1;
  }

  configureVisual(root, animations = []) {
    this.root = root;
    this.group.clear();
    const sourceBounds = new THREE.Box3().setFromObject(root);
    const sourceSize = new THREE.Vector3();
    sourceBounds.getSize(sourceSize);
    if (Number.isFinite(sourceSize.y) && sourceSize.y > 0.01) {
      root.scale.multiplyScalar(heightFor(this.data) / sourceSize.y);
      const groundBounds = new THREE.Box3().setFromObject(root);
      root.position.y -= groundBounds.min.y;
    }
    this.group.add(root);
    root.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
        if (object.material) object.material.side = THREE.FrontSide;
      }
    });
    this.mixer?.stopAllAction();
    this.mixer = animations.length ? new THREE.AnimationMixer(root) : null;
    this.actions = {};
    for (const clip of animations) {
      const key = actionKey(clip);
      if (!this.actions[key]) this.actions[key] = this.mixer.clipAction(clip);
    }
    if (this.mixer) this.play('IDLE');
  }

  replaceModel(asset, metadata = {}) {
    if (!asset?.scene || this.harvested || this.down) return false;
    const root = cloneSkeleton(asset.scene);
    const bounds = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    bounds.getSize(size);
    if (!Number.isFinite(size.y) || size.y < 0.01) return false;
    root.userData.speciesId = this.data.id;
    root.userData.modelAccuracy = 'species-specific';
    root.userData.modelSource = metadata.title || asset.url || 'exact-species CC0 model';
    root.userData.modelAnimated = Boolean(metadata.animated && asset.animations?.length);
    root.userData.modelLicense = metadata.license || 'CC0 1.0 Universal';
    this.configureVisual(root, asset.animations || []);
    this.movementScale = root.userData.modelAnimated ? 1 : 0.72;
    return true;
  }

  play(name) {
    if (!this.mixer) return;
    const next = this.actions[name] || this.actions.IDLE || this.actions.WALK;
    if (!next) return;
    for (const action of Object.values(this.actions)) if (action !== next) action.fadeOut(0.28);
    if (!next.isRunning()) next.reset().fadeIn(0.28).play();
  }

  nearestPlayer(ctx, p) {
    const players = ctx.players?.length ? ctx.players : [ctx.player];
    let selected = players[0], distance = Infinity;
    for (const candidate of players) {
      if (!candidate?.position) continue;
      const d = Math.hypot(candidate.position.x - p.x, candidate.position.z - p.z);
      if (d < distance) { distance = d; selected = candidate; }
    }
    return { player: selected, distance };
  }

  update(dt, ctx) {
    if (this.down || this.harvested) { this.mixer?.update(dt); return; }
    const p = this.group.position;
    const { player, distance } = this.nearestPlayer(ctx, p);
    if (!player) return;
    const dx = player.position.x - p.x, dz = player.position.z - p.z;
    const toPlayer = new THREE.Vector3(dx, 0, dz).normalize();
    const wind = ctx.weather?.windAngle ?? 0;
    const windDot = Math.cos(wind) * dx + Math.sin(wind) * dz;
    const scentDetected = !player.scentMasked && windDot > 0 && distance < this.sense.scent * (ctx.weather?.windSpeed > 7 ? 1.15 : 0.82);
    const noise = Number(player.noise ?? (player.isMoving ? 0.45 : 0));
    const heard = noise > 0.16 && distance < this.sense.hearing * noise;
    const forward = new THREE.Vector3(Math.sin(this.group.rotation.y), 0, Math.cos(this.group.rotation.y));
    const facingDot = forward.dot(toPlayer);
    const visualRange = player.crouched ? 13 : this.sense.sight;
    const seen = distance < visualRange && facingDot > (player.crouched ? 0.45 : -0.12) && (player.isMoving || distance < 12);

    const herdAlarm = (ctx.animals || []).some(other => other !== this && other.data.id === this.data.id && other.state === 'FLEE'
      && other.group.position.distanceTo(p) < 28);
    const immediateDanger = distance < (this.behavior === 'predator' ? 8 : 7);
    const detected = seen || heard || scentDetected || herdAlarm || immediateDanger;
    if (detected) {
      this.alertMemory = Math.max(this.alertMemory, 8 + (heard ? noise * 6 : 0));
      this.threatDirection.copy(toPlayer);
    } else this.alertMemory = Math.max(0, this.alertMemory - dt);

    let desired = this.state;
    if (this.behavior === 'predator' && distance < 28 && distance > 5 && (seen || heard)) desired = 'STALK';
    else if (detected && this.behavior === 'prey') {
      desired = herdAlarm || immediateDanger || (heard && noise > 0.68) || (scentDetected && distance < 26) || (seen && distance < 13) ? 'FLEE' : 'ALERT';
    }
    else if (this.behavior === 'predator' && immediateDanger) desired = 'DEFEND';
    else if (this.alertMemory > 0 && this.state === 'FLEE') desired = 'FLEE';
    else if (this.state === 'ALERT' && this.alert > 0) desired = 'ALERT';
    else if (this.state === 'STALK' && distance < 13) desired = 'DEFEND';
    else if (this.state === 'DEFEND' && distance > 34) desired = 'GRAZE';

    this.routineTimer -= dt;
    if (!detected && this.alertMemory <= 0 && this.routineTimer <= 0) {
      const roll = this.rng.next();
      desired = roll < 0.16 ? 'REST' : roll < 0.25 ? 'ALERT' : 'GRAZE';
      this.routineTimer = 4 + this.rng.next() * 12;
      if (desired === 'REST') this.pauseTimer = 3 + this.rng.next() * 7;
      if (desired === 'ALERT') this.alert = 1.2 + this.rng.next() * 1.5;
    }
    if (desired !== this.state) {
      this.state = desired;
      if (desired === 'FLEE') this.alertMemory = 12;
      if (desired === 'ALERT') this.alert = 1.5 + this.rng.next() * 1.2;
    }
    this.alert = Math.max(0, this.alert - dt);
    this.pauseTimer = Math.max(0, this.pauseTimer - dt);

    const direction = new THREE.Vector3();
    let speed = 0;
    if (this.state === 'FLEE') {
      direction.set(-dx, 0, -dz).normalize();
      direction.x += (this.rng.next() - 0.5) * 0.22;
      direction.z += (this.rng.next() - 0.5) * 0.22;
      speed = this.data.family === 'bird' ? 9.5 : this.data.family === 'ungulate' ? 8.4 : 6.4;
      speed *= this.movementScale;
    } else if (this.state === 'STALK' || this.state === 'DEFEND') {
      direction.set(dx, 0, dz).normalize();
      speed = this.state === 'STALK' ? 1.0 : 1.65;
      if (this.state === 'DEFEND' && distance < 2.8 && player.local !== false) ctx.damage?.(8 * dt);
    } else if (this.state === 'ALERT' || this.state === 'REST' || this.pauseTimer > 0) {
      speed = 0;
      if (this.state === 'ALERT' && distance < 60) direction.copy(toPlayer);
    } else {
      if (p.distanceTo(this.target) < 3 || this.speed === 0) {
        this.target.set(p.x + (this.rng.next() - 0.5) * 35, 0, p.z + (this.rng.next() - 0.5) * 35);
        this.speed = 0.25 + this.rng.next() * (this.data.family === 'bird' ? 0.8 : 0.48);
      }
      direction.set(this.target.x - p.x, 0, this.target.z - p.z).normalize();
      speed = this.speed * this.movementScale;
    }

    if (speed > 0) {
      const nextX = p.x + direction.x * speed * dt;
      const nextZ = p.z + direction.z * speed * dt;
      const zone = ctx.continents.sample(nextX, nextZ);
      if (!zone.land || zone.region !== this.data.region || !this.data.habitats.includes(zone.biome)) {
        direction.multiplyScalar(-0.55);
        this.speed = 0;
      } else {
        p.x = nextX;
        p.z = nextZ;
      }
    }
    p.y = Math.max(ctx.terrain.heightAt(p.x, p.z), ctx.worldWater + 0.1);
    if (direction.lengthSq() > 0.0001) this.group.rotation.y = Math.atan2(direction.x, direction.z);
    const movement = this.state === 'FLEE' ? 'RUN' : speed > 1.15 ? 'WALK' : 'IDLE';
    this.play(this.down ? 'DEATH' : movement);
    this.mixer?.update(dt);
  }

  hit(amount) {
    if (this.down || this.harvested) return;
    this.health = clamp(this.health - amount, 0, 100);
    if (this.health <= 0) { this.down = true; this.state = 'DOWN'; this.play('DEATH'); }
    else { this.state = 'FLEE'; this.alertMemory = 15; this.play('RUN'); }
  }
}
