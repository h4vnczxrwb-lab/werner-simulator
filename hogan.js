'use strict';

const hoganSpot=[193,151];
const hoganGlass=[178,127];
const hoganSpill=[177,134];
const hoganLastBeer=[24,28,21,26,23,30,20,25,22,27,29];
const hoganLissySpot=[139,143];
const hoganFallbackTopics=['Dart','Die Musik','Die Runde Bier','Die Zapfanlage'];
const hogan={drank:0,sipAt:null,sceneAt:null,sceneStep:0,replyAt:null,nextAside:0,aside:0,recallAt:null,reminded:false,challenged:false};

function hoganStart(){
 return kerb.active?kerbStartTime:firstEveningMinute;
}
function hoganVisible(){
 return isAfterKerbMorning()||evening.minutes>=hoganStart()&&evening.minutes<closingTimeFor();
}
function hoganBeerCountAt(minute){
 const start=hoganStart();
 const last=hoganLastBeer[(ledger.day-1)%hoganLastBeer.length];
 const twentieth=kerb.active?24*60+45:24*60+20;
 const before=Math.floor(Math.max(0,minute-start)*20/(twentieth-start));
 const after=Math.floor(Math.max(0,minute-twentieth)*(last-20)/(lastCallFor()-twentieth));
 return Math.min(last,Math.min(20,before)+after);
}
function syncHogan(minute){
 Object.assign(hogan,{drank:hoganBeerCountAt(minute),sipAt:null,sceneAt:null,sceneStep:0,replyAt:null});
}
function resetHogan(){
 resetHoganDuels();
 syncHogan(firstEveningMinute);
 hogan.nextAside=0;
 hogan.aside=0;
 hogan.recallAt=null;
 hogan.reminded=false;
}
function hoganAlcohol(minute=evening.minutes){
 return Math.min(600,hoganBeerCountAt(minute)*20+(guestPromille.get('Hogan')??0));
}
function hoganRetort(topic){
 return topic+' … glaubst du, der hat sie noch alle? Der hat sie nicht alle … Labbing.';
}
function openHogan(){
 if(state.room!=='ground'||!hoganVisible()||dartFocus())return;
 walkOnFloor(224,150,'aisle3',()=>{
   if(!hoganVisible())return;
   inspectPromille('Hogan');
   const reply=playerName()==='Tim'?'Abitur … meinst du, der hat sie noch alle … Abitur … Labbing.':'';
   speak('Hogan','Na du Labbing.'+(reply?' '+reply:''),hoganTalkActions());
   actionsMenu.open=true;
 });
}
function hoganTalkActions(){
 return [
   ...hoganSecretTrade(),
   ...pubFindTalkOptions('Hogan'),
   ...friendlyBeerAction('Hogan'),
   ['Armdrücken gegen Hogan',()=>openHoganDuel('arm')],
   ['Bier exen gegen Hogan',()=>openHoganDuel('beer')],
   ['Weiter quatschen',()=>speak('Hogan',hoganRecall(performance.now()/1000)??hoganRetort(hoganFallbackTopics[hogan.aside++%hoganFallbackTopics.length]),hoganTalkActions())],
   ['Gespräch beenden',()=>setActionMenu(locationActions)],
 ];
}
function checkedHoganMemory(saved,day){
 if(!saved||!Number.isInteger(saved.day)||saved.day<day-1||saved.day>day||
   typeof saved.topic!=='string'||!saved.topic.trim()||saved.topic.length>60)return null;
 return {day:saved.day,topic:saved.topic,replied:saved.replied===true};
}
function rememberHoganTopic(active,t){
 if(!hoganVisible()||state.room!=='ground'||!active.topic||active.topic.length>60||!nodes[active.table])return;
 const [x,y]=nodes[active.table];
 if(Math.hypot(x-hoganSpot[0],y-hoganSpot[1])>120)return;
 const heard=ledger.hoganMemory;
 if(heard?.day===ledger.day&&(heard.topic===active.topic||!heard.replied))return;
 if(heard?.day===ledger.day-1&&!hogan.reminded)return;
 ledger.hoganMemory={day:ledger.day,topic:active.topic,replied:false};
 hogan.recallAt=t+8;
 storeLedger();
}
function hoganRecall(t,consume=true){
 const memory=ledger.hoganMemory;
 if(!memory)return null;
 if(memory.day===ledger.day-1){
   if(hogan.reminded)return null;
   if(consume)hogan.reminded=true;
   return 'Gestern am Stammtisch, '+hoganRetort(memory.topic);
 }
 if(memory.day!==ledger.day||memory.replied)return null;
 hogan.recallAt??=t+20;
 if(t<hogan.recallAt)return null;
 if(consume){
   memory.replied=true;
   hogan.recallAt=null;
   storeLedger();
 }
 return 'Vorhin am Tisch, '+hoganRetort(memory.topic);
}
function hoganLissyBusy(){
 return sockScene||phoneActor('Lissy')||lissyAtStereo()||selfServiceOpen()||wernerStory||
   evening.order?.name==='Lissy'||cleanupJob?.name==='Lissy'||corner.delivery?.host==='Lissy';
}
function hoganNear(){
 return state.room==='ground'&&!dartFocus()&&(state.wide||
   Math.hypot(state.x-hoganSpot[0],state.y-hoganSpot[1])<91);
}
function advanceHoganBanter(t){
 const nearby=range=>state.room==='ground'&&!dartFocus()&&!playerAsleep()&&hoganVisible()&&
   hoganSceneAge(performance.now()/1000)>=12&&sceneSpeechDistance({name:'Hogan'})<=range;
 if(!nearby(62))return;
 if(!hogan.challenged&&nearby(42)){
   showSceneSpeech('Hogan','Was will donn du? Du Labbing.',5,{
     nearby:()=>nearby(49),
     onStart:()=>{hogan.challenged=true;hogan.nextAside=performance.now()/1000+6;},
   });
   return;
 }
 hogan.nextAside||=t+6;
 if(t<hogan.nextAside)return;
 const recall=hoganRecall(t,false);
 const topic=hoganFallbackTopics[hogan.aside%hoganFallbackTopics.length];
 showSceneSpeech('Hogan',recall??hoganRetort(topic),5.5,{
   nearby:()=>nearby(68),
   onStart:()=>{
     if(recall)hoganRecall(performance.now()/1000);
     hogan.aside++;
     hogan.nextAside=performance.now()/1000+26+hogan.aside%3*5;
   },
 });
}
function advanceHogan(t){
 const count=hoganBeerCountAt(evening.minutes);
 if(count>hogan.drank){
   hogan.drank=count;
   hogan.sipAt=t;
 }
 if(!hoganVisible()){
   hogan.sceneAt=null;
   return;
 }
 if(!hoganNear()&&hogan.sceneAt===null)return;
 if(ledger.hoganSceneDay!==ledger.day&&hogan.drank>=20){
   if(hoganLissyBusy()&&hogan.sceneAt===null)return;
   if(hogan.sceneAt===null){
     if(t-(hogan.sipAt??-Infinity)<sipDuration)return;
     hogan.sceneAt=t;
     hogan.sceneStep=0;
     showPubRemark('Hogan','Uff …',t,2.4);
   }
   const age=t-hogan.sceneAt;
   if(age>=2.4&&hogan.sceneStep===0){
     showPubRemark('Lissy','Hier hast du einen Eimer.',t,3.8);
     hogan.sceneStep=1;
     hogan.replyAt=t+3.8;
   }
   if(hogan.sceneStep===1&&t>=hogan.replyAt){
     showPubRemark('Hogan','Ich brauche keinen Eimer!',t,5.5);
     hogan.sceneStep=2;
     ledger.hoganSceneDay=ledger.day;
     hogan.nextAside=t+30;
     storeLedger();
   }
   return;
 }

}

