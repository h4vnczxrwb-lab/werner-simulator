'use strict';

const powerRulings=['zählt','wiederholen','abstimmen'];
const petraAnswers=['holen','hörer','ausrichten'];
const schnitzelChoicesTonight=['selbst','teilen','tauschen'];
const groupPhotoSpot=[319,16,24,16];
const groupPhotoNames=()=>['Werner','Lissy','Elleg',...roles];
const requestTrackCount=4;
const requestSongSeconds=16;
const petraRingSound='./holger-klingel.wav';

function readPubScenes(data,day){
 const valid=value=>Number.isSafeInteger(value)&&value>=1&&value<=day;
 const power=data?.power,petra=data?.petra,cutlet=data?.cutlet,photo=data?.photo,requests=data?.requests;
 const songs=Array.isArray(requests?.songs)?[...new Set(requests.songs.filter(i=>Number.isInteger(i)&&i>=0&&i<requestTrackCount))].slice(0,3):[];
 return {
   power:power&&valid(power.day)&&powerRulings.includes(power.rule)?{day:power.day,rule:power.rule,recalled:power.recalled===true}:null,
   petra:petra&&valid(petra.day)&&petraAnswers.includes(petra.choice)?{day:petra.day,choice:petra.choice,calledBack:petra.calledBack===true}:null,
   cutlet:cutlet&&valid(cutlet.day)&&schnitzelChoicesTonight.includes(cutlet.choice)?
     {day:cutlet.day,choice:cutlet.choice,told:cutlet.told===true,credit:cutlet.choice==='tauschen'&&cutlet.credit===true}:null,
   photo:photo&&valid(photo.day)&&groupPhotoNames().includes(photo.camera)&&Array.isArray(photo.people)&&photo.people.length<=7&&
     photo.people.length>=2&&photo.people.every(name=>groupPhotoNames().includes(name)&&name!==photo.camera)&&new Set(photo.people).size===photo.people.length?
     {day:photo.day,camera:photo.camera,people:[...photo.people],mask:photo.people.includes('Holger')&&photo.mask===true,
       sleeping:photo.people.includes('Elleg')&&photo.sleeping===true,missedHolger:photo.missedHolger===true}:null,
   requests:requests&&valid(requests.day)&&songs.length===3?{day:requests.day,songs,read:requests.read===true}:null,
 };
}
function pubScenes(){return ledger.stories.pubScenes;}

function interruptDartWithOutage(game,t){
 if(!storyNight('strom')||!storyChoiceAvailable()||game.outage||pubScenes().power||game.cupRound||onlineSession||game.turn!==0||game.throws.length<1||!isHere('Holger',t))return false;
 game.outage={music:stereo.on?{track:stereo.track,spotifyUrl:stereo.spotifyUrl,source:stereo.source}:null};
 stopStereo();
 closeDart3d();
 showDartOutage();
 return true;
}
function showDartOutage(){
 const game=activities.dart;
 if(!game?.outage)return;
 villagePubScene('Holger','Licht und Musik sind aus. Der Pfeil war drin. Hab ich gehört!',[
   ['Wurf gelten lassen',()=>resolveDartOutage(game,'zählt')],
   ['Wurf wiederholen',()=>resolveDartOutage(game,'wiederholen')],
   ['Am Stammtisch abstimmen',()=>{
     const replay=cardGroup('regulars').includes('Toady');
     villagePubScene(replay?'Toady':'Holger',replay?'Im Dunkeln zählen wir nix. Wiederholen.':'Der zählt. Sonst stehen wir morgen noch hier.',[
       ['Abstimmung übernehmen',()=>resolveDartOutage(game,'abstimmen',replay)],
     ]);
   }],
 ]);
}
function resumeOutageMusic(game){
 const music=game?.outage?.music;
 if(!music||pubClosedForNight())return;
 if(music.source==='wunschzettel')resumeRequestMusic();
 else startStereo(performance.now()/1000,music.track,null,music.spotifyUrl);
}
function resolveDartOutage(game,rule,replay=rule==='wiederholen'){
 if(activities.dart!==game||!game.outage||!readyForDart())return;
 pubScenes().power={day:ledger.day,rule,recalled:false};
 storeLedger();
 resumeOutageMusic(game);
 game.outage=null;
 game.outageResolvedAt=performance.now()/1000;
 if(replay){game.flight=null;game.nextAt=0;darts();}
 else finishThrow(game,performance.now()/1000);
 if(!game.winner)openDart3d();
}
function recallDartOutage(game,item,t){
 const power=pubScenes().power;
 if(!power||power.recalled||t-(game.outageResolvedAt??-Infinity)<1||game.turn!==0||item.points!==0||game.remaining[0]>80||!isHere('Holger',t))return;
 power.recalled=true;
 storeLedger();
 queuePubReaction('Holger',power.rule==='zählt'?'Den im Dunkeln hast du zählen lassen. Der hier war auch bei Licht daneben.':
   power.rule==='wiederholen'?'Wiederholen gibt’s nur, wenn das Licht ausgeht. Ich hab’s mir gemerkt.':
   'Sollen wir wieder abstimmen? Für daneben bin ich schon mal.',t,.35);
}

