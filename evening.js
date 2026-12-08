'use strict';
const drinks = {
 beer:{name:'Bier', call:'Ein Bier!', cost:200, alcohol:32, drink:true,ml:300,art:'pils-glas.png'},
 massbier:{name:'Maß Bier',call:'Eine Maß Bier!',cost:600,alcohol:105,drink:true,ml:1000,mass:true,art:'mass-bier.png'},
 weizen:{name:'Weizen',call:'Ein Weizen!',cost:300,alcohol:40,drink:true,ml:500,weizen:'#c79042',foam:'#efdfba'},
 colaweizen:{name:'Colaweizen',call:'Ein Colaweizen!',cost:300,alcohol:40,drink:true,ml:500,weizen:'#55301f',foam:'#ead8b8',art:'colaweizen-glas.png'},
 bananenweizen:{name:'Bananenweizen',call:'Ein Bananenweizen!',cost:300,alcohol:40,drink:true,ml:500,weizen:'#ceaa59',foam:'#f4e3ba',art:'bananenweizen-glas.png'},
 pepperbeer:{name:'Peperoni-Bier',call:'Ein Bier mit Peperonibrühe!',alcohol:32,drink:true,ml:300,art:'peperoni-bier.png'},
 asbach:{name:'Asbach-Cola', call:'Ein Asbach-Cola!', cost:200, alcohol:46, drink:true,ml:200,art:'asbach-cola-glas.png'},
 mariacron:{name:'Mariacron-Cola',call:'Einen Mariacron-Cola!',cost:200,alcohol:46,drink:true,ml:200,art:'mariacron-cola-glas.png'},
 fernet:{name:'Fernet-Branca',call:'Ein Fernet-Branca, bitte!',cost:150,alcohol:8,drink:true,ml:20},
 himbi:{name:'Himbi',call:'Einen Himbi!',cost:100,alcohol:18,drink:true,ml:20,art:'himbi-glas.png'},
 pepper:{name:'Portion Peperoni',call:'Eine Portion Peperoni!',cost:100,art:'portion-peperoni.png'},
 odenwaldpizza:{name:'Odenwald-Pizza mit Hausmacher und Kochkäs à la Schuhbeddsche',call:'Einmal die Odenwald-Pizza mit Hausmacher und Kochkäs!',cost:750,art:'odenwald-pizza-kochkaese.png'},
 sausage:{name:'Luftgetrocknete Wurst',call:'Eine luftgetrocknete Wurst!',cost:100,art:'knacker.png'},
 chips:{name:'Tüte Chips',call:'Eine Tüte Chips!',cost:100,art:'chio-paprikachips.png'},
 brezel:{name:'Huober-Brezeln',call:'Einmal Brezeln!',cost:100,art:'huober-brezeln.png'},
 pepperwater:{name:'Peperoni-Wasser', call:'Ein Peperoni-Wasser!', cost:0, drink:true,ml:20,art:'peperoniwasser-glas.png'},
 fries:{name:'Portion Pommes',call:'Eine Portion Pommes!',cost:150,art:'portion-pommes.png'},
 schnitzel:{name:'Schnitzel mit Pommes', call:'Ein Schnitzel mit Pommes!', cost:800,art:'schnitzel-pommes.png'},
 jagerschnitzel:{name:'Jägerschnitzel mit Pommes',call:'Ein Jägerschnitzel mit Pommes!',cost:800,sauce:'#8b6444',art:'jaegerschnitzel-pommes.png'},
 zigeunerschnitzel:{name:'Zigeunerschnitzel mit Pommes',call:'Ein Zigeunerschnitzel mit Pommes!',cost:800,sauce:'#a8513c',art:'zigeunerschnitzel-pommes.png'},
 rahmschnitzel:{name:'Rahmschnitzel mit Pommes',call:'Ein Rahmschnitzel mit Pommes!',cost:800,sauce:'#c6a77f',art:'rahmschnitzel-pommes.png'},
 kochkaesschnitzel:{name:'Kochkässchnitzel mit Pommes',call:'Ein Kochkässchnitzel mit Pommes!',cost:800,sauce:'#dab365',art:'kochkaesschnitzel-pommes.png'},
 chicken:{name:'Hähnchen mit Pommes',call:'Lissy, einmal Hähnchen mit Pommes!',cost:550,art:'haehnchen-pommes.png'},
 hering:{name:'Hering mit Pellkartoffeln',call:'Einmal Hering mit Pellkartoffeln!',cost:450,art:'hering-mit-pellkartoffeln.png'},
 bratwurst:{name:'Bratwurst im Brötchen',call:'Eine Bratwurst im Brötchen!',cost:250,art:'bratwurst-im-broetchen.png'},
 eggs:{name:'Eierpfanne für alle',call:'Lissy, einmal die Eierpfanne für alle!',cost:800,art:'eierpfanne.png'},
 machine:{name:'Saufmaschine',cost:600}
};
const weizenArt=Object.fromEntries(['colaweizen','bananenweizen'].map(key=>{
 const art=new Image();
 art.src='./'+drinks[key].art;
 return [key,art];
}));
const mealArt=Object.fromEntries(Object.entries(drinks).flatMap(([key,item])=>{
 if(item.drink||!item.art)return [];
 const image=new Image();
 image.src='./'+item.art;
 return [[key,image]];
}));
const ceramicMealPlate=['#cbb297','#eee0cf',.5,.51,.48,.46];
const mealPlates={
 schnitzel:ceramicMealPlate,jagerschnitzel:ceramicMealPlate,zigeunerschnitzel:ceramicMealPlate,
 rahmschnitzel:ceramicMealPlate,kochkaesschnitzel:ceramicMealPlate,chicken:ceramicMealPlate,
 fries:ceramicMealPlate,odenwaldpizza:ceramicMealPlate,pepper:ceramicMealPlate,
 hering:['#2e644d','#6d9675',.5,.51,.48,.47],
 bratwurst:['#ccb798','#eee0be',.5,.60,.48,.37],
 eggs:['#443935','#746255',.37,.54,.35,.41],
 sausage:['#865230','#a57247',.5,.60,.47,.35],
};
const drinkMenuItems=['beer','colaweizen','bananenweizen','asbach','himbi','pepperwater','machine'];
const foodMenuItems=['schnitzel','chicken','fries','odenwaldpizza','pepper','sausage','chips','brezel','eggs'];
const schnitzelChoices=['jagerschnitzel','zigeunerschnitzel','rahmschnitzel','kochkaesschnitzel'];
const schnitzelKnockSound='./schnitzel-klopfen.mp3';
function isSchnitzel(key){return key==='schnitzel'||schnitzelChoices.includes(key);}
const startingCash=2000;
const apprenticePay=20000;
const tvTime=23*60;
const roles=['Tim','Idde','Manu','Toady','Patrick','Holger','Kai','Raymundo','Michael'];
const twinDescription='Man kann die beiden vom Aussehen her nicht unterscheiden. Lediglich an ihren Getränkevorlieben erkennt man, wer wer ist.';
const roleDescriptions={
 Tim:'Egal wo Tim hinkommt, er ist immer der Kleinste. Tim ist der Einzige, der verzweifelt versucht, Abitur zu machen. Ob aus ihm jemals was wird? Wer weiß das schon. Er liebt seine 125er und fährt damit überall hin.',
 Idde:'Schafft bei der Pirelli und hat gefühlt immer Schicht. Ist Mitglied in einfach jedem Verein. Egal, worum du ihn bittest, auf Idde ist Verlass. Er kümmert sich drum, ohne großes Murren.',
 Manu:'Patricks Zwilling. '+twinDescription,
 Toady:'Toady hat seit Kurzem Diabetes. Das schränkt ihn aber nicht ein. Zum Glück gibt’s Insulin. Er und sein Bruder Sascha sind die größten Menschen in ganz Rimhorn.',
 Patrick:'Manus Zwilling. '+twinDescription,
 Holger:'Stellt beruflich Kondome her und hat gerade sein erstes Lehrlingsgehalt bekommen. Hat einen Hang zum Nudismus.',
 Kai:'Sportskanone mit Hang zum Nudismus. Hat gefühlt schon Abitur und ist bereit für große Dinge. Was als Nächstes kommt, findet er unterwegs raus.',
 Raymundo:'Raymundo grinst viel, amüsiert sich über alles und hat gefühlt schon mit der ganzen Welt geredet. Er ist katholisch und hatte Firmung. Dass die anderen konfirmiert wurden, ist ihm einerlei. Wenn’s was zu feiern gibt, ist er dabei. Und wenn die anderen beim Werner was trinken, setzt er sich selbstverständlich dazu.',
 Michael:'Michael und sein Bruder Pedi haben alle Spielsachen, die es gibt, vom Super Nintendo bis zu sämtlichen Masters-Figuren. Die hatten immer alles. Und wer bei ihnen zu Hause vorbeikommt, wird bestens umsorgt.',
};
const roleForeshadowing={
 Tim:'Tim schaut gern Arztserien.',
 Idde:'Idde will so schnell wie möglich seine eigene Wohnung haben.',
 Manu:'Manu schaut für sein Leben gern Großstadtrevier. Irgendwann will er eine eigene große Familie haben.',
 Toady:'Toady fragt sich, ob man die Spielmechanik der Automaten im Gang nicht optimieren könnte. Er versteht diese Programmierer nicht …',
 Patrick:'Patrick freut sich, wenn alles rund läuft. Am liebsten würde er eine eigene Fußballmannschaft gründen. Aber wo soll er die ganzen Kinder dafür hernehmen?',
 Holger:'Holger würde gern viel näher beim Werner wohnen. Am liebsten gleich nebenan.',
 Kai:'Kai will die Welt sehen und leitet gern Teams.',
 Raymundo:'Mundi wäre am liebsten von Beruf Lebenskünstler.',
 Michael:'Michael arbeitet sehr gern mit Computern.',
};
const twinBonus={hint:'Zwillingsbonus · Genauere Hinweise zu laufenden Quests',questHints:true};
const roleBonuses={
 Tim:{hint:'Opas Fünfer · 5 DM extra pro Tag',cash:500},
 Idde:{hint:'Tüchtigkeitsbonus · 10 % mehr Erfahrung',workXp:true},
 Manu:twinBonus,
 Toady:{hint:'Zeitbonus · 30 Minuten länger beim Werner',closingMinutes:30},
 Patrick:twinBonus,
 Holger:{hint:'Trinkfestigkeit · Bei 3,50 ‰ noch wach',awakeBonus:51},
 Kai:{hint:'Kraftbonus · 12 % mehr Kraftpunkte',strength:1.12},
 Raymundo:{hint:'Geselligkeit · Leichter flirten, schneller Freundschaften schließen',social:1},
 Michael:{hint:'Gutes Gedächtnis · 2 XP zusätzlich pro gewerteter Geschichte',storyXp:2},
};
function roleBonus(role=playerName()){return roleBonuses[role];}
function socialGain(points){return points>0?points+(roleBonus().social??0):points;}
function strengthPoints(points){return Math.round(points*(roleBonus().strength??1));}
function roleCashGift(record){
 const gift=roleBonus().cash;
 if(gift&&record.timGiftDay!==record.day){
   record.cash+=gift;
   record.timGiftDay=record.day;
 }
 return record;
}
function showRoleBonus(){
 document.querySelector('#role').title=roleBonus().hint;
}
for(const id of ['start-role','online-role']){
 const select=document.getElementById(id);
 const portrait=document.getElementById(id+'-portrait');
 const bio=document.getElementById(id+'-bio');
 const future=document.getElementById(id+'-future');
 const bonus=document.getElementById(id+'-bonus');
 const updatePreview=()=>{
   const role=select.value;
   portrait.src='./'+role.toLowerCase()+'-portrait.png';
   bio.textContent=roleDescriptions[role];
   future.textContent=roleForeshadowing[role]??'';
   future.hidden=!future.textContent;
   bonus.textContent=roleBonus(role).hint;
 };
 select.addEventListener('change',updatePreview);
 updatePreview();
}

const socialNames=new Set([...roles,'Werner','Lissy','Elleg','Hogan','Michael',...Object.keys(cornerNames),...kerbGuests.map(guest=>guest.name)]);
let selectedRole='Tim';
function playerName(){return selectedRole;}
showRoleBonus();
function ledgerKey(){return gameLedgerKey(activeRun,selectedRole);}

