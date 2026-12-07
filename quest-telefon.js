'use strict';

const questCalls={
 wimpel:{caller:'Leo',title:'Leos Köln-Wimpel',item:'Wimpel vom 1. FC Köln',line:()=>houseKeepsakes.wimpel.request},
 taubenring:{caller:'Gerd',title:'Gerds Taubenring',item:'Blauer Taubenring',line:()=>houseKeepsakes.taubenring.request},
 kassette:{story:true,caller:'Lupita',title:'Lupitas Kassette und der Frühschoppen',item:'Kassette und alter Kerb-Zettel',
   line:'Meine Kerb-Kassette ist weg. Ich hab sie verliehen. Komm kurz bei mir vorbei, ich schau derweil neben dem Recorder nach.'},
 glasnudeln:{caller:'Merle',title:'Merles Glasnudeln',item:'Glasnudel-Rezept',line:()=>houseKeepsakes.glasnudeln.request},
 brotdose:{caller:'Petra',title:houseKeepsakes.brotdose.item,item:'Keuschheitsgürtel mit Vorhängeschloss',line:()=>houseKeepsakes.brotdose.request},
 karten:{caller:'Ronny',title:'Ronnys Kartenspiel und das Herz-Ass',item:'Kartenspiel und Herz-Ass',
   line:'Mir fehlt der Kreuz-Bub seit dem Karteln im Hof. Der Elleg saß direkt neben mir. Frag den mal beim Werner.'},
 controller:{caller:'Lotte',title:'Pedis zweiter Controller',item:'Super-Nintendo-Controller mit rotem Punkt',line:()=>houseKeepsakes.controller.request},
 kai:{caller:'Andreas',title:'Kais Spielbericht',item:'Gefalteter Spielbericht des FC Rimhorn',
   line:'Beim Fußball lag ein Spielbericht für Kai. Er vergisst den sonst morgen wieder. Kannst du kurz bei uns klingeln und ihn mitnehmen?'},
 asbach:{caller:'Stanges Klaus',title:'Asbach-Nachschub für Werner',item:'Garagenschlüssel und Drei-Liter-Flasche Asbach',
   line:'Hinten im Regal in der Sportheim-Garage steht noch eine Drei-Liter-Flasche Asbach für Werner. Der Schlüssel liegt am linken Torpfosten.'},
 gralle:{direct:true,title:'Ein Bierfass für Werner',item:'Elkes Bierfass',
   line:'Werner braucht Bier. Klopf bei Elke in der Gralle an und bitte sie um ein Fass.'},
 geldbeutel:{caller:'Jugendwart',title:'Geldbeutel vom Jugendfeuerwehrabend',item:'Geldbeutel',
   line:'Nach der letzten Übung ist ein Geldbeutel liegen geblieben. Komm zum Feuerwehrhaus und schau bei den Jugendhelmen nach.'},
 feuerschluessel:{caller:'Jugendwart',title:'Der alte Geräteschrankschlüssel',item:'Schlüssel mit Feuerwehranhänger',
   line:'Der alte Schlüssel vom Geräteschrank fehlt. Werner hatte ihn zuletzt. Vielleicht ist er ihm hinten am Fernseher aus der Tasche gefallen.'},
 gruenewald:{direct:true,title:'Grünewald-Challenge',line:'Frag Grünewald auf der Kerb nach einem Tipp für Sandra.'},
 taubenlissy:{direct:true,title:'Eine Taube namens Lissy',line:'Erzähl Lissy vom Namensschild in Gerds Taubenschlag.'},
 fassrabatt:{direct:true,title:'Elkes Fassrechnung',line:'Erzähl Werner von Elkes Vorräten, sobald du das Fass bei ihr abgeholt hast.'},
 marcofoto:{direct:true,title:'Wie Marco zu seinem Namen kam',line:'Frag Werner nach den Fußnägeln auf dem Mallorca-Foto.'},
 kastanienbaum:{direct:true,title:'Wasser für die Kastanie',line:'Frag Werner nach dem kahlen Kastanienbaum.'},
 maehmesser:{direct:true,title:'Neue Mähmesser für Stanges Klaus',item:'Paket mit Mähmessern',
   line:()=>mowerQuestHint()},
 erwinflaschenoeffner:{direct:true,title:'Erwins alter Flaschenöffner',item:'Flaschenöffner mit Initialen',line:()=>erwinOpenerHint()},
 ...villageErrands,
};

// These quests track progress and award their rewards through their own scenes.
const discoveryQuests={
 mario:{title:'Marios Schubkarrenfahrt',active:()=>ledger.stories.marioShirtRead,done:()=>canHearMario(),hint:'Frag Werner nach Marios Shirt in der Schubkarre.'},
 simone:{title:'Simone was here',active:()=>canAskAboutSimone(),done:()=>ledger.stories.heardWernerStories.includes(1),hint:'Frag Werner nach der Schrift im Damenklo.'},
 kerbpuppe:{title:'Die Kerbpuppenwache',active:()=>ledger.stories.kerbPuppet?.outcome==='stolen',done:()=>eveningProgress().questRewards?.includes('kerbpuppe')||['safe','returned'].includes(ledger.stories.kerbPuppet?.outcome),hint:'Schau am Platz der Kerbpuppe nach Spuren.'},
};
function playableQuestCount(){return Object.keys(questCalls).length+Object.keys(discoveryQuests).length;}

