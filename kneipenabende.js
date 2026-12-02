'use strict';

const misplacedCoasterNames=['Manu','Michael','Holger'];
const ellegClosingGuesses={
 frühschoppen:'Holger: Das war doch eine Einladung zum Frühschoppen.',
 dart:'Toady: Für mich klang das nach einer Dart-Revanche.',
 leise:'Ich glaub, der wollte einfach seine Ruhe.',
};

function readPubEvenings(data,day){
 const valid=value=>Number.isSafeInteger(value)&&value>0&&value<=day;
 const coaster=data?.coaster,bet=data?.bet,gift=data?.gift,elleg=data?.elleg,shift=data?.shift;
 return {
   coaster:coaster&&valid(coaster.day)&&[...misplacedCoasterNames,'liegen'].includes(coaster.choice)?
     {day:coaster.day,choice:coaster.choice,told:coaster.told===true}:null,
   cassette:['gestoppt','privat','vorgemerkt','vorgespielt'].includes(data?.cassette)?data.cassette:null,
   cassetteDay:valid(data?.cassetteDay)?data.cassetteDay:0,
   bet:bet&&valid(bet.day)&&['offen','angenommen','gewonnen','verloren','diskret','erzählt','erwidert'].includes(bet.stage)?
     {day:bet.day,stage:bet.stage}:null,
   gift:gift&&valid(gift.day)&&roles.includes(gift.giver)&&
     (gift.thanks===null||roles.includes(gift.thanks))?
     {day:gift.day,giver:gift.giver,clue:gift.clue===true,thanks:gift.thanks,repaid:gift.repaid===true}:null,
   shift:shift&&valid(shift.day)&&Number.isInteger(shift.correct)&&shift.correct>=0&&shift.correct<=4?
     {day:shift.day,correct:shift.correct}:null,
   elleg:elleg&&valid(elleg.day)&&(elleg.guess===null||Object.hasOwn(ellegClosingGuesses,elleg.guess))?
     {day:elleg.day,guess:elleg.guess,told:elleg.told===true}:null,
 };
}
function pubEvenings(){return ledger.stories.pubEvenings;}
function pubEveningOpen(){return state.room==='ground'&&!hallwayVisible()&&!pubClosedForNight()&&!playerAsleep()&&!mustUseWc();}

function pubEveningCounterActions(){
 if(!pubEveningOpen())return [];
 const {coaster,shift}=pubEvenings();
 const options=[];
 if(!coaster&&storyNight('deckel'))options.push(['Bierdeckel mit dem „M“ untersuchen',inspectMisplacedCoaster]);
 else if(coaster&&coaster.day<ledger.day&&!coaster.told)options.push(['Werner nach dem Deckel mit dem „M“ fragen',followUpMisplacedCoaster]);
 if(shift?.day<ledger.day&&shift.correct>=3&&ledger.barDutyDay!==ledger.day&&!state.late&&!tapGame&&!evening.order)
   options.push(['Lissy an der Theke ablösen',askLissyShift]);
 return options;
}
function inspectMisplacedCoaster(){
 if(!storyNight('deckel')||!readyAt('stools')||!pubEveningOpen()||pubEvenings().coaster)return;
 villagePubScene(playerName(),'Drei Striche auf dem Deckel. Auf der Rückseite steht nur ein „M“.',[
   ['Unterseite im Licht ansehen',()=>{
     const options=misplacedCoasterChoices();
     villagePubScene(playerName(),'Am Rand ist ein alter Kaffeefleck.',options);
   }],
   ...misplacedCoasterChoices(),
 ]);
}
function misplacedCoasterChoices(){
 return [...misplacedCoasterNames.map(name=>['Den Deckel '+name+' zuschieben',()=>settleMisplacedCoaster(name)]),
   ['Deckel einfach liegen lassen',()=>settleMisplacedCoaster('liegen')]];
}
function settleMisplacedCoaster(choice){
 if(!readyAt('stools')||!pubEveningOpen()||pubEvenings().coaster)return;
 pubEvenings().coaster={day:ledger.day,choice,told:false};
 storeLedger();
 villagePubScene(playerName(),choice==='liegen'?'Der Deckel bleibt auf der Theke.':
   'Ich schieb den Deckel zu '+choice+' rüber. Mal schauen, was Werner daraus macht.');
}
function followUpMisplacedCoaster(){
 const coaster=pubEvenings().coaster;
 if(!coaster||coaster.told||coaster.day>=ledger.day||!readyAt('stools')||!pubEveningOpen())return;
 coaster.told=true;
 storeLedger();
 const lines={
   Michael:'Beim Michael. Der hat den Kaffeefleck schon von der Tür aus erkannt.',
   Manu:'Erst beim Manu. Dann kam Michael und zeigte mir den Kaffeefleck. Manu hat sein Geld wieder.',
   Holger:'Beim Holger wollt ich kassieren. Der hat mir den Deckel umgedreht und gesagt: „Seit wann fang ich mit M an?“ Michael hat bezahlt.',
   liegen:'Beim Michael. Der hat den Deckel gleich selbst von der Theke genommen.',
 };
 villagePubScene('Werner',lines[coaster.choice]);
}

