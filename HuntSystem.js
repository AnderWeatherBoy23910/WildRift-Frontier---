export class HuntSystem {
  constructor(wildlife, network, events) {
    this.wildlife = wildlife;
    this.network = network;
    this.events = events;
    this.offHarvest=events.on('harvest', ({animal}) => {
      this.network?.harvest({animalId:animal.animalId||animal.id,species:animal.id,region:animal.region});
    });
    this.offShot=events.on('shot', event => this.network?.huntEvent({event:'shot',...event}));
  }
  dispose(){this.offHarvest?.();this.offShot?.();}
}
