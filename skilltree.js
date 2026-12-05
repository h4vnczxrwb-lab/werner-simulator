'use strict';

const maxSkillLevel=3;
const tolerancePerLevel=20;
const bladderBonusPercentPerLevel=25;
const budgetPerLevel=200;
const dartControlPerLevel=.08;
const ellegCarePerLevel=.12;
const cardBlowControlPerLevel=.10;
const kneipenSkills={
 tolerance:{label:'Trinkfestigkeit',effect:level=>formatPromille(sleepLevel+(roleBonus().awakeBonus??0)+level*tolerancePerLevel)+' bis zum Einschlafen · +'+(level*bladderBonusPercentPerLevel)+' % Blasenkapazität'},
 budget:{label:'Tagesbudget',effect:level=>mark(startingCash+(roleBonus().cash??0)+level*budgetPerLevel)+' am nächsten Abend'},
 darts:{label:'Dartskill',effect:level=>level===0?'Normale Wurfstreuung':Math.round(100*level*dartControlPerLevel)+' % weniger Wurfstreuung und Schwanken'},
 steadyHand:{label:'Ruhige Hand',effect:level=>level===0?'Normale Aufwachgefahr bei Elleg':Math.round(100*level*ellegCarePerLevel)+' % weniger Aufwachgefahr pro Griff bei Elleg'},
 cardBlow:{label:'Feines Pusten',effect:level=>level===0?'Normale Bewegung des Kartenstapels':Math.round(100*level*cardBlowControlPerLevel)+' % weniger Bewegung des Stapels pro Puster'},
 smallTalk:{label:'Gute Worte',effect:level=>'+'+(socialGain(1)+level)+' Vertrauen beim ersten Gespräch mit Werner pro Abend'},
 glasses:{label:'Gläserjongleur',effect:level=>['Zwei Gläser abräumen, am Tablett bedienen und Werner ablösen','Zwei leere Gläser zusammen abräumen','Eine ganze Runde mit dem Tablett bedienen','Werner bittet dich bei vollem Laden an die Theke'][level]},
 stammplatz:{label:'Stammplatz',effect:level=>['Platz freihalten, zusammenrücken und am Tisch begrüßt werden','Einen Freund um einen freien Platz bitten','Freunde am Tisch zusammenrücken lassen','Beim Reinkommen direkt an den Tisch gerufen werden'][level]},
 snoop:{label:'Schnüffler',effect:level=>['Hinweise und Nachfragen zu Geheimnissen','Lissy gibt einen vagen Hinweis','In der Nähe eines Verstecks fällt dir etwas auf','Zu gefundenen Gegenständen neue Fragen stellen'][level]},
 storyteller:{label:'Geschichtenerzähler',effect:level=>['Geschichten am Stammtisch weitererzählen','Gehörte Geschichten am Stammtisch erzählen','Selbst entdeckte Pointen ergänzen','Werner ruft die Runde zum Zuhören zusammen'][level]},
 kerbWatch:{label:'Kerbwache',effect:level=>['Die Kerbpuppe gemeinsam im Blick behalten','Den Verdächtigen früher bemerken','Lissy vorab um Hilfe bitten','Als Kerbvadder getrennte Posten am Baum und an der Tür einteilen'][level]},
 strength:{label:'Kraft',effect:level=>[
   'Hilft beim Armdrücken und bei schweren Aufgaben.',
   '+16 Kraftpunkte beim Armdrücken bei vollem Druck.',
   '+32 Kraftpunkte beim Armdrücken. Du kannst den Kerbbaum gerade rücken.',
   '+48 Kraftpunkte beim Armdrücken. Du kannst den Kerbbaum gerade rücken.',
 ][level]},
};
const skillTreeDialog=document.querySelector('#skill-tree');
const skillTreePoints=document.querySelector('#skill-tree-points');
const skillTreeList=document.querySelector('#skill-tree-branches');
const skillTreeFeedback=document.querySelector('#skill-tree-feedback');

