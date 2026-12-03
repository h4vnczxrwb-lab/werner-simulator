'use strict';

const kerbPhoneNumbers={
 'Sandra aus Breitenbrunn':'2638',
 'Tanja aus Mümling-Grumbach':'4182',
};
let kerbNoteCalling=false;
let kerbWingman=null;

function readKerbNote(note,day){
 return note&&Object.hasOwn(kerbFlirts,note.name)&&Number.isInteger(note.day)&&note.day>=day-1&&note.day>=1&&note.day<=day
   ?{name:note.name,day:note.day,kind:Object.hasOwn(kerbPhoneNumbers,note.name)?'number':'tomorrow',called:note.called===true}:null;
}
function currentKerbNote(){
 const note=ledger.stories.kerbNote;
 return note&&note.day>=ledger.day-1?note:null;
}
function leaveKerbNote(name){
 ledger.stories.kerbNote=readKerbNote({name,day:ledger.day},ledger.day);
}
function openKerbNote(){
 const note=currentKerbNote();
 if(!note||state.room!=='ground')return;
 const first=note.name.split(' aus ')[0];
 const text=note.kind==='number'?'„Ruf mal an. '+kerbPhoneNumbers[note.name]+' – '+first+'“':'„Morgen wieder hier? – '+first+'“';
 const options=[['Zettel einstecken',()=>speak(playerName(),'Der kommt in die Hosentasche.',locationActions)]];
 if(note.kind==='number'&&!note.called)options.unshift(['Zum Wandtelefon gehen',()=>travel('phone',useWallPhone)]);
 speak(playerName(),'Auf dem Zettel steht: '+text,options);
 actionsMenu.open=true;
}
function startKerbPhoneCall(){
 const note=currentKerbNote();
 if(note?.kind!=='number'||note.called||!readyAt('phone'))return;
 if(ringingQuest||!['idle','done'].includes(phoneCall.phase)){
   speak('Lissy','Telefon ist grad besetzt. Wart noch kurz.',[['Noch mal zum Telefon',useWallPhone]]);
   return;
 }
 kerbNoteCalling=true;
 const first=note.name.split(' aus ')[0];
 const finish=()=>{
   if(!kerbNoteCalling||!readyAt('phone'))return;
   kerbNoteCalling=false;
   note.called=true;
   storeLedger();
   speak(note.name,note.day===ledger.day?'Na, hast du den Zettel gefunden? Morgen sehen wir uns wieder beim Werner, ja?':
     'Du hast dir die Nummer ja doch gemerkt. Ich komm später noch beim Werner vorbei.',locationActions);
 };
 speak('Vater von '+first,'Hallo? Wer ist denn da?',[
   ['Hier ist '+playerName()+'. Ist '+first+' da?',()=>{
     if(!kerbNoteCalling||!readyAt('phone'))return;
     speak('Vater von '+first,'Moment. '+first+'! Das Telefon ist für dich!',[['Warten, bis sie rangeht',finish]]);
   }],
   ['Äh, falsch verbunden. Auflegen',()=>{
     kerbNoteCalling=false;
     speak(playerName(),'Das ging schon mal gut los …', [['Noch mal anrufen',startKerbPhoneCall]]);
   }],
 ]);
 actionsMenu.open=true;
}
function resetKerbNote(){
 kerbNoteCalling=false;
 kerbWingman=null;
}
function kerbWingmanAvailable(t=performance.now()/1000){
 return state.room==='ground'&&kerbTalkAvailable()&&evening.minutes>=kerbDanceFrom&&
   ledger.stories.kerbWingDay!==ledger.day&&!kerbWingman&&onlineGuest()?.role!=='Idde'&&isHere('Idde',t);
}
function startKerbWingman(name){
 const t=performance.now()/1000;
 const talk=kerbActivityState().talks[name];
 if(!kerbWingmanAvailable(t)||talk?.stage!==2||talk.rapport<3)return;
 const idde=guestRoutes.find(guest=>guest.name==='Idde');
 const target=kerbGuests.find(guest=>guest.name===name);
 const from=guestTable('Idde',idde.start);
 const position=kerbGuestPosition(target,t);
 const spot=position?.pos??target.spot;
 const to=[spot[0]-13,spot[1]+4];
 const start=guestSeat('Idde',idde.seat,t).pos;
 const path=walkPlan([start,...route(from,position?.at??target.at).map(id=>nodes[id]),to],74);
 kerbWingman={name,path,start:t,arrive:t+path.duration,returnAt:t+path.duration+3.4,spoken:false};
 speak('Idde','Klar, ich frag ganz unauffällig.',[]);
}
function advanceKerbNote(t){
 if(kerbNoteCalling&&!readyAt('phone'))kerbNoteCalling=false;
 const scene=kerbWingman;
 if(!scene)return;
 if(state.room!=='ground'||!kerb.active||t>=scene.returnAt+scene.path.duration){kerbWingman=null;return;}
 if(scene.spoken||t<scene.arrive)return;
 scene.spoken=true;
 ledger.stories.kerbWingDay=ledger.day;
 storeLedger();
 const guest=scene.name;
 speak('Idde','Der da drüben hat mich extra gebeten, dass ich das ganz unauffällig frage.',[
   ['Jetzt selbst fragen',()=>{
     if(!kerbTalkAvailable())return;
     const danced=kerbActivityState().talks[guest]?.danced===true;
     speak(guest,'Das war sehr unauffällig. Aber ja, komm mit.',[
       ['Mit auf die Tanzfläche',()=>openKerbDance(guest,null,danced)],
     ]);
   }],
   ['So tun, als wüsste ich von nichts',()=>speak(playerName(),'Ich hab hier bloß auf mein Bier gewartet.',locationActions)],
 ]);
 actionsMenu.open=true;
}
function drawKerbWingman(t){
 const scene=kerbWingman;
 if(!scene)return false;
 const returning=t>=scene.returnAt;
 const progress=returning?1-limit((t-scene.returnAt)/scene.path.duration):limit((t-scene.start)/scene.path.duration);
 const [x,y]=along(scene.path,progress);
 sprite(x,y,'Idde',t,progress>0&&progress<1,null,returning?-1:1);
 return true;
}