function cassetteAnnouncementActions(){
 const {cassette,cassetteDay}=pubEvenings();
 if(!pubEveningOpen()||!foundSecrets().found.includes('kerbkassette'))return [];
 if(['privat','vorgemerkt'].includes(cassette)&&cassetteDay<ledger.day&&storyAtStammtisch()&&cardGroup('regulars').length)
   return [['Kassettenansage am Stammtisch abspielen',playCassetteForTable]];
 return storyNight('kassette')&&cassette===null&&(readyAt('phone')||readyAt('stools'))?
   [['Nach der Musik auf der Kassette weiterhören',openCassetteAnnouncement]]:[];
}
function openCassetteAnnouncement(){
 if(!storyNight('kassette')||!pubEveningOpen()||pubEvenings().cassette||!foundSecrets().found.includes('kerbkassette')||
   !(readyAt('phone')||readyAt('stools')))return;
 villagePubScene('Kassette','Die Musik verstummt. Dann knackt es im Lautsprecher. „Achtung, Achtung, hier spricht Werner. Zum Kerb-Frühschoppen …“',[
   ['Werner vorspulen lassen',()=>chooseCassette('gestoppt')],
   ['Leise weiterhören',()=>chooseCassette('privat')],
   ['Bandstelle für morgen merken',()=>chooseCassette('vorgemerkt')],
 ]);
 showSceneSpeech('Werner','Mach’s aus oder spul vor. Das war doch bloß die Probe!',5,{defer:true});
}
function chooseCassette(choice){
 if(!pubEveningOpen()||pubEvenings().cassette||!(readyAt('phone')||readyAt('stools')))return;
 Object.assign(pubEvenings(),{cassette:choice,cassetteDay:ledger.day});
 storeLedger();
 const lines={gestoppt:'Danke. Gegen Ende hab ich damals sogar den alten Frühschoppenzettel verkehrt rum gehalten.',
   privat:'„… beginnt der Frühschoppen um zehn. Für alle, die um elf kommen, beginnt er um elf.“ Dann ist das Band leer.',
   vorgemerkt:'Die Stelle merk ich mir. Morgen leg ich das Band am Stammtisch auf.'};
 villagePubScene(choice==='gestoppt'?'Werner':choice==='privat'?'Kassette':playerName(),lines[choice]);
}
function playCassetteForTable(){
 if(!storyAtStammtisch()||!cassetteAnnouncementActions().length)return;
 pubEvenings().cassette='vorgespielt';
 storeLedger();
 prepareRoomAudio();
 playRoomSound('./werner-lachen.wav',0,.28,.84);
 villagePubScene('Kassette','„Für alle, die um elf kommen, beginnt er um elf.“ Dann reißt die Aufnahme ab.');
 showSceneSpeech('Lissy','Und der Rest war: „Für alle, die schon da sind, hat’s längst angefangen.“ Das hast du dreimal ins Mikro gesagt!',5,{defer:true});
}