function checkedQuestPhone(source,day){
 return {
   active:questCalls[source?.active]?.caller?source.active:null,
   ringDay:Number.isSafeInteger(source?.ringDay)&&source.ringDay>=1&&source.ringDay<=day?source.ringDay:0,
 };
}
function ownQuestPhone(){return villageStories().questPhone;}
function questProgress(id){
 if(Object.hasOwn(villageErrands,id))return villageErrandProgress(id);
 const h=houseQuests();
 const s=ledger.stories;
 if(Object.hasOwn(houseKeepsakes,id)){
   const stage=h.keepsakes[id];
   return ['erledigt','kopie'].includes(stage)?'done':stage?'active':'new';
 }
 switch(id){
   case 'erwinflaschenoeffner':return erwinOpenerStage()==='erledigt'?'done':erwinOpenerStage()?'active':'new';
   case 'maehmesser':return mowerQuest().stage==='erledigt'?'done':mowerQuest().stage?'active':'new';
   case 'kastanienbaum':return s.chestnutStep==='fertig'?'done':s.chestnutStep?'active':'new';
   case 'marcofoto':case 'taubenlissy':case 'fassrabatt':
     return id==='fassrabatt'&&s.gralleInvoiceDiscount?'done':s.photoClues[id]??'new';
   case 'gruenewald':return s.gruenewaldComplete?'done':gruenewaldStep()?'active':'new';
   case 'kassette':return h.breakfast.told?'done':h.cassette?'active':'new';
   case 'karten':return ['elleg','erledigt'].includes(h.ace?.outcome)?'done':h.cards?'active':'new';
   case 'kai':return h.kai==='erledigt'?'done':h.kai?'active':'new';
   case 'asbach':return ledger.asbach.phase==='erledigt'?'done':
     ledger.asbach.phase==='flasche'||ledger.asbach.hinted?'active':'new';
   case 'gralle':return s.gralleErrand==='erledigt'?'done':s.gralleErrand?'active':'new';
   case 'geldbeutel':return s.fireStationWallet?'done':'new';
   case 'feuerschluessel':return villageStories().fireKey==='gefunden'?'active':villageStories().fireKey?'done':'new';
   default:return 'new';
 }
}
// These three quests already awarded XP in older saves.
const existingQuestXp={asbach:12,gralle:14,geldbeutel:8};
function questRewardXp(id){
 if(id==='gruenewald')return 100;
 if(id==='maehmesser')return 50;
 if(id==='erwinflaschenoeffner')return 20;
 if(questCalls[id]?.xp)return questCalls[id].xp;
 return (existingQuestXp[id]??8)+(questCalls[id]?.story?(roleBonus().storyXp??0):0);
}
function checkedQuestRewards(saved){
 return Array.isArray(saved)?[...new Set(saved.filter(id=>typeof id==='string'&&(Object.hasOwn(questCalls,id)||id==='kerbpuppe')))]:undefined;
}
function completedQuestIds(){
 return Object.keys(questCalls).filter(id=>questProgress(id)==='done');
}

function markInheritedQuestRewards(completedBefore){
 const inherited=completedQuestIds().filter(id=>!completedBefore.includes(id));
 if(!inherited.length)return;
 const progress=eveningProgress();
 progress.inheritedQuestRewards=[...new Set([...(progress.inheritedQuestRewards??[]),...inherited])];
}

function syncQuestRewards(progress){
 const edwin=ledger.stories.edwin;
 if(edwin.stage==='member'&&!edwin.rewarded){
   edwin.rewarded=true;
   addEveningXp(edwinQuestXp,{workBonus:false});
 }
 const legacy=!progress.questRewards;
 const claimed=progress.questRewards??=[];
 const completed=completedQuestIds().filter(id=>!claimed.includes(id)&&!progress.inheritedQuestRewards?.includes(id));
 const puppetWon=['safe','returned'].includes(ledger.stories.kerbPuppet?.outcome);
 const newPuppet=puppetWon&&!claimed.includes('kerbpuppe');
 if(!completed.length&&!newPuppet)return;
 let xp=0;
 for(const id of completed){
   claimed.push(id);
   if(legacy&&Object.hasOwn(existingQuestXp,id))continue;
   const title='Auftrag gelöst · '+questCalls[id].title;
   progress.stats.events[title]=(progress.stats.events[title]??0)+1;
   if(questCalls[id].xp||['gruenewald','maehmesser','erwinflaschenoeffner'].includes(id))addEveningXp(questRewardXp(id),{workBonus:false});
   else xp+=questRewardXp(id);
 }
 // The Kerbpuppe already awards XP through its own outcome.
 if(newPuppet)claimed.push('kerbpuppe');
 addEveningXp(xp);
 const points=completed.length+Number(newPuppet);
 progressFloat('+'+points+(points===1?' Skillpunkt':' Skillpunkte'),'#ffe4ae');
}
function questAccess(id){
 return ownQuestPhone().active===id||questProgress(id)!=='new'||id==='asbach'&&ledger.asbach.ml<=asbachOrderThreshold;
}
function activePhoneQuest(){
 const active=ownQuestPhone().active;
 if(active&&!questCalls[active].direct&&questProgress(active)!=='done')return active;
 return Object.keys(questCalls).find(id=>!questCalls[id].direct&&questProgress(id)==='active')??null;
}
function nextPhoneQuest(){
 if(activePhoneQuest())return null;
 return Object.keys(questCalls).find(id=>!questCalls[id].direct&&questProgress(id)==='new')??null;
}
function startPhoneQuest(id){
 ownQuestPhone().active=id;
 if(Object.hasOwn(villageErrands,id))moveVillageErrand(id,0,1);
 else if(Object.hasOwn(houseKeepsakes,id))setKeepsakeStage(id,'suchen');
 else{
   if(id==='karten')houseQuests().cards='suchen';
   if(id==='asbach')ledger.asbach.hinted=true;
   storeLedger();
 }
}
function questCallText(id){
 const {line}=questCalls[id];
 return typeof line==='function'?line():line;
}