let petraRing=null,petraHandset=null;
function resetPetraCall(){petraRing=null;petraHandset=null;}
function petraIddeAvailable(t){
 return playerName()!=='Idde'&&canJoinTable('Idde',t)&&onlineGuest()?.role!=='Idde';
}
function advancePetraCall(t){
 if(petraHandset&&t>=petraHandset.end){
   petraHandset=null;
   if(pubScenes().petra?.calledBack)showPhoneLine('','');
 }
 if(!['idle','done'].includes(phoneCall.phase)||kerbNoteCalling)return false;
 const record=pubScenes().petra;
 if(record?.day>=ledger.day||record?.calledBack||!record&&!storyNight('petra'))return false;
 if(!storyChoiceAvailable()||!pubEveningOpen()||evening.minutes<21*60||dartFocus()||phoneCall.phase==='idle'&&phoneCall.next!==null&&!state.late||
   evening.order?.name==='Lissy'||cleanupJob?.name==='Lissy'||asbachSupplierCalling(t)||wernerStory||sockScene||
   !petraIddeAvailable(t)){
   if(petraRing!==null){petraRing=null;showPhoneLine('','');}
   return false;
 }
 if(petraRing===null){
   petraRing=t;
   if(record){
     record.calledBack=true;
     storeLedger();
     showPhoneLine('Lissy','Idde, geh selber dran. Du sitzt doch eh wieder da.');
     walkIddeToPetra(t);
     return true;
   }
   prepareRoomAudio();
   playRoomSound(petraRingSound,0,.3);
   villagePubScene('Wandtelefon','Klingeling! Idde sitzt am Tisch und winkt ab.',[
     ['An Petras Anruf rangehen',()=>travel('phone',talkToPetra)],
     ['Idde selbst rangehen lassen',()=>travel('phone',()=>resolvePetraCall('holen'))],
   ]);
 }
 return true;
}
function talkToPetra(){
 if(!readyAt('phone')||!pubEveningOpen()||petraRing===null||pubScenes().petra)return;
 villagePubScene('Petra','Ist der Markus bei euch? Daheim geht keiner dran.',[
   ['Idde zum Telefon rufen',()=>resolvePetraCall('holen')],
   ['Idde den Hörer wortlos reichen',()=>resolvePetraCall('hörer')],
   ['Idde fragen, was du ausrichten sollst',()=>resolvePetraCall('ausrichten')],
 ]);
}
function resolvePetraCall(choice){
 if(!readyAt('phone')||!pubEveningOpen()||pubScenes().petra||!petraIddeAvailable(performance.now()/1000))return;
 pubScenes().petra={day:ledger.day,choice,calledBack:false};
 storeLedger();
 petraRing=null;
 showPhoneLine('','');
 if(choice!=='ausrichten')walkIddeToPetra(performance.now()/1000);
 const line={holen:'Ja ja, ich komm ja schon. Sag ihr, ich bin gleich am Hörer.',
   hörer:'Ach du. Du hältst mir einfach den Hörer hin? Ja, hallo Mama …',
   ausrichten:'Sag ihr, ich bin beim Werner und komm nachher heim. Den Teil mit der nächsten Runde lässt du weg.'};
 villagePubScene('Idde',line[choice]);
}
function walkIddeToPetra(t){
 const guest=guestRoutes.find(({name})=>name==='Idde');
 const at=guestTable('Idde',guest.start);
 const pos=guestSeat('Idde',guest.seat,t).pos;
 const path=phonePath(at,'phone',pos);
 petraHandset={t,path,end:t+2*path.duration+3};
 queuePubReaction('Idde','Ja, Mama, ich bin beim Werner.',t,path.duration+.3);
}
function drawPetraIdde(t){
 if(!petraHandset)return;
 const {t:start,path}=petraHandset;
 const age=t-start;
 const part=age<path.duration?age/path.duration:1-Math.max(0,age-path.duration-3)/path.duration;
 const moving=part<1;
 sprite(...along(path,part),'Idde',t,moving,null,age<path.duration?-1:1);
}

