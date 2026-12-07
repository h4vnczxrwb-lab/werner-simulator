'use strict';

const eveningRanks=[
 [0,'Auswärtiger'],[32,'Kneipenneuling'],[65,'Grallegänger'],[100,'Regelmäßiger Besucher'],
 [155,'Stammgast'],[220,'Dauergast'],[300,'Kerbborsch-Aspirant'],[410,'Kerbborsch'],
 [550,'Erfahrener Kerbborsch'],[720,'Kerbvadder'],
];
const oldRankThresholds=[0,20,35,45,80,100,125,185,260,360];
const routineXpLimit=12;
const routineActivities=['gruss','gespraech','deckel','wc','waschen','runde','spiel'];
const majorAchievements={
 hoganArm:['Hogan im Armdrücken besiegt',12],hoganBeer:['Hogan beim Bierexen besiegt',12],
 cornerRace:['Wetttrinken am Ecktisch gewonnen',9],cornerInvite:['Mit einer Einladung vom Ecktisch mitgegangen',7],
 puppetSafe:['Kerbpuppendiebstahl verhindert',18],puppetReturned:['Kerbpuppe zurückgeholt',10],
};
const discoveryXp={
 'Der steile Buckel':2,Kaugummiautomat:2,'Ottos Jugendtreff':2,'Rimhorner Kirche':2,
 Schiffschaukel:3,'Zehn McTwo-Kisten':3,Hirschgemälde:2,Scheunentor:2,
 'Thailand-Flagge':2,'Mexiko-Flagge':2,'Aushang aus Rimhorn · 2026':3,'Busreise nach Südtirol':3,
};
function discoverDetail(name){
 if(!gameStarted||!Object.hasOwn(discoveryXp,name))return;
 const discoveries=eveningProgress().discoveries??=[];
 if(discoveries.includes(name))return;
 discoveries.push(name);
 progressAchievement('Entdeckt · '+name,discoveryXp[name],true,false);
}
const specialDrinks={'machine:beer':'Bier aus der Saufmaschine','machine:asbach':'Asbach-Cola aus der Saufmaschine',duel:'Bier beim Wettrinken',mctwo:'McTwo','maiwagen:asbach':'Asbach vom Bollerwagen','maifest:sekt':'Fürst von Rimhorn (Sekt)'};
const eveningSummary=document.querySelector('#evening-summary');
const progressPopups=[];
let playerProgressAnchor=null;