let ringingQuest=null;
const questRingButton=document.querySelector('#quest-ring');
function resetQuestRing(){
 ringingQuest=null;
 questRingButton.hidden=true;
}
function clearQuestRing(){
 resetQuestRing();
 showPhoneLine('','');
 refreshQuestJournal();
}
function advanceQuestPhone(t){
 if(ringingQuest){
   if(!pubEveningOpen()||t>=ringingQuest.until){
     clearQuestRing();
     return false;
   }
   if(t>=ringingQuest.nextSound){
     ringingQuest.nextSound=t+7;
     playWallPhoneRing();
   }
   return true;
 }
 if(ownQuestPhone().ringDay===ledger.day||!pubEveningOpen()||evening.minutes<20*60+30||
   evening.minutes>=lastCallFor()||!['idle','done'].includes(phoneCall.phase)||
   petraRing!==null||petraHandset||kerbNoteCalling||asbachSupplierCalling(t)||phoneDartWaiting()||
   !storyChoiceAvailable()||wernerStory||sockScene)return false;
 const id=nextPhoneQuest();
 if(!id)return false;
 ownQuestPhone().ringDay=ledger.day;
 ringingQuest={id,until:t+32,nextSound:t+7};
 storeLedger();
 questRingButton.hidden=false;
 playWallPhoneRing();
 showPhoneLine('Wandtelefon','Klingeling! Jemand möchte dich sprechen.');
 const [x,y]=nodes.phone;
 showSceneSpeech('Wandtelefon','Klingeling! Zum Telefon gehen.',5,{x,y:y-30});
 return true;
}
function walkToQuestPhone(){
 if(!ringingQuest||!pubEveningOpen())return;
 if(readyAt('phone'))answerQuestPhone();
 else{
   ringingQuest.until=Math.max(ringingQuest.until,performance.now()/1000+12);
   travel('phone',answerQuestPhone);
 }
}
function answerQuestPhone(){
 if(!ringingQuest||!readyAt('phone')||!pubEveningOpen())return;
 const {id}=ringingQuest;
 const {caller}=questCalls[id];
 if(!openStoryChoice(caller,questCallText(id),[
   ['Auftrag annehmen',()=>{
     startPhoneQuest(id);
     if(id==='taubenring')speak(caller,gerdFarewell(),locationActions);
     else speak(playerName(),'Ist notiert. Den Hinweis findest du unter „Quests“.',locationActions);
   }],
   ['Heute ablehnen',()=>{
     const reply='Alles klar. Ich ruf morgen noch mal an.';
     speak(caller,id==='taubenring'?reply+' '+gerdFarewell():reply,locationActions);
   }],
 ]))return;
 clearQuestRing();
}
questRingButton.addEventListener('click',walkToQuestPhone);

