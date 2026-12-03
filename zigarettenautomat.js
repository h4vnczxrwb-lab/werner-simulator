'use strict';

const vendingPanel=document.querySelector('#vending-game');
const vendingView=document.querySelector('#vending-view');
const vendingCtx=vendingView.getContext('2d');
const vendingStatus=document.querySelector('#vending-status');
const vendingProgress=document.querySelector('#vending-progress');
const vendingMove=document.querySelector('#vending-move');
const vendingBrand=document.querySelector('#vending-brand');
const vendingBrands=[
 {name:'Marlboro',label:['Marlboro'],pack:'#eee1c7',detail:'#b1413d'},
 {name:'Ernte 23',label:['Ernte','23'],pack:'#dfaa4e',detail:'#7a482b'},
 {name:'Reval ohne Filter',label:['REVAL','ohne Filter'],pack:'#e3debd',detail:'#46645a'},
 {name:'Lucky Strike',label:['LUCKY','STRIKE'],pack:'#e9dfb9',detail:'#b14d3c'},
 {name:'Camel',label:['CAMEL'],pack:'#d9ba83',detail:'#785138'},
];
let vendingGame=null;
let vendingPurchases=0;

function closeVendingGame(){
 vendingGame=null;
 vendingPanel.hidden=true;
}
function resetVendingGame(){
 closeVendingGame();
 vendingPurchases=0;
}
function openVendingGame(){
 if(!readyAt('foe')||vendingGame)return;
 if(cashAvailable()<400){
   speak(playerName(),'Dafür habe ich gerade nicht genug Bargeld.',[['Zurück',vending]]);
   return;
 }
 vendingGame={phase:'coin',moves:0,changed:performance.now()/1000,stroke:null,hand:null,brand:vendingBrand.selectedIndex>=0?vendingBrand.selectedIndex:0};
 vendingPanel.hidden=false;
 updateVendingGame();
 vendingMove.focus?.();
}
function updateVendingGame(){
 const {phase,moves}=vendingGame;
 vendingProgress.hidden=phase==='take'||phase==='done';
 vendingProgress.value=moves;
 vendingBrand.disabled=phase!=='coin';
 const options={
   coin:['Reib die Münze am Blech beim Schlitz hin und her.','Münze reiben'],
   jam:['Die Münze ist drin, aber die Schachtel klemmt. Rüttel unten an der Klappe.','An der Klappe rütteln'],
   take:['Die Schachtel liegt im Fach.','Schachtel rausnehmen'],
   done:[vendingBrands[vendingGame.brand].name+' · 4 DM','Noch eine kaufen'],
 };
 [vendingStatus.textContent,vendingMove.textContent]=options[phase];
}
function progressVending(t){
 if(!vendingGame||!readyAt('foe'))return;
 const game=vendingGame;
 if(game.phase==='done'){
   closeVendingGame();
   openVendingGame();
   return;
 }
 if(game.phase==='take'){
   if(cashAvailable()<400){
     closeVendingGame();
     speak(playerName(),'Dafür habe ich gerade nicht genug Bargeld.',[['Zurück',vending]]);
     return;
   }
   changeCash(-400,'foe');
   ledger.cigarettes+=20;
   vendingPurchases++;
   game.phase='done';
   storeLedger();
   speak(playerName(),'Eine Schachtel '+vendingBrands[game.brand].name+'. Jetzt habe ich '+ledger.cigarettes+' Zigaretten.',[['Automat ansehen',vending]]);
 }else{
   game.moves++;
   if(game.moves>=4){
     game.phase=game.phase==='coin'&&vendingPurchases%3===0?'jam':'take';
     game.moves=0;
     game.stroke=null;
     game.hand=null;
   }
 }
 game.changed=t;
 updateVendingGame();
}
const vendingCabinet=[50,5,260,354];
const vendingGlass=[84,63,160,159];
const vendingRows={left:88,top:114,width:150,packY:154,packHeight:51};
const vendingSlot=[245,100,54,76];
const vendingReturnFront=[260,285,32,63];
const vendingOutlet=[71,262,186,47];
const vendingRecess=[76,269,175,30];
const vendingArt=new Image();
vendingArt.src='./zigarettenautomat-pixel.png';
let vendingRoomFront=null;

