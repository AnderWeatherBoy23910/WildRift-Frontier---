export class SeededRandom {
  constructor(seed=1){this.state=(Number(seed)>>>0)||1;}
  next(){let t=this.state+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
  range(a,b){return a+(b-a)*this.next()}
  int(a,b){return Math.floor(this.range(a,b+1))}
  pick(arr){return arr[Math.floor(this.next()*arr.length)]}
  fork(salt){return new SeededRandom((this.state ^ (Number(salt)||0) ^ 0x9e3779b9)>>>0)}
}
