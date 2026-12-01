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
function paintVendingGame(t){
 if(!vendingGame)return;
 if(!readyAt('foe')){closeVendingGame();return;}
 const c=vendingCtx,game=vendingGame;
 const bump=game.phase==='jam'?Math.sin((t-game.changed)*45)*Math.max(0,1-(t-game.changed)*4)*3:0;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
 rect(0,0,360,365,'#302329');
 for(let x=0;x<360;x+=45){
   rect(x,0,39,365,x%2?'#74503d':'#81573f');
   rect(x+4,0,3,365,'#936849');
   rect(x+33,0,3,365,'#634237');
 }
 rect(77,19,218,331,'#35272c');
 rect(70,15,217,328,'#67533f');
 rect(68,14,215,324,'#d7bb85');
 rect(73,19,206,315,'#ead4a0');
 rect(73,19,204,4,'#f6e1ae');
 rect(84,37,181,2,'#aa865e');
 rect(88,55,140,174,'#55483e');
 rect(93,60,130,163,'#393936');
 c.fillStyle='#d8bf91';c.font='italic bold 18px Georgia';c.textAlign='center';c.fillText('Zigaretten',159,93);
 for(const [i,brand] of vendingBrands.entries()){
   const x=96+i*25;
   rect(x,104,22,111,'#62584a');
   rect(x+1,156,20,49,brand.pack);
   rect(x+1,157,20,7,brand.detail);
   c.textAlign='center';c.fillStyle='#392c2a';
   for(const [j,word] of brand.label.entries()){
     c.font='bold '+(word.length>7?'4.6':'6')+'px Georgia';
     c.fillText(word,x+11,175+j*9,19);
   }
   if(i===game.brand)rect(x+1,208,20,3,'#efd692');
 }
 rect(240,110,25,54,'#a08f80');
 rect(243,113,19,44,'#bbb4a3');
 rect(249,120,7,29,'#54434a');
 rect(250,122,3,25,'#27232d');
 rect(239,194,25,25,'#a09589');
 rect(244,199,15,16,'#c4beb0');rect(248,203,6,8,'#66605d');
 rect(83,243,159,49,'#53443c');
 const open=['jam','take'].includes(game.phase);
 rect(88,248+bump,149,open?16:38,'#bdb0a0');
 rect(88,248+bump,149,5,'#e4d9c4');
 rect(87,286,150,4,'#69615b');
 if(open){
   rect(135,269+bump,35,14,vendingBrands[game.brand].pack);
   rect(140,270+bump,22,3,vendingBrands[game.brand].detail);
 }
 rect(240,294,23,26,'#928e87');rect(246,300,10,13,'#584f50');
 if(game.phase==='coin'){
   const [x,y]=game.hand??[226+game.moves*4,143];
   c.fillStyle='#806344';c.beginPath();c.ellipse(x,y,10,11,0,0,Math.PI*2);c.fill();
   c.fillStyle='#d8b867';c.beginPath();c.ellipse(x-1,y-1,8,9,0,0,Math.PI*2);c.fill();
 }
}
function vendingPoint(event){
 const {left,top,width,height}=vendingView.getBoundingClientRect();
 return [(event.clientX-left)*vendingView.width/width,(event.clientY-top)*vendingView.height/height];
}
vendingView.addEventListener('pointerdown',event=>{
 const game=vendingGame;
 if(!game||!event.isPrimary)return;
 const [x,y]=vendingPoint(event);
 if(hitRegion([240,294,24,27],x,y)){inspectCoinReturn();return;}
 if(game.phase==='coin'&&x>=96&&x<221&&y>=151&&y<=210){
   vendingBrand.selectedIndex=Math.floor((x-96)/25);
   game.brand=vendingBrand.selectedIndex;
   return;
 }
 const outlet=x>=82&&x<=242&&y>=230&&y<=307;
 if(game.phase==='take'&&outlet){progressVending(performance.now()/1000);return;}
 if(!(game.phase==='coin'&&x>=223&&x<=282&&y>=98&&y<=173||game.phase==='jam'&&outlet))return;
 game.stroke={x,y,direction:0};
 game.hand=[x,y];
 vendingView.setPointerCapture(event.pointerId);
});
vendingView.addEventListener('pointermove',event=>{
 const game=vendingGame;
 if(!game?.stroke||!event.isPrimary)return;
 const [x,y]=vendingPoint(event);
 const delta=y-game.stroke.y;
 if(game.phase==='coin')game.hand=[Math.max(224,Math.min(281,x)),Math.max(100,Math.min(173,y))];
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