function drawVendingPack(c,x,y,width,height,brand){
 c.save();
 c.translate(x,y);
 c.scale(width/28,height/48);
 c.fillStyle='#322020';
 c.fillRect(1,2,27,46);
 c.fillStyle=brand.pack;
 c.fillRect(0,0,26,46);
 c.fillStyle='#ffffff4f';
 c.fillRect(0,0,26,3);
 c.fillStyle='#321e2d29';
 c.fillRect(23,3,3,43);
 c.fillStyle=brand.detail;
 switch(brand.name){
   case 'Marlboro':
     c.beginPath();c.moveTo(0,3);c.lineTo(26,3);c.lineTo(26,16);c.lineTo(13,11);c.lineTo(0,16);c.closePath();c.fill();
     break;
   case 'Lucky Strike':
     c.beginPath();c.ellipse(13,23,11,10,0,0,Math.PI*2);c.fill();
     break;
   case 'Camel':
     c.beginPath();c.moveTo(6,30);c.quadraticCurveTo(10,23,13,28);c.quadraticCurveTo(15,27,17,31);
     c.lineTo(20,25);c.lineTo(22,25);c.lineTo(19,35);c.lineTo(8,35);c.closePath();c.fill();
     break;
   default:
     c.fillRect(2,7,22,6);
     c.fillRect(2,34,22,2);
 }
 c.textAlign='center';
 c.textBaseline='middle';
 c.fillStyle=brand.name==='Lucky Strike'?'#ffebc1':'#372a24';
 const firstY=brand.name==='Camel'?17:brand.name==='Lucky Strike'?20:24;
 for(const [index,word] of brand.label.entries()){
   c.font='bold '+(word.length>7?'5.8':'7')+'px Georgia';
   c.fillText(word,13,firstY+index*8,24);
 }
 c.restore();
}

