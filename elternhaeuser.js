'use strict';

const timHomeBell=document.querySelector('#tim-home-bell');
const leoOnBalcony=document.querySelector('#leo-on-balcony');
const homeParents={Tim:'Leo',Idde:'Petra',Toady:'Gerd',Holger:'Seppel'};
const homeReplies=[
 'Hast du so viel getrunken, dass du deinen Schlüssel nicht benutzen kannst?',
 'Wie oft hab ich dir gesagt, du sollst deinen Schlüssel mitnehmen?',
 'Ei, guck erst mal in die andere Hosentasche!',
 'Jetzt klingel net das ganze Haus wach. Probier deinen Schlüssel noch mal.',
];
const lastHomeReply=new Map();
let timHomeTimeout=null;

function showOwnHomeReply(owner,action='',next=null){
 if(playerName()!==owner)return false;
 const previous=lastHomeReply.get(owner);
 const index=previous===undefined?(ledger.alcohol>=80?0:1):(previous+1)%homeReplies.length;
 lastHomeReply.set(owner,index);
 setVillageScene(homeParents[owner],homeReplies[index],action,next);
 return true;
}
function resetTimsHome(){
 clearTimeout(timHomeTimeout);
 timHomeTimeout=null;
 timHomeBell.hidden=true;
 leoOnBalcony.hidden=true;
}
function waitAtTimsHome(delay,next){
 clearTimeout(timHomeTimeout);
 timHomeTimeout=setTimeout(()=>{
   timHomeTimeout=null;
   if(villageDialog.open)next();
 },delay);
}
function visitTimsHome(){
 setVillageScene(playerName(),playerName()==='Tim'?'Daheim.':'Ob der Tim daheim ist?','Klingeln',ringAtTimsHome);
}
function ringAtTimsHome(){
 leoOnBalcony.hidden=true;
 playDoorbell();
 setVillageScene('','Ding Dong!');
 waitAtTimsHome(1500,()=>{
   if(showOwnHomeReply('Tim','Noch mal klingeln',ringAtTimsHome))return;
   leoOnBalcony.src='./leo-balkon.webp';
   leoOnBalcony.hidden=false;
   setVillageScene('Leo','Was gidds???','Nach Tim fragen',askLeoForTim);
 });
}
function askLeoForTim(){
 setVillageScene(playerName(),'Ist der Tim da?');
 waitAtTimsHome(1750,()=>setVillageScene('Leo','Der meld sich nid bei mir ab. Gugg ma beim Werner oder in de Gralle.'));
}
timHomeBell.addEventListener('click',()=>villageAction.click());