function earnedSkillPoints(xp,skillPointFound,questPoints=0){
 return eveningRanks.filter(([minimum])=>minimum>0&&xp>=minimum).length+(skillPointFound?1:0)+questPoints;
}
function checkedSkillLevels(saved,xp,skillPointFound,questPoints){
 let remaining=earnedSkillPoints(xp,skillPointFound,questPoints);
 return Object.fromEntries(Object.keys(kneipenSkills).map(key=>{
   const value=Number.isSafeInteger(saved?.[key])?saved[key]:0;
   const level=Math.max(0,Math.min(maxSkillLevel,remaining,value));
   remaining-=level;
   return [key,level];
 }));
}
function availableSkillPoints(progress){
 const spent=Object.values(progress.skills??{}).reduce((sum,level)=>sum+level,0);
 return Math.max(0,earnedSkillPoints(progress.xp,progress.skillPointFound,progress.questRewards?.length)-spent);
}
function playerSleepThreshold(progress=ledger.progress,role=playerName()){
 return sleepLevel+(roleBonus(role).awakeBonus??0)+(progress?.skills?.tolerance??0)*tolerancePerLevel;
}
function eveningBudget(progress=ledger.progress){
 return startingCash+(roleBonus().cash??0)+(progress?.skills?.budget??0)*budgetPerLevel;
}
function playerDartSpreadFactor(){
 return 1-(ledger.progress?.skills?.darts??0)*dartControlPerLevel;
}
function ellegCareFactor(){
 return 1-(ledger.progress?.skills?.steadyHand??0)*ellegCarePerLevel;
}
function cardBlowControlFactor(){
 return 1-(ledger.progress?.skills?.cardBlow??0)*cardBlowControlPerLevel;
}
function wernerTalkBonus(){
 return (ledger.progress?.skills?.smallTalk??0)+(roleBonus().social??0);
}

function playerStrengthSkill(){
 return ledger.progress?.skills?.strength??0;
}

function openSkillTree(){
 if(!gameStarted||skillTreeDialog.open)return;
 skillTreeFeedback.textContent='';
 renderSkillTree();
 skillTreeDialog.showModal();
}
function renderSkillTree(focusSkill=null){
 const progress=eveningProgress();
 const available=availableSkillPoints(progress);
 document.querySelector('#skill-tree-title').textContent='Skilltree · '+displayGuestName(playerName());
 skillTreePoints.textContent=available+' freie Skillpunkte · '+progress.xp+' Rang-XP'+
   (progress.skillPointFound?' · +1 Skillpunkt gefunden':'')+
   (progress.questRewards?.length?' · '+progress.questRewards.length+' aus Quests':'');
 const sections=Object.entries(kneipenSkills).map(([id,skill])=>{
   const level=progress.skills?.[id]??0;
   const section=document.createElement('section');
   const title=document.createElement('h3');
   title.textContent=skill.label;
   const current=document.createElement('p');
   current.textContent='Stufe '+level+' / '+maxSkillLevel+' · '+skill.effect(level);
   section.append(title,current);
   if(level<maxSkillLevel){
     const next=document.createElement('p');
     next.textContent='Nächste Stufe · '+skill.effect(level+1);
     section.append(next);
   }
   const button=addButton(section,level===maxSkillLevel?'Voll ausgebaut':skill.label+' verbessern · 1 Punkt',()=>upgradeKneipenSkill(id));
   button.type='button';
   button.dataset.skill=id;
   button.disabled=available===0||level===maxSkillLevel;
   return section;
 });
 skillTreeList.replaceChildren(...sections);
 if(focusSkill){
   const button=skillTreeList.querySelector('[data-skill="'+focusSkill+'"]');
   (button?.disabled?skillTreeDialog.querySelector('form button'):button)?.focus();
 }
}
function upgradeKneipenSkill(id){
 if(!gameStarted||!skillTreeDialog.open||!Object.hasOwn(kneipenSkills,id))return;
 const progress=eveningProgress();
 const level=progress.skills?.[id]??0;
 if(level>=maxSkillLevel||!availableSkillPoints(progress))return;
 progress.skills??=checkedSkillLevels(null,progress.xp,progress.skillPointFound,progress.questRewards?.length);
 progress.skills[id]=level+1;
 if(id==='tolerance')reflectBladder();
 storeLedger();
 skillTreeFeedback.textContent=kneipenSkills[id].label+' ist jetzt auf Stufe '+(level+1)+'.';
 renderSkillTree(id);
}
for(const button of document.querySelectorAll('[data-open-skill-tree]'))
 button.addEventListener('click',openSkillTree);
