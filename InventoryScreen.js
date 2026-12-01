import {ITEMS} from '../data/items.js';
export class InventoryScreen{
 constructor(game){this.game=game;this.el=id=>document.getElementById(id);this.el('inventoryButton').onclick=()=>this.open();}
 open(){const state=this.game.inventory.state;this.el('inventoryContent').replaceChildren();for(const [id,item] of Object.entries(ITEMS)){if(item.type==='build')continue;const card=document.createElement('button');card.className='inventory-card';const q=state[id]||0;card.innerHTML=`<strong>${item.name}</strong><small>${item.description||''} · ${q} available</small>`;card.onclick=()=>{const key=id==='water'?'water':id==='ration'?'ration':id==='medkit'?'medkit':null;if(key&&this.game.survival.use(key,state)){this.game.ui.toast(`${item.name.toUpperCase()} USED`);this.open()}};this.el('inventoryContent').append(card)}this.el('inventoryScreen').classList.add('active')}
}