function drawVendingFront(c,game,t){
 if(vendingArt.naturalWidth){
   c.imageSmoothingEnabled=false;
   c.drawImage(vendingArt,...vendingCabinet);
 }else{
   c.fillStyle='#dcc397';
   c.fillRect(...vendingCabinet);
   c.fillStyle='#282425';
   c.fillRect(...vendingGlass);
   c.fillRect(...vendingOutlet);
   c.fillStyle='#998f7f';
   c.fillRect(263,109,24,49);
   c.fillRect(264,291,26,49);
 }
 const [gx,gy,gw,gh]=vendingGlass;
 const {left,top,width,packY,packHeight}=vendingRows;
 const pitch=width/vendingBrands.length;
 c.save();
 c.beginPath();c.roundRect(gx,gy,gw,gh,5);c.clip();
 const glass=c.createLinearGradient(0,gy,0,gy+gh);
 glass.addColorStop(0,'#38352c');
 glass.addColorStop(1,'#231d20');
 c.fillStyle=glass;
 c.fillRect(gx,gy,gw,gh);
 c.fillStyle='#d9b685';
 c.font='italic bold 16px Georgia';
 c.textAlign='center';
 c.textBaseline='alphabetic';
 c.fillText('Zigaretten',gx+gw/2,gy+29);
 c.font='7px sans-serif';
 c.fillText('4 DM',gx+gw/2,gy+41);
 for(const [index,brand] of vendingBrands.entries()){
   const x=left+index*pitch;
   const channel=c.createLinearGradient(x,0,x+pitch,0);
   channel.addColorStop(0,'#a2967f');
   channel.addColorStop(.15,'#62594b');
   channel.addColorStop(1,'#382f2a');
   c.fillStyle=channel;
   c.fillRect(x,top,pitch-1,102);
   drawVendingPack(c,x+3,packY-14,pitch-6,packHeight,brand);
   drawVendingPack(c,x+2,packY,pitch-4,packHeight,brand);
   c.fillStyle=game?.brand===index?'#f7d894':'#817768';
   c.fillRect(x+4,209,pitch-8,3);
 }
 c.fillStyle='#fff0c517';
 c.beginPath();c.moveTo(gx+4,gy);c.lineTo(gx+43,gy);c.lineTo(gx+10,gy+gh);c.lineTo(gx,gy+gh);c.closePath();c.fill();
 c.restore();

 const [ox,oy,ow,oh]=vendingRecess;
 const elapsed=game?t-game.changed:0;
 const jam=game?.phase==='jam';
 const take=game?.phase==='take';
 const flap=take?8:jam?15:oh;
 const bump=jam?Math.sin(elapsed*44)*Math.max(0,1-elapsed*5)*3:0;
 c.save();
 c.beginPath();c.rect(ox,oy,ow,oh);c.clip();
 if(take){
   const drop=smooth(elapsed/.28);
   drawVendingPack(c,ox+ow/2-23,oy-28+31*drop,46,26,vendingBrands[game.brand]);
 }
 const metal=c.createLinearGradient(0,oy,0,oy+flap);
 metal.addColorStop(0,'#e1c39f');
 metal.addColorStop(.23,'#c4bcb0');
 metal.addColorStop(.69,'#958b80');
 metal.addColorStop(1,'#635a59');
 c.fillStyle=metal;
 c.fillRect(ox,oy+bump,ow,flap);
 for(let i=1;i<5;i++){
   c.fillStyle='#5e565573';c.fillRect(ox+i*ow/5,oy+2+bump,1,flap-3);
 }
 c.restore();

 if(game?.phase==='coin'){
   const [x,y]=game.hand??[247+game.moves*4,136];
   const coin=c.createRadialGradient(x-3,y-3,1,x,y,10);
   coin.addColorStop(0,'#fff0ad');
   coin.addColorStop(1,'#987045');
   c.fillStyle=coin;
   c.strokeStyle='#6d4a3a';
   c.lineWidth=1.5;
   c.beginPath();c.ellipse(x,y,9,10,0,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle='#f9de8d88';
   c.beginPath();c.ellipse(x,y,6,7,0,0,Math.PI*2);c.stroke();
 }
}

function paintVendingGame(t){
 if(!vendingGame)return;
 if(!readyAt('foe')){closeVendingGame();return;}
 const c=vendingCtx;
 c.fillStyle='#302329';
 c.fillRect(0,0,360,365);
 for(let x=0;x<360;x+=45){
   const board=c.createLinearGradient(x,0,x+40,0);
   board.addColorStop(0,'#553c33');
   board.addColorStop(.21,'#856044');
   board.addColorStop(1,'#614234');
   c.fillStyle=board;
   c.fillRect(x,0,39,365);
   c.fillStyle='#b784532b';
   c.fillRect(x+13,0,1,365);
 }
 drawVendingFront(c,vendingGame,t);
}

function drawVending(){
 if(!vendingArt.naturalWidth){
   box(205,273,24,29,'#c9ac78');
   box(208,278,15,12,'#514239');
   return;
 }
 if(!vendingRoomFront){
   vendingRoomFront=document.createElement('canvas');
   vendingRoomFront.width=360;
   vendingRoomFront.height=365;
   drawVendingFront(vendingRoomFront.getContext('2d'),null,0);
 }
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(vendingRoomFront,...vendingCabinet,205,272,25,30);
 ctx.restore();
}

function vendingPoint(event){
 const {left,top,width,height}=vendingView.getBoundingClientRect();
 return [(event.clientX-left)*vendingView.width/width,(event.clientY-top)*vendingView.height/height];
}
vendingView.addEventListener('pointerdown',event=>{
 const game=vendingGame;
 if(!game||!event.isPrimary)return;
 const [x,y]=vendingPoint(event);
 if(hitRegion(vendingReturnFront,x,y)){inspectCoinReturn();return;}
 const {left,width,packY,packHeight}=vendingRows;
 if(game.phase==='coin'&&hitRegion([left,packY,width,packHeight+8],x,y)){
   vendingBrand.selectedIndex=Math.floor((x-left)/(width/vendingBrands.length));
   game.brand=vendingBrand.selectedIndex;
   return;
 }
 const outlet=hitRegion(vendingOutlet,x,y);
 if(game.phase==='take'&&outlet){progressVending(performance.now()/1000);return;}
 if(!(game.phase==='coin'&&hitRegion(vendingSlot,x,y)||game.phase==='jam'&&outlet))return;
 game.stroke={x,y,direction:0};
 game.hand=[x,y];
 vendingView.setPointerCapture(event.pointerId);
});
vendingView.addEventListener('pointermove',event=>{
 const game=vendingGame;
 if(!game?.stroke||!event.isPrimary)return;
 const [x,y]=vendingPoint(event);
 const delta=y-game.stroke.y;
 if(game.phase==='coin'){
   const [sx,sy,sw,sh]=vendingSlot;
   game.hand=[sx+limit((x-sx)/sw)*sw,sy+limit((y-sy)/sh)*sh];
 }
 if(Math.abs(delta)<9)return;
 game.stroke.y=y;
 const direction=Math.sign(delta);
 if(direction===game.stroke.direction)return;
 game.stroke.direction=direction;
 progressVending(performance.now()/1000);
});
function releaseVending(){
 if(!vendingGame)return;
 vendingGame.stroke=null;
 vendingGame.hand=null;
}
vendingView.addEventListener('pointerup',releaseVending);
vendingView.addEventListener('pointercancel',releaseVending);
vendingBrand.addEventListener('change',()=>{
 if(vendingGame?.phase==='coin')vendingGame.brand=vendingBrand.selectedIndex;
});
vendingMove.addEventListener('click',()=>progressVending(performance.now()/1000));
document.querySelector('#vending-close').addEventListener('click',()=>{closeVendingGame();vending();});