const serviceShop=[133,108];
const kitchenService=[82,140];
const ellegSeat=seating.stools[1].pos;
const seats={
 regulars:[188,232,174,218],
 stools:[182,110,162,110],
 table1:[windowTableX+9,266,windowTableX+11,252],
 table2:[windowTableX+9,227,windowTableX+11,213],
 table3:[windowTableX+9,185,windowTableX+11,171],
 table4:[windowTableX+9,143,windowTableX+11,129],
 table5:[windowTableX+9,102,windowTableX+11,88]
};
const roomNames={regulars:'Stammtisch',stools:'Tresen'};
const emptyLedger=()=>({day:1,asbach:checkedAsbachStock(null,1),progress:{xp:0,xpVersion:2,questRewards:[],stats:emptyEveningStats(1,playerArrivalAlcohol(playerName()))},cashFinds:{},social:{},condomPack:null,cash:playerName()==='Holger'?apprenticePay:startingCash,tab:0,tabSince:0,alcohol:playerArrivalAlcohol(playerName()),promilleVersion:1,rankingBeer:0,bladder:0,dirtyHands:false,wcWarned:false,wernerMood:0,wernerTalkDay:0,parentTalkDay:0,dartResults:{},servings:{},glassSeats:{},jars:{},jarFills:{},dirty:{},dirtyGlassSeats:{},cigarettes:0,holgerSpent:0,blowRounds:[],stories:checkedEveningStories(null,1),kerbCup:null,barDutyDay:0,selfTapPending:false,chickenRecipe:false,hoganSceneDay:0,hoganMemory:null,kerbMorningDay:0});
function checkedLedger(saved,role=playerName()){
 if(!saved||!['day','cash','tab','tabSince','alcohol'].every(key=>Number.isSafeInteger(saved[key])&&saved[key]>=0)||
   saved.day<1||saved.promilleVersion!==1&&saved.alcohol>100)return null;
 const savedAlcohol=saved.promilleVersion===1?saved.alcohol:saved.alcohol*3;
 const progress=checkedEveningProgress(saved.progress,saved.day,savedAlcohol);
 const alcohol=Math.min(savedAlcohol,playerSleepThreshold(progress,role));
 const servings=Object.fromEntries(Object.entries(saved.servings??{}).filter(([at,item])=>Object.hasOwn(seats,at)&&typeof item==='string'&&Object.hasOwn(drinks,item)));
 const jars=Object.fromEntries(Object.entries(saved.jars??{}).filter(([at,amount])=>servings[at]==='machine'&&Number.isInteger(amount)&&amount>0&&amount<=1000));
 for(const at of Object.keys(servings))if(servings[at]==='machine'&&!jars[at])delete servings[at];
 const jarFills=Object.fromEntries(Object.keys(jars).filter(at=>saved.jarFills?.[at]==='beer').map(at=>[at,'beer']));
 const cigarettes=Number.isSafeInteger(saved.cigarettes)&&saved.cigarettes>=0?saved.cigarettes:0;
 const holgerSpent=Number.isSafeInteger(saved.holgerSpent)&&saved.holgerSpent>=0&&saved.holgerSpent<=apprenticePay?saved.holgerSpent:0;
 const dirty=Object.fromEntries(Object.entries(saved.dirty??{}).flatMap(([at,items])=>{
   if(!Object.hasOwn(seats,at)||!Array.isArray(items))return [];
   const valid=items.filter(item=>typeof item==='string'&&Object.hasOwn(drinks,item));
   return valid.length?[[at,valid]]:[];
 }));
 const seatValid=(at,index)=>Number.isInteger(index)&&Boolean(seating[at]?.[index]);
 const glassSeats=Object.fromEntries(Object.entries(saved.glassSeats??{}).filter(([at,index])=>
   servings[at]&&seatValid(at,index)));
 const dirtyGlassSeats=Object.fromEntries(Object.entries(dirty).map(([at,items])=>{
   const positions=Array.isArray(saved.dirtyGlassSeats?.[at])?saved.dirtyGlassSeats[at]:[];
   return [at,items.map((_,i)=>seatValid(at,positions[i])?positions[i]:null)];
 }));
 const wernerMood=Number.isSafeInteger(saved.wernerMood)?Math.max(-10,Math.min(10,saved.wernerMood)):0;
 const wernerTalkDay=Number.isSafeInteger(saved.wernerTalkDay)&&saved.wernerTalkDay>0&&saved.wernerTalkDay<=saved.day?saved.wernerTalkDay:0;
 const parentTalkDay=Number.isSafeInteger(saved.parentTalkDay)&&saved.parentTalkDay>0&&saved.parentTalkDay<=saved.day?saved.parentTalkDay:0;
 const dartResults=checkedDartResults(saved.dartResults);
 const blowRounds=Array.isArray(saved.blowRounds)?saved.blowRounds.filter(round=>
   round&&Object.hasOwn(seats,round.at)&&Number.isInteger(round.count)&&round.count>=2&&round.count<=4&&roles.includes(round.loser)):[];
 const {day,cash,tab,tabSince}=saved;
 const stories=checkedEveningStories(saved.stories,day);
 const kerbCup=checkedKerbCup(saved.kerbCup,day);
 const barDutyDay=saved.barDutyDay===day?day:0;
 const selfTapPending=saved.selfTapPending===true&&!servings.stools;
 const chickenRecipe=saved.chickenRecipe===true;
 const hoganSceneDay=saved.hoganSceneDay===day?day:0;
 const hoganMemory=checkedHoganMemory(saved.hoganMemory,day);
 const kerbMorningDay=saved.kerbMorningDay===day?day:0;
 const bladder=Number.isSafeInteger(saved.bladder)&&saved.bladder>=0?Math.min(playerBladderCapacity(progress),saved.bladder):0;
 const dirtyHands=saved.dirtyHands===true,wcWarned=saved.wcWarned===true;
 return {day,cash,timGiftDay:saved.timGiftDay===day?day:0,progress,asbach:checkedAsbachStock(saved.asbach,day),cashFinds:checkedCashFinds(saved.cashFinds,day),social:checkedSocial(saved.social,day),condomPack:checkedCondomPack(saved.condomPack,day),tab,tabSince,alcohol,promilleVersion:1,rankingBeer:Number.isSafeInteger(saved.rankingBeer)&&saved.rankingBeer>=0?saved.rankingBeer:0,bladder,dirtyHands,wcWarned,wernerMood,wernerTalkDay,parentTalkDay,dartResults,servings,glassSeats,jars,jarFills,dirty,dirtyGlassSeats,cigarettes,holgerSpent,blowRounds,stories,kerbCup,barDutyDay,selfTapPending,chickenRecipe,hoganSceneDay,hoganMemory,kerbMorningDay};
}
function readLedger(){
 return roleCashGift(checkedLedger(saveJson(ledgerKey(),null))??emptyLedger());
}
let ledger=readLedger();
const evening={order:null,sip:null,arrived:[],guestStart:performance.now()/1000,leaving:null,reminderDay:0,lateStart:null,clockStart:performance.now()/1000,clockBase:20*60+15,minutes:20*60+15,ellegLeaving:null,smoke:null,group:null,laughAt:null};
function persistLedger(){
 if(!activeRun)return;
 const progress=eveningProgress();
 if(gameStarted)syncQuestRewards(progress);
 noteHighScore('werner',ledger.wernerMood);
 noteHighScore('deckel',ledger.tab);
 noteHighScore('bier',ledger.rankingBeer);
 saveWrite(ledgerKey(),JSON.stringify(ledger));
 saveGameCheckpoint();
}
function storeLedger(){
 if(!startingGame)persistLedger();
 document.querySelector('#day').textContent=ledger.day;
 document.querySelector('#cash').textContent=mark(ledger.cash);
 document.querySelector('#debt').textContent=mark(ledger.tab);
 refreshSmoke();
 refreshStatistics();
 refreshKneipenrang();
 reflectPromille();
 reflectBladder();
 refreshQuestJournal();
}
function mark(n){return (n/100).toFixed(2).replace('.',',')+' DM';}
function oldTab(){return ledger.tab>0&&ledger.tabSince<ledger.day;}
function host(){return state.late?'Lissy':'Werner';}
function readyAt(at){return !playerAsleep()&&!mustUseWc()&&state.room==='ground'&&!state.trail.length&&!state.freeTarget&&!state.freePosition&&state.node===at;}
function status(words){
 const node=document.querySelector('#order-status');
 node.hidden=!words;
 node.textContent=words;
}
function cashAvailable(){
 const order=evening.order;
 return ledger.cash-(order?.payment==='cash'&&order.phase!=='return'?order.cost:0);
}
function settle(){
 const at=state.seat;
 if(selfServiceOpen()||!at||!readyAt(at)||!ledger.tab)return;
 if(cashAvailable()===0){speak(host(),'Du hast gerade kein Bargeld mehr.',locationActions);return;}
 const payment=Math.min(cashAvailable(),ledger.tab);
 changeCash(-payment,at,host());
 rollAwayCoin(at,payment);
 ledger.tab-=payment;
 if(!ledger.tab){ledger.tabSince=0;progressRoutineAction('deckel');}
 storeLedger();
 speak(host(),ledger.tab?'Danke. Offen sind noch '+mark(ledger.tab)+'.':'Passt. Dein Deckel ist bezahlt.',locationActions);
}
function tabButton(){
 return !selfServiceOpen()&&ledger.tab&&cashAvailable()?[cashAvailable()>=ledger.tab?'Deckel bezahlen · '+mark(ledger.tab):'Deckel anzahlen · '+mark(cashAvailable()),settle]:null;
}
function tabReminder(){
 const actions=[];
 const payment=tabButton();
 if(payment)actions.push(['Zum Tresen und '+(ledger.cash>=ledger.tab?'Deckel bezahlen':'anzahlen'),()=>travel('stools',()=>{state.seat='stools';settle();})]);
 actions.push(['Später',()=>speak(playerName(),'Ich setze mich erst mal hin.')]);
 evening.reminderDay=ledger.day;
 speak('Werner','Hier, bezahl erst mal deinen Deckel, du Nabb.',actions);
}
function resetRoom(startOutside=true){
 pendingCounterOrders.length=0;
 roundServiceCall=null;
 resetAsbachSupplierCall();
 progressPopups.length=0;
 sleepSeatStarts.clear();
 resetSeatSwaps();
 resetGuestActivities();
 resetMichael();
 resetKneipenAnekdoten();
 arrangeGuestTables();
 stopMachineGame();
 resetMachineTables();
 resetPubMinigames();
 resetVendingGame();
 resetEveningScenes();
 resetLissyGreeting();
 resetLateExtras();
 resetDeckSlip();
 resetEverydayScenes();
 resetTableSideGames();
 resetRainAndCd();
 resetBarDuty();
 resetKeg();
 wernerStory=null;
 resetWernerOutfit();
 resetWernerTv();
 resetRestroomActions();
 pepperPour=null;
 evening.order=null;
 evening.sip=null;
 evening.smoke=null;
 evening.group=null;
 clearRoomReaction();
 clearTableScenes();
 resetPhoneCall();
 resetPubDetails();
 resetCleanup();
 resetCornerTable();
 resetTableTalk();
 resetKerb();
 resetKerbActivities();
 resetKerbEncore();
 resetKerbNote();
 resetBananaWeizen();
 resetHogan();
 resetRaymundo();
 resetPubEveningExtras();
 resetKai();
 resetWhisper();
 rumorOfferDay=0;
 morningRemarkAt=0;
 morningRemarkIndex=0;
 evening.arrived=[];
 evening.guestStart=performance.now()/1000;
 evening.leaving=null;
 evening.reminderDay=0;
 evening.ellegLeaving=null;
 evening.ellegWokenUntil=0;
 evening.ellegGreetingRole=null;
 evening.ellegGreetedRaymundo=false;
 clearActivities();
 state.room=startOutside?'street':'ground';state.seat=null;state.seatChoice=null;state.shirtOn=true;state.maskUntil=0;state.facing=1;
 resetFront();
 resetPubBanter();
 resetPubReactions();
 dismissSceneActions();
 resetPromille();
 resetEveningStereo();
 state.queued=null;placeTim(startOutside?'frontStreet':'entry');
 setLate(false);
 jumpTo(20*60+15);
 status('');
}
function eveningGreeting(){
 if(isAfterKerbMorning()&&state.room==='street'){speakStreet(playerName(),'Morsche. Mal sehen, wer sich nach der Kerb schon wieder blicken lässt.');return;}
 if(state.room==='street'&&firstVisitPending()){speakStreet(playerName(),firstVisitOpening());return;}
 if(state.room==='street')speakStreet(playerName(),kerb.active?kerbMealAt()==='morning'?'Endlich Kerb! Drinnen geht der Frühschoppen los.':'Endlich Kerb! Drinnen ist schon was los.':playerName()==='Holger'&&ledger.day===1?holgerPaydayLine:eveningStoryHint()||'Beim Werner brennt schon Licht.');
 else if(oldTab())tabReminder();
 else speak(playerName(),'Neuer Abend beim Werner. '+mark(ledger.cash)+' in der Tasche.');
}
function nextEvening(morning=false,openingLine=null){
 morning=morning===true;
 morning=morning===true&&afterKerbAvailable();
 if(onlineSession){
   speak(playerName(),'Diese Einladung gilt für diesen Abend. Eine neue Runde kannst du im Hauptmenü öffnen.',locationActions);
   return;
 }
 if(mustUseWc()&&!morning)return;
 if(evening.order&&evening.order.phase!=='return'&&!(eveningScenes.homeward&&evening.order.payment==='gift')){speak(playerName(),'Ich warte noch auf meine Bestellung.',locationActions);return;}
 if(!ledger.stories.kerbDate){
   const last=kerbActivityState();
   const partner=Object.keys(last.talks).find(name=>last.talks[name].danced);
   if(partner)ledger.stories.kerbDate={name:partner,day:ledger.day,hits:last.danceBest,met:false};
 }
 finishEveningProgress();
 const day=ledger.day+1;
 ledger.stories.beerSupply=checkedBeerSupply(ledger.stories.beerSupply,day,ledger.stories.gralleErrand);
 ledger={...ledger,day,asbach:checkedAsbachStock(ledger.asbach,day),social:checkedSocial(ledger.social,day),condomPack:null,cash:ledger.cash+eveningBudget(),timGiftDay:roleBonus().cash?day:0,alcohol:playerArrivalAlcohol(playerName()),bladder:0,rankingBeer:0,dirtyHands:false,wcWarned:false,servings:{},glassSeats:{},jars:{},jarFills:{},dirty:{},dirtyGlassSeats:{},holgerSpent:0,kerbCup:null,selfTapPending:false,hoganSceneDay:0,kerbMorningDay:morning?day:0};
 resetRoom();
 if(morning){jumpTo(afterKerbStart);refresh();}
 storeLedger();
 if(openingLine)speakStreet(playerName(),openingLine);
 else eveningGreeting();
}
function switchRole(role){
 const picker=document.querySelector('#role');
 if(onlineSession||mustUseWc()||!roles.includes(role)||role===selectedRole){picker.value=selectedRole;return;}
 if(evening.order&&evening.order.phase!=='return'){
   picker.value=selectedRole;
   speak(playerName(),'Ich warte noch auf meine Bestellung.',locationActions);
   return;
 }
 const t=performance.now()/1000;
 const figure=roleSwitchPosition(role,t);
 const incomingAlcohol=personAlcohol(role,t);
 const personalDay=ledger.day;
 const shared={day:ledger.day,asbach:ledger.asbach,cashFinds:ledger.cashFinds,servings:ledger.servings,glassSeats:ledger.glassSeats,jars:ledger.jars,
   jarFills:ledger.jarFills,dirty:ledger.dirty,dirtyGlassSeats:ledger.dirtyGlassSeats,holgerSpent:ledger.holgerSpent,
   kerbMorningDay:ledger.kerbMorningDay,selfTapPending:ledger.selfTapPending,blowRounds:ledger.blowRounds};
 const {houseQuests:sharedHouseQuests,questPhone,fireKey,mowerQuest:sharedMowerQuest,erwinOpener}=villageStories();
 const {gralleErrand,gralleBriefed,beerSupply,fireStationWallet,gralleInvoiceDiscount}=ledger.stories;
 const previous=selectedRole;
 const wasClosed=pubClosedForNight();
 evening.sip=null;
 evening.smoke=null;
 evening.group=null;
 toadyStory.player=null;
 toadyStory.prepared.clear();
 clearActivities();
 resetPubMinigames();
 resetVendingGame();
 resetTableSideGames();
 dismissSceneActions();
 storeLedger();
 pendingCounterOrders.length=0;
 if(evening.order?.playerTicket&&evening.order.phase!=='return'){
   evening.order=null;
   status('');
 }
 selectedRole=role;
 if(previous==='Toady'&&phoneCall.phase==='await')ringToady(t);
 // A return walk prepared for the player has no NPC route yet.
 if(previous==='Toady'&&phoneCall.phase==='toady-back'&&!phoneCall.plan){
   phoneCall.plan=phonePath('phone',phoneCall.table,nodes.phone,phoneCall.seat);
 }
 resetLissyGreeting();
 if(activeRun==='legacy')saveWrite(oldRoleKey,role);
 ledger=readLedger();
 const next=ledger;
 const completedBefore=completedQuestIds();
 ledger={...next,...shared,timGiftDay:roleBonus().cash?personalDay:0,
   cash:next.cash+Math.max(0,personalDay-next.day)*eveningBudget(next.progress),
   alcohol:Math.max(next.day===personalDay?next.alcohol:0,incomingAlcohol)};
 if(wasClosed&&!pubClosedForNight()){
   nightProgress.closed=false;
   nightProgress.lastCall=evening.minutes>=lastCallFor();
 }
 showRoleBonus();
 Object.assign(ledger.stories,{gralleErrand,gralleBriefed,beerSupply,fireStationWallet,gralleInvoiceDiscount});
 Object.assign(villageStories(),{houseQuests:sharedHouseQuests,questPhone,fireKey,mowerQuest:sharedMowerQuest,erwinOpener});
 markInheritedQuestRewards(completedBefore);
 if(next.day!==personalDay){
   ledger.rankingBeer=0;
   ledger.bladder=0;
   ledger.dirtyHands=false;
   ledger.wcWarned=false;
 }
 const returningGuest=guestRoutes.find(guest=>guest.name===previous);
 if(returningGuest&&!evening.arrived.includes(previous)&&t-evening.guestStart>=arrivalDelay(returningGuest)+returningGuest.plan.duration)
   evening.arrived.push(previous);
 evening.arrived=evening.arrived.filter(name=>name!==role);
 evening.sleeping=ledger.alcohol>=playerSleepThreshold();
 evening.autoShirt=false;
 evening.autoBoxers=false;
 state.shirtOn=true;
 state.maskUntil=0;
 eveningScenes.tvSeated=false;
 placeTim(figure.node);
 state.seat=figure.seat;
 state.seatChoice=figure.choice;
 state.x=figure.pos[0];
 state.y=figure.pos[1];
 updateCamera(0,true);
 refresh();
 storeLedger();
 speak(role,'Du spielst jetzt als '+displayGuestName(role)+'. Aktiv ist der Fortschritt dieser Figur.',locationActions);
}