const twinQuestClues={
 maehmesser:()=>mowerQuest().stage==='suche'?'Geh Richtung Toadys Elternhaus und hör vor dem Nachbarhaus hin. Da ruft jemand laut nach Markus.':null,
 wimpel:()=>keepsakeStage('wimpel')==='suchen'?'Elleg sitzt am Tresen. Frag ihn vor 23 Uhr.':null,
 taubenring:()=>keepsakeStage('taubenring')==='suchen'?'Die Jacke hängt im Vorraum neben der Tür zum Schankraum.':null,
 glasnudeln:()=>keepsakeStage('glasnudeln')==='suchen'?'Frag Lissy beim Werner nach dem Rezeptzettel an ihrer Kartei.':null,
 controller:()=>keepsakeStage('controller')==='suchen'?'Frag Michael beim Werner. Schau anschließend hinter dem Fernseher nach dem roten Punkt.':null,
 kassette:()=>{
   const {cassette,breakfast}=houseQuests();
   if(breakfast.omaDay)return 'Nimm am Stammtisch Platz und wähle „Vom verschobenen Frühschoppen erzählen“.';
   if(breakfast.poster)return 'Klingel bei Kais Elternhaus und frag Kais Oma nach dem Frühschoppen.';
   if(cassette?.stage==='erledigt')return 'Am Sportplatz suchst du den Aushang „Kerb-Frühschoppen, 10 Uhr, beim Werner“.';
   if(cassette?.stage==='privat')return playerName()==='Raymundo'?
     'Am Stammtisch heißt die Aktion „An Lupitas Kassette erinnern“.':
     'Sprich Raymundo in der Kneipe direkt an und wähle „Raymundo nach Seite B fragen“.';
   if(cassette?.stage==='dabei')return 'Auf Seite B ist ein kleines K. Dreh die Kassette beim Abspielen um.';
   return 'Das Band ist bei Michael hinter die Gardine gerutscht. Links von der Haustür durchs Fenster gucken und anklopfen.';
 },
 karten:()=>!houseQuests().ace&&houseQuests().cards==='suchen'?'Elleg war beim Karteln im Hof dabei.':null,
 kai:()=>!houseQuests().kai?'Bei Andreas am Elternhaus klingeln. Er hat den gefalteten Bericht für Kai.':null,
 asbach:()=>['schluessel','flasche'].includes(ledger.asbach.phase)?null:'Am Sportheim den linken Torpfosten untersuchen. Der Schlüssel gehört zur Garage, die Flasche steht im Regal.',
 gralle:()=>ledger.stories.gralleErrand==='fass'?null:'An der Tür der Gralle bei Elke klopfen. Sag ihr, dass das Fass für Werner ist.',
 geldbeutel:()=>'Beim Feuerwehrhaus zuerst die Jugendhelme untersuchen.',
 feuerschluessel:()=>!hasFireKey()?'Schau direkt unter Werners Sessel am Fernseher nach.':null,
 fotoetui:()=>villageErrandState('fotoetui').step===2?'Erkennungszeichen ist das rote Gummiband. Michael kann das Negativ beim Werner gegen die Lampe halten.':null,
 handglocke:()=>villageErrandState('handglocke').step===2?'Die Bank war beim Abbau nur die Zwischenstation. Schau in die grüne Gerätekiste daneben.':null,
 zollstock:()=>villageErrandState('zollstock').step===2?'Der Zollstock stützt ein kurzes Tischbein in der Gralle. Mit Filz wackelt der Tisch nach dem Herausziehen nicht.':null,
};
function questJournalHint(id){
 const hint=baseQuestJournalHint(id);
 const extra=roleBonus().questHints&&twinQuestClues[id]?.();
 return extra?hint+' Zwillingshinweis · '+extra:hint;
}
function baseQuestJournalHint(id){
 if(Object.hasOwn(villageErrands,id))return villageErrands[id].hints[villageErrandState(id).step-1]??questCallText(id);
 const h=houseQuests();
 if(Object.hasOwn(houseKeepsakes,id)){
   const quest=houseKeepsakes[id],stage=h.keepsakes[id];
   if(id==='brotdose'){
     if(stage==='suchen')return 'Klingel am Feuerwehrhaus und frag den Jugendwart nach Petras Keuschheitsgürtel.';
     if(stage==='idde')return playerName()==='Idde'?'Setz dich beim Werner an den Stammtisch und erinnere dich an deinen Spind.':
       'Frag Idde beim Werner nach Petras Keuschheitsgürtel.';
     if(stage==='spind')return 'Geh im Feuerwehrhaus in die Umkleide. Idde hat den Spind Nr. 3 ganz rechts.';
   }
   if(id==='glasnudeln'&&stage==='suchen')return 'Hol das Rezept bei Lissy in der Kneipe ab.';
   if(id==='glasnudeln'&&stage==='dabei')return 'Bring das Rezept zu Merle am Elternhaus von Holger zurück.';
   if(stage==='dabei')return quest.bring+'.';
   if(stage==='offen')return 'Klick auf den Köln-Wimpel in der offenen Kiste, um ihn mitzunehmen.';
   if(stage==='hinweis')return quest.clue;
 }
 if(id==='asbach'){
   if(ledger.asbach.phase==='flasche')return 'Bring die Drei-Liter-Flasche zu Werner oder Lissy in die Kneipe.';
   if(ledger.asbach.phase==='schluessel')return 'Der Garagenschlüssel ist im Inventar. Öffne die Garage am Sportheim und schau ins Regal.';
 }
 if(id==='kastanienbaum')return ({baum:'Frag Werner nach dem kahlen Baum.',werner:'Frag Lissy nach dem Messinggriff.',montiert:'Dreh den reparierten Hofhahn auf.',griff:'Setz den Griff auf den Hahn an der Hofeinfahrt.'})[ledger.stories.chestnutStep]??'Schau an der Hofeinfahrt in die Ablaufrinne.';
 if(id==='kassette'){
   const {cassette,breakfast}=h;
   if(breakfast.omaDay)return breakfast.omaDay===ledger.day?
     'Erzähl morgen am Stammtisch, warum der Frühschoppen verschoben wurde. Danach ist der Auftrag fertig.':
     'Erzähl heute am Stammtisch, warum der Frühschoppen verschoben wurde. Danach ist der Auftrag fertig.';
   if(breakfast.poster)return 'Frag Kais Oma nach der abweichenden Uhrzeit auf dem alten Kerb-Zettel.';
   if(cassette?.stage==='erledigt')return 'Lies den alten Kerb-Zettel im Schaukasten am Sportplatz.';
   if(cassette?.stage==='privat'){
     const when=cassette.day===ledger.day?'morgen':'heute';
     return playerName()==='Raymundo'?'Erinnere dich '+when+' am Stammtisch an Lupitas Kassette.':
       'Frag Raymundo '+when+' beim Werner, was er auf Seite B gehört hat.';
   }
   if(!cassette&&questAccess('kassette'))return 'Besuch Lupita oder schau bei Michael zu Hause ins Fenster links von der Haustür.';
   if(cassette?.stage==='verliehen')return 'Schau am Elternhaus von Michael ins Fenster links von der Haustür oder frag ihn beim Werner.';
   if(cassette?.stage==='fenster')return 'Schau ins Fenster links von Michaels Haustür und klopf an die Scheibe.';
   if(cassette?.stage==='dabei')return playerName()==='Raymundo'?
     'Leg Lupitas Kassette am Stammtisch auf.':'Zeig Raymundo beim Werner die Kassette.';
 }
 if(id==='karten'){
   const {cards,ace}=h;
   if(ace?.outcome==='revanche')return 'Geh ab dem nächsten Abend zu Elleg, solange er wach ist, und spiel die „Heb ab“-Revanche.';
   if(ace?.outcome==='zu-ronny')return 'Bring das Herz-Ass zu Ronnys Briefkasten.';
   if(ace?.card&&ace.elleg)return 'Klär mit Elleg, wem das Herz-Ass gehört.';
   if(ace?.started){
     if(!ace.patrick||!ace.manu)return 'Frag Patrick und Manuel beim Werner nach dem fehlenden Herz-Ass.';
     return 'Folge den Spuren zu Elke in die Gralle und zu Elleg beim Werner.';
   }
   if(cards==='zurück')return 'Klingel ab dem nächsten Abend noch mal bei Ronny. Er wollte sein Blatt durchzählen.';
   if(cards==='schlag')return 'Untersuche bei Gerds Taubenschlag die Ritze unten am Käfig.';
   if(cards==='bube')return 'Bring Ronny seinen Kreuz-Buben zurück.';
   if(cards==='gefunden')return 'Leg Ronnys Kartenspiel in den Briefkasten.';
   return 'Frag Elleg beim Werner nach dem Kartenspiel im Hof.';
 }
 if(id==='kai'&&h.kai)return 'Gib Kai den Spielbericht beim Werner. Als Kai kannst du den Bericht am Stammtisch lesen.';
 if(id==='gralle'){
   if(ledger.stories.gralleErrand==='fass')return 'Bring Werner das Bierfass. Spät am Abend sitzt er hinten am Fernseher.';
   if(!ledger.stories.gralleBriefed)return 'Frag Werner früh am Abend am Tresen nach seinem Biervorrat.';
 }
 if(id==='feuerschluessel'&&villageStories().fireKey==='gefunden')return 'Bring den Schlüssel zum Feuerwehrhaus oder zeig ihn Werner.';
 return questCallText(id);
}

