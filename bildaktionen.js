'use strict';

const sceneActions=document.querySelector('#scene-actions');
let clickCue=null,inspectedFigure=null,figureAction=null;
const croppedPortraits=new Map();

const flintenweibProfile='Flintenweib. Niemand wusste, woher sie kommt und was sie eigentlich macht. Aber sie war dauernd da.';
const npcProfiles=Object.freeze({
 Hogan:'Baggerfahrer. Für uns damals der größte und stärkste Mensch der Welt.',
 Elleg:'Ehrenvorsitzender des 1. FC Rimhorn und absolute Ikone.',
 Werner:'Wirt der besten Kneipe, die es je gab.',
 Lissy:'Wirtin der besten Kneipe, die es je gab.',
 GastBraun:flintenweibProfile,
 GastPflaume:flintenweibProfile,
});

function markClickTarget(x,y){
 clickCue={x,y,room:state.room,until:performance.now()/1000+1.25};
}
function drawClickTarget(t){
 if(!clickCue||t>=clickCue.until||clickCue.room!==state.room)return;
 const {x,y,until}=clickCue;
 ctx.save();
 ctx.globalAlpha=smooth((until-t)/.43)*.90;
 oval(x,y,3.8,2.5,'#483031');
 oval(x,y,2.6,1.6,'#f1c47b');
 ctx.restore();
}
function dismissSceneActions(){
 sceneActions.hidden=true;
 inspectedFigure=null;
 delete sceneActions.dataset.figure;
 delete actionsMenu.dataset.mirrored;
}
function currentFigureAction(){
 return figureAction&&figureAction===inspectedFigure?figureAction:null;
}
function runFigureAction(selection,action){
 const previous=figureAction;
 figureAction=selection;
 try{action();}finally{figureAction=previous;}
}
function carryFigureAction(action){
 const selection=currentFigureAction();
 return action&&selection?()=>runFigureAction(selection,action):action;
}
function sceneActionButton(text,action){
 const button=document.createElement('button');
 button.type='button';
 button.textContent=text;
 button.addEventListener('click',action);
 return button;
}
function showSceneActions(title,x,y,options){
 if(!options.length)return;
 dismissSceneActions();
 const titleNode=document.createElement('strong');
 titleNode.textContent=title;
 sceneActions.replaceChildren(titleNode,...options.map(([text,act])=>sceneActionButton(text,()=>{dismissSceneActions();runMenuAction(text,act);})));
 sceneActions.style.left=Math.max(4,Math.min(96,x/canvas.width*100))+'%';
 sceneActions.style.top=Math.max(10,Math.min(93,y/canvas.height*100))+'%';
 sceneActions.style.setProperty('--tip-offset',y>canvas.height*.67?'-92%':y<canvas.height*.28?'-18%':'-55%');
 sceneActions.dataset.side=x>canvas.width*.52?'left':'right';
 sceneActions.hidden=false;
}
function renderFigureActions(selection,options,overview=false){
 const rows=['Werner','Lissy'].includes(selection.name)?repeatedTopicsLast(options):[...options];
 if(overview&&!options.some(([text])=>/^Zurück(?:$| )/.test(text))){
   rows.push(['Zurück',()=>{
     const parent=selection.parents.pop()??null;
     selection.source=parent;
     const options=typeof parent==='function'?parent():parent??personOptions(selection.name);
     renderFigureActions(selection,options,parent!==null);
   },{figureBack:true}]);
 }
 const previous=selection.buttons??[];
 const current=rows.map(([text,action,settings])=>{
   const index=previous.findIndex(row=>row.text===text);
   const row=index<0?{text}:previous.splice(index,1)[0];
   Object.assign(row,{action,settings});
   row.button??=sceneActionButton(text,()=>{
     if(row.settings?.figureBack){row.action();return;}
     runMenuAction(text,row.action,selection);
   });
   row.button.disabled=Boolean(settings?.disabled);
   return row;
 });
 selection.buttons=current;
 const children=[...(selection.profile?[selection.profile]:[]),...current.map(row=>row.button)];
 if(children.length===selection.list.children.length&&children.every((child,i)=>child===selection.list.children[i]))return;
 const scroll=selection.list.scrollTop;
 selection.list.replaceChildren(...children);
 selection.list.scrollTop=scroll;
}
function showFigureActions(name,x){
 if(inspectedFigure?.name===name)return;
 dismissSceneActions();
 const title=displayGuestName(name);
 const header=document.createElement('div');
 header.className='figure-menu-header';
 const source=figurePortrait(name);
 if(source){
   const picture=document.createElement('img');
   picture.alt='';
   picture.src=source;
   header.append(picture);
 }
 const caption=document.createElement('div'),level=document.createElement('span'),heading=document.createElement('strong'),relation=document.createElement('small');
 heading.textContent=title;
 level.className='figure-menu-promille';
 relation.className='figure-menu-relation';
 caption.append(heading,level,relation);
 const close=sceneActionButton('×',dismissSceneActions);
 close.className='figure-menu-close';
 close.setAttribute('aria-label','Figurenmenü schließen');
 header.append(caption,close);
 const list=document.createElement('div');
 list.className='figure-menu-actions';
 sceneActions.replaceChildren(header,list);
 const description=npcProfiles[name]??kerbGuests.find(guest=>guest.name===name)?.occupation;
 const profile=description?document.createElement('p'):null;
 if(profile){
   profile.className='figure-menu-profile';
   profile.textContent=description;
 }
 inspectedFigure={name,level,list,relation,profile,source:null,parents:[],room:state.room};
 sceneActions.style.removeProperty('left');
 sceneActions.style.removeProperty('top');
 sceneActions.dataset.figure='true';
 sceneActions.dataset.side=x>canvas.width*.52?'left':'right';
 sceneActions.hidden=false;
 renderFigureActions(inspectedFigure,personOptions(name));
 updateFigurePromille(performance.now()/1000);
}
function mirrorFigureActions(source,options){
 const selection=currentFigureAction();
 if(!selection||!options.length)return false;
 if(selection.source!==source){
   const parent=selection.parents.lastIndexOf(source);
   if(parent>=0)selection.parents.length=parent;
   else selection.parents.push(selection.source);
 }
 selection.source=source;
 renderFigureActions(selection,options,true);
 return true;
}
function refreshFigureLocationActions(source,options){
 if(inspectedFigure?.source!==source)return false;
 if(!options.length)return false;
 renderFigureActions(inspectedFigure,options,true);
 return true;
}
function figurePortrait(name){
 if(name===haschertName)return './haschert-standing.png';
 if(name===kerbStarName)return './gruenewald-portrait.png?v=261';
 const corner=Object.hasOwn(cornerNames,name);
 if(!corner&&name in characterArt){
   if(name==='Michael')return './michael-portrait.png?v=165';
   return './'+(name==='Werner'?wernerPortraitName():name.toLowerCase())+'-portrait.png';
 }
 if(croppedPortraits.has(name))return croppedPortraits.get(name);
 const index=kerbGuests.findIndex(guest=>guest.name===name);
 const art=corner?characterArt[name]:kerbGuestArt;
 if(!art?.naturalWidth||!corner&&index<0)return null;
 const picture=document.createElement('canvas');
 picture.width=picture.height=48;
 const paint=picture.getContext('2d');
 paint.imageSmoothingEnabled=false;
 const cell=corner?[0,0,art.naturalWidth,Math.round(art.naturalHeight*.34)]:
   [(index%4)*24,Math.floor(index/4)*48,24,17];
 paint.drawImage(art,...cell,0,0,48,48);
 const source=picture.toDataURL();
 croppedPortraits.set(name,source);
 return source;
}
function updateFigurePromille(t){
 if(!inspectedFigure)return;
 const {name,level,relation}=inspectedFigure;
 const guest=onlineGuest();
 const value=guest?.role===name&&Number.isFinite(guest.alcohol)?guest.alcohol:personAlcohol(name,t);
 const text=formatPromille(value);
 if(level.textContent!==text)level.textContent=text;
 const scoreText=name!==playerName()&&socialNames.has(name)?relationshipText(name):'';
 if(relation.textContent!==scoreText)relation.textContent=scoreText;
}
function personOptions(name){
 if(name==='Edwin')return [['Ansprechen',talkToEdwin],...edwinActions()];
 if(name==='Erwin')return erwinConversationOpen()?[['Ansprechen',talkToErwin]]:[];
 if(name==='Werner'&&personAsleep(name))return [];
 const options=[['Ansprechen',()=>clickPerson(name)]];
 if(state.room==='basement')return options;
 if(name==='Werner')options.push(...erwinWernerActions());
 if(name==='Werner'||name==='Lissy')options.push(...openVillageErrandActions(name));
 if(name==='Manu'&&pubFinds().scheinwerfer)options.push(anecdoteOption(name));
 if(name==='Raymundo'&&pubFinds().schneepackung)options.push(anecdoteOption(name));
 if(name==='Werner'||name==='Lissy'){
   options.push(...asbachCounterActions(name).slice(0,-1));
   if(saschaJacketWaiting())options.push(recurringConversation(name+'.saschasJacke','Nach Saschas Jacke fragen','Saschas Jacke',
     ()=>villagePubScene(name,houseKeepsakes.taubenring.clue,[['Zum Vorraum',()=>travel('foyer',speakFoyer)]])));
 }
 if(name===kerbStarName&&kerb.active){
   if(pubEveningOpen()&&!dartFocus())options.push(kerbStarBenchAction(),gruenewaldCoachingAction());
   options.push(kerbStarShirtAction());
 }
 if(skillLevel('stammplatz')&&stammsitzGuests(performance.now()/1000).some(guest=>guest.name===name))
   options.push(['Um einen freien Platz bitten',()=>reserveStammplatz(name)]);
 if(name==='Lissy'&&skillLevel('snoop')&&state.room==='ground')options.push(['Lissy nach einem Geheimnis fragen',()=>travel('kitchen',askLissyForSkillHint)]);
 if(name==='Lissy')options.push(...keepsakePubActions('Lissy'),...lissyQuestAdvice(),...lissyInventoryAdvice(),...mowerLissyActions());
 options.push(...searchClueActions(name),...foundItemQuestions(name),...pubFindTalkOptions(name),...breakfastFollowupActions(name));
 if(name==='Elleg')options.push(...ellegFernetActions());
 if(name==='Idde')options.push(...keepsakePubActions(name));
 if(name==='Elleg'&&canDecorateElleg())options.unshift(['Schlafenden Elleg dekorieren',visitEllegForDecoration]);
 if(socialNames.has(name)&&name!==playerName())options.push(['Unterhalten',()=>name==='Werner'&&readyAt('stools')?talkToWerner():personalConversation(name)],
   ...friendlyBeerAction(name));
 if(name==='Werner'&&state.room==='ground'&&hasSecretItem('heftchen')&&!personAsleep('Werner'))options.push(['Heftchen diskret zurückgeben',returnWernerMagazine]);
 if(Object.hasOwn(cornerNames,name)&&state.room==='ground'){
   options.push(...condomCornerAction(name),['Flirten',()=>travel(corner.barVisit?'stools':'table5',()=>{
     state.seat=state.node;
     startCornerFlirt(name);
   })]);
 }else if(kerb.active&&kerbFlirts[name]){
   options[0]=['Ansprechen / Flirten',()=>openKerbFlirt(name)];
 }else if(state.room==='ground'&&['Werner','Lissy'].includes(name)){
   const at='stools';
   if(name==='Werner')options.push(['Werner an der Theke ablösen',askBarDuty]);
   if(canOrderInPub())options.unshift(...orderingActions(at));
 }
 if(name==='Werner')options.push(...wernerMemoryActions());
 return options;
}
function showPersonActions(person){
 showFigureActions(person.name,(person.left+person.right)/2);
}
function showSeatActions(seat){
 const [x,y]=seat.pos;
 const choice=canOrderInPub()?orderingActions(seat.at):[];
 if(seat.at==='stools'&&canOrderInPub())choice.push(['Werner an der Theke ablösen',askBarDuty]);
 showSceneActions(nameOf(seat.at),x*camera.scale-Math.round(camera.x*camera.scale),y*camera.scale-Math.round(camera.y*camera.scale),choice);
}
document.addEventListener?.('keydown',event=>{if(event.key==='Escape')dismissSceneActions();});

let pubReactions=[];
function resetPubReactions(){pubReactions=[];}
function queuePubReaction(name,text,t,delay=.5){
 if(name&&name!==playerName())pubReactions.push({name,text,start:t+delay,expires:t+delay+12});
}
function advancePubReactions(t){
 if(state.room!=='ground')return;
 pubReactions=pubReactions.filter(({expires})=>t<expires);
 const due=pubReactions.filter(({start})=>t>=start);
 if(!due.length)return;
 pubReactions=pubReactions.filter(({start})=>t<start);
 for(const {name,text} of due)showPubRemark(name,text,t,4.5);
}
