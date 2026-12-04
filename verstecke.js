'use strict';

const kitchenCabinet={bounds:[80,102,22,22],taps:0,touched:-Infinity,openAt:null};

function clickKitchenCabinet(x,y){
 const [left,top,w,h]=kitchenCabinet.bounds;
 if(dartFocus()||x<left||x>=left+w||y<top||y>=top+h)return false;
 if(readyAt('kitchen')&&kitchenCabinet.openAt!==null&&y>=top+h-5&&!eveningProgress().skillPointFound)
   liftKitchenShelf();
 else if(state.node==='kitchen'&&!state.trail.length)inspectKitchenCabinet();
 else travel('kitchen',inspectKitchenCabinet);
 return true;
}

function inspectKitchenCabinet(){
 if(state.room!=='ground'||state.node!=='kitchen'||mustUseWc()||playerAsleep())return;
 const t=performance.now()/1000;
 kitchenCabinet.touched=t;
 if(++kitchenCabinet.taps<3){
   speak(playerName(),kitchenCabinet.taps===1?'Der Schrank klemmt.':'Die Tür gibt ein bisschen nach.',
     [['Küchenschrank noch mal versuchen',inspectKitchenCabinet],['Zurück',kitchen]]);
   return;
 }
 kitchenCabinet.openAt??=t;
 const newlyFound=unlockSecret('gewuerz');
 const options=[['Geheime Errungenschaften',()=>openRanking('secret')],['Zurück',kitchen]];
 if(!eveningProgress().skillPointFound)options.unshift(['Lockeren Schrankboden anheben',liftKitchenShelf]);
 speak(playerName(),newlyFound?'Da ist es ja! Lissys geheimes Hähnchengewürz von der Metro.':
   'Lissys Hähnchengewürz steht noch hinten im Schrank.',options);
}
function liftKitchenShelf(){
 if(!readyAt('kitchen')||kitchenCabinet.openAt===null)return;
 const progress=eveningProgress();
 if(progress.skillPointFound)return;
 progress.skillPointFound=true;
 unlockSecret('zapfschein');
 progressFloat('+1 Skillpunkt','#ffe2a0');
 storeLedger();
 speak(playerName(),'Werners alter Zapfschein! Hinten drauf stehen seine Tricks von damals. Das gibt einen Skillpunkt.',[
   ['Skilltree öffnen',openSkillTree],['Zurück',kitchen],
 ]);
}

function drawKitchenCabinet(t){
 const [x,y,w,h]=kitchenCabinet.bounds;
 const opened=kitchenCabinet.openAt!==null;
 const swing=opened?smooth((t-kitchenCabinet.openAt)/.35):0;
 const age=t-kitchenCabinet.touched;
 const rattle=opened||age>.25?0:Math.sin(age*39)*(1-age*4);
 box(x,y,w,h,'#4e3535');
 box(x+2,y+2,w-4,h-4,'#37292b');
 box(x+2,y+12,w-4,2,'#744837');
 box(x+13,y+6,5,6,'#a84433');
 box(x+13,y+5,5,2,'#cdb57f');
 box(x+14,y+8,3,2,'#eadcb1');
 if(opened&&!ledger.progress?.skillPointFound){
   box(x+7,y+h-5,w-9,2,'#ac7854');
   box(x+13,y+h-6,5,1,'#e1c69b');
 }
 const panel=Math.round((w-3)*(1-swing*.82));
 box(x+1+rattle,y+1,panel,h-2,'#946345');
 roomFinish('oak',x+2+rattle,y+3,Math.max(1,panel-2),h-6);
 box(x+2+rattle,y+2,Math.max(1,panel-2),2,'#bb895c');
 box(x+rattle+panel-3,y+11,2,2,'#dfb47b');
}

const outsideSoil={x:180,y:278,rx:46,ry:20};
const outsideSoilStand=[177,285];
const restroomBin=[178,117,10,14];
const vendingReturn=[225,288,6,9];
const secretSearches={kastanie:0,schein:0,muenzfach:0,stuhlmuenze:0};

