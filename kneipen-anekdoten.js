'use strict';

const kneipenAnekdoten=[
 {narrator:'Manu',title:'Die Furthstraße',lines:[
   ['Manu','Wisst ihr noch, wie Sascha uns beim Werner abgeholt hat? Beim Heimfahren waren wir alle sturzbetrunken. Sascha auch.'],
   ['Manu','Dann fährt der rückwärts die Furthstraße entlang und kracht in ein anderes Auto. Ich saß lachend aufm Bürgersteig, mit der Lampe von dem Auto in der Hand.'],
   ['Toady','Mein Bruder Sascha! Gut, dass keinem was passiert ist. Aber du mit dem Scheinwerfer aufm Bordstein …'],
   ['Manu','Als die Polizei kam, haben alle gesagt, Saschas Mutter wär gefahren. Das haben sie uns dann geglaubt.'],
   ['Toady','Genau! Und du sitzt nebendran immer noch mit der Lampe!'],
 ],withoutToady:[
   'Das war Toadys Bruder. Zum Glück ist keinem was passiert. Ich hab da auf dem Bordstein gesessen und den Scheinwerfer festgehalten.',
   'Und die ganze Zeit sitz ich nebendran und hab noch die Lampe in der Hand!',
 ]},
 {narrator:'Raymundo',title:'Elleg im Schnee',lines:[
   ["Raymundo", "Ich lauf die Furthstraße runter. Rechts im Schnee guckt ein Schuh raus. Dann noch einer. Und zwischen den Schuhen schnarcht’s."],
   ["Raymundo", "Ich geh in die Hocke. Elleg! Der macht ein Auge auf und sagt: „Mundi, mach die Tür zu. Es zieht.“"],
   ["Raymundo", "„Elleg, du liegst uffm Gehweg!“ Ich hab ihn hochgezogen. Bis an die Ecke ging’s ganz gut. Da hat er noch selber gelenkt."],
   ["Raymundo", "Am Gartentürchen war Schluss. Die letzten drei Meter bis in sein Haus hab ich für uns beide laufen müssen."],
   ["Raymundo", "Wie er drin war, hab ich mir draußen am Automaten noch ein Päckchen gezogen. Da wusste ich wenigstens, wo ich mein Kleingeld gelassen hab."],
   ["Lissy", "Gut, dass der Automat festgeschraubt war, Mundi. Sonst hättste den aach noch heimgebracht!"],
 ],withoutToady:[]}, 
];

let kneipenAnekdote=null,anecdoteDue=0;
const toldAnecdotes=new Set();

function resetKneipenAnekdoten(){
 kneipenAnekdote=null;
 anecdoteDue=0;
 toldAnecdotes.clear();
 tableConversationTurns.clear();
}

function anecdoteParticipant(name,t){
 if(name===playerName())return state.seat&&!state.trail.length&&!state.freeTarget?{at:state.seat,pos:[state.x,state.y]}:null;
 if(name===onlineGuest()?.role)return null;
 if(name==='Raymundo')return raymundoVisible()&&!raymundo.path?{at:raymundo.at,pos:raymundoPosition(t)}:null;
 if(!canJoinTable(name)||eggGuestPosition(name,t)||name==='Toady'&&toadyStory.active)return null;
 const guest=guestRoutes.find(person=>person.name===name);
 const spot=guestSeat(name,guest.seat,t);
 return spot.walking?null:{at:guestTable(name,guest.start),pos:spot.pos};
}

function startKneipenAnekdote(story,t){
 if(kneipenAnekdote||state.room!=='ground'||hallwayVisible()||dartFocus()||mustUseWc()||playerAsleep())return false;
 const teller=anecdoteParticipant(story.narrator,t),toady=anecdoteParticipant('Toady',t);
 if(!teller)return false;
 const distance=point=>Math.hypot(state.x-point[0],state.y-point[1]);
 const at=teller.at;
 const [x,y]=nodes[at];
 if(distance(nodes[at])>110)return false;
 const actors=[];
 for(const [name,person] of [[story.narrator,teller],['Toady',toady]]){
   if(!person||person.at===at||name===playerName())continue;
   const spot=at==='regulars'?[205,233]:at==='stools'?[208,111]:[x-12,y+8];
   const path=[person.pos,nodes[person.at],...route(person.at,at).map(node=>nodes[node]),spot];
   actors.push({name,spot,out:walkPlan(path,68),back:walkPlan([...path].reverse(),68)});
 }
 let fallback=0;
 const lines=toady?story.lines:story.lines.map(line=>line[0]!=='Toady'?line:
   [story.narrator,story.withoutToady[fallback++]]);
 kneipenAnekdote={story,lines,at,actors,begin:t,next:t+Math.max(0,...actors.map(actor=>actor.out.duration))+.7,
   index:0,returnAt:null,laughAt:null};
 tableTalk.active=null;
 return true;
}

