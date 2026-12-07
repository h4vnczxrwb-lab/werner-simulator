'use strict';

const festHallMenu={
 candy:{name:'Candy',cost:150,ml:200,alcohol:0},
 beer:{name:'Bier · 0,4 l',cost:250,ml:400,alcohol:43},
 asbach:{name:'Asbach-Cola',cost:200,ml:200,alcohol:46},
 rotwein:{name:'Rotwein · 0,2 l',cost:250,ml:200,alcohol:45},
 weisswein:{name:'Weißwein · 0,2 l',cost:250,ml:200,alcohol:44},
 bratwurst:{name:'Bratwurst im Brötchen',cost:250},
 fries:{name:'Portion Pommes',cost:150},
};
const mayHallWc=document.querySelector('#village-may-wc');
const mayHallWcPath=[[72,73],[78,62],[74,60],[70,58]];
let mayHallWcTimer=null;
function atMayFestVenue(){
 return gameStarted&&villageDialog.open&&currentVillagePlace===villagePlaces.bushalle&&mayFestUnlocked();
}
function atMayFest(){
 return atMayFestVenue()&&mayHallWcTimer===null&&canVisitVillagePlaces(villagePlaces.bushalle);
}
function refreshMayHallWc(){
 mayHallWc.hidden=!atMayFestVenue()||pubClosedForNight();
 mayHallWc.disabled=!ledger.bladder||mayHallWcTimer!==null||villageWalkFrame!==null||playerAsleep();
 mayHallWc.textContent=mustUseWc()?'Blase voll · Aufs WC in der Halle':'Aufs WC in der Halle';
}
function resetMayHallWc(){
 clearTimeout(mayHallWcTimer);
 mayHallWcTimer=null;
 mayHallWc.hidden=true;
}
function useMayHallWc(){
 if(!atMayFestVenue()||pubClosedForNight()||!ledger.bladder||mayHallWcTimer!==null||
   villageWalkFrame!==null||playerAsleep()||maxPromilleHomeAvailable())return;
 villagePicture.removeAttribute('data-may-hall');
 villageTitle.textContent='Bushalle · 1. Mai';
 setVillageScene(playerName(),'Ich geh kurz in die Halle. Links sind die Toiletten.');
 walkAtVillagePlace(mayHallWcPath,()=>{
   villageWalker.hidden=true;
   mayHallWcTimer=setTimeout(()=>{
     mayHallWcTimer=null;
     if(!atMayFestVenue())return;
     ledger.bladder=0;
     nextBladderWarning=0;
     showVillageWalker(mayHallWcPath.at(-1));
     walkAtVillagePlace(mayHallWcPath.slice(0,-1).reverse(),()=>
       showBushalleMemory('So, wieder draußen. Das musste raus.'));
     progressRoutineAction('wc');
     storeLedger();
   },1200);
   refreshMayHallWc();
 });
 refreshMayHallWc();
}
mayHallWc.addEventListener('click',useMayHallWc);
function mayFestivalDayActive(){
 return gameStarted&&mayBoothSave().festivalDay===ledger.day;
}
function mayFestivalInventoryActive(){
 return atMayFest()||mayFestivalDayActive();
}
function festivalContext(){
 return atMayFest()?'may':kerbTalkAvailable()?'kerb':null;
}
function festivalPeople(mode){
 const guests=kerbGuests.slice(0,8).map(({name})=>({name,flirt:Object.hasOwn(kerbFlirts,name)}));
 const friends=(mode==='may'?mayVisitorFriends.map(([name])=>name):['Idde','Manu','Patrick','Raymundo','Hogan','Holger'])
   .filter(name=>name!==playerName()).map(name=>({name,flirt:false}));
 return mode==='may'?[...friends,...guests]:[...guests,...friends];
}
const mayFriendLines={
 Idde:'So voll war’s doch letztes Jahr um die Zeit noch lange net. Und wenn sich hier einer verguckt, sieht’s hoffentlich mei Mudder net.',
 Patrick:'Guck dir mal an, was hier los ist. Gehen wir nachher noch zum Werner oder bleiben wir bis zum letzten Lied?',
 Manu:'Die Fahne hängt noch. Damit haben weniger Leute gerechnet als mit gutem Wetter.',
 Raymundo:'Die Hälfte kenn ich vom Werner. Die andere Hälfte lern ich halt heut hier kennen.',
 Hogan:'Ich bleib erst mal hier. Beim Werner hör ich doch morgen sowieso, wer heut von der Schaukel gefloge ist.',
 Holger:'So voll war das hier lang net mehr. Ich hol mir gleich noch ’ne Worscht.',
 Kai:'Wir sind doch bloß wegen dem Bollerwagen gekommen. Jetzt stehen wir immer noch hier.',
 Michael:'Die Schießbude hat sogar Schraubenzieher. Kann ich beim Schrauben daheim gebrauchen.',
 Elleg:'Guck mal, hübsche Mädels von auswärts.\n\nToady: „Dass das bloß net dem Idde sei Mudder sieht.“',
 Toady:'Dass das bloß net dem Idde sei Mudder sieht. So schnell kommste sonst zu keiner Ruhe mehr.',
 Tim:'Mit dem Wetter und den ganzen Leuten können wir’s hier noch ’ne ganze Weile aushalten.',
};
function changeFestivalRelationship(name,points){
 const score=Math.max(-10,Math.min(10,conversationScore(name)+points));
 ledger.social[name]={...ledger.social[name],score};
 return score;
}
function openFestivalContacts(mode,gift=null){
 if(festivalContext()!==mode)return;
 if(inventoryDialog.open)inventoryDialog.close();
 if(mayFestDialog.open)mayFestDialog.close();
 if(mayCartDialog.open)mayCartDialog.close();
 const names=festivalPeople(mode);
 openStoryChoice(mode==='may'?'Maifest':'Kerb','Wen willst du ansprechen?',
   [...names.map(person=>[displayGuestName(person.name),()=>openFestivalPerson(mode,person,gift)]),['Zurück',()=>{}]],
   mode==='may'?villageDialog:null);
}
function festivalGift(mode,person,key){
 if(festivalContext()!==mode)return;
 const prizes=mayBoothSave().prizes;
 if(!['blume','schraubenzieher'].includes(key)||!prizes[key])return;
 prizes[key]--;
 const {name,flirt}=person;
 const welcome=key==='blume'?flirt:!flirt;
 changeFestivalRelationship(name,welcome?2:-2);
 storeLedger();
 const line=key==='blume'?(flirt?'Eine Rose von der Schießbude? Die ist schön. Danke dir.':
   'Ei, lieb gemeint, aber bei mir liegt die nachher bloß neben dem Bier.'):
   flirt?'Ein Schraubenzieher? Den hättest du besser einem von deinen Kumpels mitgebracht.':
   'Genau so einer fehlt mir. Den kann ich echt gebrauchen. Danke!';
 openFestivalPerson(mode,person,null,line);
}
function openFestivalPerson(mode,person,gift=null,line=null){
 if(festivalContext()!==mode)return;
 const {name,flirt}=person;
 const prizes=mayBoothSave().prizes;
 const actions=[];
 if(!gift&&flirt)actions.push(['Ein bisschen flirten',()=>festivalFlirt(mode,person,0,true)]);
 if(prizes.blume&&(!gift||gift==='blume'))actions.push(['Eine Rose schenken',()=>festivalGift(mode,person,'blume')]);
 if(prizes.schraubenzieher&&(!gift||gift==='schraubenzieher'))
   actions.push(['Schraubenzieher schenken',()=>festivalGift(mode,person,'schraubenzieher')]);
 if(mode==='may'&&(prizes.sekt||mayBoothSave().openSekt))actions.push(['Eine Runde Sekt ausgeben',shareMayBoothSekt]);
 actions.push(['Mit jemand anderem reden',()=>openFestivalContacts(mode)],['Gespräch beenden',()=>{}]);
 const remark=line??(flirt?(mode==='may'?'Ich bin wegen der Musik und der Schiffschaukel hier. Kommst du von hier?':kerbFlirts[name].intro):
   mayFriendLines[name]??'Hier ist heut ordentlich was los. Bleibst du nachher noch?');
 openStoryChoice(displayGuestName(name),remark,actions,mode==='may'?villageDialog:null);
}
const festivalFlirtLines=[
 ['Mich vorstellen und fragen, woher sie kommt','Klar, ich erzähl dir, wie wir hier gelandet sind.',
   'Behaupten, alle hätten nur auf mich gewartet','Ei, so wichtig geht’s hier auch wieder net zu.'],
 ['Nach ihrem Lieblingslied fragen und ihr zuhören','Mit dir kann man sich wenigstens unterhalten.',
   'Sie unterbrechen und nur vom Bollerwagen erzählen','Über den Bollerwagen habt ihr heut schon genug geredet.'],
];
function festivalFlirt(mode,person,step,good,line='Na, was hat dich denn heute hergeführt?'){
 if(festivalContext()!==mode)return;
 const {name}=person;
 const choices=[];
 const day=ledger.day;
 if(step<festivalFlirtLines.length){
   const [nice,reply,rude,rejection]=festivalFlirtLines[step];
   choices.push([nice,()=>festivalFlirt(mode,person,step+1,good,reply)],
     [rude,()=>festivalFlirt(mode,person,step+1,false,rejection)]);
 }else{
   if(ledger.social[name]?.day!==day){
     changeFestivalRelationship(name,good?2:-2);
     ledger.social[name].day=day;
     storeLedger();
   }
   if(good&&conversationScore(name)>=4&&mayBoothSave().quietDay[mode]!==day)
     choices.push([mode==='may'?'Fragen, ob sie hinter der Halle weiterreden möchte':'Fragen, ob sie kurz mit rauskommt',
       ()=>finishFestivalFlirt(mode,person)]);
   else if(good&&conversationScore(name)<4)line+=' Lass uns erst noch ein bisschen hier bleiben.';
 }
 choices.push(['Zurück zum Gespräch',()=>openFestivalPerson(mode,person)]);
 openStoryChoice(displayGuestName(name),line,choices,mode==='may'?villageDialog:null);
}
function finishFestivalFlirt(mode,person){
 if(festivalContext()!==mode||conversationScore(person.name)<4||mayBoothSave().quietDay[mode]===ledger.day)return;
 const where=mode==='may'?'Hinter der Halle ist’s ruhiger. Komm, da können wir weiterreden.':
   'Draußen beim Kerbbaum versteht man sich besser. Komm, wir gehen kurz raus.';
 openStoryChoice(displayGuestName(person.name),where,[
   ['Zusammen rübergehen',()=>{
     if(festivalContext()!==mode||mayBoothSave().quietDay[mode]===ledger.day)return;
     mayBoothSave().quietDay[mode]=ledger.day;
     progressAchievement('In Ruhe übers Fest geredet',8,true,false);
     if(mode==='may'){
       walkAtVillagePlace([[82,76],[94,72]],()=>showBushalleMemory('Ihr geht für eine Weile hinter die Halle und quatscht in Ruhe weiter.'));
     }else speak(person.name,'Hier hört man sich wenigstens. Schön, dass du rumgekommen bist.',kerbTalkBack());
   }],
   ['Hier bei den anderen bleiben',()=>openFestivalPerson(mode,person)],
 ],mode==='may'?villageDialog:null);
}