function iddeDartStoryAction(){
 const bet=pubEvenings().bet;
 if(!pubEveningOpen()||playerName()==='Idde')return [];
 if(!bet)return storyNight('dartwette')?[['Idde auf seine Linkshänder-Ansage ansprechen',offerIddeDartBet]]:[];
 if(bet.stage==='offen'||bet.stage==='angenommen')
   return [[bet.day<ledger.day?'Idde an die Dartwette erinnern':'Mit Idde zum Dartautomaten',prepareIddeDartBet]];
 if(bet.stage==='gewonnen')return [['Mit Idde über die Niederlage reden',decideIddeDartResult]];
 if(bet.stage==='verloren'||bet.day<ledger.day&&['diskret','erzählt'].includes(bet.stage))
   return [['Idde auf das letzte Dartspiel ansprechen',followUpIddeDart]];
 return [];
}
function offerIddeDartBet(){
 if(!storyNight('dartwette')||!pubEveningOpen()||pubEvenings().bet||playerName()==='Idde')return;
 pubEvenings().bet={day:ledger.day,stage:'offen'};
 storeLedger();
 villagePubScene('Idde','Mit links treff ich immer noch mehr als du mit rechts. Was wettest du?',[
   ['Wette annehmen · Partie für 1 DM',prepareIddeDartBet],
   ['Ein anderes Mal',()=>setActionMenu(locationActions)],
 ]);
}
function prepareIddeDartBet(){
 const bet=pubEvenings().bet;
 if(!pubEveningOpen()||!['offen','angenommen'].includes(bet?.stage)||playerName()==='Idde')return;
 bet.stage='angenommen';
 storeLedger();
 travel('dart',()=>{
   villagePubScene('Idde','Ein Spiel. Ich werf links. Den Spruch nehm ich erst nach der Partie zurück.',[
     ['Linkshänder-Wette spielen · 1 DM',()=>buyDartGame('Idde',true)],['Später',darts],
   ]);
 });
}
function canPlayIddeDartBet(){
 return pubEveningOpen()&&pubEvenings().bet?.stage==='angenommen'&&
   evening.arrived.includes('Idde')&&!evening.leaving&&!guestAtActivity('Idde')&&!hasGuestWcTrip('Idde')&&
   !personAsleep('Idde')&&onlineGuest()?.role!=='Idde'&&playerName()!=='Idde';
}
function recordIddeDartBet(game){
 const bet=pubEvenings().bet;
 if(!game.iddeLeftHand||bet?.stage!=='angenommen')return;
 bet.day=ledger.day;
 bet.stage=game.winner===playerName()?'gewonnen':'verloren';
 storeLedger();
}
function decideIddeDartResult(){
 const bet=pubEvenings().bet;
 if(!pubEveningOpen()||bet?.stage!=='gewonnen')return;
 villagePubScene('Idde','Na gut. Ich hab verloren. Müssen das jetzt alle am Tisch wissen?',[
   ['Das bleibt unter uns',()=>endIddeDartResult('diskret')],
   ['Am Stammtisch weitererzählen',()=>endIddeDartResult('erzählt')],
 ]);
}
function endIddeDartResult(stage){
 const bet=pubEvenings().bet;
 if(bet?.stage!=='gewonnen')return;
 bet.stage=stage;
 bet.day=ledger.day;
 storeLedger();
 villagePubScene(stage==='diskret'?'Idde':playerName(),stage==='diskret'?'Danke. Nächste Runde spielen wir ganz normal.':
   'Idde hat links geworfen. Seinen Spruch hat er eben schon zurückgenommen.');
}
function followUpIddeDart(){
 const bet=pubEvenings().bet;
 if(!pubEveningOpen()||!['diskret','erzählt','verloren'].includes(bet?.stage))return;
 const line={diskret:'Du hast dichtgehalten. Komm, jetzt werfen wir beide mit rechts.',erzählt:'Na, schon allen erzählt? Beim nächsten Mal werf ich mit rechts.',
   verloren:'Ei, da hab ich mich selbst überrascht. Nächstes Mal darfst du aussuchen, mit welcher Hand ich werf.'}[bet.stage];
 bet.stage='erwidert';
 storeLedger();
 villagePubScene('Idde',line,[['Zum Dartautomaten',()=>travel('dart',darts)]]);
}

