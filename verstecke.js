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
const secretSearches={schein:0,muenzfach:0,stuhlmuenze:0};

function resetSecretSearches(){
 Object.assign(kitchenCabinet,{taps:0,touched:-Infinity,openAt:null});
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
 oval(x+2,y,16,2.4,ledger.stories.chestnutDay?'#372b20':'#563c29');
 line([[x-12,y],[x-8,y-1],[x-3,y],[x+3,y-1],[x+8,y]],'#967248');
}
function canSearchOutsideSoil(){
 return state.room==='street'&&frontDoorAt===null&&!frontEntry.disabled&&
   !playerAsleep()&&!mustUseWc()&&playerStreetSick===null;
}
function isAtOutsideSoil(){
 return !state.trail.length&&!state.freeTarget&&Math.hypot(state.x-outsideSoilStand[0],state.y-outsideSoilStand[1])<10;
}
function outsideSoilActions(){
 return canSearchOutsideSoil()&&isAtOutsideSoil()?[['Den Kastanienbaum ansehen',searchOutsideSoil]]:[];
}
function searchOutsideSoil(){
 if(!canSearchOutsideSoil()||!isAtOutsideSoil())return;
 inspectChestnutTree();
}
function inspectChestnutTree(){
 const age=ledger.stories.chestnutDay?ledger.day-ledger.stories.chestnutDay:-1;
 if(age<0&&villageSeason()!=='Sommer'&&!ledger.stories.chestnutStep){
   const line=villageSeason()==='Winter'?'Die Kastanie steht mit ihren kahlen Ästen im Schnee.':
     villageSeason()==='Frühling'?'Die Kastanie bekommt erste Knospen.':'Die Kastanie trägt Herbstlaub.';
   speakStreet(playerName(),line);
   return;
 }
 if(age<0&&!ledger.stories.chestnutStep)setChestnutStep('baum');
 const [scene,line]=age>=8?['frucht','Zwischen den Kastanienblättern hängen grüne, stachelige Früchte. In einer offenen Hülle glänzt schon eine braune Kastanie.']:age>=5?['laub','Über dem Kneipenfenster steht jetzt eine volle grüne Krone.']:age>=3?['blatt','Am kahlen Zweig hat sich ein frisches Kastanienblatt entfaltet.']:
   age>=2?['knospe','Die erste Knospe bricht auf.']:age>=0?['wasser','Der Schlauch liegt noch am Stamm. Rund um die Wurzeln ist die Erde dunkel.']:
   ['baum',villageSeason()==='Sommer'?'Mitten im Sommer. Ringsum ist alles grün, aber unter der fast kahlen Kastanie hat die Erde tiefe Risse.':
     'Im Sommer war die Kastanie fast kahl. Unter dem Baum ist die Erde immer noch trocken.'];
 openDorfDetail('kastanie-'+scene,'Werners Kastanienbaum',line);
}
function setChestnutStep(step){
 ledger.stories.chestnutStep=step;
 storeLedger();
}
function chestnutTalkActions(name){
 const step=ledger.stories.chestnutStep;
 if(name==='Werner'&&step==='baum')return [['Werner nach dem kahlen Baum fragen',()=>{
   if(ledger.stories.chestnutStep!=='baum')return;
   setChestnutStep('werner');
   speak('Werner','Früher hab ich abends den Schlauch unter den Baum gelegt. Aber seit mir die goldene Kastanie vom Hahn ab is, krieg ich den nimmer uff. Extra aus Messing hat mir einer den Griff gemacht!',locationActions);
 }]];
 if(name==='Lissy'&&step==='werner')return [['Lissy nach dem Messinggriff fragen',()=>{
   if(ledger.stories.chestnutStep!=='werner')return;
   const carried=hasSecretItem('kastanie');
   setChestnutStep(carried?'griff':'rinne');
   speak('Lissy',carried?'Zeig emol, was du da eingesteckt hast. Ja, des isser! Probier den am Hofhahn.':'Beim Hoffegen hat’s einmal kling gemacht, hinten am Gitter. Ich hab gedacht, das wär en Kronkorken. Guck links neben der Einfahrt, da läuft das Pflaster zum Gitter runter.',locationActions);
 }]];
 if(name==='Lissy'&&step&&!['baum','werner'].includes(step))return [[
   repeatConversationLabel('Messinggriff für den Hofhahn',step==='fertig'?'Erledigt':'Schon besprochen'),
   ()=>speak('Lissy',step==='fertig'?'Der Griff sitzt wieder und die Kastanie hat Wasser gekriegt.':
     baseQuestJournalHint('kastanienbaum'),locationActions),
 ]];
 return [];
}
function inspectChestnutTap(){
 const step=ledger.stories.chestnutStep;
 if(ledger.stories.chestnutDay){
   openDorfDetail('kastanie-nass','Der Hofhahn','Der Messinggriff sitzt fest. Durch den Schlauch läuft Wasser zur Kastanie.');
   detailAction('Dem Schlauch zum Baum folgen',[0,0,100,100],inspectChestnutTree);
   return;
 }
 if(step==='montiert'){
   openDorfDetail('kastanie-drehen','Der Hofhahn','Der Griff sitzt. Jetzt kann ich den Hahn aufdrehen.');
   detailAction('Den Hahn aufdrehen',[18,10,66,74],()=>{
     if(ledger.stories.chestnutStep!=='montiert')return;
       ledger.stories.chestnutDay=ledger.day;setChestnutStep('fertig');
       openDorfDetail('kastanie-wasser','Wasser für die Kastanie','Das Wasser läuft zwischen die Wurzeln. Rund um den Stamm wird die Erde dunkel.');
       playRoomSound('./hofwasser.wav',0,.6);
       detailAction('Zu Werner schauen',[0,0,100,100],()=>{
         openDorfDetail('kastanie-nass','Werner','„Siehste, Lissy? Hab doch gesacht, die Kastanie braucht ihre Kastanie.“');
         detailAction('Weiter',[0,0,100,100],()=>{
           openDorfDetail('kastanie-nass','Lissy','„Wasser braucht se, Werner. Mit ’ner Zang hättste des vor drei Woche schon hingekriegt.“');
           detailView.classList.add('kastanienlachen');
           playTableLaughter(4,4);
         });
       });
   });
   return;
 }
 openDorfDetail('kastanie-hahn','Der Hofhahn','Ein Wasserhahn. Oben schaut nur ein Vierkant raus. Wie soll ich den denn ohne Griff aufdrehen?');
 if(step==='griff')detailAction('Messinggriff aufsetzen und Schlauch anschließen',[18,10,66,74],()=>{
   if(ledger.stories.chestnutStep!=='griff')return;
   setChestnutStep('montiert');
   inspectChestnutTap();
 });
}
function inspectChestnutYard(){
 const step=ledger.stories.chestnutStep;
 const views={
   rinne:['rinne','Zwei Kronkorken stecken im Schlamm vor dem Gitter.','Den ersten Kronkorken freischarren','korken'],
   korken:['korken','Ein rostiger Kronkorken. Darunter spürt der Daumen eine harte Rundung.','Die Erde vorsichtig wegstreichen','glanz'],
   glanz:['glanz','Ein blank geriebener Messingrand schimmert durch die Erde.','Die Kastanie herauslösen und umdrehen','fund'],
   fund:['fund','Auf der flachen Unterseite sitzt ein viereckiges Loch. Das ist Werners Griff!','Den Messinggriff mitnehmen','griff'],
 };
 if(!Object.hasOwn(views,step))return;
 const [scene,line,label,next]=views[step];
 openDorfDetail('kastanie-'+scene,'Die Ablaufrinne am Hoftor',line);
 detailAction(label,[7,14,86,81],()=>{
   if(ledger.stories.chestnutStep!==step)return;
   if(next==='griff'){unlockSecret('kastanie',false);setChestnutStep(next);detailView.close();return;}
   setChestnutStep(next);inspectChestnutYard();
 });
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
 return chestnutTalkActions('Werner');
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
 openCoinSearch(true);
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