function lissyVillageLeads(){
 const leads=[];
 const wine=villageErrandState('messwein').step;
 const wineHints=[
   'Guck doch mal oben in der Kirche. Ich meine, die Schott’s Inge wollte was. Geh rein und klingel bei ihr.',
   'Der Werner weiß, wo der Messwein geblieben ist. Frag ihn mal persönlich danach.',
   'Guck unten an der Bushalle hinter dem alten Reifenstapel am Ausschanktisch. Da könnte vom Ersten Mai noch Rotwein stehen.',
   'Mit dem Rotwein gehst du zurück in die Kirche. Klingel bei Inge und stell die Flasche unten am Eingang auf den Boden.',
 ];
 if(wine<villageErrandFinished)leads.push({id:'messwein',progressKey:'messwein.'+wine,
   title:questCalls.messwein.title,hint:wineHints[wine]});
 const cart=mayCartState();
 const talkTo=playerName()==='Patrick'?'Frag mal den Manu.':playerName()==='Manu'?'Frag mal den Patrick.':'Frag mal den Patrick oder den Manu.';
 if(!cart.invited)leads.push({id:'maiwagen',progressKey:'maiwagen.gespraech',title:'Der Bollerwagen zum Ersten Mai',
   hint:talkTo+' Die zwei haben die ganze Zeit über den Bollerwagen geredet. Was die wohl vorhaben?'});
 else if(!mayFestUnlocked())leads.push({id:'maiwagen',progressKey:'maiwagen.aufbau',title:'Der Bollerwagen zum Ersten Mai',
   hint:'Die Jungs warten unten an der Bushalle. Geh zum Bollerwagen und sag ihnen, wer als Nächstes was anbauen soll.'});
 else if(!cart.won)leads.push({id:'maiwagen',progressKey:'maiwagen.probefahrt',title:'Die erste Probefahrt',
   hint:'Der Bollerwagen ist fertig. Unten an der Bushalle kannst du eine Probefahrt machen. Brems vor den Bodenwellen, sonst purzelt dir der Mitfahrer raus.'});
 else if(!cart.toasted)leads.push({id:'maiwagen',progressKey:'maiwagen.anstoßen',title:'Auf die Fahne anstoßen',
   hint:'Die Jungs warten an der Bushalle. Nach der Probefahrt wollten sie noch auf den Wagen und Manus Fahne anstoßen.'});
 if(mayFestUnlocked()&&!eveningProgress().discoveries?.includes('Schiffschaukel'))
   leads.push({id:'maifest',title:'Das Maifest an der Bushalle',
     hint:'Das Maifest an der Bushalle ist offen. Die Schießbude steht links. Und guck dir die Schiffschaukel an, die hat schon einiges erlebt.'});
 if(eveningProgress().discoveries?.includes('Schiffschaukel')&&!ledger.stories.seenStoryFilms.includes('marcoschaukel'))
   leads.push({id:'marcoschaukel',title:'Marco auf der Schiffschaukel',
     hint:'Frag den Werner mal nach em Schuhbeddsches Marco und der Schiffschaukel. Der war doch damals dabei.'});
 return leads;
}