function anonymousGiftActions(){
 if(!storyAtStammtisch())return [];
 const {gift}=pubEvenings();
 if(!gift)return storyNight('bier')&&!state.late&&!evening.order&&!ledger.servings.regulars&&cardGroup('regulars').length>=2?
   [['Lissy winkt mit einem Glas',orderAnonymousGift]]:[];
 const options=[];
 if(gift.thanks===null&&cardGroup('regulars').length)
   options.push(['Am Stammtisch fürs Getränk danken',thankAnonymousGiver]);
 if(gift.day<ledger.day&&!gift.repaid&&cardGroup('regulars').length&&!evening.order&&!ledger.servings.regulars){
   const count=holgerRoundSize('regulars');
   if(count>1)options.push(['Kommentarlos eine Runde zurückgeben · '+mark(drinks.beer.cost*count),repayAnonymousRound]);
 }
 return options;
}
function orderAnonymousGift(){
 if(!storyNight('bier')||!storyAtStammtisch()||pubEvenings().gift||state.late||evening.order||ledger.servings.regulars)return;
 const guests=cardGroup('regulars').filter(name=>roles.includes(name));
 if(guests.length<2)return;
 const giver=guests[(ledger.day-1)%guests.length];
 if(!startOrder('beer','regulars','gift',false,0,'beer',giver))return;
 evening.order.anonymousGiver=giver;
 evening.order.name='Lissy';
 villagePubScene('Lissy','Ein Bier für dich. Hat dir einer ausgegeben.');
}
function recordAnonymousServing(order){
 const story=pubEvenings();
 if(order.anonymousGiver&&!story.gift){
   story.gift={day:ledger.day,giver:order.anonymousGiver,clue:false,thanks:null,repaid:false};
   if(readyAt('regulars'))queuePubReaction('Lissy','Hier ist dein Bier. Wer’s bezahlt hat, müsst ihr am Tisch klären.',performance.now()/1000,.4);
 }
 if(order.anonymousRepay&&story.gift)story.gift.repaid=true;
}
function giftClueAction(name){
 const {gift}=pubEvenings();
 if(!storyAtStammtisch()||!gift||gift.thanks!==null||!cardGroup('regulars').includes(name))return [];
 return [['Nach dem Getränk fragen',()=>{
   if(name===gift.giver){gift.clue=true;storeLedger();}
   villagePubScene(name,name===gift.giver?'Schmeckt dein Bier? Äh … ich mein, was hat die Lissy dir gebracht?':
     'Ich hab bloß gesehen, wie die Lissy das Glas hingestellt hat.');
 }]];
}
function thankAnonymousGiver(){
 const {gift}=pubEvenings();
 if(!storyAtStammtisch()||!gift||gift.thanks!==null)return;
 villagePubScene(playerName(),gift.clue?'Einer wusste schon, was im Glas ist. Bei wem bedank ich mich?':'Bei wem bedank ich mich?',
   cardGroup('regulars').map(name=>['Bei '+name+' bedanken',()=>{
     if(gift.thanks!==null||!storyAtStammtisch()||!cardGroup('regulars').includes(name))return;
     gift.thanks=name;
     storeLedger();
     villagePubScene(name,name===gift.giver?'Gern. Ich hab gedacht, du merkst es erst morgen.':
       'Bei mir? Ich hab doch selber auf eins gewartet.');
   }]));
}
function repayAnonymousRound(){
 const {gift}=pubEvenings();
 if(!storyAtStammtisch()||!gift||gift.repaid||gift.day>=ledger.day)return;
 const count=holgerRoundSize('regulars');
 if(count<2)return;
 if(cashAvailable()<drinks.beer.cost*count){villagePubScene(playerName(),'Für die Runde fehlt mir noch Kleingeld.');return;}
 if(!startOrder('beer','regulars','cash',true,count,'beer',playerName()))return;
 evening.order.anonymousRepay=true;
 villagePubScene('Lissy','Eine Runde. Schreib ich bar ab. Den Rest habt ihr am Tisch schon verstanden.');
}

