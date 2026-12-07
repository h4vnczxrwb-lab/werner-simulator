'use strict';

const gumDialog=document.querySelector('#gum-machine');
const gumCanvas=document.querySelector('#gum-machine-art');
const gumPaint=gumCanvas.getContext('2d');
const gumStatus=document.querySelector('#gum-machine-status');
const gumChoices=document.querySelector('#gum-machine-choices');
const gumTake=document.querySelector('#gum-machine-take');
const gumCost=10;
const gumTypes=[
 {label:'Bunt',colors:['#de9d32','#78a24f','#e97439','#569bc2','#cb635c'],taste:'Fruchtmix. Erst Zitrone, dann Orange, zum Schluss ein bisschen Himbeere.'},
 {label:'Weiß',colors:['#e8dbc1','#ffedcf','#ead5ac'],taste:'Vanille mit Knallzucker. Beim Draufbeißen knistert’s bis in die Ohren!'},
 {label:'Rot',colors:['#b13535','#d84e43','#d5293c'],taste:'Süßkirsche mit einem Hauch Zimt. Erst süß, dann wird’s warm.'},
];
let gumSale=null,gumFrame=0;

function canLookFromWerner(){
 return state.room==='street'&&!playerAsleep()&&!mustUseWc()&&!eveningScenes.homeward;
}
function lookUpWernerHill(){
 if(!canLookFromWerner())return;
 openQuestItemDetail('rathausstrasse-buckel.webp','Der steile Buckel',
   'Das ist der steilste Buckel auf der Welt. Da wünscht man sich sofort einen Treppenlift bis nach Hause.',null,'',null,null,'buckel');
}
function lookAcrossFromWerner(){
 if(!canLookFromWerner())return;
 openQuestItemDetail('rathausstrasse-gegenueber.webp','Gegenüber vom Werner',
   'Am Geländer hängt der Kaugummiautomat.', ['Zum Kaugummiautomaten',openGumMachine],'',null,
   canVisitVillagePlaces()?['↗ Kirchstraße',()=>openVillageRoute(churchStreetRoute)]:null,'across');
}
function wernerStreetViewActions(){
 return canLookFromWerner()?[
   ['Den steilen Buckel links hochschauen',lookUpWernerHill],
   ['Gegenüber zum Kaugummiautomaten schauen',lookAcrossFromWerner],
   ['Kaugummi ziehen · 10 Pf',openGumMachine],
   ...(canVisitVillagePlaces(villagePlaces.bushalle)?
     [['Am Kaugummiautomaten vorbei zur Bushalle',goToBushalle]]:[]),
 ]:[];
}
function openGumMachine(){
 if(!canLookFromWerner()||gumDialog.open)return;
 gumSale=null;
 gumStatus.textContent='Such dir eine Sorte aus. Jede Kugel kostet 10 Pfennig.';
 updateGumButtons();
 drawGumMachine();
 gumDialog.showModal();
 discoverDetail('Kaugummiautomat');
}
function updateGumButtons(){
 for(const button of gumChoices.querySelectorAll('button'))button.disabled=Boolean(gumSale);
 gumTake.hidden=!gumSale?.ready;
}
function selectGum(index){
 if(!gumDialog.open||!canLookFromWerner()||gumSale)return;
 if(cashAvailable()<gumCost){
   gumStatus.textContent='Mir fehlen die 10 Pfennig.';
   return;
 }
 const colors=gumTypes[index].colors;
 gumSale={index,color:colors[Math.floor(Math.random()*colors.length)],start:performance.now(),ready:false};
 gumStatus.textContent='Die Münze fällt, der Drehgriff rattert …';
 updateGumButtons();
 gumFrame=requestAnimationFrame(animateGumMachine);
}
function animateGumMachine(now){
 if(!gumDialog.open||!gumSale)return;
 const elapsed=now-gumSale.start;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(elapsed>=1250||reduced){
   gumSale.ready=true;
   gumStatus.textContent='Klack! Die Kugel liegt im Ausgabefach.';
   updateGumButtons();
 }
 drawGumMachine(gumSale.ready?1250:elapsed);
 gumFrame=gumSale.ready?0:requestAnimationFrame(animateGumMachine);
}
function takeGum(){
 if(!gumDialog.open||!gumSale?.ready)return;
 const {index}=gumSale;
 gumSale=null;
 updateGumButtons();
 drawGumMachine();
 if(cashAvailable()<gumCost){
   gumStatus.textContent='Mir fehlen die 10 Pfennig.';
   return;
 }
 changeCash(-gumCost);
 storeLedger();
 gumStatus.textContent=gumTypes[index].taste;
 if(gumTypes[index].label==='Weiß')playRoomSound('./blick-knistern.wav',0,.46);
}
function gumBox(x,y,w,h,color){
 gumPaint.fillStyle=color;
 gumPaint.fillRect(Math.round(x),Math.round(y),w,h);
}
function gumBall(x,y,color,r=4){
 x=Math.round(x);y=Math.round(y);
 gumBox(x-r,y-r+2,r*2+1,r*2-3,'#261b24');
 gumBox(x-r+2,y-r,r*2-3,r*2+1,'#261b24');
 gumBox(x-r+1,y-r+2,r*2-1,r*2-4,color);
 gumBox(x-r+2,y-r+1,r*2-3,r*2-3,color);
 gumBox(x-1,y-r+2,2,1,'#fff0d6');
}
function drawGumMachine(elapsed=0){
 gumBox(0,0,320,220,'#655763');
 for(let y=2;y<220;y+=19){
   gumBox(0,y,320,1,'#524853');
   for(let x=y%2?7:26;x<320;x+=47)gumBox(x,y,1,18,'#594e59');
 }
 gumBox(18,19,288,191,'#45323c');
 gumBox(12,13,284,190,'#421e27');
 gumBox(15,9,284,190,'#972e35');
 gumBox(17,9,280,4,'#c8564d');
 if(villageSeason()==='Winter'){
   for(const [x,y,w,h] of [[15,8,284,3],[20,7,92,2],[118,6,74,3],[197,7,96,2],[19,10,14,2],[272,10,19,1]]){
     gumBox(x,y,w,h,y<9?'#dce7ed':'#a0b7c8');
   }
 }
 gumBox(26,21,261,165,'#54262d');
 gumBox(29,23,255,158,'#cbb195');
 gumBox(30,24,253,154,'#e1cbb0');
 gumBox(31,26,251,2,'#f1dbbb');
 for(const [index,type] of gumTypes.entries()){
   const x=42+index*81,y=43;
   const active=gumSale?.index===index;
   gumBox(x-2,y-2,72,74,'#9b795e');
   gumBox(x,y,68,70,'#302833');
   gumPaint.save();
   gumPaint.beginPath();
   gumPaint.rect(x+1,y+1,66,67);
   gumPaint.clip();
   for(let row=0;row<7;row++)for(let col=0;col<7;col++){
     const n=(col*13+row*19+index*7)%17;
     gumBall(x+5+col*10+(row%2)*4+(n%3)-1,y+18+row*8+(n%4),type.colors[n%type.colors.length],5);
   }
   gumPaint.globalAlpha=.27;
   gumBox(x+4,y+2,2,66,'#c3d6e5');
   gumBox(x+8,y+5,1,37,'#e9edf0');
   gumBox(x+63,y+3,2,65,'#c3d6e5');
   gumPaint.restore();
   gumBox(x,y+64,68,5,'#873238');
   gumBox(x+11,116,46,26,'#6c686c');
   gumBox(x+11,116,46,2,'#c5b7a5');
   gumBox(x+21,120,26,3,'#29222b');
   const turn=active?Math.min(1,Math.max(0,(elapsed-300)/425)):0;
   gumPaint.save();
   gumPaint.translate(x+34,134);
   gumPaint.rotate(turn*Math.PI*2);
   gumBox(-11,-3,23,7,'#2d242e');
   gumBox(-10,-3,20,2,'#56464b');
   gumPaint.restore();
   gumBox(x+12,148,44,23,'#713238');
   gumBox(x+15,150,38,19,'#211d26');
   const flap=active&&elapsed>=710&&elapsed<1130?5:12;
   gumBox(x+15,150,38,flap,'#a69b90');
   gumBox(x+16,150,36,2,'#e3cfb2');
   if(active&&elapsed<300){
     const coinY=94+Math.min(1,elapsed/260)*26;
     gumBall(x+34,coinY,'#d7ad56',5);
   }
   if(active&&elapsed>=735){
     const drop=Math.min(1,(elapsed-735)/340);
     const ballY=143+24*drop*drop;
     const ballX=x+34+Math.sin(drop*Math.PI)*5;
     gumBall(ballX,ballY,gumSale.color,5);
     gumBox(x+13,170,41,2,'#a79c8f');
   }
   gumPaint.fillStyle='#563a32';
   gumPaint.font='bold 9px monospace';
   gumPaint.textAlign='center';
   gumPaint.fillText('10 PF',x+34,37);
 }
 gumBox(151,187,12,5,'#5e3b32');
 gumBox(155,186,4,5,'#d4aa69');
}
gumTypes.forEach(({label},index)=>addButton(gumChoices,label+' · 10 Pf',()=>selectGum(index)));
gumTake.addEventListener('click',takeGum);
gumDialog.addEventListener('close',()=>{
 cancelAnimationFrame(gumFrame);
 gumFrame=0;
 gumSale=null;
});