function resetSecretSearches(){
 Object.assign(kitchenCabinet,{taps:0,touched:-Infinity,openAt:null});
 secretSearches.kastanie=0;
 secretSearches.schein=0;
 secretSearches.muenzfach=0;
 secretSearches.stuhlmuenze=0;
}
function hasSecretItem(id){
 const {key,found}=foundSecrets();
 return found.includes(id)&&saveRead(key+':verkauft:'+id)!=='ja';
}
function paySecret(amount,at){
 changeCash(amount,at);
 storeLedger();
}
function checkedCashFinds(saved,day){
 return Object.fromEntries(['schein','muenzfach'].flatMap(id=>{
   const nextDay=saved?.[id];
   return Number.isSafeInteger(nextDay)&&nextDay>0&&nextDay<=day+3?[[id,nextDay]]:[];
 }));
}
function searchForCash(id,amount,at,lines){
 if(ledger.day<(ledger.cashFinds[id]??1))return lines[3];
 const step=++secretSearches[id];
 if(step<3)return lines[step-1];
 claimSecretCash(id,amount,at);
 return lines[2];
}
function claimSecretCash(id,amount,at){
 if(ledger.day<(ledger.cashFinds[id]??1))return false;
 secretSearches[id]=0;
 ledger.cashFinds[id]=ledger.day+1+Math.floor(Math.random()*3);
 unlockSecret(id);
 paySecret(amount,at);
 return true;
}
function sellSecret(id,amount,at){
 if(!hasSecretItem(id))return false;
 saveWrite(foundSecrets().key+':verkauft:'+id,'ja');
 paySecret(amount,at);
 return true;
}
function drawOutsideSoil(){
 const {x,y}=outsideSoil;
 const exposed=secretSearches.kastanie===2;
 oval(x+2,y,16,2.4,'#563c29');
 line([[x-12,y],[x-8,y-1],[x-3,y],[x+3,y-1],[x+8,y]],'#967248');
 box(x-5,y+1,2,1,'#74553b');
 box(x+6,y+.5,2,1,'#99744d');
 if(exposed){
   oval(x,y+1,5,1.8,'#382923');
   oval(x,y,2.6,1.7,'#e1a322');
   box(x-1,y-1,2,1,'#fff0a0');
   box(x+1,y-2,1,1,'#fff8cd');
 }
}
function canSearchOutsideSoil(){
 return state.room==='street'&&frontDoorAt===null&&!frontEntry.disabled&&
   !playerAsleep()&&!mustUseWc()&&playerStreetSick===null;
}
function isAtOutsideSoil(){
 return !state.trail.length&&!state.freeTarget&&Math.hypot(state.x-outsideSoilStand[0],state.y-outsideSoilStand[1])<10;
}
function outsideSoilActions(){
 if(!canSearchOutsideSoil()||!isAtOutsideSoil()||foundSecrets().found.includes('kastanie'))return [];
 const step=secretSearches.kastanie;
 if(step===1)return [['In der Erde graben',searchOutsideSoil]];
 if(step===2)return [['Kastanie aufheben',searchOutsideSoil]];
 return [];
}
function searchOutsideSoil(){
 if(!canSearchOutsideSoil()||!isAtOutsideSoil())return;
 let words;
 if(foundSecrets().found.includes('kastanie')){
   secretSearches.kastanie=0;
   words=hasSecretItem('kastanie')?'Die goldene Kastanie hab ich schon eingesteckt.':'Hier liegt nur noch Erde unter dem Baum.';
 }else if(secretSearches.kastanie===0){
   secretSearches.kastanie=1;
   words='Moment mal, da steckt doch was in der Erde.';
 }else if(secretSearches.kastanie===1){
   secretSearches.kastanie=2;
   words='Jetzt seh ich’s. Die Kastanie glänzt ja golden!';
 }else if(unlockSecret('kastanie')){
   secretSearches.kastanie=0;
   words='Ich steck die goldene Kastanie ein.';
 }
 if(!words)return;
 speakStreet(playerName(),words);
 if(secretSearches.kastanie)actionsMenu.open=true;
 if(secretSearches.kastanie===2)openQuestItemDetail('goldene-kastanie.png','Goldene Kastanie');
}
function clickOutsideSoil(x,y){
 const soil=outsideSoil;
 if(!canSearchOutsideSoil()||((x-soil.x)/soil.rx)**2+((y-soil.y)/soil.ry)**2>1)return false;
 if(isAtOutsideSoil())searchOutsideSoil();
 else walkOnFloor(...outsideSoilStand,'frontSteps',searchOutsideSoil);
 return true;
}
const restroomBinDialog=document.querySelector('#restroom-bin-dialog');
const restroomBinArt=document.querySelector('#restroom-bin-art');
const restroomBinNote=document.querySelector('#restroom-bin-note');
const restroomBinStatus=document.querySelector('#restroom-bin-status');
const restroomBinSearch=document.querySelector('#restroom-bin-search');
const restroomBinFlip=document.querySelector('#restroom-bin-flip');
const restroomBinTake=document.querySelector('#restroom-bin-take');
let restroomBinReverse=false;
function canSearchRestroomBin(){
 return state.room==='basement'&&!mustUseWc()&&!playerWcAction&&!playerAsleep();
}
function restroomBinHasNote(){return ledger.day>=(ledger.cashFinds.schein??1);}
function refreshRestroomBin(){
 const depth=secretSearches.schein;
 const found=restroomBinHasNote();
 restroomBinArt.dataset.depth=String(depth);
 restroomBinNote.hidden=!found;
 if(found){
   restroomBinNote.src=restroomBinReverse?'./zehn-mark-hinten.png':'./zehn-mark-vorne.png';
   restroomBinNote.alt=(restroomBinReverse?'Rückseite':'Vorderseite')+' des Zehnmarkscheins';
 }
 restroomBinSearch.hidden=!found||depth>=2;
 restroomBinFlip.hidden=restroomBinTake.hidden=!found||depth<2;
 restroomBinStatus.textContent=!found?'Heute liegt hier nur Papier.':depth===0?'Da guckt eine Ecke aus dem Papier.':
   depth===1?'Das sieht aus wie ein Zehner.':'Da ist er. Ein Zehnmarkschein!';
}
function openRestroomBin(){
 if(!canSearchRestroomBin()||restroomBinDialog.open)return;
 restroomBinReverse=false;
 refreshRestroomBin();
 restroomBinDialog.showModal();
}
restroomBinSearch.addEventListener('click',()=>{
 if(!restroomBinDialog.open||!canSearchRestroomBin()||!restroomBinHasNote()||secretSearches.schein>=2)return;
 secretSearches.schein++;
 refreshRestroomBin();
 if(secretSearches.schein===2)restroomBinFlip.focus();
});
restroomBinFlip.addEventListener('click',()=>{
 if(!restroomBinDialog.open||secretSearches.schein<2||!restroomBinHasNote())return;
 restroomBinReverse=!restroomBinReverse;
 refreshRestroomBin();
});
restroomBinTake.addEventListener('click',()=>{
 if(!restroomBinDialog.open||!canSearchRestroomBin()||secretSearches.schein<2||!claimSecretCash('schein',1000,'wc1'))return;
 restroomBinDialog.close();
 speak(playerName(),'Zehn Mark! Die steck ich ein.',restroomActions('wc1'));
});
function lookInRestroomBin(){
 if(!canSearchRestroomBin())return;
 if(Math.hypot(state.x-181,state.y-134)<4)openRestroomBin();
 else walkOnFloor(181,134,'wc1',openRestroomBin);
}
function clickRestroomBin(x,y){
 if(!hitRegion(restroomBin,x,y))return false;
 lookInRestroomBin();
 return true;
}
function drawRestroomBin(){
 const [x,y,w,h]=restroomBin;
 oval(x+w/2,y+h,6,2,'#30303d');
 box(x+1,y+3,w-2,h-3,'#63646a');
 box(x+2,y+5,1,h-6,'#88838a');
 oval(x+w/2,y+3,5,2.4,'#959095');
 oval(x+w/2,y+3,3.8,1.5,'#3d3943');
 box(x+4,y+2,3,2,'#b2a898');
}
function inspectCoinReturn(){
 if(!readyAt('foe'))return;
 const previous=ledger.cashFinds.muenzfach;
 const words=searchForCash('muenzfach',500,'foe',[
   'Das Rückgabefach ist verklemmt.','Da bewegt sich was.',
   'Klack! Ein Fünfmarkstück.','Das Rückgabefach ist leer.',
 ]);
 speak(playerName(),words,vendingActions);
 if(vendingGame)vendingStatus.textContent=words;
 if(previous!==ledger.cashFinds.muenzfach)openFiveMarkDetail();
}
function clickVendingReturn(x,y){
 if(!hitRegion(vendingReturn,x,y))return false;
 if(readyAt('foe'))inspectCoinReturn();
 else travel('foe',inspectCoinReturn);
 return true;
}
function wernerSecretTrade(back=locationActions){
 if(!hasSecretItem('kastanie'))return [];
 return [['Goldene Kastanie anbieten',()=>{
   if(!sellSecret('kastanie',1000,state.node))return;
   speak('Werner','Ei, die ist ja wirklich golden. Hier, zehn Mark für dich.',back);
 }]];
}
const hoganSpiceThreat='Ich haach dir werren bagge!';
function hoganSecretTrade(){
 if(!hasSecretItem('gewuerz'))return [];
 return [['Hähnchengewürz anbieten',()=>{
   speak('Hogan',hoganSpiceThreat+' … Moment mal, ist das Lissys Gewürz?',[
     ['Für 5 DM verkaufen',()=>{
       if(!sellSecret('gewuerz',500,'aisle3'))return;
       speak('Hogan','Na gut. Her damit. Fünf Mark, du Labbing.',hoganTalkActions());
     }],
     ['Gewürz behalten',()=>setActionMenu(hoganTalkActions())],
   ]);
 }]];
}