function ellegStaysForClosing(){
 const scene=pubEvenings().elleg;
 return playerName()!=='Elleg'&&(storyNight('feierabend')&&!scene||scene?.day===ledger.day)&&!pubClosedForNight();
}
function ellegClosingActions(){
 if(!pubEveningOpen()||playerName()==='Elleg'||!evening.arrived.includes('Elleg'))return [];
 const {elleg}=pubEvenings();
 if(elleg&&elleg.day<ledger.day&&!elleg.told&&!personAsleep('Elleg'))
   return [['Elleg fragen, was er gestern gemeint hat',resolveEllegClosingLine]];
 if(elleg?.day===ledger.day&&elleg.guess===null)
   return [['Was hat Elleg da gemurmelt?',guessEllegClosingLine]];
 return [];
}
function advanceEllegClosingLine(t){
 if(!storyNight('feierabend')||!storyChoiceAvailable()||!lastRoundOpen()||!storyAtStammtisch()||pubEvenings().elleg||playerName()==='Elleg'||
   !evening.arrived.includes('Elleg')||evening.ellegLeaving!==null||
   evening.minutes<lastCallFor()+6||dialogueIsPending(t)||!pubRemark.hidden)return;
 rememberEllegClosingLine();
 guessEllegClosingLine();
}
function rememberEllegClosingLine(){
 pubEvenings().elleg={day:ledger.day,guess:null,told:false};
 storeLedger();
}
function hearEllegClosingLine(){
 if(!storyNight('feierabend')||!pubEveningOpen()||!lastRoundOpen()||pubEvenings().elleg||playerName()==='Elleg'||!evening.arrived.includes('Elleg')||evening.ellegLeaving!==null)return;
 rememberEllegClosingLine();
 villagePubScene('Elleg','Morgen … geht ihr … mal leiser …',[['Was hat er gemeint?',guessEllegClosingLine]]);
}
function guessEllegClosingLine(){
 const {elleg}=pubEvenings();
 if(!pubEveningOpen()||elleg?.day!==ledger.day||elleg.guess!==null)return;
 villagePubScene(playerName(),'Elleg murmelt: „Morgen … geht ihr … mal leiser …“ Holger hört „Frühschoppen“, Toady „Dart-Revanche“. Was hast du gehört?',
   Object.entries(ellegClosingGuesses).map(([guess,line])=>[line,()=>{
     if(elleg.guess!==null||elleg.day!==ledger.day)return;
     elleg.guess=guess;
     storeLedger();
     villagePubScene('Idde','Frag ihn morgen. Jetzt antwortet der uns sowieso nur mit Schnarchen.');
   }]));
}
function resolveEllegClosingLine(){
 const {elleg}=pubEvenings();
 if(!pubEveningOpen()||!elleg||elleg.day>=ledger.day||elleg.told||personAsleep('Elleg'))return;
 elleg.told=true;
 storeLedger();
 villagePubScene('Elleg','Ich hab bloß gesagt, dass ihr leiser sein sollt.'+
   (elleg.guess==='leise'?' Wenigstens einer hat zugehört.':elleg.guess?' Was macht ihr da schon wieder für ’ne Geschichte draus?':''));
}

function pubEveningGuestActions(name){
 const coasterClue=storyNight('deckel')&&!pubEvenings().coaster&&pubEveningOpen()&&['Manu','Michael'].includes(name)?
   [['Nach dem Bierdeckel mit dem „M“ fragen',()=>villagePubScene(name,name==='Manu'?
     'Der ist bestimmt vom Michael. Ich mach meine Striche immer quer.':'Meiner hat unten ’nen Kaffeefleck. Guck mal gegen’s Licht.')]]:[];
 return [...coasterClue,...(name==='Idde'?iddeDartStoryAction():[]),...(name==='Elleg'?ellegClosingActions():[]),...giftClueAction(name)];
}