function lissyOpenQuests(){
 const phone=activePhoneQuest();
 const open=Object.entries(questCalls)
   .filter(([id])=>id!==phone&&questProgress(id)==='active')
   .map(([id,quest])=>({id,title:quest.title,hint:questJournalHint(id)}));
 if(phone)open.unshift({id:phone,title:questCalls[phone].title,hint:questJournalHint(phone)});
 for(const [id,quest] of Object.entries(discoveryQuests)){
   if(quest.active()&&!quest.done())open.push({id,title:quest.title,hint:quest.hint});
 }
 const edwin=ledger.stories.edwin;
 if(edwin.stage==='camera'||edwin.stage==='photo')
   open.push({id:'edwin',title:'Edwins Zielprobe',hint:edwinQuestHint()});
 if(edwin.stage==='member'&&edwin.practice!=='done'){
   const hint=edwin.practice==='invited'?'Geh zum Feuerwehrhaus und wähle „Zur ersten Feuerwehrübung“.':
     'Frag Edwin an einem späteren Abend nach deiner ersten Übung.';
   open.push({id:'feuerwehruebung',title:'Die erste Feuerwehrübung',hint});
 }
 const leads=lissyVillageLeads();
 return [...leads,...open.filter(quest=>!leads.some(lead=>lead.id===quest.id))];
}

function lissyQuestAdvice(){
 return pubEveningOpen()&&!personAsleep('Lissy')?[['Was könnte ich heute noch machen?',showLissyQuestAdvice]]:[];
}

function checkedLissyAdvice(source){
 const read=items=>Array.isArray(items)?[...new Set(items.filter(id=>typeof id==='string'&&id.length<=120))].slice(-60):[];
 return {quests:read(source?.quests),finds:read(source?.finds),topics:read(source?.topics)};
}
function rememberLissyAdvice(kind,id){
 const seen=ledger.stories.lissyAdvice[kind];
 if(seen.includes(id))return;
 seen.push(id);
 if(seen.length>60)seen.shift();
 storeLedger();
}