function clickTableCoin(x,y){
 if(state.node!=='table3'||state.seat!=='table3'||state.trail.length||state.freeTarget||playerAsleep())return false;
 const seat=playerSeatAt('table3',performance.now()/1000);
 if(!seat||!hitRegion([seat.pos[0]-9,seat.pos[1]-7,19,21],x,y)||foundSecrets().found.includes('stuhlmuenze'))return false;
 if(secretSearches.stuhlmuenze===0){
   secretSearches.stuhlmuenze=1;
   speak(playerName(),'Moment mal, da liegt was unten am Stuhl.',locationActions);
   openFiveMarkDetail(['Einstecken',takeTableCoin]);
 }else takeTableCoin();
 return true;
}
function takeTableCoin(){
 if(!readyAt('table3')||state.seat!=='table3'||!unlockSecret('stuhlmuenze'))return;
 paySecret(500,'table3');
 speak(playerName(),'Ein Fünfmarkstück! Das steck ich ein.',locationActions);
}
function openFiveMarkDetail(action=null){
 openQuestItemDetail('fuenf-mark.png','Fünfmarkstück','',action);
}

function clickWernerChair(x,y){
 if(state.room!=='ground'||!hitRegion([301,36,23,10],x,y))return false;
 if(playerAsleep()||mustUseWc()||pubClosedForNight())return true;
 if(questAccess('feuerschluessel')&&villageStories().fireKey===null){findFireKey();return true;}
 if(foundSecrets().found.includes('heftchen'))return false;
 travel('chair',()=>{
   if(!unlockSecret('heftchen'))return;
   speak(playerName(),'Da steckt ein Heftchen unterm Sessel. Das gehört bestimmt Werner.',tvActions);
 });
 return true;
}
function returnWernerMagazine(){
 if(!hasSecretItem('heftchen')||personAsleep('Werner'))return;
 const at=state.late?'chair':'stools';
 travel(at,()=>{
   if(personAsleep('Werner')){
     speak(playerName(),'Werner schläft. Ich geb’s ihm später.',tvActions);
     return;
   }
   if(!hasSecretItem('heftchen'))return;
   ledger.wernerMood=Math.min(10,ledger.wernerMood+3);
   sellSecret('heftchen',1000,at);
   speak('Werner','Ei, gib’s her, bevor die Lissy das sieht. Hier hast du zehn Mark. Und jetzt haste nix geseh’n.',at==='chair'?tvActions:locationActions);
 });
}

const simoneTile=[266,79,31,20];
const simoneTileDialog=document.querySelector('#simone-tile');
function drawSimoneTile(){
 const [x,y,w]=simoneTile;
 ctx.save();
 ctx.translate(x+w/2,y+5);
 ctx.rotate(-.08);
 label('simone',0,0,'#a23b55',4);
 label('was here',0,5,'#a23b55',4);
 ctx.restore();
}
function clickSimoneTile(x,y){
 if(state.room!=='basement'||!hitRegion(simoneTile,x,y))return false;
 if(mustUseWc()||playerWcAction||playerAsleep())return true;
 travel('wc2',()=>{
   unlockSecret('simone');
   if(!simoneTileDialog.open)simoneTileDialog.showModal();
 });
 return true;
}