function progressCount(value){
 return Number.isSafeInteger(value)&&value>=0?value:0;
}
function emptyEveningStats(day,alcohol){
 return {day,peak:alcohol,food:{},drinks:{},events:{},spent:0,tab:0,fluid:0,alcoholServings:0,xp:0,routine:0,bonus:0,routineActions:[],milestones:[],finished:false};
}
function checkedEveningProgress(saved,day,alcohol){
 if(!saved||!Number.isSafeInteger(saved.xp)||saved.xp<0)return null;
 const stats=emptyEveningStats(day,alcohol);
 const source=saved.stats;
 if(source?.day===day){
   for(const key of ['peak','spent','tab','fluid','alcoholServings','xp','routine','bonus'])stats[key]=progressCount(source[key]);
   stats.peak=Math.max(alcohol,stats.peak);
   stats.finished=source.finished===true;
   stats.routineActions=routineActivities.filter(key=>Array.isArray(source.routineActions)&&source.routineActions.includes(key));
   stats.milestones=Object.keys(majorAchievements).filter(key=>Array.isArray(source.milestones)&&source.milestones.includes(key));
   for(const key of ['food','drinks','events']){
     stats[key]=Object.fromEntries(Object.entries(source[key]??{}).filter(([name,count])=>
       name.length<=96&&progressCount(count)>0).slice(0,40));
   }
   if(!Number.isSafeInteger(source.alcoholServings)){
     stats.alcoholServings=Object.values(drinks).reduce((sum,item)=>
       sum+(item.alcohol&&item.ml?Math.floor((stats.drinks[item.name]??0)/item.ml):0),0);
   }
 }
 const discoveries=Array.isArray(saved.discoveries)?
   [...new Set(saved.discoveries.filter(name=>typeof name==='string'&&Object.hasOwn(discoveryXp,name)))]:[];
 const skillPointFound=saved.skillPointFound===true;
 const questRewards=checkedQuestRewards(saved.questRewards);
 const inheritedQuestRewards=checkedQuestRewards(saved.inheritedQuestRewards);
 const xp=saved.xpVersion===2?saved.xp:upgradeRankXp(saved.xp);
 const workXpTenths=Number.isInteger(saved.workXpTenths)&&saved.workXpTenths>=0&&saved.workXpTenths<10?saved.workXpTenths:0;
 return {xp,xpVersion:2,stats,discoveries,workXpTenths,skills:checkedSkillLevels(saved.skills,xp,skillPointFound,questRewards?.length),questRewards,inheritedQuestRewards,
   skillResetUsed:saved.skillResetUsed===true,skillPointFound,finaleSeen:saved.finaleSeen===true};
}
function upgradeRankXp(xp){
 const index=oldRankThresholds.findLastIndex(minimum=>xp>=minimum);
 const oldMin=oldRankThresholds[index],oldNext=oldRankThresholds[index+1];
 const newMin=eveningRanks[index][0],newNext=eveningRanks[index+1]?.[0];
 return oldNext===undefined?newMin+(xp-oldMin):
   newMin+Math.floor((xp-oldMin)*(newNext-newMin)/(oldNext-oldMin));
}
function migratedExperience(){
 const {key,found}=foundSecrets();
 const friends=Object.values(ledger.social).reduce((sum,{score})=>sum+Math.max(0,score),0);
 const wins=rankingProfile?.scores.siege?.score??0;
 const legacyPoints=found.length*20+Math.min(45,Math.max(0,Number(saveRead(key+':rang'))||0,friends+wins));
 if(legacyPoints>=140&&found.length>=5)return upgradeRankXp(360);
 // Legacy scores keep the same XP conversion when new ranks are inserted.
 const thresholds=[[0,0],[10,20],[25,45],[45,80],[65,125],[90,185],[110,260]];
 return upgradeRankXp(thresholds.findLast(([minimum])=>legacyPoints>=minimum)[1]);
}
function eveningProgress(){
 ledger.progress??={xp:migratedExperience(),xpVersion:2,stats:emptyEveningStats(ledger.day,ledger.alcohol)};
 if(ledger.progress.stats.day!==ledger.day)
   ledger.progress.stats=emptyEveningStats(ledger.day,ledger.alcohol);
 ledger.progress.stats.peak=Math.max(ledger.progress.stats.peak,ledger.alcohol);
 return ledger.progress;
}
function rankForExperience(xp){
 const index=eveningRanks.findLastIndex(([minimum])=>xp>=minimum);
 const [minimum,title]=eveningRanks[index];
 const next=eveningRanks[index+1];
 return {title,next,value:next?xp-minimum:1,max:next?next[0]-minimum:1};
}
function canUseTab(){
 return eveningProgress().xp>=eveningRanks[2][0];
}
function openKneipenRankList(){
 if(!gameStarted)return;
 const dialog=document.querySelector('#rank-list');
 if(dialog.open)return;
 const {xp}=eveningProgress();
 const {title,next}=rankForExperience(xp);
 document.querySelector('#rank-list-position').textContent=title+' · '+xp+' XP · '+
   (next?'Noch '+(next[0]-xp)+' XP bis '+next[1]:'Höchster Rang erreicht');
 const rows=eveningRanks.map(([minimum,name],index)=>{
   const row=document.createElement('tr');
   const rank=document.createElement('th');
   rank.scope='row';
   rank.textContent=name;
   const unlock=minimum===eveningRanks[2][0]?'Deckel bei Werner':
     !eveningRanks[index+1]?'Kerbshirt, Hut und Wache einteilen':
     minimum===kerbOutfitXp?'Kerbshirt und Puppe bewachen':'';
   if(unlock){
     const detail=document.createElement('small');
     detail.textContent=' · '+unlock;
     rank.append(detail);
   }
   const points=document.createElement('td');
   points.textContent=minimum;
   const status=document.createElement('td');
   if(name===title){
     row.setAttribute('aria-current','true');
     status.textContent='Aktuell';
   }else if(minimum<=xp)status.textContent='Erreicht';
   else if(name===next?.[1])status.textContent='Als Nächstes';
   row.append(rank,points,status);
   return row;
 });
 document.querySelector('#rank-list-rows').replaceChildren(...rows);
 dialog.showModal();
}
for(const button of document.querySelectorAll('[data-open-rank-list]'))
 button.addEventListener('click',openKneipenRankList);
