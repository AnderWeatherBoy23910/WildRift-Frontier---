export const GAME = Object.freeze({
  title: 'WILDRIFT FRONTIER FINAL EDITION 3.2.0',
  world: { halfSize: 12000, segments: 300, waterLevel: 0, groundMin: -45 },
  player: { walkSpeed: 4.2, sprintSpeed: 7.7, crouchSpeed: 1.8, height: 1.75, jumpVelocity: 5.6, gravity: 19 },
  simulation: { maxWildlife: 64, wildlifeUpdateRate: 0.16, autosaveSeconds: 18 },
  multiplayer: { maxPlayers: 4, updateMs: 60 },
  camera: { fov: 78, near: 0.08, far: 30000, firstHeight: 1.68, thirdDistance: 5.7 },
  survival: { hungerDrain: 0.018, thirstDrain: 0.032, restDrain: 0.012 },
  seed: 843921
});