function advanceKneipenAnekdoten(t){
 if(state.room!=='ground')return;
 const scene=kneipenAnekdote;
 if(!scene){
   if(t<Math.max(anecdoteDue,evening.guestStart+65)||state.trail.length||state.freeTarget||
     tableTalk.active&&nearTableTalk(tableTalk.active.table)||document.querySelector('dialog[open]'))return;
   const available=kneipenAnekdoten.filter(story=>story.narrator!=='Raymundo'&&!toldAnecdotes.has(story));
   for(const story of available){
     if(startKneipenAnekdote(story,t))return;
   }
   anecdoteDue=t+7+Math.random()*7;
   return;
 }
 if(scene.returnAt!==null){
   if(t-scene.returnAt>Math.max(0,...scene.actors.map(actor=>actor.back.duration))){
     kneipenAnekdote=null;
     anecdoteDue=t+55+Math.random()*35;
   }
   return;
 }
 if(t<scene.next)return;
 const [x,y]=nodes[scene.at];
 // If another conversation keeps the floor, let visiting friends go back to their seats.
 const waitingForSpeech=dialogueIsPending(t);
 if(Math.hypot(state.x-x,state.y-y)>130||dartFocus()||mustUseWc()||playerAsleep()||
   (waitingForSpeech&&t-scene.next>12)){
   scene.returnAt=t;
   return;
 }
 if(waitingForSpeech)return;
 const line=scene.lines[scene.index++];
 if(line){
   const seconds=lineTime(line[1]);
   showPubRemark(...line,t,seconds,true);
   scene.next=t+seconds;
 }else if(scene.laughAt===null){
   toldAnecdotes.add(scene.story);
   scene.laughAt=t;
   playTableLaughter(4);
   scene.next=t+2.5;
 }else scene.returnAt=t;
}

function anecdoteUses(name){
 return Boolean(kneipenAnekdote?.lines.some(([speaker])=>speaker===name));
}

function anecdoteVisitor(name){
 return kneipenAnekdote?.actors.find(actor=>actor.name===name);
}

function drawAnecdoteVisitor(name,t){
 const actor=anecdoteVisitor(name);
 if(!actor)return false;
 const scene=kneipenAnekdote;
 const returning=scene.returnAt!==null;
 const plan=returning?actor.back:actor.out;
 const age=t-(returning?scene.returnAt:scene.begin);
 if(returning&&age>=plan.duration)return false;
 const pos=along(plan,age/plan.duration);
 const direction=Math.sign(along(plan,(age+.16)/plan.duration)[0]-pos[0])||1;
 sprite(...pos,name,t,age<plan.duration,null,direction);
 atActorDepth(pos[1],()=>label(displayGuestName(name),pos[0],pos[1]-spriteHeight(name)-5,'#f1c890',7));
 return true;
}

function drawAnecdoteLaughter(t){
 const scene=kneipenAnekdote;
 if(scene?.laughAt==null||t-scene.laughAt>=2.3||!nearTableTalk(scene.at))return;
 const present=tableTalkSpeakers(t).filter(guest=>guest.table===scene.at&&!anecdoteVisitor(guest.name));
 const players=[...present,...scene.actors.map(({spot})=>({pos:spot}))];
 const player=tableTalkPlayer(t);
 if(player?.table===scene.at)players.push(player);
 if(scene.story.narrator==='Raymundo'&&!anecdoteVisitor('Raymundo')&&raymundoVisible())
   players.push({pos:raymundoPosition(t)});
 for(const [i,{pos:[x,y]}] of players.entries())
   label('Ha! Ha!',x+(i%2?7:-7),y-37-3*Math.sin((t-scene.laughAt)*12+i),'#ffd294',8);
}