function progressMoney(delta){
 if(delta<0){
   eveningProgress().stats.spent-=delta;
   progressFloat('−'+mark(-delta),'#f9c79a');
 }else if(delta>0)progressFloat('+'+mark(delta),'#e1dfa0');
}
function progressFloat(words,color){
 progressPopups.push({words,color,room:state.room,begin:performance.now()/1000});
}
function showXpPopup(amount){
 const words='+'+amount+' XP',color='#b6e4a4';
 requestAnimationFrame(()=>{
   if(!gameStarted)return;
   const dialog=activeGameDialog();
   if(!dialog){progressFloat(words,color);return;}
   const actor=dialog.querySelector('#village-walker:not([hidden])');
   const burst=document.createElement('div');
   burst.className='dialog-xp-popup';
   const label=document.createElement('span');
   label.textContent=words;
   if(actor?.offsetHeight){
     const picture=actor.parentElement,zone=picture.getBoundingClientRect(),figure=actor.getBoundingClientRect();
     burst.style.left=((figure.left+figure.width/2-zone.left)/zone.width*100)+'%';
     burst.style.top=((figure.top-zone.top)/zone.height*100)+'%';
     picture.append(burst);
   }else{
     const sprite=document.createElement('img');
     sprite.alt='';
     sprite.src=outdoorPlayerSource();
     burst.classList.add('dialog-xp-with-actor');
     burst.append(sprite);
     dialog.append(burst);
   }
   const index=burst.parentElement.querySelectorAll('.dialog-xp-popup').length-1;
   label.style.setProperty('--xp-stack',Math.min(index,3)*16+'px');
   burst.append(label);
   setTimeout(()=>burst.remove(),1600);
 });
}
function drawProgressPopups(t){
 while(progressPopups.length&&t-progressPopups[0].begin>=1.55)progressPopups.shift();
 if(!playerProgressAnchor||!progressPopups.length)return;
 const [x,y]=playerProgressAnchor;
 if(x<0||x>canvas.width)return;
 ctx.save();
 ctx.resetTransform();
 progressPopups.filter(item=>item.room===state.room).forEach(({words,color,begin},index)=>{
   const age=t-begin;
   if(age<0)return;
   ctx.globalAlpha=Math.min(1,(1.55-age)*1.6);
   label(words,x,Math.max(14,y-6-age*14-index*13),color,11);
 });
 ctx.restore();
}
function addEveningXp(amount,{story=false,workBonus=true}={}){
 if(amount<=0)return;
 const progress=eveningProgress();
 if(story)amount+=roleBonus().storyXp??0;
 if(workBonus&&roleBonus().workXp){
   // Carry tenths forward so several small awards still earn the full ten percent.
   const tenths=(progress.workXpTenths??0)+amount;
   amount+=Math.floor(tenths/10);
   progress.workXpTenths=tenths%10;
 }
 progress.xp+=amount;
 progress.stats.xp+=amount;
 showXpPopup(amount);
 refreshKneipenrang();
}
function progressConsumption(key,volume=null){
 const {stats}=eveningProgress();
 const list=volume===null?stats.food:stats.drinks;
 const festivalItem=key.startsWith('maifest:')?festHallMenu[key.slice(8)]:null;
 const name=drinks[key]?.name??specialDrinks[key]??festivalItem?.name;
 if(!name)return;
 const first=!Object.hasOwn(list,name);
 list[name]=(first?0:list[name])+(volume===null?1:volume);
 if(volume>0&&(drinks[key]?.alcohol||festivalItem?.alcohol||key==='mctwo'||key==='maiwagen:asbach'||key==='maifest:sekt'))stats.alcoholServings++;
 if(first)addRoutineXp(stats,2);
}
function firstEveningDrinkCount(){
 const {stats}=eveningProgress();
 const shared=[['machine:beer',300],['machine:asbach',200],['duel',300]];
 const sharedPortions=shared.reduce((sum,[key,portion])=>sum+(stats.drinks[specialDrinks[key]]??0)/portion,0);
 return stats.alcoholServings+Math.floor(sharedPortions);
}
function addRoutineXp(stats,xp){
 const award=Math.min(xp,Math.max(0,routineXpLimit-stats.routine));
 stats.routine+=award;
 addEveningXp(award);
}
function progressRoutineAction(key){
 if(!gameStarted)return;
 const {stats}=eveningProgress();
 if(stats.routineActions.includes(key))return;
 stats.routineActions.push(key);
 addRoutineXp(stats,1);
}
function progressMajorAchievement(key){
 if(!gameStarted)return;
 const {stats}=eveningProgress();
 if(stats.milestones.includes(key))return;
 const [name,xp]=majorAchievements[key];
 stats.milestones.push(key);
 stats.events[name]=(Object.hasOwn(stats.events,name)?stats.events[name]:0)+1;
 addEveningXp(xp);
 storeLedger();
}
function progressAchievement(name,xp=4,uncapped=false,workBonus=true){
 if(!gameStarted)return;
 const {stats}=eveningProgress();
 stats.events[name]=(Object.hasOwn(stats.events,name)?stats.events[name]:0)+1;
 const award=uncapped?xp:Math.min(xp,Math.max(0,12-stats.bonus));
 if(!uncapped)stats.bonus+=award;
 addEveningXp(award,{workBonus});
 storeLedger();
}
function finishEveningProgress(){
 const {stats}=eveningProgress();
 if(stats.finished)return;
 stats.finished=true;
 addEveningXp(stats.routine||stats.bonus||stats.fluid||stats.spent||stats.tab?6:2);
 storeLedger();
}
function fillEveningSummary(){
 const {xp,stats}=eveningProgress();
 const rank=rankForExperience(xp);
 document.querySelector('#evening-summary-title').textContent='Abend '+ledger.day+' · Deine Bilanz';
 document.querySelector('#summary-promille').textContent=formatPromille(ledger.alcohol)+' am Ende · '+formatPromille(stats.peak)+' Spitze';
 document.querySelector('#summary-money').textContent=mark(stats.spent)+' bezahlt · '+mark(stats.tab)+' angeschrieben · '+mark(ledger.cash)+' übrig';
 document.querySelector('#summary-fluid').textContent=(stats.fluid/1000).toLocaleString('de-DE',{maximumFractionDigits:2})+' l getrunken';
 document.querySelector('#summary-rank').textContent=rank.title+' · '+xp+' XP gesamt · +'+stats.xp+' XP heute';
 const bar=document.querySelector('#summary-rank-progress');
 bar.max=rank.max;bar.value=rank.value;
 document.querySelector('#summary-rank-next').textContent=rank.next?'Noch '+(rank.next[0]-xp)+' XP bis '+rank.next[1]:'Höchster Rang erreicht';
 for(const [id,entries,format,empty] of [
   ['summary-food',stats.food,count=>count+'×','Nichts gegessen'],
   ['summary-drink',stats.drinks,count=>count+' ml','Keine Getränke erfasst'],
   ['summary-achievements',stats.events,count=>count>1?count+'×':'','Keine besonderen Ereignisse'],
 ]){
   const lines=Object.entries(entries).map(([name,count])=>{
     const suffix=format(count);
     return suffix?name+' · '+suffix:name;
   });
   document.querySelector('#'+id).replaceChildren(...(lines.length?lines:[empty]).map(words=>{
     const item=document.createElement('li');
     item.textContent=words;
     return item;
   }));
 }
}