function showLissyQuestAdvice(selected){
 if(!pubEveningOpen()||personAsleep('Lissy'))return;
 const open=lissyOpenQuests();
 const seen=ledger.stories.lissyAdvice.quests;
 const completed=[
   ...Object.entries(questCalls).filter(([id])=>questProgress(id)==='done'),
   ...Object.entries(discoveryQuests).filter(([,quest])=>quest.done()),
 ];
 const edwin=ledger.stories.edwin;
 if(edwin.stage==='member')completed.push(['edwin',{title:'Edwins Zielprobe'}]);
 if(edwin.practice==='done')completed.push(['feuerwehruebung',{title:'Die erste Feuerwehrübung'}]);
 const topics=[...open,...completed.map(([id,{title}])=>({id,title,hint:'Den Auftrag hast du schon erledigt.',done:true}))];
 const wasHeard=item=>seen.includes(item.progressKey??item.id);
 const quest=topics.find(item=>item.id===selected)??open.find(item=>!wasHeard(item))??open[0];
 if(!quest){
   const line=ringingQuest?'Das Wandtelefon klingelt. Geh hin und heb ab.':
     phoneCall.phase==='await'?'Tobi, der Anruf für dich wartet noch. Geh kurz ans Wandtelefon.':
     !nextPhoneQuest()?'Grad hast du keinen offenen Auftrag. Die Telefonaufträge sind durch.':
     ownQuestPhone().ringDay===ledger.day||evening.minutes>=lastCallFor()?
       'Heut kommt kein weiterer Anruf mehr. Morgen ab halb neun kannst du wieder aufs Wandtelefon achten.':
       'Grad hast du keinen offenen Auftrag. Hör ab halb neun aufs Wandtelefon.';
   const options=completed.map(([id,{title}])=>[repeatConversationLabel(title),()=>showLissyQuestAdvice(id)]);
   speak('Lissy',line,[...options,['Zurück',()=>setActionMenu(locationActions)]]);
   return;
 }
 const phone=activePhoneQuest();
 const phoneHint=quest.id===phone&&quest.id==='kassette'?
   ' Lupitas Auftrag ist noch offen. Erst danach kommt der nächste Telefonauftrag.':'';
 rememberLissyAdvice('quests',quest.progressKey??quest.id);
 if(quest.id==='glasnudeln'&&keepsakeStage('glasnudeln')==='suchen'){hearKeepsakeClue('glasnudeln');return;}
 const options=topics.filter(item=>item!==quest).map(item=>[
   item.done||wasHeard(item)?repeatConversationLabel(item.title):'Zu „'+item.title+'“ fragen',
   ()=>showLissyQuestAdvice(item.id),
 ]);
 const after=open.indexOf(quest);
 const cycle=[...open.slice(after+1),...open.slice(0,Math.max(0,after))];
 const next=cycle.find(item=>!wasHeard(item))??cycle[0];
 if(next)options.unshift(['Hast du noch einen Tipp?',()=>showLissyQuestAdvice(next.id)]);
 options.push([repeatConversationLabel(quest.title),()=>showLissyQuestAdvice(quest.id)]);
 speak('Lissy',quest.hint+phoneHint,[...repeatedTopicsLast(options),['Zurück',()=>setActionMenu(locationActions)]]);
}