function roleSwitchPosition(role,t){
 const current={node:state.node,seat:state.seat,choice:state.seatChoice,pos:[state.x,state.y]};
 if(state.room!=='ground')return current;
 if(role==='Holger'&&holgerAtTable(t))
   return {node:'regulars',seat:'regulars',choice:seating.regulars[2],pos:holgerSeat};
 if(role==='Kai'&&kaiVisible()){
   const pos=kaiPosition(t);
   return {node:pos[1]<175?'stools':'regulars',seat:null,choice:null,pos};
 }
 if(role==='Raymundo'&&raymundoVisible()&&!raymundo.path)
   return {node:raymundo.at,seat:null,choice:null,pos:raymundoPosition(t)};
 const guest=guestRoutes.find(entry=>entry.name===role);
 if(!guest||!canJoinTable(role))return current;
 const spot=guestSeat(role,guest.seat,t);
 if(spot.walking)return current;
 const at=guestTable(role,guest.start);
 return {node:at,seat:at,choice:seatAt(at,...spot.pos),pos:spot.pos};
}
function nameOf(at){return roomNames[at]??'Vierertisch '+at.slice(-1);}
function tablePicker(){
 speak(playerName(),'Wo setze ich mich hin?',Object.keys(seats).filter(at=>at.startsWith('table')).map(at=>[nameOf(at),()=>travel(at,()=>tableVisit(at))]));
 actionsMenu.open=true;
}
function tableVisit(at){
 state.seat=at;
 speak(playerName(),at==='regulars'?'Hier ist noch ein Platz am Stammtisch.':'Ich setze mich an '+nameOf(at)+'.',locationActions);
}
function regulars(){tableVisit('regulars');}
function canCallIntoPub(){
 return state.room==='ground'&&!hallwayVisible()&&!playerAsleep()&&!mustUseWc()&&!dartFocus()&&
   !state.trail.length&&!state.freeTarget;
}
function callIntoPub(target=null){
 if(!canCallIntoPub())return;
 progressRoutineAction('gruss');
 storeLedger();
 const who=displayGuestName(playerName());
 const guests=[...new Set(visiblePeople.map(({name})=>name))]
   .filter(name=>name!==playerName()&&!personAsleep(name));
 const replies=target?guests.filter(name=>name===target):
   [...guests.filter(name=>name!=='Werner'&&name!=='Lissy'),...guests.filter(name=>name==='Werner'||name==='Lissy')].slice(0,2);
 speak(playerName(),target?'Hallo, '+target+'!':'Hallo zusammen!',locationActions);
 for(const name of replies){
   const line=name==='Lissy'?'Hi, '+who+'!':name==='Werner'?'Ei, hallo, '+who+'!':'Servus, '+who+'!';
   showSceneSpeech(name,line,4.2,{defer:true});
 }
}
function canOrderInPub(){
 return pubEveningOpen()&&!dartFocus();
}
let orderMenuParent=null;
function backFromOrderMenu(at){
 const parent=orderMenuParent;
 orderMenuParent=null;
 if(parent){
   if(parent.figure&&parent.figure===inspectedFigure&&parent.source===null){
     parent.figure.source=null;
     parent.figure.parents.length=0;
     renderFigureActions(parent.figure,personOptions(parent.figure.name));
   }else setActionMenu(parent.source??locationActions);
 }else setActionMenu(locationActions);
 actionsMenu.open=true;
}
function orderingActions(at){
 const call=at!=='stools';
 const open=menu=>()=>{
   if(!canOrderInPub())return;
   const figure=currentFigureAction();
   const parent={figure,source:figure?figure.source:actionMenuSource};
   const show=()=>{
     if(!canOrderInPub()||!readyAt(at))return;
     state.seat=at;
     orderMenuParent=parent;
     menu(at,call);
   };
   if(readyAt(at))show();
   else travel(at,show);
 };
 return [['Getränkekarte',open(drinkMenu)],['Speisekarte',open(foodMenu)],...(call?[['Runde ausgeben',open(callRoundService)]]:[])];
}
function locationActions(){
 if(hallwayVisible())return foyerActions();
 const at=state.seat;
 const seated=Object.hasOwn(seats,at)&&readyAt(at);
 const fixed=canOrderInPub()?orderingActions(seated?at:'stools'):[];
 const actions=seated?(at==='stools'?counterActions():tableActions(at)):[];
 if(seated){
   if(at==='stools')fixed.push(['Werner an der Theke ablösen',askBarDuty],['Mit Werner unterhalten',talkToWerner]);
   else fixed.push(['Karten spielen',()=>cards(at)],['Am Tisch zuhören',()=>listenAtTable(at)],
     ['Karten schnippen',()=>openCoasterFlip(at,true)],['Bierdeckel schnippen',()=>openCoasterFlip(at)]);
 }
 if(state.room==='ground'&&!playerAsleep()&&!mustUseWc()&&pubEveningOpen()){
   if(!personAsleep('Lissy'))fixed.push(['Mit Lissy sprechen',talkToLissy]);
   fixed.push(...pubFindAction('scheinwerfer'),...pubFindAction('rimhorn2026'));
 }
 if(state.room==='ground'&&!playerAsleep())fixed.push(['Orte und Spiele',()=>{
   placesMenu.open=true;
   placesMenu.scrollIntoView?.({block:'nearest'});
 }]);
 if(playerName()==='Raymundo'&&state.room==='ground'&&!state.trail.length&&!state.freeTarget&&!dartFocus()&&!playerAsleep()){
   actions.unshift(['Jemandem ’ne Kassette ins Ohr drücken',mundiPlayerTalk]);
 }
 if(canCallIntoPub()){
   actions.unshift(['In die Runde grüßen',()=>callIntoPub()],['Werner laut begrüßen',()=>callIntoPub('Werner')],
     ['Lissy laut begrüßen',()=>callIntoPub('Lissy')]);
   if(shirtlessArt[playerName()])actions.push([state.shirtOn?'T-Shirt ausziehen':'T-Shirt anziehen',()=>{
     toggleShirt();setActionMenu(locationActions);
   }]);
   if(smokingAllowed()&&ledger.cigarettes&&!evening.smoke)actions.push(['Zigarette rauchen',startSmoke]);
   if(!readyAt('stools')&&ledger.servings.stools==='beer')actions.push(['Bier am Tresen holen',()=>clickServing('stools')]);
 }
 if(at==='regulars'&&readyAt(at))actions.push(['Alten Bierdeckel unter die Lampe halten',findLampCoaster]);
 if(state.room==='ground'&&foundSecrets().found.includes('kerbkassette')&&(state.node==='phone'||at==='stools'))
   actions.push(['Kassette Seite B einlegen',playKerbCassette]);
 if(readyAt('stools')&&canDecorateElleg())actions.push(['Schlafenden Elleg dekorieren',openEllegDecoration]);
 actions.push(...stammplatzActions(at),...cassetteAnnouncementActions(),...groupPhotoActions());
 const tray=playerTrayAction();
 if(tray)actions.unshift(tray);
 if(skillLevel('glasses')>=3&&ledger.stories.busyShiftOfferDay===ledger.day&&ledger.barDutyDay!==ledger.day&&
   state.room==='ground'&&!state.late&&!playerAsleep()&&!mustUseWc())
   actions.unshift(['Werner bei vollem Laden ablösen',askBarDuty]);
 if(canPlayLamps())actions.push(lampAction());
 return [...fixed,...actions];
}
function bar(){
 state.seat='stools';
 if(firstVisitPending()&&!state.late){
   firstVisitAtCounter();
   return;
 }
 if(ledger.stories.lost&&ledger.stories.lost.day<ledger.day){
   speak('Lissy','Da liegt noch deine '+lostItemNames[ledger.stories.lost.item]+' von gestern hinterm Tresen.',locationActions);
   actionsMenu.open=true;
   return;
 }
 if(selfServiceOpen()||ledger.selfTapPending){
   speak(playerName(),ledger.selfTapPending?'Mein gezapftes Bier steht am Tresen. Der Strich fehlt noch.':
     'Werner ist hinten. Bis Lissy kommt, zapfen wir selber.',locationActions);
   actionsMenu.open=true;
   return;
 }
 if(oldTab()&&evening.reminderDay!==ledger.day){
   evening.reminderDay=ledger.day;
   speak('Werner','Hier, bezahl erst mal deinen Deckel, du Nabb.',locationActions);
 }else{
   const name=host();
   const greeting=wernerLine('Na, '+playerName()+'. Was darf’s sein?',
     'Ah, '+playerName()+'! Schön, dass du wieder da bist. Was kriegste?',
     'Na, '+playerName()+'. Sag, was du willst, ich hab zu tun.');
   speak(name,state.late?'Der Werner ist hinten vorm Fernseher. Was brauchst du noch?':greeting,locationActions);
 }
}
let roundServiceCall=null;
function roundServiceBusy(allowSelfService=false){
 return evening.order||cleanupJob||tapGame||wernerStory||asbachSupplierCalling()||!allowSelfService&&selfServiceOpen()||corner.delivery||
   (host()==='Lissy'?(sockScene||phoneActor('Lissy')||lissyAtStereo()):
     (nightProgress.beerStart!==null||wernerCopyScene||currentTill(performance.now()/1000)));
}
function callRoundService(at){
 if(!canOrderInPub()||!readyAt(at)||roundServiceCall)return;
 roundServiceCall={at,day:ledger.day,role:playerName(),parent:orderMenuParent};
 speak(playerName(),host()+', kommst du mal zu uns an den Tisch? Ich geb eine Runde aus.',locationActions,{immediate:true});
}
function advanceRoundService(t){
 const call=roundServiceCall;
 if(!call)return;
 if(!canOrderInPub()||!readyAt(call.at)||call.day!==ledger.day||call.role!==playerName()){
   roundServiceCall=null;
   return;
 }
 if(!call.plan){
   if(roundServiceBusy())return;
   call.name=host();
   call.plan=planFor(call.at,'beer');
   call.begin=t;
   return;
 }
 if(t<call.begin+call.plan.duration)return;
 if(!call.menu){
   if(document.querySelector('dialog[open]'))return;
   orderMenuParent=call.parent;
   dismissSceneActions();
   call.menu=()=>roundOrderChoices(call);
   runPlayerSpeech(()=>speak(call.name,'Bin da. Was darf es für eure Runde sein?',call.menu,{immediate:true}));
   actionsMenu.open=true;
   if(compactMenus?.matches)showMobilePanel(mobileActionsPanel.id);
 }else if(!actionsMenu.open||actionMenuSource!==call.menu){
   roundServiceCall=null;
 }else if(call.availability!==roundOrderAvailability(call.at,t)){
   setActionMenu(call.menu);
 }
}
function drawRoundService(t){
 const call=roundServiceCall;
 if(!call?.plan)return false;
 const progress=limit((t-call.begin)/call.plan.duration);
 const [x,y]=along(call.plan,progress);
 const [behind]=along(call.plan,Math.max(0,progress-.02));
 const [ahead]=along(call.plan,Math.min(1,progress+.02));
 const face=progress===1?Math.sign(state.x-x):Math.sign(ahead-behind);
 if(call.name==='Werner')sprite(80,130,'Lissy',t);
 else if(state.late)drawWernerAtTv(t);
 sprite(x,y,call.name,t,progress<1,null,face||1);
 return true;
}
function roundOrderAvailability(at,t){
 return [roundDrinkers(at,t).length,orderCashAvailable(),asbachAvailable()].join('|');
}
function roundOrderChoices(service){
 const {at}=service;
 const t=performance.now()/1000;
 const guests=roundDrinkers(at,t);
 const count=guests.length+1;
 service.availability=roundOrderAvailability(at,t);
 const back=['Zurück',()=>{roundServiceCall=null;backFromOrderMenu(at);}];
 const choices=[];
 if(!guests.length){
   choices.push(['Freunde an den Tisch rufen',()=>{roundServiceCall=null;inviteFriends(at,'round');}]);
 }else{
   for(const key of ['asbach','beer','weizen']){
     const cost=count*drinks[key].cost;
     const reason=cost>orderCashAvailable()?'Dafür fehlt mir Bargeld.':key==='asbach'&&asbachAvailable()<count*asbachServing?'Der Asbach reicht nicht für alle.':'';
     choices.push([drinks[key].name+' · '+count+' × '+mark(drinks[key].cost)+' = '+mark(cost)+(reason?' · '+reason:''),()=>{
       if(count!==holgerRoundSize(at)){setActionMenu(service.menu);return;}
       if(queuePlayerOrder({key,at,target:at,payment:'cash',call:true,fill:'beer',round:count}))roundServiceCall=null;
     },{disabled:Boolean(reason)}]);
   }
 }
 return [...choices,back];
}
function actionList(at,call){
 const actions=[];
 if(currentKerbNote())actions.push(['Kerbzettel ansehen',openKerbNote]);
 if(lostCoin)actions.push(['Weggerollten Fünfer suchen',()=>openCoinSearch()]);
 if(at==='table3')actions.push([foundSecrets().found.includes('stuhlmuenze')?'Münzsuche wiederholen':'Unter den Stühlen suchen',()=>openCoinSearch(true)]);
 if(doorDraft)actions.push(['Tür zumachen',closeDraftDoor]);
 if(forgottenAt()===at){
   if(ledger.stories.lost.item==='jacket')actions.push(['Bomberjacke ansehen',inspectForgottenJacket]);
   actions.push([lostItemNames[ledger.stories.lost.item]+' mitnehmen',takeForgottenItem]);
 }
 const item=ledger.servings[at];
 if(item==='machine')actions.push(['Jungs rufen',()=>inviteFriends(at)]);
 if(weizenMixup(at)){
   actions.push(['Vertauschte Weizen klären',()=>showWrongWeizen(at)]);
 }else if(item&&toadyNeedsInsulin(at)){
   if(!toadyPreparing(at))actions.push(['Insulin spritzen',()=>prepareToadyServing(at)]);
 }else if(item==='machine'){
   actions.push([evening.group?.at===at?'Trinkrunde anhalten':'An den Strohhalmen trinken · '+ledger.jars[at]+' ml',()=>{
     if(evening.group?.at===at){stopMachineGame();speak(playerName(),'Kurze Pause.',locationActions);}
     else startGroup(at);
   }]);
 }else if(item==='eggs'){
   if(!eggFeast)actions.push(['Eierpfanne teilen',()=>beginEggFeast()]);
 }else if(item&&!sharedLastChicken(at)&&!(at==='regulars'&&sharedFinalCutlet()))actions.push([drinks[item].name+(drinks[item].drink?' trinken':' essen'),()=>consume(at)]);
 if(item==='beer'&&!evening.sip)actions.push(['Peperonibrühe ins Bier kippen',()=>mixPepperBeer(at)]);
 if(item==='pepperbeer')actions.push(['Peperoni-Bier ansehen',()=>openQuestItemDetail(drinks.pepperbeer.art,drinks.pepperbeer.name)]);
 if(glassToDrop(at))actions.push(['Glas herunterwerfen',()=>dropGlass(at)]);

 if(selfServiceOpen()&&!evening.order&&!ledger.servings.regulars&&!kitchenIsClosed()){
   actions.push(['Eierpfanne für alle · '+mark(drinks.eggs.cost),()=>choosePayment('eggs',at,call)]);
 }
 return actions;
}
function counterActions(){
 const actions=actionList('stools',false);
 if(host()==='Lissy')actions.push(...lissyQuestAdvice(),...lissyInventoryAdvice(),...mowerLissyActions());
 actions.push(...openVillageErrandActions(host()));
 actions.push(['Kristall hinter der Theke betrachten',inspectWernerCrystal],['Bravo-Hits-CDs an der Anlage ansehen',openBravoHits]);
 if(ledger.stories.gralleBeerDue)actions.unshift(['Werners Freibier einlösen',claimGralleBeer]);
 actions.push(...lampSpoonAction());
 actions.push(fernetBottleAction(),himbiBottleAction(),...ellegFernetActions(),...glaserActions('stools'),...foundItemQuestions('Werner'),...pubFindAction('ellegkarte'),...pubFindAction('pumafigur'),
   ...pubFindTalkOptions('Werner'),...pubFindTalkOptions('Lissy'),...pubFindTalkOptions('Elleg'),...breakfastFollowupActions(host()),...keepsakePubActions('Lissy'),...gralleErrandActions(),...asbachCounterActions(),...youthFireStationHint(),...localCounterStoryActions(),...pubEveningCounterActions(),...pubRequestActions());
 if(canRedistributeSkills())actions.push(['Skillpunkte neu verteilen',offerSkillRedistribution]);
 if(firstVisitPending()&&!state.late)actions.unshift(['Bei Werner und Lissy vorstellen',firstVisitAtCounter]);
 if(host()==='Werner')actions.push(...wernerKerbTreeActions(counterActions),...wernerSecretTrade(),...erwinWernerActions());
 if(keg?.phase==='empty'&&host()==='Werner')actions.unshift(['Beim Fasswechsel helfen',openKeg]);
 if(cdSkip)actions.unshift(['Nach der springenden CD schauen',cdSkipMenu]);
 if(!ledger.servings.stools&&(!evening.order&&(selfServiceOpen()||ledger.selfTapPending))){
   actions.unshift([ledger.selfTapPending?'Über den Strich entscheiden':'Selbst ein Bier zapfen',openSelfTap]);
 }
 const pay=tabButton();
 if(pay)actions.push(pay);
 if(host()==='Werner')actions.push(['Schweinsmaske zeigen',showMask],['Werner, mach die Anlage an',()=>{speak('Werner','Jawohl, ich mache alles. Die Anlage läuft.',locationActions);turnOnGameMusic();}],['Barbie Girl wünschen',requestBarbieGirl],...wernerVolumeActions());
 const slip=deckSlipAction();
 if(slip)actions.unshift(slip);
 else if(ledger.day%3===1&&!ledger.stories.deckSlip&&ledger.stories.deck?.day!==ledger.day&&playerName()!=='Toady'&&host()==='Werner')actions.push(['Bierdeckel ansehen',offerWrongCoaster]);
 actions.push(...wernerMemoryActions());
 return repeatedTopicsLast(actions);
}
function tableActions(at){
 const actions=actionList(at,true);
 actions.push(...glaserActions(at),...storySkillActions(at),...(at==='regulars'?[...marioTableActions(),...houseQuestTableActions(),...kaiReportTableActions(),...anonymousGiftActions(),...ellegClosingActions(),...finalCutletActions()]:[]));
 if(at==='regulars'){
   actions.push(...pubFindAction('schneepackung'));
   actions.push(['Mallorca-Foto an der Wand betrachten',inspectMallorcaPhoto],
     ['Hirschgemälde an der Wand betrachten',inspectDeerPainting]);
   if(canTellBreakfastStory())actions.unshift(['Vom verschobenen Frühschoppen erzählen',tellBreakfastStory]);
   actions.push(...aceClueActions(playerName()),...keepsakePubActions(playerName()),...villageErrandTalkActions(playerName()));
 }
 const escort=at==='regulars'&&holgerEscortAction();
 if(escort)actions.unshift(escort);
 const rumor=kerbRumorTableAction(at);
 if(rumor)actions.unshift(rumor);
 actions.push(...whisperActions(at));
 const reunion=at==='regulars'&&kerbReunionName();
 if(reunion)actions.unshift([reunion.split(' aus ')[0]+' wiedersehen',openKerbReunion]);
 if(cdSkip)actions.push(['Zur springenden CD',()=>travel('stools',cdSkipMenu)]);
 if(cardGroup(at).length){
   actions.push(['Würfeln mit dem Lederbecher',()=>openDiceCup(at)]);
   if(ledger.stories.quizDay!==ledger.day)actions.push(['Eine Frage am Stammtisch',()=>tableQuiz(at)]);
 }
 const roundGuest=returnRoundGuest(at);
 if(roundGuest)actions.unshift([roundGuest+' möchte dir ein Bier ausgeben',()=>offerReturnRound(roundGuest,at)]);
 if(selfServiceOpen())actions.push(['Zum Zapfhahn am Tresen',()=>travel('stools',bar)]);
 if(canAskLastKitchenPlate(at))actions.push(['Lissy um eine letzte Portion bitten',()=>askLastKitchenPlate(at)]);
 if(at==='table5'&&corner.seated&&!corner.barVisit){
   for(const [person,name] of Object.entries(cornerNames))actions.push(['Mit '+name+' flirten',()=>startCornerFlirt(person)]);
 }
 if(onlineSession)actions.unshift(['Kartenblasen zu zweit',()=>startOnlineGame('cards')]);
 actions.push(...tomorrowOptions(at));
 if(ledger.servings[at]!=='machine')actions.push(['Jungs an den Tisch rufen',()=>inviteFriends(at,'talk')]);
 const pay=tabButton();
 if(pay)actions.push(pay);
 for(const [name, talk] of [['Toady',talkToady],['Idde',talkIdde]]){
   if(canJoinTable(name)&&guestTable(name,'regulars')===at&&(name!=='Toady'||!phoneActor(name)))actions.push(['Mit '+name+' reden',talk]);
 }
 return actions;
}
function menuItemActions(key,order){
 const item=drinks[key];
 const size=item.weizen?' · 0,5 l':'';
 const price=mark(item.cost);
 const options=[[item.name+size+' · '+price,order]];
 if(item.art){
   const details=item.ml?(item.ml/1000).toLocaleString('de-DE')+' l · '+price:price;
   options.push([item.name+' ansehen',()=>openQuestItemDetail(item.art,item.name,details),{keepOpen:true}]);
 }
 return options;
}
function showMenu(at,call,title,keys){
 const options=keys.flatMap(key=>menuItemActions(key,()=>selectMenuItem(key,at,call)));
 options.push(['Zurück',()=>backFromOrderMenu(at)]);
 speak(playerName(),title,options);
 actionsMenu.open=true;
}
function drinkMenu(at,call){
 if(selfServiceOpen()||at==='stools'&&ledger.selfTapPending){
   const options=[[ledger.selfTapPending?'Über den Strich entscheiden':'Selbst ein Bier zapfen',()=>travel('stools',()=>{
     state.seat='stools';
     if(ledger.servings.stools||evening.order)showOrderWait('stools','stools',openSelfTap,()=>drinkMenu('stools',false));
     else openSelfTap();
   })],['Zurück',()=>backFromOrderMenu(at)]];
   speak(playerName(),'Getränkekarte · Selbst zapfen',options);
   actionsMenu.open=true;
   return;
 }
 showMenu(at,call,'Getränkekarte',kerb.active?[drinkMenuItems[0],'massbier',...drinkMenuItems.slice(1)]:drinkMenuItems);
}
function foodMenu(at,call){
 const meal=isAfterKerbMorning()?'hering':kerbMealAt();
 const keys=selfServiceOpen()?(kitchenIsClosed()?[]:['eggs']):
   kitchenIsClosed()?foodMenuItems.filter(key=>!kitchenOrder(key)):foodMenuItems;
 const specials=meal&&meal!=='morning'?[meal]:[];
 showMenu(at,call,kitchenIsClosed()&&!specials.length?'Speisekarte · Küche ist zu':'Speisekarte',[...specials,...keys]);
}
function selectMenuItem(key,at,call){
 if(key==='schnitzel'){
   const options=['schnitzel',...schnitzelChoices].flatMap(choice=>
     menuItemActions(choice,()=>choosePayment(choice,at,call)));
   options.push(['Zurück',()=>foodMenu(at,call)]);
   speak(playerName(),'Welches Schnitzel?',options);
   return;
 }
 if(key==='machine'){
   const options=['asbach','beer'].flatMap(fill=>[
     ['Mit '+drinks[fill].name,()=>choosePayment(key,at,call,fill)],
     ['Saufmaschine mit '+drinks[fill].name+' ansehen',()=>inspectMachine(fill),{keepOpen:true}],
   ]);
   options.push(['Zurück',()=>drinkMenu(at,call)]);
   speak(playerName(),'Was kommt in die Saufmaschine?',options);
   return;
 }
 choosePayment(key,at,call);
}
let pepperPour=null;
function mixPepperBeer(at){
 if(!readyAt(at)||ledger.servings[at]!=='beer'||evening.sip)return;
 pepperPour={at,begin:performance.now()/1000};
 ledger.servings[at]='pepperbeer';
 storeLedger();
 speak(playerName(),'Ah, viel besser!',locationActions);
}
const pendingCounterOrders=[];
function choosePayment(key,at,call,fill='asbach'){
 const target=key==='eggs'?'regulars':at;
 const item=drinks[key];
 const back=()=>{
   if(isSchnitzel(key))selectMenuItem('schnitzel',at,call);
   else if(key==='machine')selectMenuItem(key,at,call);
   else if(item.drink)drinkMenu(at,call);
   else foodMenu(at,call);
 };
 const pay=payment=>queuePlayerOrder({key,at,target,payment,call,fill});
 if(!readyAt(at)){
   travel(at,()=>choosePayment(key,at,call,fill));
   return;
 }
 if(item.cost===0){pay('cash');return;}
 const actions=[];
 const cash=orderCashAvailable();
 if(cash>=item.cost)actions.push(['Bar zahlen · '+mark(item.cost),()=>pay('cash')]);
 const tab=canUseTab();
 if(tab)actions.push(['Auf den Deckel · '+mark(item.cost),()=>pay('tab')]);
 actions.push(['Zurück',back]);
 const price=item.name+' kostet '+mark(item.cost)+'.'+(target!==at?' Die Pfanne kommt an den Stammtisch.':'');
 const words=tab?(cash<item.cost?'Das freie Bargeld reicht nicht. Auf den Deckel?':price):
   price+' '+(cash<item.cost?'Dein freies Bargeld reicht gerade nicht. ':'')+'Einen Deckel gibt’s ab Grallegänger.';
 speak(playerName(),words,actions);
 actionsMenu.open=true;
}
function orderPlaceBlocked(at){
 return ledger.servings[at]||mealInProgressAt(at)||at==='stools'&&ledger.selfTapPending;
}
function orderCashAvailable(){
 const serving=evening.order;
 const committed=serving?.payment==='cash'&&serving.phase!=='return'?serving.cost:0;
 const queued=pendingCounterOrders.reduce((sum,order)=>sum+(order.payment==='cash'?order.cost:0),0);
 return Math.max(0,ledger.cash-committed-queued);
}
function queuePlayerOrder({key,at,target,payment,call,fill,round=0}){
 if(!canOrderInPub()||!readyAt(at))return false;
 const item=drinks[key],cost=item.cost*(round||1);
 const name=kitchenOrder(key)?'Lissy':host();
 if(payment==='cash'&&orderCashAvailable()<cost||payment==='tab'&&!canUseTab()){
   speak(name,'Dafür reicht dein freies Bargeld oder dein Deckel gerade nicht.',locationActions,{immediate:true});
   return false;
 }
 if(kerbSpecial(key)&&kerbMealAt()!==key&&!(key==='hering'&&isAfterKerbMorning())){
   speak(name,key==='hering'?'Den Hering gibt’s nur zum Mittag.':'Bratwurst gibt’s abends ab sechs.',locationActions,{immediate:true});
   return false;
 }
 if(kitchenOrder(key)&&!kerbSpecial(key)&&kitchenIsClosed()){
   speak(name,'Die Küche ist schon zu.',locationActions,{immediate:true});
   return false;
 }
 const seat=at===target?seating[target].indexOf(playerSeatAt(at,performance.now()/1000)):null;
 const guests=round?planRoundGlasses(target,round,performance.now()/1000):null;
 pendingCounterOrders.push({key,at,target,payment,call,fill,round,guests,seat,cost});
 speak(name,'Bestellung ist notiert. '+(ledger.servings[target]?
   'Wenn du am Platz fertig bist, bring ich dir die nächste.':'Sobald ich fertig bin, bist du dran.'),locationActions,{immediate:true});
 return true;
}
function advancePendingCounterOrder(){
 if(pubClosedForNight()){pendingCounterOrders.length=0;return;}
 if(!pendingCounterOrders.length||roundServiceCall?.plan||roundServiceBusy(true)||state.room!=='ground')return;
 const index=pendingCounterOrders.findIndex(order=>!orderPlaceBlocked(order.target)&&!kitchenBusyForOrder(order.key)&&
   (order.key==='eggs'||!selfServiceOpen())&&(!order.waitingForKeg||keg?.phase!=='empty'));
 if(index<0)return;
 const order=pendingCounterOrders[index];
 if(order.payment==='cash'&&ledger.cash<order.cost){
   pendingCounterOrders.splice(index,1);
   speak(host(),'Für die vorgemerkte Bestellung reicht das Bargeld jetzt nicht mehr.',locationActions,{immediate:true});
   return;
 }
 if(order.round&&asbachAmount(order.key,order.fill)*order.round>asbachAvailable()){
   pendingCounterOrders.splice(index,1);
   speak(host(),'Der Asbach reicht für die vorgemerkte Runde gerade nicht mehr.',locationActions,{immediate:true});
   return;
 }
 const started=startOrder(order.key,order.target,order.payment,order.call,order.round,order.fill,order.round?playerName():null,
   false,null,null,order.at,order);
 if(started||!order.waitingForKeg||keg?.phase!=='empty'&&kegPanel.hidden)pendingCounterOrders.splice(index,1);
}
function kitchenBusyForOrder(key){
 return kitchenOrder(key)&&(sockScene||phoneActor('Lissy')||lissyAtStereo());
}
function showOrderWait(at,target,retry,back){
 const text=!readyAt(at)?'Geh erst wieder an deinen Platz.':ledger.servings[target]?
   'Hier steht noch eine Bestellung für '+nameOf(target)+'.':target==='stools'&&ledger.selfTapPending?
   'Für das gezapfte Bier fehlt noch der Strich.':mealInProgressAt(target)?
   'Hier wird gerade noch gegessen.':evening.order?
   'Es wird gerade eine andere Bestellung fertig. Versuch’s gleich noch mal.':'Das Bargeld reicht gerade nicht.';
 speak(playerName(),text,[['Noch mal versuchen',retry],['Zurück',back]]);
 actionsMenu.open=true;
}
function walkPlan(path,speed){
 let length=0;
 const points=path.map((pos,index)=>{
   if(index)length+=Math.hypot(pos[0]-path[index-1][0],pos[1]-path[index-1][1]);
   return {pos,length};
 });
 return {points,length,duration:length/speed};
}
function along(plan,progress){
 const distance=Math.max(0,Math.min(1,progress))*plan.length;
 let previous=plan.points[0];
 for(const next of plan.points.slice(1)){
   if(next.length>=distance&&next.length>previous.length){
     const ratio=(distance-previous.length)/(next.length-previous.length);
     return previous.pos.map((value,i)=>value+(next.pos[i]-value)*ratio);
   }
   previous=next;
 }
 return previous.pos;
}
function kerbSpecial(key){return key==='hering'||key==='bratwurst';}
function kitchenOrder(key){return kerbSpecial(key)||isSchnitzel(key)||key==='chicken'||key==='eggs'||key==='fries'||key==='odenwaldpizza';}
const chickenSecret='Die Gewürzmischung ist aus der Metro.';
function showChickenRecipe(){
 if(!ledger.chickenRecipe){
   ledger.chickenRecipe=true;
   storeLedger();
 }
 speak('Lissy',chickenSecret,locationActions);
}
function planFor(at,key,dispenser=null){
 const from=kitchenOrder(key)?'kitchen':'server';
 if(at==='stools'&&from==='server')return walkPlan([dispenser??serviceShop,[147,110]],62);
 const stops=route(from,at).map(id=>nodes[id]);
 if(at==='regulars')stops.push([196,225]);
 if(dispenser)stops.unshift(dispenser,nodes[from]);
 else stops.unshift(nodes[from]);
 return walkPlan(stops,75);
}
function startOrder(key,at,payment,call,round=0,fill='asbach',roundBy=null,kitchenFinale=false,whisper=null,guest=null,origin=at,ticket=null){
 const item=drinks[key];
 const cost=whisper?0:item.cost*(round||1);
 if(roundServiceCall?.plan&&roundBy!==playerName())return false;
 if((selfServiceOpen()||tapGame||wernerStory)&&key!=='eggs'||evening.order||ledger.servings[at]||
   asbachSupplierCalling()||mealInProgressAt(at)||(!guest&&!ticket&&!readyAt(origin))||
   at==='stools'&&ledger.selfTapPending||(key==='eggs'&&at!=='regulars')||(payment==='cash'&&ledger.cash<cost))return false;
 if(payment==='tab'&&!canUseTab()){
   speak('Werner','Ich muss dich erst besser kennen. Ab Grallegänger schreib ich dir einen Deckel.',locationActions);
   return false;
 }
 if(kerb.active&&evening.minutes>=closingTimeFor()){
   speak('Lissy','Für heute ist Schluss. Macht euch heim!',locationActions);
   return false;
 }
 if(!ticket&&kerbSpecial(key)&&kerbMealAt()!==key&&!(key==='hering'&&isAfterKerbMorning())){
   speak('Lissy',key==='hering'?'Den Hering gibt’s nur zum Mittag.':'Bratwurst gibt’s abends ab sechs.',locationActions);
   return false;
 }
 if(kitchenOrder(key)&&!kerbSpecial(key)&&kitchenIsClosed()&&!kitchenFinale&&!ticket){
   speak('Lissy','Die Küche ist schon zu.',locationActions);
   return false;
 }
 const name=kitchenOrder(key)?'Lissy':host();
 const accepts=key==='eggs'?host():name;
 let available=asbachAvailable();
 const whisperItems=whisper?whisperOrders[whisper.heard].items.map(item=>{
   if(item!=='asbach')return item;
   if(available<asbachServing)return 'mariacron';
   available-=asbachServing;
   return item;
 }):null;
 if(round&&asbachAmount(key,fill)*round>available)return false;
 if(!whisper&&asbachAmount(key,fill)*(round||1)>available){
   if(key==='asbach'){
     if(!guest)offerMariacron(at,payment,call);
     return false;
   }
   if(!guest){
     speak(host(),'Für die Saufmaschine reicht der Asbach nicht mehr. Mit Bier geht sie noch.',[
       ['Mit Bier nehmen',()=>startOrder(key,at,payment,call,0,'beer')],['Zurück zur Getränkekarte',()=>drinkMenu(at,call)],
     ]);
     actionsMenu.open=true;
     return false;
   }
   fill='beer';
 }
 const asbachMl=whisperItems?whisperItems.reduce((sum,key)=>sum+asbachAmount(key),0):asbachAmount(key,fill)*(round||1);
 if(!guest&&(key==='beer'||key==='massbier')&&!round&&!whisper&&name==='Werner'){
   if(ticket?.waitingForKeg&&keg?.phase==='empty')return false;
   if(kegBlocksBeer(performance.now()/1000,()=>{if(!ticket)startOrder(key,at,payment,call);})){
     if(ticket)ticket.waitingForKeg=true;
     return false;
   }
 }
 if(!guest&&name==='Werner'&&(item.drink||key==='machine'))prepareRoomAudio();
 const t=guest?.time??performance.now()/1000;
 const perSeat=key!=='eggs'&&key!=='machine'&&!kitchenFinale;
 const glassSeat=perSeat?ticket?.seat??seating[at].indexOf(guest?.seat??playerSeatAt(at,t)):null;
 const begin=name==='Werner'?Math.max(nightProgress.beerStart!==null?wernerDrinkEnds():t,wernerCopyScene?.end??0):
   Math.max(t,sockScene?.end??0);
 const dispensesAsbach=whisperItems?whisperItems.includes('asbach'):key==='asbach';
 let plan=planFor(at,key,dispensesAsbach?asbachStaffPosition(name):null);
 const plateService=name==='Lissy'&&!whisper&&Object.hasOwn(mealPlates,key);
 const serviceFace=at==='regulars'||at==='stools'?-1:1;
 if(plateService){
   const handoff=trayFootFor(foodServingSpot(at,key,glassSeat),serviceFace,name);
   plan=walkPlan([...plan.points.map(point=>point.pos),handoff],75);
 }
 evening.order={key,at,payment,name,cost,round,roundBy,fill,glassSeat,begin,kitchenFinale,guest:guest?.name,playerTicket:Boolean(ticket),phase:'call',waitingForCleanup:Boolean(cleanupJob),prep:kitchenOrder(key)?3.1:2.2,dispensesAsbach,asbachMl,plan,plateService,serviceFace};
 if(isSchnitzel(key)&&roomAudio)loadRoomSound(schnitzelKnockSound);
 if(round){
   evening.order.roundDrinks=ticket?.guests??planRoundGlasses(at,round,t);
   if(ticket)evening.order.roundGuests=evening.order.roundDrinks.map(({name})=>name).filter(Boolean);
   raymundoRoundRemark(t);
 }
 if(whisper){
   evening.order.whisper=whisper;
   evening.order.whisperItems=whisperItems;
   speak(name,'So hab ich’s gehört. Kommt gleich.',locationActions);
   status('Stille Post · '+nameOf(at));
   return true;
 }
 if(guest){
   const line=key==='machine'?'Werner, eine Saufmaschine mit '+drinks[fill].name+'!':item.call;
   if(guest.sponsored)queuePubReaction(playerName(),'Ein '+item.name+' für den '+displayGuestName(guest.name)+', bitte.',t,0);
   else queuePubReaction(guest.name,line,t,0);
   return true;
 }
 if(key==='eggs'){
   speak(accepts,accepts==='Werner'?['Kommt sofort. Die Eier laufen ja net weg.','Jawohl, ich mache alles. Eine Pfanne für alle.'][ledger.day%2]:'Kommt gleich. Ich stell die Pfanne an den Stammtisch.',locationActions);
 }else speak(round?roundBy??'Holger':playerName(),round?name+'! Eine Runde!':key==='machine'?'Werner, eine Saufmaschine mit '+drinks[fill].name+'!':call?item.call:'Für mich bitte '+item.name+'.',locationActions);
 status('Bestellung für '+nameOf(at)+' · '+(round?round+' '+item.name:item.name));
 return true;
}
function deliver(order,t=performance.now()/1000){
 useAsbachStock(order.asbachMl);
 const beerPortions=order.whisperItems
   ?order.whisperItems.reduce((sum,key)=>sum+draftBeerPortions(key),0)
   :draftBeerPortions(order.key,order.fill)*(order.round||1);
 useBeerSupply(beerPortions);
 if(order.whisper){
   deliverWhisper(order);
   if(order.asbachMl||beerPortions)storeLedger();
   return;
 }
 const item=drinks[order.key];
 if(order.guest&&order.key!=='machine'&&order.key!=='eggs'){
   order.phase='return';
   if(order.payment==='cash'){
     const at=order.at;
     const recipient=guestOrderDiners(at,t).find(guest=>guest.name===order.guest&&guest.seat===seating[at][order.glassSeat]);
     if(!recipient||ledger.cash<order.cost){
       speak(order.name,!recipient?'Der Elleg sitzt grad net am Tresen.':'Für den Fernet brauchst du '+mark(order.cost)+'.',locationActions);
       return;
     }
     changeCash(-order.cost,at,order.name);
   }
   if(order.name==='Werner'&&item.drink)playServingSound();
   receiveGuestOrder(order,t);
   if(order.payment==='cash'||order.asbachMl||beerPortions)storeLedger();
   refreshLocationMenu();
   return;
 }
 if(order.payment==='cash'){
   changeCash(-order.cost,order.at,order.name,order.plan.duration);
   rollAwayCoin(order.at,order.cost);
   if(order.round)rememberRoundFor(order.roundGuests??[]);
   if(order.cost>0)adjustWerner('cash');
 }
 else if(order.payment==='tab'){
   if(!ledger.tab)ledger.tabSince=ledger.day;
   ledger.tab+=order.cost;
   eveningProgress().stats.tab+=order.cost;
   if(order.cost>0)adjustWerner('tab');
 }
 if(order.payment==='gift'&&!order.roundBy&&!order.kitchenFinale)ledger.holgerSpent+=order.cost;
 if(order.round){
   if(order.payment==='cash'||order.payment==='tab'){
     addEveningXp(1);
     queuePubReaction(playerName(),'Zum Wohl miteinander!',t,.4);
   }
   if(ledger.day===1&&(order.roundBy??'Holger')==='Holger')ledger.stories.wageUntil=evening.minutes+30;
   recordHolgerRound(order);
   const payer=order.roundBy??'Holger';
   const guest=clubAt(order.at).find(({name})=>name!==payer&&name!==playerName());
   queuePubReaction(guest?.name,'Prost, '+payer+'! Die nächste geht auf mich.',performance.now()/1000,1.6);
 }
 clearServingPreparation(order.at);
 ledger.servings[order.at]=order.key;
 if(!order.round)startWrongWeizen(order,performance.now()/1000);
 if(order.key==='chicken'){
   ledger.chickenRecipe=true;
   if(order.lastChicken)announceLastChickenDelivery(order);
   else queuePubReaction('Lissy',chickenSecret,performance.now()/1000,3.8);
 }
 if(seating[order.at]?.[order.glassSeat])ledger.glassSeats[order.at]=order.glassSeat;
 if(order.key==='machine'){
   ledger.jars[order.at]=1000;
   ledger.jarFills[order.at]=order.fill;
 }
 order.phase='return';
 recordAnonymousServing(order);
 deliverFinalCutlet(order);
 if(order.returnRound)delete ledger.stories.rounds[order.returnRound];
 if(order.blowRound)ledger.blowRounds=ledger.blowRounds.filter(round=>round!==order.blowRound);
 if(order.name==='Werner'&&(item.drink||order.key==='machine'))playServingSound();
 storeLedger();
 status(nameOf(order.at)+' · '+item.name+' ist da. '+order.name+' geht zurück.');
 if(order.key==='eggs')beginEggFeast();
 if(order.guest){
   receiveGuestOrder(order,t);
   refreshLocationMenu();
   return;
 }
 if(order.lastChicken&&order.lastChicken.mode!=='self')beginEggFeast('chicken',order.lastChicken);
 if(readyAt(order.at)&&actionMenuSource===locationActions){
   if(order.anonymousRepay)speak('Lissy','Hier ist die Runde. Ist schon bezahlt.',locationActions);
   else if(order.round){
     const cheer=order.name==='Werner'&&order.key==='beer'?wernerBeerCheers(true)+' ':'';
     speak(order.name,cheer+'Hier sind die '+order.round+' '+item.name+'. Die Runde geht auf '+(order.roundBy??'Holger')+'!',locationActions);
   }
   else if(order.key==='eggs')speak('Lissy','Hier, zwanzig Eier. Ruft die anderen, die Pfanne ist für alle!',locationActions);
   else if(order.key==='sausage')speak(playerName(),'Die ist schön im Zigarettenqualm nachgereift.',locationActions);
   else if(order.lastChicken)speak('Lissy',lastChickenServedLine(order.lastChicken),locationActions);
   else if(order.key==='chicken'){
     const praise=['Lissy, wie machst du das nur? Das Gewürz ist großartig!',
       'Bestes Hähnchen, das es gibt. Lissy, verrätst du mir das Gewürz?',
       'Lissy, das Hähnchen ist der Hammer. Was machst du da für ein Gewürz dran?'];
     speak(playerName(),praise[(evening.minutes+ledger.day)%praise.length],locationActions);
   }
   else if(order.name==='Werner'&&!item.drink&&order.key!=='machine')speak('Werner','Da fresst, ihr Nabbe!',locationActions);
   else if(order.name==='Werner'&&order.key==='beer')speak('Werner',wernerBeerCheers(false),locationActions);
   else if(order.name==='Werner'&&item.alcohol)speak('Werner',wernerLine(
     'Da sauf, du Nabb.','Na, auf dich! Lass es dir schmecken, du Nabb.','Hier. Und lass das Glas diesmal bitte auf dem Tisch.'),locationActions);
   else speak(order.name,order.key==='machine'?'Da ist die Saufmaschine. Ein Liter '+drinks[order.fill].name+', fünf Strohhalme.':'Hier ist deine Bestellung.',locationActions);
 }else{
   if(order.key==='sausage')showPubRemark(playerName(),'Die ist schön im Zigarettenqualm nachgereift.',performance.now()/1000,4);
   refreshLocationMenu();
 }
}
function consume(at){
 const key=ledger.servings[at];
 if(key==='pepperbeer'&&pepperPour?.at===at&&performance.now()/1000-pepperPour.begin<.85)return;
 if(weizenMixup(at)||sharedLastChicken(at)||at==='regulars'&&sharedFinalCutlet())return;
 if(!key||key==='machine'||key==='eggs'||!readyAt(at)||evening.sip||toadyNeedsInsulin(at))return;
 const item=drinks[key];
 const glassSeat=ledger.glassSeats[at]??null;
 if(item.drink){
   const time=performance.now()/1000;
   const preferred=seating[at][glassSeat]??playerSeatAt(at,time);
   const occupied=occupiedSeats(at,time);
   const spot=servingGlassSpot(at,glassSeat);
   const seat=[preferred,...seating[at]].find(candidate=>
     candidate&&!occupied.has(candidate)&&canReachServing(candidate,playerName(),spot,key));
   if(!seat){speak(playerName(),'Von hier komme ich gerade nicht ans Glas.',locationActions);return;}
   state.seatChoice=seat;
 }else if(seating[at][glassSeat]&&!occupiedSeats(at,performance.now()/1000).has(seating[at][glassSeat])){
   state.seatChoice=seating[at][glassSeat];
 }
 state.seat=at;
 delete ledger.servings[at];
 delete ledger.glassSeats[at];
 clearServingPreparation(at);
 progressConsumption(key,item.drink?item.ml:null);
 if(item.drink){
   recordPlayerFluid(item.ml);
   if(key==='beer'||key==='pepperbeer'||item.weizen||item.mass)recordRankingBeer(item.ml);
   if(item.alcohol)recordPlayerDrink(item.alcohol);

 }
 evening.smoke=null;
 evening.sip={key,at,glassSeat,begin:performance.now()/1000};
 if(key==='bananenweizen')spillPlayerBanana(at,evening.sip.begin);
 if(key==='pepper')pepperStemJoke(at,playerName(),evening.sip.begin);
 evening.sip.dishIndex=queueDirtyDish(at,key,glassSeat);
 storeLedger();
 if(key==='mariacron')refreshLocationMenu();
 else speak(playerName(),item.drink?'Ich nehme einen Schluck.':key==='chicken'?'Mann, das Gewürz ist goldrichtig.':'Das schmeckt.',locationActions);
}
function smokingAllowed(){
 return state.room==='street'||state.room==='ground'&&!['entry','foe','pinball','waldlicht','retro','foyer','outside','bend','turn','outer','stairs','side','yard','corner'].includes(state.node);
}
function refreshSmoke(){
 const button=document.querySelector('#smoke');
 button.hidden=!smokingAllowed()||!ledger.cigarettes;
 button.textContent='Zigarette rauchen · '+ledger.cigarettes;
}
function vendingActions(){
 return [['Schachtel kaufen · 4,00 DM',openVendingGame],['Münzrückgabe ansehen',inspectCoinReturn]];
}
function vending(){
 speak(playerName(),'Zigarettenautomat. Eine Schachtel kostet vier Mark.',vendingActions);
 actionsMenu.open=true;
}
function startSmoke(){
 if(playerAsleep()||mustUseWc())return;
 if(!ledger.cigarettes||evening.smoke||evening.sip||evening.group)return;
 if(!smokingAllowed()||state.trail.length||state.freeTarget){
   if(state.room==='street')return;
   speak(playerName(),'Ich gehe erst rein und suche mir einen Platz.',locationActions);
   return;
 }
 ledger.cigarettes--;
 evening.smoke={begin:performance.now()/1000};
 offerSmokeGame();
 storeLedger();
 if(state.room==='street')speakStreet(playerName(),'Ich zünde mir draußen eine Zigarette an.');
 else speak(playerName(),'Ich zünde mir eine Zigarette an.',locationActions);
}
function clubAt(at){
 const invited=partyReadyAt(at,performance.now()/1000);
 if(invited)return invited;
 return guestRoutes.filter(guest=>guestTable(guest.name,guest.start)===at&&canJoinTable(guest.name)).slice(0,3);
}
function startGroup(at){
 if(evening.group||ledger.servings[at]!=='machine'||!readyAt(at)||evening.sip||toadyNeedsInsulin(at))return;
 evening.smoke=null;
 const t=performance.now()/1000;
 const toadyReady=toadyStory.active?toadyStory.active.begin+penDuration+2.45:0;
 evening.group={at,fill:ledger.jarFills[at]??'asbach',next:Math.max(t+.65,inviteReadyTime(at)+.15,toadyReady),pulse:null,streak:0};
 closeSmokeGame();
 openMachineGame();
 reactFromTheBar(t);
 speak(playerName(),'Los, jeder nimmt einen Strohhalm.',locationActions);
}
function finishMachineServing(at){
 if(ledger.servings[at]!=='machine')return;
 delete ledger.jars[at];
 delete ledger.jarFills[at];
 delete ledger.servings[at];
 clearServingPreparation(at);
 queueDirtyDish(at,'machine');
 storeLedger();
 refreshLocationMenu();
}
function advanceGroup(t){
 const group=evening.group;
 if(!group)return;
 if(group.final){if(t-group.pulse.begin>machineSipDuration)evening.group=null;return;}
 if((!group.automatic&&!readyAt(group.at))||!ledger.jars[group.at]){evening.group=null;return;}
 if(group.automatic&&t>=group.next){
   const guests=guestOrderDiners(group.at,t,true).map(guest=>guest.name).slice(0,4);
   if(!guests.length){evening.group=null;return;}
   group.pulse={begin:t,guests,sipped:false,ml:110};
   group.next=t+2.55;
 }
 const pulse=group.pulse;
 if(!pulse||pulse.sipped||t-pulse.begin<.68)return;
 pulse.sipped=true;
 const count=Number(!group.automatic)+pulse.guests.length;
 const pull=Math.min(ledger.jars[group.at],count*(pulse.ml??70));
 ledger.jars[group.at]-=pull;
 const gain=Math.max(1,Math.round((group.fill==='beer'?8:13)*pull/(count*70)));
 const portion=Math.ceil(pull/count);
 if(!group.automatic){
   progressConsumption('machine:'+group.fill,portion);
   recordPlayerDrink(gain);
   recordPlayerFluid(portion);
   if(group.fill==='beer')recordRankingBeer(portion);
 }
 for(const name of pulse.guests){recordGuestDrink(name,gain);recordGuestFluid(name,portion);}
 const rest=ledger.jars[group.at];
 if(!rest){
   group.final=true;
   finishMachineServing(group.at);
 }else storeLedger();
 if(!group.automatic&&actionMenuSource===locationActions)speak(playerName(),rest?'Noch '+rest+' ml in der Saufmaschine.':'Die Saufmaschine ist leer.',locationActions);
}
function talkToady(){talkAtTable('Toady');}
function startIddeLeaving(t){
 if(playerName()==='Idde'||evening.leaving||hasGuestWcTrip('Idde')||eggFeast?.members.has('Idde')||!evening.arrived.includes('Idde')||
   (activities.dart&&!activities.dart.winner&&activities.dart.players[1]==='Idde'))return;
 const guest=guestRoutes.find(member=>member.name==='Idde');
 evening.leaving=iddeFarewell(t,guest);
 if(!evening.leaving)return;
 refresh();
 if(!evening.order&&readyAt('regulars')&&actionMenuSource===locationActions)speak('Idde',iddeHomeLine,locationActions);
}
function talkIdde(){
 if(playerName()==='Idde'||talkDepartingIdde())return;
 if(evening.minutes>=24*60){
   startIddeLeaving(performance.now()/1000);
   if(talkDepartingIdde())return;
 }
 talkAtTable('Idde',ledger.stories.bananaDay===ledger.day?bananaIddeLine:null);
}
const guestRoutes=[
 {name:'Elleg',delay:.6,start:'stools',seat:ellegSeat},
 {name:'Toady',delay:6,start:'regulars',seat:seating.regulars[4].pos},
 {name:'Idde',delay:13,start:'regulars',seat:seating.regulars[5].pos},
 {name:'Manu',delay:18,start:'regulars',seat:seating.regulars[7].pos},
 {name:'Patrick',delay:23,start:'regulars',seat:seating.regulars[1].pos},
 {name:'Tim',delay:28,start:'regulars',seat:seating.regulars[3].pos},
 {name:'Michael',delay:15,start:'regulars',seat:seating.regulars[6].pos}
];
function arrangeGuestTables(key=activeRunSeed??activeRun){
 const seed=[...String(key)].reduce((value,letter)=>Math.imul(value^letter.charCodeAt(0),16777619),ledger.day+17);
 const tables=['table2','table3','table4'];
 const firstTable=(seed>>>0)%tables.length;
 const windowSeats=tables.map((_,offset)=>{
   const table=tables[(firstTable+offset)%tables.length];
   const reserved=kerbGuests.flatMap((guest,i)=>guest.at===table?[kerbTableChairs[i]]:[]);
   return seating[table].filter((_,i)=>!reserved.includes(i)).slice(0,3).map(seat=>({table,seat}));
 }).find(seats=>seats.length===3);
 const main=windowSeats?[1,4,7].map(i=>seating.regulars[i]):seating.regulars;
 const places=[...(windowSeats??[]),...main.map(seat=>({table:'regulars',seat}))];
 const friends=guestRoutes.slice(1).map(guest=>({guest,order:hash(seed+guest.delay*391)}))
   .sort((a,b)=>a.order-b.order);
 friends.forEach(({guest},i)=>{
   const {table,seat}=places[i];
   guest.start=table;
   guest.seat=seat.pos;
 });
 for(const guest of guestRoutes){
   const approach=[nodes.foyer,nodes.entry,...route('entry',guest.start).map(id=>nodes[id])];
   if(guest.start==='regulars'&&guest.seat[0]<170)approach.push([199,175],[150,175]);
   guest.plan=walkPlan([...approach,guest.seat],62);
 }
}
const ellegEarliestExit=25*60;
const ellegRaymundoGreeting='Mexico! Chico!';
const ellegExit=walkPlan([ellegSeat,nodes.stools,...route('stools','foyer').map(id=>nodes[id])],65);
const ellegSleepArt=new Image();
ellegSleepArt.src='./elleg-sleep.png';
const ellegPoseArt=new Image();
ellegPoseArt.src='./elleg-posen.png';
function ellegGuestGesture(row,prop){
 return attachedPose(ellegPoseArt,0,row,48,108,row?[10,-86]:[9,-56],prop);
}
function drawEllegDrink(t,x,y){
 const age=(t-evening.guestStart+9)%32;
 const sip=age-8;
 const seat=seating.stools[1];
 const [glassX,glassY]=glassFromSeat(seat);
 const order=guestOrderPose('Elleg',t,seat,x,y);
 const served=guestServing?.name==='Elleg'||evening.order?.guest==='Elleg';
 const gesture=order??(!served&&sip>=0&&sip<sipDuration?glassSip('beer',sip,[glassX-x,glassY-y],.85,.38):null);
 if(!served&&!glassIsHeld(sip))atTableDepth('stools',glassY,()=>drinkSprite('beer',glassX,glassY,sip<glassOnTable?.85:.38));
 sprite(x,y,'Elleg',t,false,null,-1,gesture,seat);
}
function advanceEllegAside(t){
 const role=playerName();
 const canGreet=()=>state.room==='ground'&&!dartFocus()&&!playerAsleep()&&role===playerName()&&
   role!=='Elleg'&&onlineGuest()?.role!=='Elleg'&&evening.arrived.includes('Elleg')&&
   evening.ellegLeaving===null&&!hasGuestWcTrip('Elleg')&&!personAsleep('Elleg');
 const distance=sceneSpeechDistance({name:'Elleg'});
 const raymundoNear=()=>{
   if(!canGreet()||!raymundoVisible()||hallwayVisible())return false;
   const now=performance.now()/1000;
   const [x,y]=raymundoPosition(now);
   const {pos,walking}=guestSeat('Elleg',ellegSeat,now);
   return !walking&&Math.hypot(x-pos[0],y-pos[1])<=44&&sceneSpeechDistance({name:'Elleg'})<=68;
 };
 if(!evening.ellegGreetedRaymundo&&raymundoNear()){
   showSceneSpeech('Elleg',ellegRaymundoGreeting,4.5,{
     nearby:raymundoNear,
     onStart:()=>{evening.ellegGreetedRaymundo=true;},
   });
 }
 if(!canGreet()||distance>51)evening.ellegGreetingRole=null;
 if(evening.ellegGreetingRole===role||!canGreet()||distance>38)return;
 showSceneSpeech('Elleg',role==='Raymundo'?ellegRaymundoGreeting:role==='Tim'?'Timmi!!!':role+'!',4.5,{
   nearby:()=>canGreet()&&!personAsleep('Elleg',performance.now()/1000)&&sceneSpeechDistance({name:'Elleg'})<=45,
   onStart:()=>{evening.ellegGreetingRole=role;},
 });
}
function ellegTalk(){
 const role=playerName();
 const greeting=tableConversationTurns.has('Elleg')||personAsleep('Elleg')?null:
   role==='Raymundo'?ellegRaymundoGreeting:role==='Tim'?'Timmi! Bist du mit de Maschine da?':null;
 talkAtTable('Elleg',greeting);
}
function visitGuest(name){
 if(talkToPlayingGuest(name))return;
 inspectPromille(name);
 const guest=guestRoutes.find(p=>p.name===name);
 if(!guest)return;
 const at=guestTable(name,guest.start);
 travel(at,()=>{
   state.seat=at;
   if(name==='Toady')talkToady();
   else if(name==='Idde')talkIdde();
   else if(name==='Elleg')ellegTalk();
   else if(name==='Michael')talkMichael();
   else talkAtTable(name);
 });
}
function guestButtons(holder){
 addButton(holder,'Hogan',openHogan);
 if(raymundoVisible())addButton(holder,'Mundi',openRaymundo);
 if(kaiVisible())addButton(holder,'Kai',openKai);
 if(evening.arrived.includes('Elleg')&&!evening.ellegLeaving)addButton(holder,'Elleg',()=>visitGuest('Elleg'));
 if(evening.arrived.includes('Toady'))addButton(holder,'Toady',()=>visitGuest('Toady'));
 if(evening.arrived.includes('Idde')&&!evening.leaving)addButton(holder,'Idde',()=>visitGuest('Idde'));
 for(const name of ['Manu','Patrick','Tim','Michael'])if(evening.arrived.includes(name))addButton(holder,name,()=>visitGuest(name));
}
function formatHour(m){
 const hour=Math.floor(m/60)%24, minute=m%60;
 return String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0')+' Uhr';
}
function setLate(value){
 state.late=value;
 evening.selfServiceFrom=value?Math.max(tvTime,evening.minutes):null;
 if(!value){selfAnnounced=false;selfReturned=false;}
 evening.wernerToTv=null;
 evening.lateStart=value?performance.now()/1000:null;
 document.querySelector('#advance').textContent=value?'Zurück zum frühen Abend':'Später am Abend';
}
function jumpTo(minutes){
 evening.clockBase=minutes;
 evening.clockStart=performance.now()/1000;
 evening.minutes=minutes;
 syncNightProgress(minutes);
 syncHogan(minutes);
 document.querySelector('#time').textContent=formatHour(minutes);
 if(minutes<ellegEarliestExit){evening.ellegLeaving=null;refresh();}
}
function advanceClock(t){
 const previous=evening.minutes;
 const online=Boolean(onlineSession);
 const clock=online?Math.max(evening.minutes,onlineEveningMinute(t)):
   Math.max(previous,Math.min(lastClockTimeFor(),evening.clockBase+Math.floor((t-evening.clockStart)/eveningClockMinuteSeconds())));
 if(clock!==evening.minutes){
   evening.minutes=clock;
   document.querySelector('#time').textContent=formatHour(clock);
 }
 const wernerFree=!tapGame&&!wernerStory&&nightProgress.beerStart===null&&!wernerCopyScene&&!evening.order&&!cleanupJob&&!corner.delivery&&currentTill(t)===null;
 advanceKerbDay(t);
 if(clock>=tvTime&&!state.late&&(online||wernerFree)){
   if(online)finishWernerShift(t);
   setLate(true);
   evening.wernerToTv=online?onlineSession.eveningStart+(tvTime-onlineFirstMinute())*eveningMinuteSeconds:t;
   if(online)evening.selfServiceFrom=tvTime;
   refreshLocationMenu();
   storeLedger();
 }
 if(clock>=ellegEarliestExit&&evening.ellegLeaving===null&&!ellegStaysForClosing()){
   evening.ellegLeaving=t;
   if(state.room==='ground')refresh();
 }
 advanceClosing(t);
 advanceAfterKerbMorning(t,previous);
}
function finishWernerShift(t){
 nightProgress.beerStart=null;
 wernerStory=null;
 wernerCopyScene=null;
 wernerCopyPending=0;
 tillBatches.length=0;
 resetKeg();
 if(brokenGlass?.name==='Werner')brokenGlass.name='Lissy';
 if(corner.delivery?.host==='Werner'){
   if(corner.delivery.served)corner.delivery=null;
   else corner.delivery.host='Lissy';
 }
 const order=evening.order;
 if(order?.name==='Werner'){
   if(order.phase==='return'){evening.order=null;status('');}
   else Object.assign(order,{name:'Lissy',phase:'call',begin:t});
 }
}
function advanceEvening(t){
 advanceEdwin(t);
 advanceWernerDrinks(t);
 advanceClock(t);
 advanceErwin(t);
 advancePendingCounterOrder();
 advanceRoundService(t);
 advanceBarDuty(t);
 advanceWernerStory(t);
 advancePromille(t);
 advanceColdReturn(t);
 advanceClosingScene(t);
 advanceEllegClosingLine(t);
 advanceKitchenClosing(t);
 advanceWrongWeizen(t);
 advanceBananaWeizen(t);
 advanceDoorDraft(t);
 advanceCdSkip(t);
 advanceTvScene(t);
 expireRoomReaction(t);
 advanceWernerOutfit(t);
 if(evening.smoke&&t-evening.smoke.begin>=6.4)evening.smoke=null;
 advanceGroup(t);
 advanceIdleMachines(t);
 advanceToady(t);
 advanceEggFeast(t);
 for(const guest of guestRoutes){
   if(guest.name===playerName()||evening.arrived.includes(guest.name))continue;
   if(t-evening.guestStart>=arrivalDelay(guest)+guest.plan.duration){
     evening.arrived.push(guest.name);
     if(state.room==='ground')refresh();
     if(readyForDart()&&!dartFocus())darts();
   }
 }
 advancePhoneCall(t);
 advanceGralleErrand(t);
 advanceAsbachSupplier(t);
 advancePubDetails(t);
 advanceGuestOrders(t);
 advanceCornerTable(t);
 advanceCondomReactions(t);
 advanceGuestSeatSwaps(t);
 advanceKneipenAnekdoten(t);
 advanceTableTalk(t);
 advanceStoryFollowup(t);
 advanceDeckSlip(t);
 resumeLastChicken(t);
 resumeFinalCutlet(t);
 advanceReturnRound(t);
 advanceKerb(t);
 if(evening.sip?.key==='mariacron')reactToMariacron(evening.sip,playerName(),t);
 if(evening.minutes>=24*60&&!evening.leaving)startIddeLeaving(t);
 if(evening.sip&&t-evening.sip.begin>=servingDuration(evening.sip.key)){
   const {at,key}=evening.sip;
   evening.sip=null;
   if(key==='mariacron')refreshLocationMenu();
   else if(readyAt(at)&&ledger.alcohol<playerSleepThreshold()&&!evening.order&&actionMenuSource===locationActions)speak(playerName(),'Das war gut.',locationActions);
 }
 advanceRoundGlasses(t);
 advanceCleanup(t);
 serveCardBlowRound();
 advanceMetzger(t);
 advanceHogan(t);
 advanceRaymundo(t);
 advanceMichaelFilm(t);
 advanceMichaelBeer(t);
 advanceWhisper(t);
 const order=evening.order;
 if(!order||cleanupJob)return;
 if(order.waitingForCleanup){
   order.waitingForCleanup=false;
   order.begin=t;
 }
 const elapsed=t-order.begin;
 const carry=order.prep+.62;
 const drop=carry+order.plan.duration;
 if(order.phase==='call'&&elapsed>=.62){
   order.phase='prep';
   if(isSchnitzel(order.key)&&state.room==='ground'&&elapsed<carry)playRoomSound(schnitzelKnockSound,0,.72);
   if(!order.guest&&order.key!=='eggs'&&!(order.payment==='gift'&&order.roundBy&&!order.round)&&readyAt(order.at)&&actionMenuSource===locationActions)speak(order.name,order.name==='Werner'?'Jawohl, ich mache alles.':'Kommt gleich.',locationActions);
   status(nameOf(order.at)+' · '+order.name+(isSchnitzel(order.key)?' klopft in der Küche Schnitzel.':order.key==='beer'?' zapft das Bier.':' macht die Bestellung fertig.'));
 }
 if(order.phase==='prep'&&elapsed>=carry){
   if(order.playerTray){
     order.phase='player-pickup';
     status('Die Runde steht auf dem Tablett am Tresen.');
     refreshLocationMenu();
     if(readyAt(order.at))speak('Werner','Die Biere sind fertig. Hol das Tablett ab und bring die Runde an den Tisch.',locationActions);
   }else{
     order.phase='carry';
     status(nameOf(order.at)+' · '+order.name+' bringt die Bestellung.');
   }
 }
 if(order.phase==='carry'&&usesTray(order)&&elapsed>=drop){
   if(!order.dishPickups){
     order.dishPickups=serviceDishesAt(order,t);
     order.returnDishes=[];
   }
   for(const [i,pickup] of order.dishPickups.entries()){
     if(pickup.index==null||elapsed<drop+i*clearDishTime+clearDishContact)continue;
     const taken=removeDirtyDishes(order.at,[pickup.index]);
     if(!taken.length)continue;
     order.returnDishes.push(taken[0]);
     if(drinks[taken[0]].drink&&state.room==='ground')playGlassClink(...pickup.spot);
     storeLedger();
   }
   if(order.returnDishes.length&&!kitchenOrder(order.key)&&order.name==='Lissy'&&!order.returnPlan){
     order.returnPlan=walkPlan([order.plan.points.at(-1).pos,nodes[order.at],...route(order.at,'kitchen').map(id=>nodes[id])],75);
   }
 }
 const release=drop+serviceSetDownTime(order);
 if(order.phase==='carry'&&elapsed>=release)deliver(order,t);
 if(order.phase==='return'&&elapsed>=release+(order.returnPlan?.duration??order.plan.duration)){
   evening.order=null;
   status('');
   refreshLocationMenu();
 }
}
function ashtray(x,y){
 oval(x,y,5,3,'#403546');
 oval(x,y-1,4,2,'#a69a91');
 oval(x,y-1,2.8,1.3,'#5d4c52');
 box(x+1,y-2,3,1,'#daceb9');
}
function drawMealArt(item,x,y,level){
 const art=mealArt[item];
 if(!art?.complete||!art.naturalWidth)return false;
 const plate=mealPlates[item];
 if(!plate&&level<=0)return false;
 const width=item==='eggs'?16:10,height=item==='eggs'?8:6;
 const left=x-3,top=y-2;
 if(level>=1||!plate){
   ctx.drawImage(art,left,top,width,height);
   return true;
 }
 const [base,rim,cx,cy,rx,ry]=plate;
 // Reveal the empty dish from the side the diner has already eaten.
 const cut=width*(1-level);
 ctx.save();
 ctx.beginPath();ctx.rect(left,top,cut,height);ctx.clip();
 oval(left+width*cx,top+height*cy,width*rx,height*ry,rim);
 oval(left+width*cx,top+height*(cy-.025),width*rx*.84,height*ry*.81,base);
 if(item==='eggs')line([[left+width*.69,top+height*.56],[left+width*.97,top+height*.39]],rim,1.3);
 ctx.restore();
 if(level>0){
   ctx.save();
   ctx.beginPath();ctx.rect(left+cut,top,width-cut,height);ctx.clip();
   ctx.drawImage(art,left,top,width,height);
   ctx.restore();
 }
 return true;
}
function drinkSprite(item,x,y,level=1,activeStraws=false,fillType='asbach'){
 if(drawMealArt(item,x,y,level))return;
 if(item==='machine'){
   oval(x+4,y+8,6,2,'#443847');
   drawMachineMug(ctx,x-1,y-2,12,12,level,fillType);
   for(let i=0;i<5;i++){
     if(activeStraws&&strawHoles.indexOf(i)>=0&&strawHoles.indexOf(i)<activeStraws)continue;
     line([machineStrawAnchor(x-1,y-2,12,i),[x-5+i*4,y-[10,13,15,13,10][i]],[x-7+i*5,y-[17,20,23,22,18][i]]],strawColors[i]);
   }
 }else if(item==='eggs'){
   oval(x+7,y+4,10,6,'#3c2d35');
   line([[x+12,y+4],[x+21,y+1]],'#51444a',3);
   oval(x+7,y+3,8,4,'#686063');
   for(let i=0;i<Math.round(eggPanSize*level);i++){
     const col=i%5,row=Math.floor(i/5);
     box(x+col*3,y+row*2,2,2,'#f0dfb6');box(x+col*3+1,y+row*2,1,1,'#dda458');
   }
 }else if(item==='beer'||item==='pepperbeer'){
   if(drawPilsGlass(x,y,level,Number(item==='pepperbeer')))return;
   box(x,y,4,4,'#b6b5a1');box(x+1,y+4,2,1,'#c5b99f');
   if(level>0)box(x+1,y+4-Math.round(3*level),2,Math.round(3*level),item==='beer'?'#ce892d':'#b99a46');
   if(level>.8)box(x,y,4,1,'#f4e2ac');
   box(x,y+1,1,2,'#e1cf9c');box(x+2,y+5,1,1,'#d3c9b4');box(x+1,y+6,3,1,'#c4b091');
 }else if(drinks[item]?.mass){
   if(level>=1&&drawMassBeerGlass(x,y))return;
   box(x+7,y-1,4,7,'#bbb4a0');box(x+8,y,2,5,'#5c4c48');
   box(x,y-4,8,12,'#bdb6a4');box(x+1,y-3,6,10,'#66574b');
   const fill=Math.round(level*10);
   box(x+1,y+7-fill,6,fill,'#cf8d39');
   if(fill>0)box(x+1,y+7-fill,6,1,'#eed5a3');
   box(x,y-4,8,1,'#e4d7b3');box(x+2,y,1,6,'#ddc092');box(x+5,y+2,1,4,'#af7843');
 }else if(drinks[item]?.weizen){
   const art=weizenArt[item];
   if(level>=1&&art?.complete&&art.naturalWidth){
     ctx.drawImage(art,x,y-5,6,12);
     return;
   }
   const {weizen,foam}=drinks[item];
   const fill=Math.round(10*level);
   for(let row=0;row<12;row++){
     const waist=row>=4&&row<11;
     const left=x+(waist?1:0);
     const width=waist?4:6;
     const top=y-5+row;
     box(left,top,width,1,'#a3abb0');
     if(row>=11-fill&&row<11)box(left+1,top,width-2,1,row===11-fill?foam:weizen);
     if(row<10)box(left,top,1,1,'#e4d9ba');
   }
 }else if(item==='fernet'){
   drawFernetGlass(x,y,level);
 }else if(item==='himbi'||item==='pepperwater'){
   drawShotGlass(item,x,y,level);
 }else if(item==='asbach'||item==='mariacron'){
   if(drawAsbachColaGlass(x,y,level,item==='mariacron'))return;
   box(x,y,4,5,'#b4b6b9');box(x+1,y+4-Math.round(3*level),2,Math.round(3*level),item==='mariacron'?'#6e5847':'#563331');
   box(x,y+1,1,2,'#e1d2b7');
 }else if(item==='chips'){
   box(x,y,13,9,'#a24e35');
   box(x,y,13,2,'#df8a45');
   box(x+1,y+1,11,4,'#50372c');
   box(x+3,y+6,7,2,'#efbd59');
   box(x,y+8,13,1,'#ca783b');
   for(const [dx,dy] of chipPieces.slice(0,Math.round(level*chipPieces.length)))drawChip(x+dx,y+dy);
 }else if(item==='brezel'){
   oval(x+4,y+3,6.6,4.2,'#c7af9b');
   oval(x+4,y+3,5.5,3.2,'#e1cbb1');
   drawBrezel(x,y,level);
 }else{
   oval(x+4,y+3,6.6,4.2,'#c7af9b');
   oval(x+4,y+3,5.5,3.2,'#e1cbb1');
   const chicken=item==='chicken';
   const schnitzel=isSchnitzel(item);
   if(item==='pepper'){
     for(const [dx,dy,bend] of pepperPieces.slice(0,Math.round(level*pepperPieces.length)))drawPepper(x+dx,y+dy,bend);
   }else if(level>0&&(chicken||schnitzel)){
     const width=7*level;
     const left=x-1;
     for(let row=0;row<5;row++){
       const inset=[1.6,.45,0,.4,1.3][row];
       const bite=level===1?0:[.5,0,.7,.15,.4][row];
       const size=Math.max(0,width-inset-bite);
       if(size>0)box(left+inset,y+1+row,size,1,row===4?'#8f4b30':'#ae623a');
       if(row>0&&row<4&&size>1)box(left+inset,y+1+row,size-.7,1,
         drinks[item].sauce??(row===1?'#e1a15e':chicken?'#c37840':'#d18b4a'));
     }
     if(chicken&&level>.22){box(x-2,y+4,2,1,'#f1d6b1');box(x-2,y+5,1,1,'#cfb097');}
   }else if(level>0&&item==='odenwaldpizza'){
     oval(x+4,y+3,5*level,3,'#ba743d');oval(x+4,y+2,4*level,2,'#e9b65a');
     if(level>.5)box(x+1,y+2,2,1,'#963e31');
     if(level>.75)box(x+6,y+2,2,1,'#963e31');
     if(level>.25)box(x+3,y+3,1,1,'#934b31');
     if(level>.5)box(x+5,y+3,1,1,'#934b31');
     box(x+4,y+3,Math.max(1,2*level),1,'#a24a38');
   }else if(level>0&&item==='hering'){
     oval(x+4,y+3,5.5,3.2,'#315850');
     oval(x+2,y+2,3*level,1.8,'#e1dbbd');
     if(level>.25)box(x+3,y+1,1,1,'#98708d');
     for(let i=0;i<Math.ceil(level*3);i++)oval(x+5+i,y+2+i%2,1.1,1.05,'#deb862');
   }else if(level>0&&item==='bratwurst'){
     oval(x+3,y+3,3.8*level,1.7,'#c78842');
     line([[x-1,y+3],[x+4*level,y+2],[x+7*level,y+3]],'#884e38',2);
     line([[x,y+3],[x+2*level,y+2],[x+4*level,y+3],[x+6*level,y+2]],'#e4b850',.7);
   }else if(level>0&&item==='sausage'){
     const length=8*level;
     line([[x,y+3],[x+length*.5,y+2],[x+length,y+3]],'#884e38',2);
     line([[x,y+3],[x+length*.5,y+2],[x+length,y+3]],'#be7950',1);
   }
   if(schnitzel||item==='fries'||chicken){
     const start=item==='fries'?x+1:x+6;
     const count=Math.ceil(level*(item==='fries'?6:4));
     for(let i=0;i<count;i++)box(start+i,y+i%2,1,4,i%2?'#dba552':'#efd287');
   }
 }
}
function drawPepperPour(x,y,age){
 const tipped=smooth(age/.28)*smooth((.85-age)/.25);
 ctx.save();
 ctx.translate(x+8,y-4-tipped*3);
 ctx.rotate(-tipped*1.12);
 box(-3,-3,6,7,'#c0bf9e');box(-2,-1,4,4,'#8e9f55');
 box(1,0,3,2,'#bd8b69');
 ctx.restore();
 if(age>.25&&age<.65)line([[x+4,y-6],[x+3,y-3],[x+2,y]],'#adb877');
}
function drawGuests(t){
 drawEdwin(t);
 drawErwin(t);
 for(const guest of guestRoutes){
   if(doubleSceneHides(guest.name,t)||guest.name===playerName()||guest.name===onlineGuest()?.role||hasGuestWcTrip(guest.name)||phoneActor(guest.name))continue;
   if(guest.name==='Idde'&&drawKerbWingman(t))continue;
   if(drawEggGuest(guest.name,t)||drawGuestActivity(guest.name,t)||drawAnecdoteVisitor(guest.name,t))continue;
   const elapsed=t-evening.guestStart-arrivalDelay(guest);
   if(elapsed<0)continue;
   if(dartFocus()&&guest.name===activities.dart.players[1])continue;
   if(guest.name==='Elleg'&&evening.ellegLeaving!==null){
     const out=t-evening.ellegLeaving;
     if(out>ellegExit.duration)continue;
     const progress=limit((out+.085*Math.sin(out*6.4))/ellegExit.duration);
     const [x,y]=along(ellegExit,progress);
     const [ahead]=along(ellegExit,progress+.025);
     sprite(x,y,'Elleg',t,true,null,ahead<x?-1:1);
     continue;
   }
   if(guest.name==='Idde'&&evening.leaving){drawIddeFarewell(t,evening.leaving);continue;}
   const reached=elapsed>=guest.plan.duration;
   const position=reached?guestSeat(guest.name,guest.seat,t):{pos:along(guest.plan,elapsed/guest.plan.duration),walking:true};
   const [x,y]=position.pos;
   if(y>=282&&!hallwayVisible())continue;
   const seated=reached&&!position.walking;
   const height=spriteHeight(guest.name);
   const feet=y+(seated?seatedFootOffset(height):0);
   if(seated&&guest.name==='Elleg'&&personAsleep('Elleg',t)&&ellegSleepArt.complete&&ellegSleepArt.naturalWidth){
     atActorDepth(feet,()=>{
       ctx.imageSmoothingEnabled=false;
       const w=Math.round(ellegSleepArt.naturalWidth*28/ellegSleepArt.naturalHeight);
       ctx.drawImage(ellegSleepArt,x-w/2,y-15,w,28);
       registerPerson(guest.name,x,y+13,w,28);
       if(Math.sin(t*2)>.1)label('Zz',x+12,y-27,'#e4bc93',7);
     });
   }else if(seated&&guest.name==='Elleg'){
     drawEllegDrink(t,x,y);
   }else if(seated){
     const pulse=evening.group?.pulse;
     const straw=pulse?.guests.indexOf(guest.name)??-1;
     if(straw>=0&&machineSipProgress(t,pulse)>0&&!(guest.name==='Toady'&&toadyStory.active)){
       drawMachineSip(x,y,guest.name,t,evening.group.at,pulse,straw+Number(!evening.group.automatic));
       continue;
     }
     const at=guestTable(guest.name,guest.start);
     const place=seatAt(at,x,y);
     const face=place?.direction==='west'?-1:1;
     const act=guest.name==='Toady'?toadyStory.active:null;
     const drinkAge=act?.key==='beer'?t-act.begin-penDuration:-1;
     let gesture=null;
     if(drinkAge>=0&&drinkAge<sipDuration){
       const [gx,gy]=place?glassFromSeat(place):servingGlassSpot(at);
       if(!glassIsHeld(drinkAge))atTableDepth(at,gy,()=>drinkSprite('beer',gx,gy,drinkAge<glassGripAt?1:.2));
       gesture=glassSip('beer',drinkAge,[gx-x,gy-y],1,.2);
     }
     gesture=guestOrderPose(guest.name,t,place,x,y)??roundGuestSip(guest.name,at,t,x,y)??bananaGuestSip(guest.name,t,place,x,y)??gesture;
     if(guest.name==='Michael'&&!gesture)gesture=michaelBeerPose(t,x,y,place);
     if(guest.name==='Michael'&&!gesture&&michaelFilm?.index&&michaelFilm.lines[michaelFilm.index-1]?.[0]==='Michael')
       gesture=friendTalkMotion(Math.max(0,4.2-michaelFilm.next+t));
     const preparation=place&&act?toadySeatGesture(t-act.begin,act.key==='schnitzel'):null;
     if(!gesture&&!preparation&&drawMusicGuest(guest.name,x,y,t,face))continue;
     sprite(x,y,guest.name,t,false,null,face,preparation??gesture,place);
   }else sprite(x,y,guest.name,t,position.walking);
   atActorDepth(feet,()=>label(guest.name,x,y-Math.round(height*(seated?.53:1))-6,'#f1c890',7));
 }
}
const wernerPoses=Object.fromEntries(['carry-a','carry-b','set-down','wash','wash-b'].map(name=>{
 const pose=new Image();pose.src='./werner-'+name+'.png';pose.wernerPose=name;return [name,pose];
}));
function elapsePose(name){const pic=wernerPoses[name];return pic.complete&&pic.naturalWidth?pic:null;}
const glassWorkSpot=[149,116];
function polishGlasses(t,position=serviceShop){
 const pose=elapsePose(Math.sin(t*12)>.05?'wash':'wash-b');
 sprite(...position,'Werner',t,false,pose);
}
function rinseGlasses(t,age,key){
 const pose=trayPose(t,false,true);
 const press=smooth(age/.25)-smooth((age-1.04)/.35);
 sprite(glassWorkSpot[0],glassWorkSpot[1]+2*press,'Werner',t,false,null,1,pose);
 atActorDepth(118,()=>washGlassOnGrid(t,age,key));
}
function drawWernerAtWork(t){
 if(nightProgress.beerStart!==null)drawWernerBeer(t);
 else if(wernerStory)sprite(...serviceShop,'Werner',t,false,null,1);
 else polishGlasses(t);
}
function drawStaff(t){
 if(drawRoundService(t))return;
 const order=evening.order;
 const copying=drawAsbachSupplier(t)||drawWernerCopy(t);
 const byStereo=lissyAtStereo();
 const backedByLissy=drawLissyShiftBreak(t)||(!order&&!cleanupJob&&!phoneActor('Lissy')&&!sockScene&&!wernerStory&&!selfServiceOpen()&&!byStereo&&
   drawMusicGuest('Lissy',...(!state.late?[80,130]:serviceShop),t,1));
 const lissyBusy=drawHoganLissy(t)||backedByLissy||sockScene||phoneActor('Lissy')||byStereo||selfServiceOpen()||wernerStory;
 if(wernerStory)drawWernerStoryLissy(t);
 if(selfServiceOpen()&&!phoneActor('Lissy')&&!sockScene&&!backedByLissy)sprite(80,130,'Lissy',t);
 if(byStereo)sprite(...closingPosition,'Lissy',t,false,null,-1);
 if(sockScene)drawSockLissy(t);
 if(copying&&order?.name==='Werner'){
   if(!lissyBusy)sprite(80,130,'Lissy',t);
   return;
 }
 if(!copying&&state.late&&order?.name!=='Werner'&&cleanupJob?.name!=='Werner')drawWernerAtTv(t);
 if(sockScene&&order?.name==='Lissy'&&t<order.begin){
   if(!state.late)drawWernerAtWork(t);
   return;
 }
 if(cleanupJob){
   if(!state.late&&cleanupJob.name==='Lissy')drawWernerAtWork(t);
   if(cleanupJob.name==='Werner'&&!lissyBusy)sprite(80,130,'Lissy',t);
   drawCleanup(t);
   return;
 }
 if(!order){
   if(!state.late&&nightProgress.beerStart!==null){
     drawWernerBeer(t);
     if(!lissyBusy)sprite(80,130,'Lissy',t);
     return;
   }
   if(!copying&&drawKaiTapOrder(t)){
     if(host()==='Werner'&&!lissyBusy)sprite(80,130,'Lissy',t);
     return;
   }
   if(!drawTillWerner(t)&&!drawCornerService(t)){
     if(!state.late){if(!copying)drawWernerAtWork(t);}
     else if(!lissyBusy)sprite(...serviceShop,'Lissy',t);
   }
   if(!state.late&&!lissyBusy)sprite(80,130,'Lissy',t);
   return;
 }
 if(order.name==='Werner'&&t<order.begin&&nightProgress.beerStart!==null){
   drawWernerBeer(t);
   if(!lissyBusy)sprite(80,130,'Lissy',t);
   return;
 }
 if(kitchenOrder(order.key)&&!state.late&&!copying)drawWernerAtWork(t);
 const elapsed=t-order.begin;
 const carry=order.prep+.62;
 const drop=carry+order.plan.duration;
 if(order.name==='Werner'&&!lissyBusy)sprite(80,130,'Lissy',t);
 if(elapsed<carry){
   if(kitchenOrder(order.key)){
     const [x,y]=kitchenService;sprite(x,y,order.name,t);
     atActorDepth(y,()=>{
       armMotion(x+3,y-22,94,122,'#435470','#c18b72',spriteHeight(order.name));
       drinkSprite(order.key,93,121);
     });
     return;
   }
   const fill=limit((elapsed-.62)/order.prep);
   if(order.dispensesAsbach){drawAsbachPour(order.name,t,fill);return;}
   const [x,y]=serviceShop;
   sprite(x,y,order.name,t,false,order.name==='Werner'&&order.key==='beer'?elapsePose(fill<.75?'set-down':'carry-a'):null);
   if(order.key==='beer'&&elapsed>=.62&&fill<1){
     const [tapX,tapY]=beerTapOutlet;
     atActorDepth(y,()=>{
       line([[tapX,tapY],[tapX,tapY+4]],'#e3ae53');
       drinkSprite('beer',tapX-2,tapY+4,fill);
     });
   }
   return;
 }
 if(order.playerTray){
   if(!state.late)drawWernerAtWork(t);
   if(order.phase==='player-pickup')atActorDepth(serviceShop[1]-3,()=>{
     const [x,y]=serviceShop;
     oval(x-2,y-17,9,3,'#696063');
     for(let i=0;i<order.round;i++)drinkSprite(order.key,x-11+i*5,y-23+i%2,1);
   });
   return;
 }
 const release=drop+serviceSetDownTime(order);
 const returning=elapsed>=release;
 const returnPlan=returning?order.returnPlan:null;
 const plan=returnPlan??order.plan;
 const progress=returnPlan?(elapsed-release)/plan.duration:returning?1-(elapsed-release)/plan.duration:(elapsed-carry)/plan.duration;
 const [x,y]=along(plan,progress);
 const [ahead]=along(plan,Math.min(1,progress+.015));
 const [behind]=along(plan,Math.max(0,progress-.015));
 const orientation=elapsed>=drop&&!returning?(order.dishPickups?.length||order.plateService?order.serviceFace:seats[order.at][2]>=x?1:-1):
   Math.abs(ahead-behind)<.1?1:Math.sign(ahead-behind)*(returning&&!returnPlan?-1:1);
 const walking=progress>0&&progress<1;
 const pickupDuration=(order.dishPickups?.length??0)*clearDishTime;
 if(!returning&&elapsed>=drop&&elapsed<drop+pickupDuration){
   drawServiceDishPickup(order,x,y,t,orientation,elapsed-drop);
   return;
 }
 if(returning&&order.returnDishes?.length){
   drawServiceTray({name:order.name,at:order.at,x,y,t,walking,face:orientation,items:[],spots:[],returnDishes:order.returnDishes});
   return;
 }
 if(!returning&&usesTray(order)){
   const items=order.whisperItems??Array(order.round||1).fill(order.key);
   const spots=order.roundDrinks?[servingGlassSpot(order.at,order.glassSeat),...order.roundDrinks.map(glass=>glass.spot)]:
     order.whisperItems?items.map((key,i)=>serviceItemSpot(order.at,key,i)):
     [drinks[order.key].drink?servingGlassSpot(order.at,order.glassSeat):foodServingSpot(order.at,order.key,order.glassSeat)];
   drawServiceTray({name:order.name,at:order.at,x,y,t,walking,face:orientation,items,spots,fill:order.fill,
     unloading:elapsed>=drop?elapsed-drop-pickupDuration:null,returnDishes:order.returnDishes});
 }else{
   sprite(x,y,order.name,t,walking,null,orientation);
 }
}
const walkToTv=walkPlan([serviceShop,...route('server','chair').map(id=>nodes[id]),[328,39]],62);
function wernerAtTv(t){
 return state.late&&(evening.wernerToTv===null||t-evening.wernerToTv>=walkToTv.duration);
}
function drawWernerAtTv(t){
 if(!wernerAtTv(t)){
   sprite(...along(walkToTv,(t-evening.wernerToTv)/walkToTv.duration),'Werner',t,true);
   return;
 }
 sprite(...tvSeat.pos,'Werner',t,false,null,-1,null,tvSeat);
}
function atTableDepth(at,y,draw){
 const row=at.startsWith('table')?tableRows[5-Number(at.slice(5))]:null;
 atActorDepth(row==null?y+(at==='regulars'?17:6):row+14.2,draw);
}

