'use strict';

const edwinTable='table3';
const edwinThreshold=750;
const edwinQuestXp=30;
const edwinCameraArt='edwins-polaroid.png';
const edwinCameraReaction='Wow, das ist eine Polaroid-Kamera! Das ist der neueste Stand der Technik. Wahrscheinlich wird sich hier die nächsten 30 Jahre nichts Wesentliches tun.';
let edwinVisit=null;

function checkedEdwinQuest(value,day){
 const stage=['camera','photo','member'].includes(value?.stage)?value.stage:null;
 const score=Number.isInteger(value?.score)&&value.score>=edwinThreshold&&value.score<=2350?value.score:0;
 const memberDay=stage==='member'&&Number.isSafeInteger(value.memberDay)&&value.memberDay<=day&&value.memberDay>0?value.memberDay:0;
 const practice=stage==='member'&&['invited','done'].includes(value.practice)?value.practice:null;
 return {stage:stage==='photo'&&!score?'camera':stage,score:stage?score:0,
   rewarded:stage==='member'&&value.rewarded===true,memberDay,practice};
}

function advanceEdwin(t){
 if(edwinVisit&&!edwinSeat())edwinVisit=null;
 if(state.room!=='ground'||pubClosedForNight()||hallwayVisible()||dartFocus())return;
 if(!edwinVisit&&evening.minutes>=22*60&&ledger.day%3!==2){
   const seat=availableEveningVisitorSeat(edwinTable,t);
   if(!seat)return;
   const path=eveningVisitorPath(seat);
   edwinVisit={day:ledger.day,run:activeRun,role:playerName(),seat,plan:walkPlan(path,63),begin:t,arrived:false};
 }
 const visit=edwinVisit;
 if(!visit||visit.arrived||t<visit.begin+visit.plan.duration)return;
 visit.arrived=true;
 refreshLocationMenu();
 if(ledger.day%2===1)showSceneSpeech('Edwin','Die Feuerwehrübung ist rum. Jetzt wird ein Bier getrunken.',5,{defer:true});
}
function availableEveningVisitorSeat(at,t){
 const occupied=occupiedSeats(at,t);
 const player=state.seat===at?playerSeatAt(at,t):null;
 const pending=guestRoutes.filter(guest=>guest.start===at).map(guest=>seatAt(at,...guest.seat));
 const available=seating[at].filter(spot=>spot!==player&&!occupied.has(spot)&&!pending.includes(spot));
 return available.find(spot=>spot.direction==='south')??available[0];
}
function eveningVisitorPath(seat){
 return [nodes.foyer,...route('foyer',seat.at).map(id=>nodes[id]),seat.pos];
}