function hoganSceneAge(t){
 return hogan.sceneAt===null?Infinity:t-hogan.sceneAt;
}
function drawHoganLissy(t){
 const age=hoganSceneAge(t);
 if(age<1.1||age>=11||hoganLissyBusy())return false;
 const start=state.late?serviceShop:[80,130];
 const walk=age<2.35?smooth((age-1.1)/1.25):1-smooth((age-9.8)/1.2);
 const x=mix(start[0],hoganLissySpot[0],walk),y=mix(start[1],hoganLissySpot[1],walk);
 sprite(x,y,'Lissy',t,age<2.35||age>9.8,null,age>9.8?-1:1);
 return true;
}
function drawHoganCounter(t){
 const age=hoganSceneAge(t);
 if(age>=.65&&age<9.5){
   const [x,y]=hoganSpill;
   oval(x,y,6,2,'#76653a');
   box(x-3,y-1,4,1,'#9b8753');
 }
 if(age>=2.3&&age<10.4){
   const [x,y]=hoganSpill;
   line([[x-27,y-4],[x-27,y-7],[x-23,y-8],[x-20,y-5]],'#b2b4a1');
   box(x-28,y-5,10,7,'#525e59');
   box(x-27,y-4,2,5,'#7f8e80');
   oval(x-23,y-5,5,1.8,'#9aa596');
   oval(x-23,y-5,3.6,.9,'#3b4543');
 }
}
function drawHogan(t){
 if(!hoganVisible())return;
 const [x,y]=hoganSpot;
 const [gx,gy]=hoganGlass;
 const age=hoganSceneAge(t);
 const sip=t-(hogan.sipAt??-Infinity);
 const leaning=age<2.1?smooth(age/.56)*(1-smooth((age-1.25)/.85)):0;
 const drinking=sip>=0&&sip<sipDuration&&!leaning;
 drawHoganCounter(t);
 if(!drinking||!glassIsHeld(sip))drinkSprite('beer',gx,gy,sip<glassOnTable||hogan.sipAt===null?.9:0);
 if(leaning){
   atActorDepth(y,()=>{
     const art=characterArt.Hogan;
     if(!art.complete||!art.naturalWidth)return;
     const height=spriteHeight('Hogan'),width=Math.round(height*art.naturalWidth/art.naturalHeight);
     const waist=60,scale=height/art.naturalHeight;
     const hip=y-height+scale*waist,turn=leaning*.37;
     const lowerStart=waist-5,upperEnd=waist+2;
     if(age>=.54&&age<1.27){
       const mouth=[x-(4*Math.cos(turn)+22*Math.sin(turn)),hip+4*Math.sin(turn)-22*Math.cos(turn)];
       for(let i=0;i<5;i++){
         const phase=(age*3.1+i*.19)%1;
         oval(mix(mouth[0],hoganSpill[0]+i*.6,phase),mix(mouth[1],hoganSpill[1],phase**1.5),
           .65+phase*.47,1.15,'#af9862');
       }
     }
     registerPerson('Hogan',x-6,y,width+5,height);
     oval(x,y,10,3,'#2b252999');
     ctx.translate(x,hip);
     ctx.scale(-1,1);
     ctx.imageSmoothingEnabled=false;
     ctx.drawImage(art,0,lowerStart,art.naturalWidth,art.naturalHeight-lowerStart,
       -width/2,(lowerStart-waist)*scale,width,(art.naturalHeight-lowerStart)*scale);
     ctx.rotate(turn);
     ctx.drawImage(art,0,0,art.naturalWidth,upperEnd,
       -width/2,y-height-hip,width,upperEnd*scale);
   });
 }else{
   const arm=drinking?glassSip('beer',sip,[gx-x,gy-y],.9,0):null;
   sprite(x,y,'Hogan',t,false,null,-1,arm);
 }
 const captionY=y-spriteHeight('Hogan')-4;
 if(age>=.4&&age<2.3)queueSceneSpeech('Hogan','Uff …',x,captionY);
 else atActorDepth(y,()=>label('Hogan',x,captionY,'#f1c890',7));
}