function anecdoteOption(narrator){
 const story=kneipenAnekdoten.find(entry=>entry.narrator===narrator);
 return [story.title,()=>{
   if(narrator==='Raymundo'){
     if(!pubFinds().schneepackung)return;
     if(kneipenAnekdote?.story===story)kneipenAnekdote=null;
     openStoryFilm('schnee');return;
   }
   readAnecdote(story);
 }];
}
function readAnecdote(story){
   const narrator=story.narrator;
   if(kneipenAnekdote?.story===story)kneipenAnekdote=null;
   const toady=anecdoteParticipant('Toady',performance.now()/1000);
   let index=0,reply=0;
   function next(){
     let [speaker,line]=story.lines[index++];
     if(speaker==='Toady'&&!toady){speaker=narrator;line=story.withoutToady[reply++];}
     const last=index===story.lines.length;
     villagePubScene(speaker,line,[[last?'Geschichte beenden':'Weiter',last?()=>{
       toldAnecdotes.add(story);
       prepareRoomAudio();
       if(narrator==='Raymundo')playWernerStoryLaughter(performance.now()/1000,0,true);
       else playTableLaughter(4);
       setActionMenu(locationActions);
     }:next]]);
   }
   next();
}

const tableConversations={
 Kai:{
   open:['Gude, {name}, da biste ja. Hock dich her.','Ei, {name}, bleibste noch auf eins?','Komm rüber, {name}. Ich hab hier noch Platz.'],
   topics:[
     ['Wo steckt Holger?', 'Den hab ich grad am Stammtisch gesehen. Ich guck nachher noch mal rüber.','Wenn der noch eins nimmt, bleib ich auch noch sitzen.'],
     ['Was singst du da?', 'Das mit dem Heidi heido. Auf der Treppe klingt’s doppelt so laut.','Komm nachher mit runter. Da kannste selber mitsingen.'],
   ],
 },
 Raymundo:{
   open:['Gude, {name}! Hock dich her, ich muss dir was erzählen.','Na, {name}, was trinkste? Ich hol mir auch noch eins.','Ei, {name}, warte mal. Das Beste hab ich dir noch gar nicht erzählt.'],
   topics:[
     ['Wie lief’s in der Küche?', 'So viel los, dass ich selber nix gegessen hab. Und dann kommt kurz vor Schluss noch ein ganzer Tisch rein.','Wir haben alles noch mal angeworfen. Danach wollt ich bloß noch hierher und mich hinsetzen.'],
     ['Mit wem hast du eben geredet?', 'Frag mich was Einfacheres, {name}. Ich war gerade an drei Tischen.','Ich wollte nur kurz Hallo sagen. Dann ham wir wieder ewig gequatscht.'],
   ],
 },
 GastBraun:{
   open:['Na, {name}, setz dich kurz dazu.','Ei, {name}, warst du drüben am Dart?'],
   topics:[['Über Dart reden','Wenn du bei der Zwanzig danebenwirfst, zählt das trotzdem. Leider.','Wir gucken uns deine nächste Runde mal an.']],
 },
 GastPflaume:{
   open:['Gude, {name}. Na, was macht der Abend?','Na, {name}, komm ruhig näher.'],
   topics:[['Über die Musik reden','Wenn du drüben an die Theke kommst, frag mal nach der CD von eben.','Irgendwer kennt den Titel bestimmt. Ich krieg bloß den Refrain nicht ausm Kopf.']],
 },
 Holger:{
   open:['Ei, {name}, da bist du ja!','{name}, komm, setz dich zu mir.','Gude, {name}. Bleibst du heut noch ’ne Weile?'],
   topics:[
     ['Über den Stammtisch reden','Ich sitz hier gut. Von hier seh ich, wer alles reinkommt.','Rück den Stuhl ran, dann passt noch einer hin.'],
     ['Was gibt’s zu trinken?','Frag Werner, ob er noch Asbach hat. Der war vorhin schon knapp.','Wenn der alle ist, gibt’s bei Werner eh Mariacron.'],
   ],
 },
 Elleg:{
   open:['Los, {name}, setz dich her.','Na, {name}, was geht?','Komm her, {name}, hier ist frei.'],
   topics:[
     ['Was hörst du da?', 'Irgendwas mit „Los chicos“. Ich hab schon die ganze Zeit den Refrain im Kopf.','Frag mich lieber net, wie der Rest geht.'],
     ['Bleibst du noch?', 'Erst mal ja. Ich sitz grad gut hier.','Wenn du Raymundo siehst, sag ihm, er soll rüberkommen.'],
   ],
 },
 Michael:{
   open:['Gude, {name}. Komm, setz dich.','Na, {name}, was war heut los?','Ei, {name}, warst du schon am Automaten?'],
   topics:[
     ['Über Computerspiele reden','Am Wonder Boy probier ich nachher noch ’ne Runde.','Ich muss erst mal wieder raushaben, wann man an dem Drachen vorbeikommt.'],
     ['Was macht Pedi?', 'Der war eben noch hier. Ich glaub, er ist kurz raus.','Wenn du ihn siehst, sag ihm, ich sitz noch hier.'],
   ],
 },
 Manu:{
   open:['Gude, {name}! Hock dich kurz zu uns.','Ei, {name}, wie war dein Tag?','Na, {name}, willst du dich zu uns setzen?'],
   topics:[
     ['Über den Abend reden','Ich wollt heut bloß auf ein Bier rein. Jetzt ist schon der halbe Tisch da.','Vorhin war’s so ruhig, da konntest du Werner bis in die Küche lachen hören.'],
     ['Was gibt’s zu essen?', 'Ich schwank zwischen der Wurst und Pommes. Was würdest du nehmen, {name}?','Weißte was? Erst mal Peperoni. Danach kann ich immer noch was Warmes bestellen.'],
   ],
 },
 Patrick:{
   open:['Servus, {name}. Setz dich, da ist noch Platz.','Na, {name}, warst du heut schon beim Flipper?','Ei, {name}, hast du die Lissy schon gesehen?'],
   topics:[
     ['Über Dart reden','Ich hab vorhin die Fünf dreimal erwischt. Ziel war die Zwanzig.','Wenn du nachher wirfst, sag Bescheid. Ich guck dir erst mal zu.'],
     ['Über die Musik reden','Wenn das Lied noch mal kommt, geh ich selber an die Anlage.','Frag mal Werner, was er noch für CDs hinterm Tresen hat.'],
   ],
 },
 Toady:{
   open:['Gude, {name}, was geht?','Ei, {name}, rück mal her.','Na, {name}, bleibste noch auf ein Bier?'],
   topics:[
     ['Was macht Sascha?', 'Den hab ich heut noch nicht gesehen. Wenn er kommt, hörste ihn schon an der Tür.','Wenn er später reinkommt, soll er sich zu uns setzen.'],
     ['Über die Speisekarte reden','Ich glaub, heute wird’s ein Schnitzel. Ich guck erst mal, ob Lissy noch in der Küche ist.','Bei Lissy kannst du ruhig nach der Soße fragen. Die sagt dir schon, was dazu passt.'],
   ],
 },
 Idde:{
   open:['Na, {name}, was gibt’s?','Gude, {name}. Ich hab hier noch einen Stuhl frei.','Ei, {name}, bist du auch grad erst gekommen?'],
   topics:[
     ['Wie war die Arbeit?', 'Heute hat sich der Nachmittag gezogen. Deswegen bin ich jetzt auch froh, hier zu sein.','Morgen muss ich wieder raus. Aber für ein Bier hab ich noch Zeit.'],
     ['Über die Runde reden','Wenn ihr noch ’ne Runde bestellt, ruft mich. Ich sitz hier drüben.','Holger hat vorhin schon gefragt, ob der Tisch voll wird. Jetzt sind wir fast alle da.'],
   ],
 },
 Tim:{
   open:['Gude, {name}, komm her.','Na, {name}, hockste dich dazu?','Ei, {name}, was hab ich verpasst?'],
   topics:[
     ['Über Filme reden','Der Michael braucht manchmal drei Wörter. Dann weiß er, welchen Film du meinst.','Das Nächste ist, dass er dir den Satz zu Ende sagt. Da bist du mit deinem Rätsel schon durch.'],
     ['Was machen wir noch?', 'Frag mal die anderen, ob sie Lust auf Flipper haben.','Oder wir machen noch eine Runde Dart. Ich hab hoffentlich ein bisschen mehr Glück als vorhin.'],
   ],
 },
};
const tableConversationTurns=new Map();

