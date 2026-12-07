'use strict';

const mayCartPartyPlaces=[
 [111,204],[143,202],[170,208],[351,216],[135,235],
 [122,255],[323,190],[383,227],[381,254],
];
const mayCartPartyLines=[
 'Patrick: „Zieht sich gut. Bloß bei jedem Loch hat die ganze Bierkiste mitgesungen.“',
 'Manu: „Wenn die Fahne beim nächsten Buckel noch hängt, bleibt sie ganzjährig drauf.“',
 'Idde: „Der Grill ist warm, der Asbach ist kalt. Jetzt fehlt nur einer, der zieht.“',
 'Kai: „Halt mal kurz. Ich hol uns noch zwei Urquell.“',
];
const mayCartPartyMotion=matchMedia('(prefers-reduced-motion: reduce)');
let mayCartParty=null,mayCartPartyFrame=0;

function startMayCartParty(){
 if(mayCartParty)return;
 const cart=mayCartState();
 mayCartParty={
   time:0,last:null,lineAt:5,lines:0,toastAt:-Infinity,now:[],
   guests:mayCartBuilders.map(([name,x,y,height],i)=>{
     const player=name===playerName();
     const [restX,restY]=mayCartPartyPlaces[i];
     return {name,x,y,height,restX,restY,index:i,player,
       drink:player?cart.toastDrink:cart.toastShots?.includes(name)?'asbach':'beer',
       cycle:-1,lastFetch:-1};
   }),
 };
 if(!mayCartParty.guests.some(guest=>guest.player)){
   mayCartParty.guests.push({name:playerName(),x:410,y:234,height:61,restX:414,restY:249,
     index:9,player:true,drink:cart.toastDrink,cycle:-1,lastFetch:-1});
 }
 mayCartCanvas.setAttribute('aria-label','Die Jungs laufen zum Bollerwagen, holen Bierflaschen oder zapfen Asbach und trinken zusammen.');
 mayCartPartyFrame=requestAnimationFrame(animateMayCartParty);
}
function stopMayCartParty(){
 cancelAnimationFrame(mayCartPartyFrame);
 mayCartPartyFrame=0;
 mayCartParty=null;
 mayCartCanvas.setAttribute('aria-label','Der Bollerwagen an der geschmückten Bushalle.');
}
function sayAtMayCart(line){
 mayCartText.textContent=line;
 if(mayCartParty)mayCartParty.lineAt=mayCartParty.time+6;
}
function cueMayCartSip(){
 if(!mayCartParty)return;
 mayCartParty.toastAt=mayCartParty.time;
 const player=mayCartParty.guests.find(guest=>guest.player);
 player.drink=mayCartState().toastDrink;
}
function mayCartRefill(guest,cycle){
 if(guest.lastFetch===cycle)return;
 guest.lastFetch=cycle;
 if(guest.drink!=='asbach')return;
 const cart=mayCartState();
 if(cart.asbachMl<mayCartShotMl){
   guest.drink='beer';
   return;
 }
 cart.asbachMl-=mayCartShotMl;
 playActionSound('./fass-zapfkopf.wav',.26);
 storeLedger();
 refreshMayCartControls();
}
function mayCartGuestPosition(guest,time,toastAt){
 const {x,y,height,restX,restY,index,name,player}=guest;
 const offset=index*.34;
 const arrival=smooth(Math.max(0,Math.min(1,(time-offset)/3.2)));
 const nearX=mix(x,restX,arrival),nearY=mix(y,restY,arrival);
 const step=arrival<1&&arrival>0;
 const roundDuration=19+(index%3)*1.5;
 const elapsed=Math.max(0,time-4-index*1.14);
 const cycle=Math.floor(elapsed/roundDuration),age=elapsed%roundDuration;
 const lift=(phase)=>smooth(Math.max(0,Math.min(1,phase/.5)))*smooth(Math.max(0,Math.min(1,(1.8-phase)/.5)));
 const toast=time-toastAt-(player?0:index*.16);
 if(player||time<4||age<10||mayCartPartyMotion.matches){
   const chat=mayCartPartyMotion.matches?0:Math.sin(time*.49+index);
   return {name,height,x:nearX+3*chat,y:nearY,drink:guest.drink,face:nearX<280?-1:1,
     raise:Math.max(lift(toast),player?0:lift(age-4.3)),walking:step};
 }
 // Approaches end next to a prop. The two sides never route through the wagon.
 if(guest.cycle!==cycle){
   guest.cycle=cycle;
   const tap=guest.drink==='asbach'&&mayCartState().asbachMl>=mayCartShotMl;
   if(!tap)guest.drink='beer';
   const pickup=tap?[335,251]:[208+index%3*13,176+index%2*5];
   const start=[restX,restY];
   const path=tap&&restX<190?[start,[166,254],[338,253],pickup]:
     !tap&&restX>310?[start,[357,170],pickup]:[start,pickup];
   guest.route=walkPlan(path,40);
   guest.atTap=tap;
 }
 const leaving=age>=15.8;
 const leg=leaving?1-smooth(Math.min(1,(age-15.8)/3)):smooth(Math.min(1,(age-10)/3.8));
 const [walkX,walkY]=along(guest.route,leg);
 const [nextX]=along(guest.route,leg+(leaving?-.018:.018));
 const walking=leg>0&&leg<1;
 const filling=age>=13.8&&age<14.7;
 if(age>=14.7)mayCartRefill(guest,cycle);
 return {name,height,x:walkX,y:walkY,
   drink:age>=14.7?guest.drink:null,face:filling&&guest.atTap?1:nextX>=walkX?-1:1,
   raise:leaving?lift(age-17.5):0,walking,atTap:filling&&guest.atTap};
}
function animateMayCartParty(now){
 const party=mayCartParty;
 if(!mayCartDialog.open||!party)return;
 party.time+=party.last===null?0:Math.min(.10,(now-party.last)/1000);
 party.last=now;
 if(party.time>=party.lineAt&&!mayCartPourTimer){
   sayAtMayCart(mayCartPartyLines[party.lines++%mayCartPartyLines.length]);
 }
 paintMayCart();
 mayCartPartyFrame=requestAnimationFrame(animateMayCartParty);
}
function drawMayCartPartyProp(p,drink){
 function pixels(color,x,y,w,h){p.fillStyle=color;p.fillRect(x,y,w,h);}
 if(drink==='beer'){
   pixels('#291e23',-3,-9,7,17);
   pixels('#291e23',-2,-12,5,4);
   pixels('#3f2825',-1,-18,3,7);
   pixels('#765034',-2,-9,2,14);
   pixels('#9e7148',-1,-15,1,6);
   pixels('#3f2826',2,-8,2,16);
   pixels('#e3cc99',-2,-2,6,6);
   pixels('#9e4b3b',-2,-2,6,1);
   pixels('#9e4b3b',-2,3,6,1);
   pixels('#704734',0,0,3,2);
   pixels('#4a2d28',-2,7,5,1);
   pixels('#a97b54',-1,-18,3,1);
 }else{
   pixels('#81746b',-4,-7,9,10);
   pixels('#efdfc3',-3,-7,7,1);
   pixels('#bfab91',-4,-6,1,8);
   pixels('#c5ad8b',4,-6,1,8);
   pixels('#754632',-3,-4,7,6);
   pixels('#ad7240',-3,-4,7,1);
   pixels('#daa96a',-2,-3,1,4);
   pixels('#e6d2b0',-3,2,7,1);
 }
}
function drawMayCartPartyGuest(p,guest,time){
 const {name,x,y,height,drink,raise,face,walking,atTap}=guest;
 const art=characterArt[name];
 if(!art?.naturalWidth)return;
 const w=art.naturalWidth,h=art.naturalHeight,scale=height/h;
 const bob=walking?Math.round(Math.abs(Math.sin(time*10+x*.04))*2):0;
 p.save();
 p.fillStyle='#211c285f';
 p.beginPath();
 p.ellipse(Math.round(x),Math.round(y),height*.15,3,0,0,Math.PI*2);
 p.fill();
 p.translate(Math.round(x),Math.round(y)-bob);
 p.scale(face*scale,scale);
 p.translate(-w/2,-h);
 if(!drink&&!atTap){
   p.drawImage(art,0,0);
   p.restore();
   return;
 }
 const rig=friendRig[name];
 const cut=rig?.cut??[[h*.23,w*.19],[h*.29,w*.27],[h*.38,w*.29],[h*.54,w*.27],[h*.64,w*.23]];
 const shoulder=rig?.shoulder??[w*.20,h*.269];
 const rest=rig?.rest??[w*.21,h*.58];
 const mouth=rig?.mouth??(name==='Kai'||name==='Raymundo'?[w*.55,h*.16]:profileLipPixels[name]??[w*.56,h*.15]);
 p.save();
 p.beginPath();
 p.moveTo(0,0);
 p.lineTo(0,cut[0][0]);
 for(const [cy,cx] of cut)p.lineTo(cx,cy);
 p.lineTo(0,cut.at(-1)[0]);
 p.lineTo(0,h);
 p.lineTo(w,h);
 p.lineTo(w,0);
 p.closePath();
 p.clip();
 p.drawImage(art,0,0);
 p.restore();
 const angle=raise*(drink==='beer'?1.27:.91);
 const rim=drink==='beer'?18:7;
 const target=atTap?[w*.19,h*.58]:
   [mix(rest[0],mouth[0]-Math.sin(angle)*rim,raise),mix(rest[1],mouth[1]+Math.cos(angle)*rim,raise)];
 const {elbow,hand}=fixedArmJoints(shoulder,target,h,1);
 const width=rig?.width??h*.069;
 const skin=rig?.skin??['#815039','#bb835f','#dfab83'];
 paintFriendArmContour(shoulder,elbow,hand,width,skin,p);
 const sleeve=rig?.sleeveColors??seatedSleeves[name];
 if(sleeve&&name!=='Hogan'){
   const long=['Manu','Idde','Holger','Michael','Kai'].includes(name);
   const end=long?elbow.map((v,i)=>mix(v,hand[i],.7)):shoulder.map((v,i)=>mix(v,elbow[i],.64));
   paintFriendArmContour(shoulder,long?elbow:shoulder.map((v,i)=>mix(v,end[i],.5)),end,width+1,
     [sleeve[0],sleeve[1],sleeve[2]??sleeve[1]],p);
 }
 p.save();
 p.translate(...hand);
 p.rotate(angle);
 drawMayCartPartyProp(p,drink??'asbach');
 p.restore();
 p.fillStyle=skin[0];
 p.fillRect(Math.round(hand[0]-2),Math.round(hand[1]-1),5,4);
 p.fillStyle=skin[2];
 p.fillRect(Math.round(hand[0]-1),Math.round(hand[1]-1),3,2);
 p.restore();
}
function paintMayCartParty(p,foreground){
 const party=mayCartParty;
 if(!foreground){
   party.now=party.guests.map(guest=>mayCartGuestPosition(guest,party.time,party.toastAt)).sort((a,b)=>a.y-b.y);
 }
 for(const guest of party.now){
   if((guest.y>=241)===foreground)drawMayCartPartyGuest(p,guest,party.time);
 }
}