function edwinSeat(){
 return edwinVisit?.day===ledger.day&&edwinVisit.run===activeRun&&edwinVisit.role===playerName()?edwinVisit.seat:null;
}
function drawEdwin(t){
 const visit=edwinVisit;
 if(!edwinSeat()||pubClosedForNight())return;
 if(!visit.arrived){
   drawWalkingEveningVisitor('Edwin',visit.plan,visit.begin,t);
   return;
 }
 const [x,y]=visit.seat.pos;
 const [gx,gy]=glassFromSeat(visit.seat);
 const elapsed=t-visit.begin-visit.plan.duration;
 const key=Math.floor(elapsed/12)%2?'fernet':'beer';
 const elapsedDrink=elapsed%12-3;
 const drinking=elapsedDrink>=0&&elapsedDrink<servingDuration(key);
 const sip=drinking?servingDrinkFrame(key,elapsedDrink):null;
 if(elapsed>=1&&(!sip||!glassIsHeld(sip.age))){
   const level=sip?glassLevel(sip):elapsedDrink<0?1:0;
   atTableDepth(edwinTable,gy,()=>drinkSprite(key,gx,gy,level));
 }
 sprite(x,y,'Edwin',t,false,null,1,sip?glassSip(key,sip.age,[gx-x,gy-y],sip.level,sip.left):null,visit.seat);
 atActorDepth(y+seatedFootOffset(spriteHeight('Edwin')),()=>label('Edwin',x,y-28,'#f1c890',7));
}
function drawWalkingEveningVisitor(name,plan,begin,t){
 const progress=limit((t-begin)/plan.duration);
 const [x,y]=along(plan,progress);
 const [nextX]=along(plan,Math.min(1,progress+.03));
 if(y<282||hallwayVisible())sprite(x,y,name,t,true,null,nextX<x?-1:1);
}
function paintEveningVisitorWalk(art,name,height,t,paint=ctx,strideAmount=1){
 const model=seatedStandingSprite(art,null,name);
 const stride=strideAmount*(name==='Erwin'?.74*Math.sin(t*6.2):Math.sin(t*7.7));
 paintEveningWalkModel(model,height,stride,paint);
}
function paintEveningWalkModel(model,height,stride,paint,carryGlass=null){
 const scale=height/model.height;
 const paintLimb=(limb,angles,first,last)=>{
   let angle=0;
   const [[rootX,rootY]]=limb.points;
   const targets=[[(rootX-model.center)*scale,(rootY-model.height)*scale]];
   for(let i=1;i<limb.points.length;i++){
     angle+=angles[i-1];
     const [x,y]=limb.points[i],[px,py]=limb.points[i-1];
     const dx=(x-px)*scale,dy=(y-py)*scale;
     const [tx,ty]=targets[i-1];
     targets.push([tx+dx*Math.cos(angle)-dy*Math.sin(angle),ty+dx*Math.sin(angle)+dy*Math.cos(angle)]);
   }
   paintJointedLimb(limb,targets,scale,first,last,paint);
   return targets.at(-1);
 };
 for(const [index,leg] of model.legs.entries()){
   const step=index===0?stride:-stride;
   const hip=.24*step,knee=-.29*Math.max(0,step);
   paintLimb(leg,[hip,knee,-hip-knee],leg.points[0][1],model.height);
 }
 paintLimb(model.arms[1],[stride*.18,-.13],model.armTop,model.armBottom);
 paint.drawImage(model.torso,-model.center*scale,-height,model.width*scale,height);
 const hand=paintLimb(model.arms[0],carryGlass?[-.12,-.76]:[-stride*.18,-.13],model.armTop,model.armBottom);
 carryGlass?.(hand);
}

