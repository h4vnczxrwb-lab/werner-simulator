'use strict';

const condomPrice=200;

function checkedCondomPack(saved,day){
 return saved?.day===day?{day,holger:saved.holger===true,corner:saved.corner===true}:null;
}
function atCondomMachine(){
 return state.room==='basement'&&state.node==='condoms'&&!state.trail.length&&!state.freeTarget&&
   !state.freePosition&&!playerAsleep()&&!mustUseWc();
}
function condomMachineActions(){
 return atCondomMachine()?[['Eine Packung ziehen · '+mark(condomPrice),buyCondomPack]]:[];
}
function inspectCondomMachine(){
 if(!atCondomMachine())return;
 speak(playerName(),'Ein Kondomautomat. Zwei Mark für eine Packung.',condomMachineActions);
 actionsMenu.open=true;
}
function buyCondomPack(){
 if(!atCondomMachine())return;
 if(cashAvailable()<condomPrice){
   speak(playerName(),'Mir fehlen die zwei Mark für den Automaten.',condomMachineActions);
   return;
 }
 if(ledger.condomPack?.day!==ledger.day)ledger.condomPack={day:ledger.day,holger:false,corner:false};
 changeCash(-condomPrice,'condoms');
 storeLedger();
 speak(playerName(),'Klack. Eine Packung ist ins Fach gefallen. Ich steck sie ein.',condomMachineActions);
}
function drawCondomMachine(){
 const [x,y,w,h]=condomCabinet;
 box(x+1,y+2,w,h,'#332832');
 box(x,y,w,h,'#88515c');
 box(x+1,y+1,w-2,2,'#c27a85');
 box(x+2,y+5,w-4,9,'#e1c4b8');
 label('KONDOME',x+w/2,y+11,'#543444',4);
 box(x+w-7,y+16,4,5,'#cdb8a6');
 box(x+w-6,y+17,2,2,'#62524e');
 box(x+4,y+h-6,w-8,3,'#392b32');
}
function advanceCondomReactions(t){
 const pack=ledger.condomPack;
 if(pack?.day!==ledger.day||state.room!=='ground'||hallwayVisible()||dartFocus()||playerAsleep()||mustUseWc())return;
 const near=([x,y],distance)=>Math.hypot(state.x-x,state.y-y)<=distance;
 if(!pack.holger&&holgerAtTable(t)&&!hasGuestWcTrip('Holger')&&!eggGuestPosition('Holger',t)&&
   !personAsleep('Holger',t)&&near(holgerSeat,43)){
   pack.holger=true;
   storeLedger();
   showPubRemark('Holger','Der Bernhard weiß genau, wo die Kondome liegen.',t,5.5);
   return;
 }
 if(pack.corner||!corner.seated||cornerFlirtActive(t))return;
 const guest=cornerGuests.find((guest,i)=>!personAsleep(guest.name,t)&&!hasGuestWcTrip(guest.name)&&
   !eggGuestPosition(guest.name,t)&&near(cornerGuestPose(guest,i,t).pos,37));
 if(!guest)return;
 pack.corner=true;
 storeLedger();
 showPubRemark(guest.name,'Na, du warst doch eben am Automaten. Komm, hier ist noch ein Platz frei.',t,6);
}
function condomCornerAction(name){
 if(!Object.hasOwn(cornerNames,name)||ledger.condomPack?.day!==ledger.day||!ledger.condomPack.corner||personAsleep(name))return [];
 return [['Bei '+cornerNames[name]+' dazusetzen',()=>travel(corner.barVisit?'stools':'table5',()=>offerCornerFlirt(name))]];
}