const kerbConversation={
 open:['Gude, {name}! Ist bei euch noch ein Platz frei?','Na, {name}, was geht auf der Kerb?','Ei, {name}, setz dich kurz dazu.'],
 topics:[
   ['Über die Kerb reden','Vorhin waren alle draußen. Jetzt sind die Tische drinnen schon fast voll.','Später guck ich noch bei der Tanzfläche vorbei. Kommst du mit?'],
   ['Über das Essen reden','Hast du schon geguckt, was es heute gibt? Ich war noch gar nicht an der Theke.','Ich geh später mal rüber zu Lissy. Die weiß, was noch da ist.'],
 ],
};
function talkAtTable(name,greeting=null,extraOptions=[]){
 if(name==='Kai'&&hearKaiHomeReaction())return;
 const {open,topics}=tableConversations[name]??kerbConversation;
 const visit=tableConversationTurns.get(name)??0;
 tableConversationTurns.set(name,visit+1);
 const who=name==='Elleg'&&playerName()==='Raymundo'?'Raymundo':displayGuestName(playerName());
 const withName=text=>text.replace('{name}',who);
 const end=['Gespräch beenden',()=>setActionMenu(locationActions)];
 const score=conversationScore(name);
 const more=['Weiterreden',()=>talkAtTable(name,null,extraOptions)];
 const options=topics.map(([title,first,second])=>[title,()=>{
   speak(name,withName(first),[
     ['Nachfragen',()=>speak(name,withName(second),[more,end])],
     more,end,
   ]);
 }]);
 if(name==='Manu')options.push(anecdoteOption(name));
 if(personAsleep(name))speak(name,'Mmh … ja …', [end]);
 else speak(name,withName(score<=-2?'Ei, {name}. Was gibt’s? Ich hab grad wenig Zeit.':
   greeting??(score>=2?'Ach, {name}! Hock dich zu uns, hier ist noch frei.':open[visit%open.length])),
   [...localGuestStoryActions(name),...pubEveningGuestActions(name),...houseQuestGuestActions(name),...searchClueActions(name),...aceClueActions(name),...keepsakePubActions(name),...villageErrandTalkActions(name),...breakfastFollowupActions(name),...options,...extraOptions,...friendlyBeerAction(name),more,end]);
 actionsMenu.open=true;
}