function canOrderFinalCutlet(){
 return storyNight('schnitzel')&&storyAtStammtisch()&&!pubScenes().cutlet&&!evening.order&&!ledger.servings.regulars&&!eggFeast&&
   evening.minutes>=lastCallFor()-48&&['Toady','Holger'].some(name=>isHere(name,performance.now()/1000));
}
function finalCutletActions(){
 if(!storyAtStammtisch())return [];
 const cutlet=pubScenes().cutlet;
 if(cutlet&&cutlet.day<ledger.day&&!cutlet.told)return [['Über das letzte Kochkässchnitzel reden',recallFinalCutlet]];
 return canOrderFinalCutlet()?[['Lissy nach dem letzten Kochkässchnitzel fragen',offerFinalCutlet]]:[];
}
function offerFinalCutlet(){
 if(!canOrderFinalCutlet())return;
 const t=performance.now()/1000;
 if(isHere('Toady',t))queuePubReaction('Toady','Ich hab das vorhin reserviert!',t,.3);
 if(isHere('Holger',t))queuePubReaction('Holger','Für das Schnitzel lass ich dich am Flipper vor.',t,2.1);
 queuePubReaction('Werner','Ich dacht, das wär für mich.',t,3.8);
 const price=mark(drinks.kochkaesschnitzel.cost);
 const options=[
   ['Selbst essen · '+price,()=>chooseFinalCutlet('selbst')],
   ['Das Schnitzel teilen · '+price,()=>chooseFinalCutlet('teilen')],
 ];
 if(playerName()!=='Holger'&&isHere('Holger',t))options.push(['Holger das Schnitzel für seinen Flipperplatz geben',()=>chooseFinalCutlet('tauschen')]);
 villagePubScene('Lissy','Ein Kochkässchnitzel ist noch da. Wem bring ich’s?',options);
}
function chooseFinalCutlet(choice){
 if(!canOrderFinalCutlet()||(choice==='tauschen'&&!isHere('Holger',performance.now()/1000)))return;
 if(choice!=='tauschen'&&cashAvailable()<drinks.kochkaesschnitzel.cost){
   villagePubScene('Lissy','Für das Schnitzel fehlen dir noch ein paar Mark.');return;
 }
 if(!startOrder('kochkaesschnitzel','regulars',choice==='tauschen'?'gift':'cash',false,0,'beer',
   choice==='tauschen'?'Holger':null,true))return;
 evening.order.finalCutlet=choice;
 villagePubScene('Lissy','Ich bring den letzten Teller an den Stammtisch.');
}
function deliverFinalCutlet(order){
 const choice=order.finalCutlet;
 if(!choice)return;
 pubScenes().cutlet={day:ledger.day,choice,told:false,credit:choice==='tauschen'};
 const names=choice==='tauschen'?['Holger']:cardGroup('regulars').slice(0,2);
 if(choice!=='selbst')beginEggFeast(order.key,{mode:choice==='tauschen'?'gift':'share',names});
 if(choice==='tauschen')queuePubReaction('Holger','Abgemacht. Deine nächste Runde am Flipper geht auf mich.',performance.now()/1000,1.3);
}
function sharedFinalCutlet(){
 const meal=pubScenes().cutlet;
 return ledger.servings.regulars==='kochkaesschnitzel'&&meal?.day===ledger.day&&meal.choice!=='selbst'?meal:null;
}
function resumeFinalCutlet(t){
 const meal=sharedFinalCutlet();
 if(!meal||eggFeast||state.room!=='ground'||dartFocus())return;
 const names=meal.choice==='tauschen'?['Holger']:cardGroup('regulars').slice(0,2);
 if(!names.some(name=>isHere(name,t)))return;
 beginEggFeast('kochkaesschnitzel',{mode:meal.choice==='tauschen'?'gift':'share',names});
}
function recallFinalCutlet(){
 const {cutlet}=pubScenes();
 if(!storyAtStammtisch()||!cutlet||cutlet.told||cutlet.day>=ledger.day)return;
 cutlet.told=true;
 storeLedger();
 const lines={selbst:['Toady','Reserviert hatte ich das. Gegessen hast du’s. Das ist ein Unterschied!'],
   teilen:['Lissy','Das letzte Kochkässchnitzel hat für den halben Stammtisch gereicht. Bis auf den Kochkäs, da war einer schneller.'],
   tauschen:['Holger','Ein Schnitzel gegen drei Kugeln am Flipper. Find ich immer noch fair.']};
 villagePubScene(...lines[cutlet.choice]);
}

