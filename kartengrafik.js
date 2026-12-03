'use strict';

const cardPrintArt=new Image();
cardPrintArt.src='./ronnys-kartenspiel.png';
const cardPrintLoaded=()=>cardPrintArt.complete&&cardPrintArt.naturalWidth;
const cardTablePanel=document.querySelector('#card-table-game');
const cardTableView=document.querySelector('#card-table-view');
const cardTableCtx=cardTableView.getContext('2d');
const cardTableHeading=document.querySelector('#card-table-heading');
const cardTableStatus=document.querySelector('#card-table-status');
const cardTableActions=document.querySelector('#card-table-actions');
let cardTablePreview=null;

function cardRect(c,x,y,w,h,color){
 c.fillStyle=color;
 c.fillRect(x,y,w,h);
}

function paintCardBack(c,x,y,w,h){
 cardRect(c,x,y,w,h,'#4e2f2c');
 cardRect(c,x+1,y+1,w-2,h-2,'#e1c49b');
 cardRect(c,x+3,y+3,w-6,h-6,'#a04e44');
 if(!cardPrintLoaded())return;
 c.imageSmoothingEnabled=false;
 for(let row=0;row<3;row++){
   for(let col=0;col<2;col++){
     c.drawImage(cardPrintArt,165,54,10,17,x+3+col*(w-6)/2,y+3+row*(h-6)/3,(w-6)/2,(h-6)/3);
   }
 }
}

function paintCardFace(c,card,x,y,w,h){
 if(!card){paintCardBack(c,x,y,w,h);return;}
 const ink=['♥','♦'].includes(card.suit)?'#9e352b':'#242326';
 const rank={Bube:'B',Dame:'D',König:'K',Ass:'A'}[card.rank]??card.rank;
 const size=Math.round(w*.25);
 cardRect(c,x,y,w,h,'#574033');
 cardRect(c,x+1,y+1,w-2,h-2,'#f1deb3');
 cardRect(c,x+3,y+3,w-6,h-6,'#d7bd93');
 cardRect(c,x+4,y+4,w-8,h-8,'#eedab0');
 c.fillStyle=ink;
 c.textAlign='left';
 c.font='bold '+size+'px serif';
 c.fillText(rank,x+5,y+size+2);
 c.fillText(card.suit,x+5,y+size*2);
 c.save();
 c.translate(x+w,y+h);
 c.rotate(Math.PI);
 c.fillText(rank,5,size+2);
 c.fillText(card.suit,5,size*2);
 c.restore();
 const number=Number(card.rank);
 if(card.rank==='König'&&cardPrintLoaded()){
   c.imageSmoothingEnabled=false;
   c.drawImage(cardPrintArt,81,24,31,53,x+w*.31,y+h*.18,w*.49,h*.64);
 }else if(Number.isFinite(number)){
   const inner=number%2;
   c.textAlign='center';
   c.font='bold '+Math.round(w*.24)+'px serif';
   for(let i=0;i<number-inner;i++){
     c.fillText(card.suit,x+w*(i%2?.68:.34),y+h*(.24+.56*Math.floor(i/2)/Math.max(1,(number-inner)/2-1)));
   }
   if(inner)c.fillText(card.suit,x+w*.5,y+h*.53);
 }else{
   c.textAlign='center';
   c.font='bold '+Math.round(w*.48)+'px serif';
   c.fillText(rank,x+w*.5,y+h*.52);
   c.font='bold '+Math.round(w*.38)+'px serif';
   c.fillText(card.suit,x+w*.5,y+h*.75);
 }
}

// Zuerst die Papierkanten, dann genau eine sichtbare Kartenoberseite.
function paintCardStack(c,x,y,w,count,{depth=1.25,lip=12,slip=0}={}){
 if(!count)return;
 for(let i=count-1;i>=0;i--){
   const left=x-w/2+(i===0?slip:0);
   cardRect(c,left,y+i*depth,w,depth,i%2?'#aa805a':'#e5cda9');
   cardRect(c,left,y+i*depth,w*.08,depth,'#856349');
 }
 if(slip&&count>1)paintStackSurface(c,x,y+depth,w,lip);
 paintStackSurface(c,x+slip,y,w,lip);
}
function paintStackSurface(c,x,y,w,lip){
 c.save();
 c.translate(x-w/2,y-lip);
 c.scale(1,lip/(w*1.4));
 paintCardBack(c,0,0,w,w*1.4);
 c.restore();
}
function paintCardFlight(c,card,x,y,w,spin,face=false){
 const exposed=Math.cos(spin);
 c.save();
 c.translate(x,y);
 c.rotate(spin*.30);
 c.scale(Math.max(.12,Math.abs(exposed)),1);
 const negative=exposed<0;
 if(negative!==face)paintCardFace(c,card,-w/2,-w*.7,w,w*1.4);
 else paintCardBack(c,-w/2,-w*.7,w,w*1.4);
 c.restore();
}
function showCardTable(game,words,choices,reveal=false){
 setActionMenu([]);
 cardTablePreview={game,reveal};
 cardTablePanel.hidden=false;
 cardTableHeading.textContent=game.mode;
 cardTableStatus.textContent=words;
 cardTableActions.replaceChildren();
 for(const [label,action] of choices)addButton(cardTableActions,label,action);
 paintCardTable();
}
function closeCardTable(){
 cardTablePreview=null;
 cardTablePanel.hidden=true;
}
function paintCardTable(){
 if(!cardTablePreview)return;
 const {game,reveal}=cardTablePreview;
 if(!readyAt(game.at)||state.seat!==game.at){closeCardTable();return;}
 const c=cardTableCtx;
 cardRect(c,0,0,400,255,'#2a222b');
 cardRect(c,0,35,400,220,'#5e3b2e');
 cardRect(c,8,42,384,205,'#80543d');
 for(let y=48;y<248;y+=17)cardRect(c,8,y,384,1,'#986447');
 const print=(s,x,y)=>{c.fillStyle='#ffe2b2';c.textAlign='center';c.font='bold 12px monospace';c.fillText(s,x,y);};
 const enemies=game.players.slice(1);
 enemies.forEach(({name,hand},index)=>{
   const center=(index+1)*400/(enemies.length+1);
   const step=Math.min(27,70/Math.max(1,hand.length-1));
   print(name,center,27);
   hand.forEach((card,i)=>(reveal?paintCardFace:paintHiddenTableCard)(c,card,
     center-17+(i-(hand.length-1)/2)*step,43,34,48));
 });
 paintCardStack(c,200,125,48,game.pack.length,{depth:.53,lip:15});
 print(game.pack.length+' im Stapel',200,154);
 const own=game.players[0].hand;
 const stride=Math.min(58,288/Math.max(1,own.length-1));
 own.forEach((card,i)=>paintCardFace(c,card,177+(i-(own.length-1)/2)*stride,167,46,65));
 if(!own.length)print('Zieh eine Karte vom Stapel',200,209);
}
function paintHiddenTableCard(c,_card,x,y,w,h){paintCardBack(c,x,y,w,h);}

document.querySelector('#card-table-leave').addEventListener('click',()=>{
 const at=cardTablePreview?.game.at;
 closeCardTable();
 if(at&&readyAt(at))tableVisit(at);
});