function edwinQuestHint(){
 const {stage,score}=ledger.stories.edwin;
 if(stage==='member')return 'Edwin hat dich in die Jugendfeuerwehr Rimhorn aufgenommen.';
 if(stage==='photo')return 'Zeig Edwin das Sofortbild vom Rekordzettel. Er kommt an manchen Abenden ab 22 Uhr und sitzt am dritten Tisch oben rechts.';
 if(score>=edwinThreshold)return 'Fotografiere den Rekordzettel im Klo mit der Sofortbildkamera.';
 return 'Erreiche beim Pissoir-Elfmeter mindestens '+edwinThreshold.toLocaleString('de-DE')+' Punkte. Fotografiere danach den Rekordzettel.';
}
function edwinConversationOpen(){
 return pubEveningOpen()&&!hallwayVisible()&&Boolean(edwinSeat()&&edwinVisit.arrived);
}
function edwinActions(){
 if(!edwinConversationOpen())return [];
 const {stage}=ledger.stories.edwin;
 const options=[['Edwin zur Feuerwehr fragen',()=>{
   if(!edwinConversationOpen())return;
   const hint=hasFireKey()?'Schau mit dem alten Schlüssel beim Feuerwehrhaus vorbei. Frag dort nach, wozu er gehört.':
     questProgress('handglocke')==='active'?baseQuestJournalHint('handglocke'):
     ledger.stories.fireStationWallet?'Wenn du am Feuerwehrhaus vorbeikommst, schau in den Schaukasten.':
     'Am Feuerwehrhaus hängt ein Schaukasten. Wenn du was suchst, schau da zuerst rein.';
   speak('Edwin',hint,edwinActions());
 }]];
 if(!stage)options.push(['Kann ich in die Jugendfeuerwehr eintreten?',()=>{
   if(!edwinConversationOpen()||ledger.stories.edwin.stage)return;
   ledger.stories.edwin.stage='camera';
   storeLedger();
   speak('Edwin','Beim Löschschlauch musst du treffen können. Irgendwo kannst du das bestimmt mal beweisen. Hier, nimm die Sofortbildkamera mit und bring mir ein Foto vom Ergebnis.',[
     ['Die Polaroid-Kamera ansehen',()=>openQuestItemDetail(edwinCameraArt,'Edwins Polaroid-Kamera',edwinCameraReaction)],
     ...edwinActions(),
   ]);
   showSceneSpeech(playerName(),edwinCameraReaction,9,{defer:true});
 }]);
 if(stage==='camera')options.push(['Edwin nach der Zielprobe fragen',()=>{
   if(edwinConversationOpen())speak('Edwin',edwinQuestHint(),edwinActions());
 }]);
 if(stage==='photo')options.push(['Edwin das Sofortbild geben',()=>{
   const quest=ledger.stories.edwin;
   if(!edwinConversationOpen()||quest.stage!=='photo'||quest.score<edwinThreshold)return;
   quest.stage='member';
   quest.memberDay=ledger.day;
   storeLedger();
   speak('Edwin','Ei, '+quest.score+' Punkte. Treffen kannst du. Willkommen bei der Jugendfeuerwehr Rimhorn!',edwinActions());
 }]);
 if(stage==='member')options.push(['Über die Jugendfeuerwehr reden',()=>{
   if(!edwinConversationOpen())return;
   const quest=ledger.stories.edwin;
   if(quest.practice==='done'){
     speak('Edwin','Die Dosen haste sauber abgeräumt. Bei der nächsten Übung machen wir weiter.',edwinActions());
     return;
   }
   if(ledger.day<=quest.memberDay){
     speak('Edwin','Schön, dass du dabei bist. Frag mich an einem anderen Abend noch mal nach der ersten Übung.',edwinActions());
     return;
   }
   quest.practice='invited';
   storeLedger();
   speak('Edwin','Komm zum Feuerwehrhaus. Auf dem Tisch hab ich dir eine Dosenpyramide aufgebaut. Die räumst du mit dem Löschschlauch ab.',edwinActions());
 }]);
 return options;
}
function talkToEdwin(){
 if(edwinConversationOpen())speak('Edwin','Gude! Was gibt’s?',edwinActions());
}
function edwinPhotoReady(){
 const {stage,score}=ledger.stories.edwin;
 return stage==='camera'&&score>=edwinThreshold;
}
function takeEdwinScorePhoto(){
 const quest=ledger.stories.edwin;
 if(state.room!=='basement'||!urinalRecords.open||!edwinPhotoReady()||urinalGame)return;
 quest.stage='photo';
 storeLedger();
 urinalPhotoButton.hidden=true;
 urinalRecords.close();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 openQuestItemDetail(()=>edwinScorePhoto(reduced?1:0),'Sofortbild vom Rekordzettel',
   reduced?'Bring das Foto Edwin.':'Das Sofortbild entwickelt sich …');
 if(reduced)return;
 const art=document.querySelector('#quest-item-art');
 const caption=document.querySelector('#quest-item-description');
 let current=art.src;
 const develop=(clarity,words)=>{
   if(!questItemDetail.open||art.src!==current)return;
   art.src=current=edwinScorePhoto(clarity);
   caption.textContent=words;
 };
 setTimeout(()=>develop(.45,'Die ersten Zahlen kommen zum Vorschein …'),650);
 setTimeout(()=>develop(1,'Der Punktestand ist lesbar. Bring das Foto Edwin.'),1450);
}
function edwinScorePhoto(clarity=1){
 const photo=document.createElement('canvas');
 photo.width=232;
 photo.height=264;
 const paint=photo.getContext('2d');
 paint.fillStyle='#b8aa96';
 paint.fillRect(1,1,230,262);
 paint.fillStyle='#f0eadb';
 paint.fillRect(3,3,226,257);
 paint.fillStyle='#171418';
 paint.fillRect(13,13,206,206);
 if(!clarity)return photo.toDataURL();
 paint.globalAlpha=clarity;
 paint.fillStyle='#6c5a51';
 paint.fillRect(14,14,204,204);
 paint.fillStyle='#dccba1';
 paint.fillRect(28,38,177,150);
 paint.fillStyle='#4b3b32';
 paint.font='bold 13px monospace';
 paint.fillText('Pissoir-Rekordzettel',39,66);
 paint.fillRect(39,77,153,1);
 paint.font='16px monospace';
 paint.fillText(displayGuestName(playerName()),39,106);
 paint.font='bold 18px monospace';
 paint.fillText(ledger.stories.edwin.score.toLocaleString('de-DE')+' Punkte',39,139);
 paint.globalAlpha=1;
 paint.font='italic 15px Georgia';
 paint.fillText('Für Edwin',16,246);
 return photo.toDataURL();
}