const groupPhotoDialog=document.querySelector('#group-photo');
const groupPhotoCanvas=document.querySelector('#group-photo-picture');
const groupPhotoCaption=document.querySelector('#group-photo-caption');
let renderedGroupPhoto=null;

function groupPhotoWall(){const photo=pubScenes().photo;return photo?.day<ledger.day?photo:null;}
function photoGuests(t){
 const candidates=groupPhotoNames().filter((name,i,names)=>names.indexOf(name)===i);
 return candidates.filter(name=>name===playerName()||name==='Lissy'||name==='Werner'&&!personAsleep(name,t)||
   name==='Elleg'&&evening.arrived.includes(name)&&evening.ellegLeaving===null||
   roles.includes(name)&&isHere(name,t)&&!hasGuestWcTrip(name));
}
function groupPhotoActions(){
 if(!pubEveningOpen())return [];
 if(groupPhotoWall())return [['Gruppenfoto an der Wand ansehen',goToGroupPhoto]];
 if(!storyNight('foto')||pubScenes().photo||evening.minutes<21*60+30)return [];
 return [['Ein Gruppenfoto machen',()=>{
   if(!pubEveningOpen()||pubScenes().photo)return;
   if(readyAt('regulars'))beginGroupPhoto();
   else travel('regulars',()=>{state.seat='regulars';beginGroupPhoto();});
 }]];
}
function beginGroupPhoto(){
 if(!storyAtStammtisch()||pubScenes().photo)return;
 const roster=photoGuests(performance.now()/1000);
 const draft={day:ledger.day,role:playerName(),people:roster.filter(name=>name!=='Lissy').slice(0,5),camera:'Lissy'};
 chooseGroupPhotoPeople(draft);
}
function choosingPhoto(draft){
 return draft.day===ledger.day&&draft.role===playerName()&&storyAtStammtisch()&&!pubScenes().photo;
}
function chooseGroupPhotoPeople(draft){
 if(!choosingPhoto(draft))return;
 const guests=photoGuests(performance.now()/1000);
 draft.people=draft.people.filter(name=>guests.includes(name));
 const options=guests.map(name=>[(draft.people.includes(name)?'Aus dem Bild nehmen: ':'Dazuholen: ')+name,()=>{
   if(draft.people.includes(name))draft.people=draft.people.filter(person=>person!==name);
   else if(draft.people.length<7)draft.people.push(name);
   chooseGroupPhotoPeople(draft);
 }]);
 if(draft.people.length>=2)options.unshift(['Festlegen, wer auslöst',()=>chooseGroupPhotoCamera(draft)]);
 villagePubScene('Lissy','Wen stellen wir aufs Foto? Mit aufs Bild: '+(draft.people.join(', ')||'bisher niemand')+'.',options);
}
function chooseGroupPhotoCamera(draft){
 if(!choosingPhoto(draft))return;
 const cameras=[...new Set(['Lissy',...photoGuests(performance.now()/1000)])];
 const options=cameras.filter(name=>name!=='Elleg'&&draft.people.filter(person=>person!==name).length>=2)
   .map(name=>[name+' drückt ab',()=>{
     draft.camera=name;
     lineUpGroupPhoto(draft);
   }]);
 options.push(['Noch jemanden dazuholen',()=>chooseGroupPhotoPeople(draft)]);
 villagePubScene('Lissy','Eine Person bleibt hinter der Kamera. Wer macht das Foto?',options);
}
function lineUpGroupPhoto(draft){
 if(!choosingPhoto(draft))return;
 const fetchMask=draft.people.includes('Holger')&&draft.camera!=='Holger';
 const options=[['Jetzt abdrücken',()=>takeGroupPhoto(draft,false)]];
 if(fetchMask)options.push(['Auf Holger und die Schweinsmaske warten',()=>takeGroupPhoto(draft,true)]);
 options.push(['Gruppe noch mal ändern',()=>chooseGroupPhotoPeople(draft)]);
 villagePubScene(fetchMask?'Holger':'Lissy',fetchMask?'Wart! Ich hol noch die Schweinsmaske.':'Rückt ein bisschen zusammen. Gleich blitzt’s!',options);
}
function takeGroupPhoto(draft,waited){
 if(!choosingPhoto(draft))return;
 const people=draft.people.filter(name=>name!==draft.camera).filter(name=>name!=='Holger'||waited);
 // If Holger is the only second subject, let the player adjust instead of saving an empty picture.
 if(people.length<2){chooseGroupPhotoPeople(draft);return;}
 const photo={day:ledger.day,camera:draft.camera,people,mask:waited&&people.includes('Holger'),
   sleeping:people.includes('Elleg')&&(waited||personAsleep('Elleg')),
   missedHolger:!waited&&draft.camera!=='Holger'&&draft.people.includes('Holger')};
 pubScenes().photo=photo;
 storeLedger();
 villagePubScene(draft.camera,photo.sleeping?'Und … klick! Elleg? Lass gut sein. Das Foto machen wir so.':
   'Und … klick! Morgen hängen wir’s auf.');
 showGroupPhoto(photo);
}
function groupPhotoComments(photo){
 if(photo.camera==='Holger')return 'Werner: „Holger, wo warst du denn an dem Abend?“';
 if(photo.mask)return 'Lissy: „Na klar. Holger hat’s wieder nur mit Schweinsmaske aufs Bild geschafft.“';
 if(photo.sleeping)return 'Elleg: „Ich hab bloß die Augen kurz zugemacht.“';
 if(photo.missedHolger)return 'Holger: „Bis ich mit der Maske zurück war, hattet ihr schon abgedrückt.“';
 return 'Lissy: „So. Wenigstens einmal alle schön zusammen.“';
}
function renderGroupPhoto(photo){
 if(renderedGroupPhoto===photo)return;
 const paint=groupPhotoCanvas.getContext('2d');
 paint.imageSmoothingEnabled=false;
 paint.fillStyle='#594039';paint.fillRect(0,0,180,102);
 for(let y=8;y<82;y+=12){
   paint.fillStyle='#744f3b';paint.fillRect(0,y,180,11);
   paint.fillStyle='#8c6245';paint.fillRect(y%24?0:20,y+1,160,1);
 }
 paint.fillStyle='#453537';paint.fillRect(0,79,180,23);
 const portraits=photo.people.map(name=>({name,art:characterArt[name]}));
 if(portraits.some(({art})=>!art?.complete||!art.naturalWidth))return;
 for(const [i,{name,art}] of portraits.entries()){
   const x=180*(i+.5)/portraits.length;
   const h=Math.round(spriteHeight(name)*1.47),w=Math.round(h*art.naturalWidth/art.naturalHeight);
   paint.save();
   paint.translate(Math.round(x),92);
   if(name==='Elleg'&&photo.sleeping)paint.rotate(-.16);
   paint.drawImage(art,-Math.round(w/2),-h,w,h);
   if(name==='Elleg'&&photo.sleeping){
     paint.fillStyle='#ffe0a2';paint.font='7px monospace';paint.fillText('Zz',4,-h-2);
   }
   if(name==='Holger'&&photo.mask){
     paint.fillStyle='#e3a097';paint.fillRect(-5,-h+2,10,9);
     paint.fillRect(-6,-h,3,4);paint.fillRect(3,-h,3,4);
     paint.fillStyle='#b87375';paint.fillRect(-3,-h+7,6,5);
     paint.fillStyle='#583e43';paint.fillRect(-3,-h+5,2,2);paint.fillRect(2,-h+5,2,2);
   }
   paint.restore();
 }
 renderedGroupPhoto=photo;
}
function showGroupPhoto(photo){
 renderGroupPhoto(photo);
 groupPhotoCanvas.setAttribute('aria-label','Gruppenfoto mit '+photo.people.join(', ')+'. Foto von '+photo.camera+'.');
 groupPhotoCaption.textContent=(photo.day<ledger.day?groupPhotoComments(photo):'Am nächsten Abend hängt das Foto im Festsaal.')+' · Foto von '+photo.camera;
 if(!groupPhotoDialog.open)groupPhotoDialog.showModal();
}
function drawGroupPhotoOnWall(){
 const photo=groupPhotoWall();
 if(!photo)return;
 const [x,y,w,h]=groupPhotoSpot;
 box(x,y,w,h,'#4e3438');
 box(x+1,y+1,w-2,h-2,'#c7a982');
 renderGroupPhoto(photo);
 if(renderedGroupPhoto===photo)ctx.drawImage(groupPhotoCanvas,x+2,y+2,w-4,h-4);
}
function goToGroupPhoto(){
 if(!groupPhotoWall()||!pubEveningOpen())return;
 if(readyAt('hall')||readyAt('chair'))showGroupPhoto(groupPhotoWall());
 else travel('hall',()=>showGroupPhoto(groupPhotoWall()));
}
function clickGroupPhoto(x,y){
 if(!groupPhotoWall()||!pubEveningOpen()||!hitRegion(groupPhotoSpot,x,y))return false;
 goToGroupPhoto();
 return true;
}

