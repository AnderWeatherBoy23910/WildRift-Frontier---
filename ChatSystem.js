export class ChatSystem{
 constructor(events,network){this.events=events;this.network=network;this.el=id=>document.getElementById(id);this.el('chatForm').addEventListener('submit',e=>{e.preventDefault();const t=this.el('chatInput').value.trim();if(t){network.chat(t);this.el('chatInput').value=''}});this.el('closeChat').onclick=()=>this.el('chatPanel').classList.add('hidden');events.on('chat',m=>this.add(m.name,m.text));}
 loadHistory(items=[]){this.el('chatMessages').replaceChildren();for(const item of items.slice(-40))this.add(item.name,item.text)}
 open(){this.el('chatPanel').classList.remove('hidden');this.el('chatInput').focus()}
 add(name,text){const row=document.createElement('div');row.className='chat-message';const b=document.createElement('strong');b.textContent=`${name}: `;const s=document.createElement('span');s.textContent=text;row.append(b,s);this.el('chatMessages').append(row);this.el('chatMessages').scrollTop=this.el('chatMessages').scrollHeight}
}