function drawServedItems(t){
 for(const [at,key] of Object.entries(ledger.servings)){
   if(drinks[key].drink){
     const [x,y]=servingGlassSpot(at,ledger.glassSeats[at]);
     const age=pepperPour?.at===at?t-pepperPour.begin:Infinity;
     atTableDepth(at,y,()=>{
       if(key==='pepperbeer'&&age<.85){
         const green=smooth((age-.25)/.4);
         if(!drawPilsGlass(x,y,1,green))drinkSprite(green<.5?'beer':key,x,y);
         drawPepperPour(x,y,age);
       }else drinkSprite(weizenMixup(at)?.other??key,x,y);
     });
     continue;
   }
   const [x,y]=foodServingSpot(at,key,ledger.glassSeats[at]);
   const pulse=evening.group?.at===at?evening.group.pulse:null;
   const straws=pulse&&machineSipProgress(t,pulse)>=1?Number(!evening.group.automatic)+pulse.guests.length:false;
   const level=key==='machine'?ledger.jars[at]/1000:key==='eggs'?eggsLeft(t)/eggPanSize:sharedChickenRemaining(at,t);
   atTableDepth(at,y,()=>drinkSprite(key,x,y,level,key==='machine'?straws:false,ledger.jarFills[at]));
 }
 drawOtherWeizen(t);
 drawWhisperGlasses();
 drawForgottenItem();
 if(evening.group?.final){
   const {at,pulse,automatic,fill}=evening.group;
   const [x,y]=serviceItemSpot(at,'machine');
   atTableDepth(at,y,()=>drinkSprite('machine',x,y,0,machineSipProgress(t,pulse)>=1?Number(!automatic)+pulse.guests.length:false,fill));
 }
 drawDishesOnTables(t);
 drawGuestOrderServing(t);
 if(brokenGlass)drawBrokenGlass(t,brokenGlass);
 if(evening.sip)drawFinishedServing(evening.sip,t);
 drawHolgerRound(t);
}
function drawEvening(t){
 taproomActors=[];
 for(const y of tableRows)atActorDepth(y+14,()=>drawWindowTable(y));
 drawRegularsTable();
 if(!dartFocus()){
   drawGuests(t);
   drawHaschertInside(t);
   if(!doubleSceneHides('Hogan',t))drawHogan(t);
   drawDartDouble(t);
   drawGuestRestroomTrip(t);
   drawCornerTable(t);
   drawKerbCrowd(t);
   drawRaymundo(t);
   drawKai(t);
   drawKerbReunion(t);
   if(onlineGuest()?.role!=='Holger'&&!doubleSceneHides('Holger',t))drawHolger(t);
   drawOnlineGuest(t);
   drawStaff(t);
   drawBananaSplash(t);
   drawPhoneActors(t);
   drawPetraIdde(t);
   drawWcEscort(t);
   drawTim(t);
   drawCornerDrinks(t);
 }
 drawServedItems(t);
 paintTaproomActors();
 if(dartFocus())return;
 drawLaughs(t);
 drawTableLaughter(t);
 drawAnecdoteLaughter(t);
 drawWernerStoryLaughter(t);
}
function drawTim(t){
 if(playerName()==='Holger'&&sockScene&&readyAt('regulars')&&drawSockHolger(t))return;
 if(playerName()==='Kai'&&drawKaiPlayerGag(t))return;
 const moving=Boolean(state.trail.length||state.freeTarget);
 const seat=moving?null:state.node==='chair'&&eveningScenes.tvSeated?tvViewerSeat:
   state.seat&&state.room==='ground'?playerSeatAt(state.seat,t):null;
 const [x,y]=seat?.pos??[state.x,state.y];
 const group=evening.group;
 if(group?.at===state.seat&&!group.automatic&&group.pulse&&machineSipProgress(t,group.pulse)>0){
   drawMachineSip(x,y,playerName(),t,group.at,group.pulse,0);
   return;
 }
 const sway=state.trail.length&&ledger.alcohol>=slurLevel?Math.sin(t*9)*Math.min(2.8,ledger.alcohol*.012):0;
 const sip=evening.sip?.at===state.seat?evening.sip:null;
 const face=seat?.direction==='west'?-1:seat?.direction==='east'?1:state.facing;
 ctx.save();
 ctx.translate(Math.round(x+sway),Math.round(y));
 const throwArm=dartThrowPose(activities.dart?.flight,0,t,!state.shirtOn);
 const smoking=evening.smoke&&!moving?smokingPose(t,evening.smoke.begin,!state.shirtOn):null;
 const bites=state.seat==='regulars'&&eggFeast?.player===playerName()?eggBiteGesture(playerName(),t,0,!state.shirtOn):null;
 const specialSmoke=Object.hasOwn(friendRig,playerName())&&evening.smoke&&!moving?friendSmokeMotion(t-evening.smoke.begin):null;
 const preparation=seat&&toadyStory.player?.at===state.seat?toadySeatGesture(t-toadyStory.player.begin):null;
 const talking=playerName()==='Raymundo'&&!moving?friendTalkMotion(t-raymundo.talkUntil+4.2):null;
 const gesture=preparation??(sip?sipPose(sip,t,x+sway,y):throwArm??bites??(seat?smoking:specialSmoke??smoking)??talking);
 const holgerSmoking=playerName()==='Holger'&&evening.smoke&&!moving&&!seat&&
   drawHolgerSmoking(t,evening.smoke.begin,!state.shirtOn,face,seat);
 if(!holgerSmoking){
   sprite(0,0,playerName(),t,moving,null,throwArm?-1:face,gesture,seat);
 }
 ctx.restore();
}
const rolePicker=document.querySelector('#role');
rolePicker.value=playerName();
rolePicker.addEventListener('change',event=>switchRole(event.currentTarget.value));
document.querySelector('#smoke').addEventListener('click',startSmoke);
document.querySelector('#clothes').addEventListener('click',toggleShirt);
document.querySelector('#eleven').addEventListener('click',()=>{
 if(onlineSession)return;
 if(evening.order){speak(playerName(),'Ich warte noch auf meine Bestellung.',locationActions);return;}
 setLate(false);
 jumpTo(23*60);
 if(evening.arrived.includes('Elleg'))travel('stools',()=>{state.seat='stools';ellegTalk();});
});
initPubDetails();
initCornerTable();
initKerb();
initTitleMenu();
tick(performance.now());