function festivalHallArt(key){
 const item=drinks[key];
 if(key==='asbach'||!festHallMenu[key].ml)return item?.art;
 return ()=>{
   const canvas=document.createElement('canvas');
   canvas.width=72;canvas.height=84;
   const p=canvas.getContext('2d');
   p.translate(36,38);p.scale(3.2,3.2);
   if(key==='rotwein'||key==='weisswein'){
     const colors=key==='rotwein'?['#651d32','#ab5160']:['#c8a05c','#e9d096'];
     mayVisitorPixels(p,'#493847',[[-4,-6,9,1],[-4,-5,1,5],[4,-5,1,5],[-3,0,7,2],[-2,2,5,1]]);
     mayVisitorPixels(p,'#cbc2af',[[0,3,1,4],[-3,7,7,1],[-4,-5,1,4],[4,-5,1,3],[-3,-6,7,1]]);
     mayVisitorPixels(p,colors[0],[[-3,-3,7,3],[-2,0,5,1],[-1,1,3,1]]);
     mayVisitorPixels(p,colors[1],[[-3,-3,7,1],[-2,-2,1,2]]);
   }else if(key==='beer'){
     p.scale(1,1.45);
     paintMayVisitorDrink(p,'beer',0,0,1.08);
   }else{
     mayVisitorPixels(p,'#938b82',[[-4,-7,8,1],[-4,-6,1,14],[3,-6,1,14],[-4,8,8,2]]);
     mayVisitorPixels(p,'#9b4b50',[[-3,-3,6,11]]);
     mayVisitorPixels(p,'#e3a18d',[[-3,-3,6,1],[-2,-2,1,8]]);
   }
   return canvas.toDataURL();
 };
}
function festHallInventoryItems(){
 const orders=mayBoothSave().orders;
 return Object.entries(festHallMenu).flatMap(([key,{name}])=>orders[key]?
   [['',name+(orders[key]>1?' ×'+orders[key]:''),festivalHallArt(key),null,()=>inspectFestHallOrder(key)]]:[]);
}
function inspectFestHallOrder(key){
 const {name,ml}=festHallMenu[key];
 if(!mayBoothSave().orders[key])return;
 openQuestItemDetail(festivalHallArt(key),name,'An der Theke in der Bushalle geholt.',
   [ml?'Trinken':'Essen',()=>consumeFestHallOrder(key)]);
}
function consumeFestHallOrder(key,fromRound=false){
 if(!mayFestivalInventoryActive()||playerAsleep()||maxPromilleHomeAvailable())return;
 const bank=mayBoothSave();
 if(!fromRound&&!bank.orders[key])return;
 if(!fromRound)bank.orders[key]--;
 const {ml,alcohol}=festHallMenu[key],statsKey='maifest:'+key;
 if(ml){
   if(alcohol)recordPlayerDrink(alcohol);
   recordPlayerFluid(ml);
   progressConsumption(statsKey,ml);
 }else progressConsumption(statsKey);
 storeLedger();
 if(inventoryDialog.open)renderInventoryItems();
 if(maxPromilleHomeAvailable()){
   if(inventoryDialog.open)inventoryDialog.close();
   updateMaxPromilleHome();
 }
}
function openFestivalHall(){
 if(!atMayFest()||villageWalkFrame!==null)return;
 if(!villagePicture.hasAttribute('data-may-hall')){
   setVillageScene(playerName(),'Ich geh kurz rein zur Theke.');
   walkAtVillagePlace([[74,71],[79,60]],()=>{
     villageTitle.textContent='Bushalle · An der Festtheke';
     villagePicture.toggleAttribute('data-may-hall',true);
     openFestivalHall();
   });
   return;
 }
 openStoryChoice('Theke in der Bushalle','Komm rein! Was darf’s sein?',[
   ['Getränke und Essen bestellen',()=>festivalHallMenu()],
   ['Eine Runde für meine Leute holen',()=>festivalHallMenu(true)],
   ['Eine Runde für alle holen',()=>festivalHallMenu('all')],
   ['Wieder rausgehen',()=>leaveFestivalHall('Du kommst wieder raus auf den Festplatz.')],
 ],villageDialog);
}
function leaveFestivalHall(line){
 villagePicture.removeAttribute('data-may-hall');
 villageTitle.textContent='Bushalle · 1. Mai';
 setVillageScene(playerName(),line);
 walkAtVillagePlace([[76,70],[69,78]],()=>showBushalleMemory(line));
}
function festivalRoundGuests(all=false){
 if(all)return festivalPeople('may');
 const friends=festivalPeople('may').filter(({flirt})=>!flirt);
 return [...friends.slice(0,3),...festivalPeople('may').filter(({flirt})=>flirt).slice(0,2)];
}
function festivalHallMenu(round=false,line=null){
 if(!atMayFest())return;
 const count=round?festivalRoundGuests(round==='all').length+1:1;
 const options=Object.entries(festHallMenu).filter(([,item])=>!round||item.ml)
   .map(([key,{name,cost}])=>[(round?count+' × ':'')+name+' · '+mark(cost*count),()=>buyFestivalHallOrder(key,round)]);
 openStoryChoice('Theke in der Bushalle',line??(round?'Ein Glas für dich und eins für jeden in deiner Runde.':'Was willst du mit rausnehmen?'),
   [...options,['Zurück zur Theke',openFestivalHall],['Wieder rausgehen',()=>leaveFestivalHall('Du kommst wieder raus auf den Festplatz.')]],villageDialog);
}
function buyFestivalHallOrder(key,round){
 if(!atMayFest())return;
 const {name,cost}=festHallMenu[key];
 const guests=round?festivalRoundGuests(round==='all'):[];
 const total=cost*(guests.length+1);
 if(orderCashAvailable()<total){festivalHallMenu(round,'Dafür reicht dein Bargeld gerade nicht.');return;}
 changeCash(-total);
 playActionSound('./glas-abstellen.wav',.5);
 if(round){
   for(const {name:guest} of guests)changeFestivalRelationship(guest,1);
   consumeFestHallOrder(key,true);
   if(maxPromilleHomeAvailable())return;
   leaveFestivalHall('Alle stoßen mit an. '+guests.map(({name:guest})=>guest.split(' ')[0]).join(', ')+' sagen Danke für die Runde.');
 }else{
   mayBoothSave().orders[key]++;
   storeLedger();
   festivalHallMenu(false,name+' kommt mit raus. Du findest die Bestellung im Maifest-Inventar.');
 }
}