const personalConversationChoices={
 Werner:[
   ['„Soll ich dir mit den Gläsern helfen?“','Ei, das wär mal was. Die leeren stehen da drüben.'],
   ['„Dein Bier war auch schon mal besser.“','Dann guck mal, ob’s dir beim nächsten besser schmeckt, du Nabb.'],
 ],
 Lissy:[
   ['„Die Eierpfanne war klasse.“','Siehste. Zwanzig Eier, und keins ist übrig.'],
   ['„Kann Werner das nächste Mal kochen?“','Kann er. Musst es dann aber auch essen.'],
 ],
 Michael:[
   ['„Nachher noch ’ne Runde am Automaten?“','Abgemacht. Ich zeig dir, wie ich an der Stelle vorbeikomme.'],
   ['„Deinen Rekord knackt man doch im Schlaf.“','Na, dann weck mich, wenn du ihn geknackt hast.'],
 ],
 Raymundo:[
   ['„Erzähl weiter, ich hab Zeit.“','Gut! Jetzt kommt nämlich erst der beste Teil.'],
   ['„Mundi, mach mal ’nen Punkt.“','Ei gut. Erzähl ich’s halt am anderen Tisch zu Ende.'],
 ],
};
const defaultConversationChoices=[
 ['„Schön, dass du heute da bist.“','Find ich auch. Rück ein bisschen ran.'],
 ['„Du redest auch immer nur dasselbe.“','Ei, dann erzähl du doch mal was Neues.'],
];
function checkedSocial(saved,day){
 const lastUsed=value=>Number.isSafeInteger(value)&&value>=1&&value<=day?value:0;
 return Object.fromEntries([...socialNames].flatMap(name=>{
   const record=saved?.[name];
   const score=typeof record==='number'?record:record?.score;
   if(!Number.isInteger(score)||score<-10||score>10)return [];
   // Activity dates gate daily interactions, independently of the relationship.
   return [[name,{score,day:lastUsed(record?.day),beerDay:lastUsed(record?.beerDay)}]];
 }));
}
function conversationScore(name){
 return name==='Werner'?ledger.wernerMood:ledger.social[name]?.score??0;
}
function relationshipText(name){
 const score=conversationScore(name);
 return (score>=2?'Gut miteinander':score<=-2?'Verstimmt':'Neutral')+' · '+(score>0?'+':'')+score;
}
function personalConversation(name){
 if(!socialNames.has(name)||playerAsleep()||mustUseWc()||playerName()===name)return;
 const back=['Zurück',()=>setActionMenu(personOptions(name))];
 if(personAsleep(name)){
   speak(playerName(),displayGuestName(name)+' schläft schon.',[back]);
   return;
 }
 if(ledger.social[name]?.day===ledger.day){
   speak(name,'Wir haben vorhin schon drüber geredet.',[back]);
   return;
 }
 const choices=personalConversationChoices[name]??defaultConversationChoices;
 speak(name,conversationScore(name)<=-2?'Na? Was gibt’s?':'Was gibt’s, '+displayGuestName(playerName())+'?',[
   ...choices.map(([label,reply],index)=>[label,()=>{
     if(ledger.social[name]?.day===ledger.day||personAsleep(name))return;
     const change=socialGain(index===0?1:-1);
     const score=Math.max(-10,Math.min(10,conversationScore(name)+change));
     if(name==='Werner')ledger.wernerMood=score;
     ledger.social[name]={...ledger.social[name],score,day:ledger.day};
     progressRoutineAction('gespraech');
     storeLedger();
     speak(name,reply,[...friendlyBeerAction(name),back]);
   }]),
   back,
 ]);
 actionsMenu.open=true;
}

