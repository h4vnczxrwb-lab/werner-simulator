'use strict';

const marioVersions={
 werner:{label:'Werners Geschichte erzählen',line:'Ihr habt Mario den Buckel runtergefahren. Er hat die ganze Fahrt verschlafen.',reply:'Ja. Und im eigenen Garten habt ihr ihn abgekippt! Das Ende gehört dazu.'},
 holger:{label:'Holgers Version erzählen',line:'Der Holger sagt, er hat bis zur Kurve geschoben. Ab da sei die Karre praktisch von allein gefahren.',self:'Bis zur Kurve hab ich geschoben. Danach ist die Karre fast von allein gefahren.',reply:'Von allein? Die Karre hatte einen Griff. Den hat die ganze Zeit einer festgehalten!'},
 idde:{label:'Iddes Version erzählen',line:'Der Idde meint, Mario hätte kurz vorm Garten die Augen aufgemacht.',reply:'Das war beim Abkippen! Und selbst da hat er bloß gemurmelt und weitergeschlafen.'},
};
const fireKeyOutcomes=['werner','feuerwehr','stammtisch'];

function readVillageStories(data,day){
 const valid=value=>Number.isSafeInteger(value)&&value>=1&&value<=day;
 const rumor=data?.mario;
 return {
   mario:rumor&&valid(rumor.day)&&Object.hasOwn(marioVersions,rumor.version)?
     {day:rumor.day,version:rumor.version,replied:rumor.replied===true}:null,
   houseQuests:readHouseQuests(data?.houseQuests,day),
   questPhone:checkedQuestPhone(data?.questPhone,day),
   mowerQuest:checkedMowerQuest(data?.mowerQuest,day),
   erwinOpener:['suchen','gefunden','erledigt'].includes(data?.erwinOpener)?data.erwinOpener:null,
   erwinOpenerHintHeard:data?.erwinOpenerHintHeard===true,
   holgerVersion:data?.holgerVersion===true,
   iddeVersion:data?.iddeVersion===true,
   iddeStoryDone:data?.iddeStoryDone===true,
   iddeStoryDay:valid(data?.iddeStoryDay)?data.iddeStoryDay:0,
   holgerHelpDay:valid(data?.holgerHelpDay)?data.holgerHelpDay:0,
   fireKey:data?.fireKey==='gefunden'||fireKeyOutcomes.includes(data?.fireKey)?data.fireKey:null,
 };
}
function villageStories(){return ledger.stories.villageStories;}
function villagePubScene(speaker,line,options=locationActions){
 if(Array.isArray(options)&&options.length&&openStoryChoice(speaker,line,options))return;
 speak(speaker,line,options);
 actionsMenu.open=true;
}
function canHearMario(){return ledger.stories.heardWernerStories.includes(4);}
function hasFireKey(){return villageStories().fireKey==='gefunden';}
function storyAtStammtisch(){return state.room==='ground'&&state.seat==='regulars'&&readyAt('regulars')&&!pubClosedForNight();}
function hotMarioRumor(){
 const rumor=villageStories().mario;
 return rumor&&rumor.day<ledger.day&&!rumor.replied?rumor:null;
}
function marioTableActions(){
 if(!storyAtStammtisch())return [];
 const options=[];
 if(hotMarioRumor())options.push(['Lissy auf die Schubkarre ansprechen',answerMarioRumor]);
 if(storyNight('mario')&&canHearMario()&&!villageStories().mario&&cardGroup('regulars').length)
   options.push(['Die Schubkarrengeschichte weitererzählen',chooseMarioVersion]);
 if(hasFireKey()&&cardGroup('regulars').length)options.push(['Den Schlüssel am Stammtisch herumzeigen',showFireKeyAtTable]);
 return options;
}
function marioOutsideActions(){
 const t=performance.now()/1000;
 return storyNight('mario')&&canHearMario()&&!villageStories().holgerVersion&&playerName()!=='Holger'&&
   outdoorChatters(t).some(({name})=>name==='Holger')?
   [['Holger fragen, wer die Schubkarre geschoben hat',hearHolgerMarioVersion]]:[];
}
function hearHolgerMarioVersion(){
 if(state.room!=='street'||pubClosedForNight()||!marioOutsideActions().length)return;
 villageStories().holgerVersion=true;
 storeLedger();
 villagePubScene('Holger','Bis zur Kurve hab ich geschoben. Ab da ist die Karre fast von allein gefahren. Frag den Idde, der war doch auch dabei.',streetOptions);
}
function chooseMarioVersion(){
 if(!storyNight('mario')||!storyAtStammtisch()||!canHearMario()||villageStories().mario||!cardGroup('regulars').length)return;
 const {holgerVersion,iddeVersion}=villageStories();
 const holger=playerName()==='Holger';
 const known=['werner',...(holger||holgerVersion?['holger']:[]),...(iddeVersion?['idde']:[])];
 villagePubScene(playerName(),'Welche Fassung erzähl ich?',known.map(version=>[
   holger&&version==='holger'?'Erzählen, wie ich selbst geschoben habe':marioVersions[version].label,()=>{
     if(!storyAtStammtisch()||villageStories().mario)return;
     villageStories().mario={day:ledger.day,version,replied:false};
     storeLedger();
     const account=marioVersions[version];
     villagePubScene(playerName(),holger&&account.self?account.self:account.line);
     queuePubReaction(cardGroup('regulars')[0],'Das erzähl morgen mal der Lissy. Die weiß noch, wie’s ausgegangen ist.',performance.now()/1000,3.8);
   },
 ]));
}
function answerMarioRumor(){
 const rumor=hotMarioRumor();
 if(!rumor||state.room!=='ground'||pubClosedForNight()||!(readyAt('stools')||storyAtStammtisch()))return;
 rumor.replied=true;
 addEveningXp(3,{story:true});
 storeLedger();
 villagePubScene('Lissy',marioVersions[rumor.version].reply);
 if(storyAtStammtisch())playTableLaughter(2);
 else playRoomSound('./lissy-kichern.wav',.5,.65);
}
function localGuestStoryActions(name){
 const story=villageStories();
 if(name==='Holger'&&storyNight('mario')&&canHearMario()&&!story.holgerVersion&&playerName()!=='Holger')
   return [['Holger vor der Tür nach Mario fragen',()=>leavePub()]];
 if(name!=='Idde'||playerName()==='Idde')return [];
 if(story.iddeStoryDay&&story.iddeStoryDay<ledger.day)
   return [['Iddes Geschichte von neulich weiterhören',()=>hearIddeStory(true)]];
 if(story.iddeStoryDay)return [['Idde weiter zuhören',()=>hearIddeStory(false)]];
 return storyNight('idde')&&!story.iddeStoryDone||storyNight('mario')&&canHearMario()&&!story.iddeVersion?
   [['Idde nach seiner Geschichte fragen',()=>hearIddeStory(false)]]:[];
}
function hearIddeStory(returning){
 if(state.room!=='ground'||playerName()==='Idde'||personAsleep('Idde')||!canJoinTable('Idde'))return;
 const story=villageStories();
 if(!returning){
   story.iddeStoryDay=ledger.day;
   storeLedger();
 }
 villagePubScene('Idde',returning?'So, jetzt bleibste aber hocke. Gestern warst du mitten im Satz weg.':
   'Ich wollt dir noch erzählen, wie’s unten an der Kurve weiterging. Da rief schon einer vom Gartenzaun …',[
   ['Bis zum Ende zuhören',()=>{
     story.iddeStoryDay=0;
     if(!story.iddeStoryDone)addEveningXp(3,{story:true});
     story.iddeStoryDone=true;
     if(canHearMario())story.iddeVersion=true;
     storeLedger();
     villagePubScene('Idde',canHearMario()?'Kurz vorm Garten hat der Mario die Augen aufgemacht. Hab ich ganz genau gesehen!':
       'Der Nachbar rief bloß: Ihr könnt den Wagen durch hinterm Haus schieben. Und wir standen schon am falschen Zaun!');
   }],
   ['Später weiterhören',()=>setActionMenu(locationActions)],
 ]);
}
function localCounterStoryActions(){
 const story=villageStories();
 const options=[];
 if(hotMarioRumor())options.push(['Lissy auf die Schubkarre ansprechen',answerMarioRumor]);
 if(storyNight('holger')&&playerName()!=='Holger'&&!story.holgerHelpDay&&!pubClosedForNight())
   options.push(['Holgers Deckel übernehmen · '+mark(drinks.beer.cost*2),payHolgerDeckel]);
 if(hasFireKey()&&!personAsleep('Werner'))options.push(['Werner den Schlüssel zurückgeben',returnFireKeyToWerner]);
 return options;
}
function payHolgerDeckel(){
 const cost=drinks.beer.cost*2;
 if(!readyAt('stools')||pubClosedForNight()||villageStories().holgerHelpDay||playerName()==='Holger')return;
 if(cashAvailable()<cost){villagePubScene(host(),'Zwei Bier stehen drauf. So viel hast du grad nicht dabei.');return;}
 changeCash(-cost,'stools',host());
 villageStories().holgerHelpDay=ledger.day;
 rememberRoundFor(['Holger']);
 storeLedger();
 villagePubScene(host(),'Holgers zwei Striche sind bezahlt. Wenn er fragt, sag ich ihm, wer’s war.');
}
function fireKeyChairActions(){
 return villageStories().fireKey===null&&questAccess('feuerschluessel')?[['Unter Werners Sessel nachsehen',findFireKey]]:
   hasFireKey()&&!personAsleep('Werner')?[['Werner den Schlüssel zurückgeben',returnFireKeyToWerner]]:[];
}
function findFireKey(){
 if(!questAccess('feuerschluessel')||state.room!=='ground'||villageStories().fireKey!==null||playerAsleep()||mustUseWc())return;
 travel('chair',()=>{
   if(villageStories().fireKey!==null)return;
   villageStories().fireKey='gefunden';
   storeLedger();
   villagePubScene(playerName(),'Da liegt ein alter Schlüssel mit einem alten Feuerwehranhänger.',()=>[
     ['Schlüssel ansehen',()=>openQuestItemDetail('feuerwehrschluessel.png','Alter Schlüssel mit Feuerwehranhänger')],...tvActions(),
   ]);
   openQuestItemDetail('feuerwehrschluessel.png','Alter Schlüssel mit Feuerwehranhänger');
 });
}
function resolveFireKey(outcome){
 if(!hasFireKey())return false;
 villageStories().fireKey=outcome;
 storeLedger();
 return true;
}
function returnFireKeyToWerner(){
 if(!(readyAt('stools')||readyAt('chair'))||personAsleep('Werner')||pubClosedForNight()||!resolveFireKey('werner'))return;
 villagePubScene('Werner','Den such ich seit Jahren!',()=>{
   return readyAt('chair')?tvActions():locationActions();
 });
 queuePubReaction('Lissy','Seit gestern, Werner. Ich hab gesehen, wie du ihn da hingelegt hast.',performance.now()/1000,2);
}
function showFireKeyAtTable(){
 if(!storyAtStammtisch()||!cardGroup('regulars').length||!resolveFireKey('stammtisch'))return;
 villagePubScene('Lissy','Ach, der alte Schlüssel! Werner hat ihn gestern unterm Sessel verloren. Gib her, ich häng ihn hinter die Theke.');
}
function askFireStationAboutKey(){
 if(!resolveFireKey('feuerwehr'))return;
 setVillageScene('Jugendwart','Der gehört zum alten Geräteschrank. Das Schloss ist längst getauscht. Ich häng ihn zu den alten Abzeichen.',
   questAccess('geldbeutel')&&!ledger.stories.fireStationWallet?'Am Helmregal nachsehen':'',
   questAccess('geldbeutel')&&!ledger.stories.fireStationWallet?collectFireStationWallet:null);
}