const questJournal=document.querySelector('#quest-journal');
function refreshQuestJournal(){
 if(questJournal.open||!document.querySelector('#mobile-quests').hidden)renderQuestJournal();
}
function renderQuestJournal(){
 const active=activePhoneQuest();
 const heading=document.createElement('h3');
 const hasGralleErrand=questProgress('gralle')==='active';
 heading.textContent=active?questCalls[active].title:hasGralleErrand||questProgress('maehmesser')==='active'?'Telefonaufträge':'Kein aktiver Auftrag';
 const hint=document.createElement('p');
 hint.textContent=active?questJournalHint(active):!nextPhoneQuest()?'Alle Telefonaufträge sind gelöst.':
   ringingQuest?'Das Wandtelefon klingelt. Geh hin und heb ab.':
   ownQuestPhone().ringDay===ledger.day?'Der nächste Anruf kommt am nächsten Abend.':'Achte beim Werner aufs Wandtelefon.';
 const blocks=[heading];
 if(active){
   const item=document.createElement('p');
   item.textContent='Gegenstand · '+questCalls[active].item;
   const reward=document.createElement('p');
   reward.textContent='Belohnung · '+questRewardXp(active)+' XP · 1 Skillpunkt';
   blocks.push(item,reward);
 }
 blocks.push(hint);
 if(ledger.stories.edwin.stage){
   const title=document.createElement('h3'),clue=document.createElement('p'),reward=document.createElement('p');
   title.textContent='Edwins Zielprobe';
   clue.textContent=edwinQuestHint();
   reward.textContent=(ledger.stories.edwin.rewarded?'Erhalten':'Belohnung')+' · '+edwinQuestXp+' XP';
   blocks.push(title,clue,reward);
   if(ledger.stories.edwin.stage==='member'){
     const training=document.createElement('p');
     const practice=ledger.stories.edwin.practice;
     training.textContent=practice==='done'?'Erste Übung abgeschlossen · '+firePracticeXp+' Feuerwehr-XP':
       practice==='invited'?'Erste Übung · Geh zum Feuerwehrhaus und räum die Dosenpyramide mit dem Löschschlauch ab.':
       'Sprich Edwin an einem späteren Abend auf deine erste Übung an.';
     blocks.push(training);
   }
 }
 for(const id of ['asbach','taubenlissy','fassrabatt','marcofoto','kastanienbaum']){
   const lowStock=id==='asbach'&&questProgress(id)==='new'&&ledger.asbach.ml<=asbachOrderThreshold;
   if(id===active||(!lowStock&&questProgress(id)!=='active'))continue;
   const title=document.createElement('h3'),clue=document.createElement('p');
   title.textContent=questCalls[id].title;
   clue.textContent=lowStock?'Sprich Werner oder Lissy auf den fast leeren Asbach-Spender an.':questJournalHint(id);
   blocks.push(title,clue);
 }
 for(const id of ['maehmesser','erwinflaschenoeffner',...Object.keys(openVillageErrands)]){
   const progress=questProgress(id);
   if(progress==='new')continue;
   const title=document.createElement('h3'),clue=document.createElement('p'),reward=document.createElement('p');
   const done=progress==='done';
   title.textContent=questCalls[id].title;
   clue.textContent=done&&openVillageErrands[id]?'Auftrag erledigt.':
     id==='erwinflaschenoeffner'&&done?'Der Flaschenöffner ist wieder bei Erwin.':questJournalHint(id);
   reward.textContent=(done?'Erhalten':'Belohnung')+' · '+questRewardXp(id)+' XP · 1 Skillpunkt';
   blocks.push(title,clue,reward);
 }
 if(hasGralleErrand){
   const title=document.createElement('h3'),item=document.createElement('p'),gralleHint=document.createElement('p');
   title.textContent=questCalls.gralle.title;
   item.textContent='Gegenstand · '+questCalls.gralle.item;
   gralleHint.textContent=questJournalHint('gralle');
   const reward=document.createElement('p');
   reward.textContent='Belohnung · '+questRewardXp('gralle')+' XP · 1 Skillpunkt';
   blocks.push(title,item,gralleHint,reward);
 }
 if(mayCartState().invited){
   const title=document.createElement('h3'),hint=document.createElement('p');
   title.textContent='Bollerwagen zum Ersten Mai';
   hint.textContent=mayCartJournalHint();
   blocks.push(title,hint);
 }
 if(kerb.active||ledger.stories.gruenewaldComplete){
   const title=document.createElement('h3'),hint=document.createElement('p'),reward=document.createElement('p');
   title.textContent=questCalls.gruenewald.title;
   hint.textContent=gruenewaldHint();
   reward.textContent='Belohnung · 100 XP · 1 Skillpunkt';
   blocks.push(title,hint,reward);
 }
 const found=houseQuestItems();
 if(ledger.asbach.phase==='schluessel')found.push(['🔑','Garagenschlüssel']);
 if(ledger.asbach.phase==='flasche')found.push(['🍾','Drei-Liter-Flasche Asbach']);
 if(ledger.stories.gralleErrand==='fass')found.push(['🛢️','Elkes Bierfass']);
 if(ledger.stories.fireStationWallet)found.push(['👛','Geldbeutel vom Jugendfeuerwehrabend']);
 if(hasFireKey())found.push(['🔑','Alter Schlüssel mit Feuerwehranhänger']);
 if(found.length){
   const title=document.createElement('h3'),list=document.createElement('ul');
   title.textContent='Gefundene Questgegenstände';
   for(const [,name] of found){
     const entry=document.createElement('li');
     entry.textContent=name;
     list.append(entry);
   }
   blocks.push(title,list);
 }
 const otherHints=[];
 const finds=pubFinds();
 if(finds.schneepackung)otherHints.push('Ellegs Nachricht im Zigarettenpäckchen · Frag Raymundo nach „Elleg im Schnee“.');
 if(ledger.stories.yardCarvingSeen&&!ledger.stories.heardWernerStories.includes(3))otherHints.push('Grünewald war hier · Frag Werner nach der Hofbank.');
 if(finds.pumafigur&&!ledger.stories.heardWernerStories.includes(5))otherHints.push('Puma-Figur im Glasregal · Frag Werner nach Haschert.');
 if(finds.elkedeckel&&!ledger.stories.heardWernerStories.includes(2))otherHints.push('Alter Deckel am Grallefenster · Frag Werner nach Elkes Kneipe.');
 if(finds.scheinwerfer)otherHints.push('Alter Autoscheinwerfer · Frag Manu nach der Furthstraße.');
 if(finds.dartzettel)otherHints.push('Alter Turnierzettel · Zeig ihn Hogan.');
 if(finds.ellegkarte&&!finds.ellegkarteZurueck)
   otherHints.push('Ellegs Herz-Ass · Bring es Elleg an einem späteren Abend zurück.');
 if(foundSecrets().found.includes('kerbkassette'))
   otherHints.push('Kerb-Kassette vom Wandtelefon · Hör an einem anderen Abend weiter, wenn das Abspielen angeboten wird.');
 if(otherHints.length){
   const title=document.createElement('h3'),list=document.createElement('ul');
   title.textContent='Weitere Fundstücke';
   for(const text of otherHints){
     const entry=document.createElement('li');
     entry.textContent=text;
     list.append(entry);
   }
   blocks.push(title,list);
 }
 for(const quest of Object.values(discoveryQuests)){
   if(!quest.done()&&quest.active()){
     const title=document.createElement('h3'),hint=document.createElement('p');
     title.textContent=quest.title;hint.textContent=quest.hint;blocks.push(title,hint);
   }
 }
 const done=document.createElement('p');
 done.className='hint';
 done.textContent=(completedQuestIds().length+Object.values(discoveryQuests).filter(quest=>quest.done()).length)+' von '+playableQuestCount()+' Aufträgen gelöst';
 const earned=eveningProgress().questRewards?.length??0;
 if(earned)done.textContent+=' · '+earned+(earned===1?' Skillpunkt aus Quests':' Skillpunkte aus Quests');
 blocks.push(done);
 const side=document.querySelector('#mobile-quest-log');
 side.replaceChildren(...blocks);
 document.querySelector('#quest-journal-body').replaceChildren(...blocks.map(block=>block.cloneNode(true)));
}
document.querySelector('#quest-journal-open').addEventListener('click',()=>{
 renderQuestJournal();
 questJournal.showModal();
});