function friendlyBeerAction(name){
 if(!['Hogan','Elleg'].includes(name)||name!=='Hogan'&&conversationScore(name)<3||
   ledger.social[name]?.beerDay===ledger.day||personAsleep(name))return [];
 return [[displayGuestName(name)+' auf ein Bier ansprechen',()=>claimFriendlyBeer(name)]];
}
function claimFriendlyBeer(name){
 if(!friendlyBeerAction(name).length||mustUseWc()||playerAsleep())return;
 const withHogan=name==='Hogan';
 const at=withHogan?'stools':state.seat&&readyAt(state.seat)?state.seat:'regulars';
 const serve=()=>{
   const retry=friendlyBeerAction(name);
   if(!retry.length)return;
   if(withHogan&&conversationScore(name)<3){
     speak('Hogan',hoganSpiceThreat+' Du Labbing.',hoganTalkActions());
     return;
   }
   const origin=withHogan?state.node:at;
   let giftSeat=null;
   if(withHogan){
     const t=performance.now()/1000;
     const occupied=occupiedSeats(at,t);
     const spots=seating[at];
     const preferred=readyAt(at)?playerSeatAt(at,t):spots[0];
     giftSeat=[preferred,...spots].find(seat=>seat&&!occupied.has(seat)&&
       canReachServing(seat,playerName(),glassFromSeat(seat),'beer'));
   }
   if(evening.order||ledger.servings[at]||withHogan&&!giftSeat||
     !startOrder('beer',at,'gift',false,0,'asbach',name,false,null,null,origin)){
     speak(name,withHogan?'Warte, bis wieder Platz am Tresen ist.':'Warte, bis wieder Platz am Tisch ist.',retry);
     return;
   }
   if(giftSeat)evening.order.glassSeat=seating[at].indexOf(giftSeat);
   ledger.social[name].beerDay=ledger.day;
   storeLedger();
   speak(name,withHogan?'Hier, ich gebe dir einen aus.':'Komm, ich geb dir eins aus. Setz dich her.',locationActions);
 };
 if(withHogan){
   if(hoganVisible()&&state.room==='ground'&&!state.trail.length&&
     Math.hypot(state.x-hoganSpot[0],state.y-hoganSpot[1])<=55)serve();
   return;
 }
 if(readyAt(at))serve();
 else travel(at,()=>{state.seat=at;serve();});
}