const requestSongReactions=[
 ['Holger','Holger singt mit: „What is love?“', 'sing'],
 ['Lissy','Lissy: „Das lass ich laufen.“ Sie wippt hinter der Theke.', 'dance'],
 ['Werner','Werner: „No Limit? Bei der Lautstärke gibt’s eins.“', 'complain'],
 ['Toady','Toady steht auf. „Den Rhythmus kenn ich noch.“', 'dance'],
];
let requestMusic=null;
function pubRequestActions(){
 if(!pubEveningOpen()||!readyAt('stools'))return [];
 const note=pubScenes().requests;
 const options=!storyNight('musik')||note?.day===ledger.day?[]:[['Drei Lieder auf Werners Musikwunschzettel schreiben',()=>chooseRequestSongs([])]];
 if(note&&note.day<ledger.day&&!note.read)options.unshift(['Lissys Notiz auf dem Musikwunschzettel lesen',readRequestNote]);
 return options;
}
function chooseRequestSongs(songs){
 if(!storyNight('musik')||!readyAt('stools')||!pubEveningOpen()||pubScenes().requests?.day===ledger.day)return;
 const titles=songs.map(i=>danceTracks[i].title);
 const options=danceTracks.slice(0,requestTrackCount).flatMap(({title,artist},i)=>
   songs.includes(i)?[]:[[artist+' · '+title,()=>{
     const picked=[...songs,i];
     if(picked.length<3){chooseRequestSongs(picked);return;}
     pubScenes().requests={day:ledger.day,songs:picked,read:false};
     storeLedger();
     startRequestMusic(picked);
     villagePubScene('Werner','So. Die drei stehen jetzt auf dem Zettel. Ich mach die Anlage an.');
   }]]);
 villagePubScene('Werner',titles.length?'Auf dem Zettel: '+titles.join(', ')+'.':'Such drei Lieder für den Abend aus.',options);
}
function readRequestNote(){
 const note=pubScenes().requests;
 if(!note||note.day>=ledger.day||note.read||!readyAt('stools'))return;
 note.read=true;
 storeLedger();
 villagePubScene('Lissy','„'+danceTracks[note.songs[1]].title+'“ gern wieder. Bei „'+danceTracks[note.songs[0]].title+'“ geh ich raus. · Lissy');
}
function startRequestMusic(songs){
 stopStereo();
 setExternalGameMusic(false);
 setGameMusicPreference(true);
 prepareRoomAudio();
 requestMusic={songs,index:-1,start:performance.now()/1000,reactAt:0};
 stereo.on=true;
 stereo.source='wunschzettel';
 stereo.step=0;
 stereo.beatAt=0;
 stereoButton.textContent='Anlage ausmachen';
 gameMusicButton.textContent='Musik aus';
 stereoButton.setAttribute('aria-pressed','true');
 gameMusicButton.setAttribute('aria-pressed','true');
 advanceRequestMusic(requestMusic.start);
}
function resumeRequestMusic(){
 const note=pubScenes().requests;
 if(note?.day===ledger.day)startRequestMusic(note.songs);
}
function advanceRequestMusic(t){
 const music=requestMusic;
 if(!music||!stereo.on||stereo.source!=='wunschzettel')return;
 if(pubClosedForNight()){stopStereo();return;}
 const index=Math.min(music.songs.length-1,Math.floor((t-music.start)/requestSongSeconds));
 if(t-music.start>=music.songs.length*requestSongSeconds){stopStereo();return;}
 const track=music.songs[index];
 if(music.index!==index){
   music.index=index;
   music.reactAt=t;
   stereo.track=track;
   stereo.step=0;
   stereo.beatAt=roomAudio?.currentTime??0;
   const [speaker,line]=requestSongReactions[track];
   if(state.room==='ground'){
     showPubRemark(speaker,line,t,5);
     const reacting=roles.filter(name=>name!==playerName()&&isHere(name,t));
     if(reacting.length)queuePubReaction(reacting[0],track===2?'Dreh’s einen Tick leiser!':'Ei, das kenn ich noch!',t,2.4);
   }
 }
 stereoPanel.hidden=!stereoInside();
 stereoPanel.textContent='Musikwunschzettel · '+(index+1)+' von 3 · '+danceTracks[track].title;
 if(!roomAudio||roomAudio.state!=='running')return;
 const now=roomAudio.currentTime;
 if(stereo.beatAt<now-.2)stereo.beatAt=now;
 while(stereo.beatAt<now+.12){
   if(stereoInside())playDanceStep(stereo.beatAt,stereo.step,danceTracks[track]);
   stereo.beatAt+=.24;
   stereo.step++;
 }
}

function drawMusicGuest(name,x,y,t,facing){
 if(!stereo.on||stereo.source!=='wunschzettel'||!requestMusic)return false;
 const [speaker,,reaction]=requestSongReactions[stereo.track];
 const age=t-requestMusic.reactAt;
 if(name!==speaker||reaction!=='dance'||age<.4||age>4||personAsleep(name,t))return false;
 const steps=Math.sin(age*12)*2;
 sprite(x+steps,y,name,t,true,null,facing);
 return true;
}
