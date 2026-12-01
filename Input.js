export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.virtualKeys = new Set();
    this.gamepadKeys = new Set();
    this.previousButtons = new Set();
    this.mouse = {x:0,y:0,locked:false,left:false,right:false};
    this.gamepadAim = false;
    this.gamepadFire = false;
    this.pointer = () => {};
    this.onAction = new Map();

    window.addEventListener('keydown',e=>{
      const fresh=!this.keys.has(e.code);
      this.keys.add(e.code);
      if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
      if(fresh)this.onAction.get(e.code)?.(e);
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    canvas.addEventListener('click',()=>{
      if(!this.mouse.locked&&!document.querySelector('.screen.active'))canvas.requestPointerLock?.();
    });
    document.addEventListener('pointerlockchange',()=>this.mouse.locked=document.pointerLockElement===canvas);
    document.addEventListener('mousemove',e=>{
      if(this.mouse.locked){this.mouse.x+=e.movementX;this.mouse.y+=e.movementY;this.pointer(e.movementX,e.movementY);}
    });
    window.addEventListener('mousedown',e=>{if(e.button===0)this.mouse.left=true;if(e.button===2)this.mouse.right=true});
    window.addEventListener('mouseup',e=>{if(e.button===0)this.mouse.left=false;if(e.button===2)this.mouse.right=false});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    this.bindTouchControls();
    this.touchLook=null;
    canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('#touchControls')){this.touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}}});
    canvas.addEventListener('pointermove',e=>{if(this.touchLook?.id===e.pointerId){const dx=e.clientX-this.touchLook.x,dy=e.clientY-this.touchLook.y;this.touchLook.x=e.clientX;this.touchLook.y=e.clientY;this.pointer(dx*1.25,dy*1.25)}});
    const endTouch=e=>{if(this.touchLook?.id===e.pointerId)this.touchLook=null};
    canvas.addEventListener('pointerup',endTouch);canvas.addEventListener('pointercancel',endTouch);
  }

  bindTouchControls(){
    for(const button of document.querySelectorAll('[data-touch-key],[data-touch-action]')){
      const heldKey=button.dataset.touchKey;
      const action=button.dataset.touchAction;
      const down=e=>{
        e.preventDefault();e.stopPropagation();
        try{button.setPointerCapture?.(e.pointerId)}catch{}
        if(heldKey)this.virtualKeys.add(heldKey);
        if(action==='aim')this.mouse.right=true;
        else if(action==='fire')this.onAction.get('MouseLeft')?.(e);
        else if(action==='interact')this.onAction.get('KeyE')?.(e);
        else if(action==='view')this.onAction.get('KeyV')?.(e);
        else if(action==='reload')this.onAction.get('KeyR')?.(e);
        else if(action==='map')this.onAction.get('KeyM')?.(e);
        else if(action==='pack')this.onAction.get('KeyI')?.(e);
      };
      const up=e=>{
        e.preventDefault();e.stopPropagation();
        if(heldKey)this.virtualKeys.delete(heldKey);
        if(action==='aim')this.mouse.right=false;
      };
      button.addEventListener('pointerdown',down,{passive:false});
      button.addEventListener('pointerup',up,{passive:false});
      button.addEventListener('pointercancel',up,{passive:false});
      button.addEventListener('lostpointercapture',up,{passive:false});
    }
  }

  update(dt=0){
    const pads=typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads():[];
    const pad=Array.from(pads||[]).find(p=>p&&p.connected);
    const nextKeys=new Set();
    this.gamepadAim=false;this.gamepadFire=false;
    if(!pad){this.gamepadKeys.clear();this.previousButtons.clear();return;}
    const axis=(n)=>{const v=pad.axes[n]||0;return Math.abs(v)<.22?0:v};
    const lx=axis(0),ly=axis(1),rx=axis(2),ry=axis(3);
    if(ly<-.22)nextKeys.add('KeyW');if(ly>.22)nextKeys.add('KeyS');
    if(lx<-.22)nextKeys.add('KeyA');if(lx>.22)nextKeys.add('KeyD');
    const pressed=i=>!!pad.buttons[i]?.pressed||((pad.buttons[i]?.value||0)>.55);
    if(pressed(0))nextKeys.add('Space');       // A / Cross: jump
    if(pressed(1))nextKeys.add('ControlLeft'); // B / Circle: crouch
    if(pressed(10))nextKeys.add('ShiftLeft');  // left-stick click: sprint
    this.gamepadAim=pressed(5)||pressed(6);    // bumper or left trigger
    this.gamepadFire=pressed(7);               // right trigger
    const actions=[[2,'KeyE'],[3,'KeyR'],[4,'KeyV'],[8,'KeyM'],[9,'Escape'],[11,'KeyB']];
    const nowPressed=new Set();
    for(const [index,code] of actions){
      if(pressed(index)){nowPressed.add(index);if(!this.previousButtons.has(index))this.onAction.get(code)?.({type:'gamepad'});}
    }
    this.previousButtons=nowPressed;
    this.gamepadKeys=nextKeys;
    if((Math.abs(rx)+Math.abs(ry))>.08)this.pointer(rx*dt*430,ry*dt*340);
  }

  down(code){return this.keys.has(code)||this.virtualKeys.has(code)||this.gamepadKeys.has(code)}
  on(code,fn){this.onAction.set(code,fn)}
}
