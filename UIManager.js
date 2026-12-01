import {HUD} from './HUD.js';import {Toast} from './Toast.js';
export class UIManager{
 constructor(){this.hud=new HUD();this.toastService=new Toast(document.getElementById('toast'));this.hud.toast=t=>this.toastService.show(t);this.el=id=>document.getElementById(id);this.wireCommon();}
 wireCommon(){for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>this.el(b.dataset.close).classList.remove('active'));this.el('openControls').onclick=()=>this.el('controlsScreen').classList.add('active');this.el('openWorldMap').onclick=()=>this.el('atlasScreen').classList.add('active');this.el('openCredits').onclick=()=>this.el('creditsScreen').classList.add('active');this.el('resumeButton').onclick=()=>this.el('pauseScreen').classList.remove('active');}
 update(game){this.hud.update(game)}toast(text){this.toastService.show(text)}interaction(text){this.hud.interaction(text)}get scope(){return this.hud.scope}get reticle(){return this.hud.reticle}get ammo(){return this.hud.ammo}get weapon(){return this.hud.weapon}
}
