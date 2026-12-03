'use strict';

function newSaveId(){
 return window.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
function saveTransferMessage(text){
 const status=document.querySelector('#save-transfer-status');
 status.textContent=text;
 status.hidden=false;
}
function downloadSaveBackup(){
 const games=gameCheckpoints().map(checkpoint=>({
   checkpoint,
   ledgers:Object.fromEntries(roles.flatMap(role=>{
     const value=checkedLedger(saveJson(gameLedgerKey(checkpoint.id,role),null),role);
     return value?[[role,value]]:[];
   })),
 })).filter(game=>Object.keys(game.ledgers).length);
 if(!games.length){
   saveTransferMessage('Du hast noch keinen Spielstand.');
   return;
 }
 const backup=new Blob([JSON.stringify({format:'werner-simulator-saves',schema:1,games},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(backup);
 const link=document.createElement('a');
 link.href=url;
 link.download='Werner-Spielstaende.json';
 document.body.append(link);
 link.click();
 link.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 saveTransferMessage('Spielstände als Datei gespeichert.');
}
function validateSaveBackup(backup){
 if(backup?.format!=='werner-simulator-saves'||backup.schema!==1||!Array.isArray(backup.games)||!backup.games.length)return [];
 const games=backup.games.map(game=>{
   const checkpoint=game?.checkpoint;
   const role=checkpoint?.role;
   if(!roles.includes(role))return null;
   const ledgers=Object.fromEntries(roles.flatMap(name=>{
     const ledger=checkedLedger(game.ledgers?.[name],name);
     return ledger?[[name,ledger]]:[];
   }));
   if(!Object.hasOwn(ledgers,role))return null;
   const {room,node,seat,returnNode,minutes,late,shirtOn,streetReturn,kerb,x,y,facing,seatIndex}=checkpoint;
   const restored={role,day:ledgers[role].day};
   if(typeof checkpoint.seed==='string'&&checkpoint.seed.length<=120)restored.seed=checkpoint.seed;
   if(typeof node==='string'&&Object.hasOwn(nodes,node)&&Number.isInteger(minutes)){
     Object.assign(restored,{room:['basement','street'].includes(room)?room:'ground',node,minutes,
       seat:typeof seat==='string'?seat:null,returnNode:typeof returnNode==='string'?returnNode:null,
       late:late===true,shirtOn:shirtOn!==false,streetReturn:streetReturn===true,kerb:kerb===true,manual:checkpoint.manual===true});
     if(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=440&&y>=0&&y<=330)Object.assign(restored,{x,y,facing:facing===-1?-1:1});
     if(Number.isInteger(seatIndex)&&seatIndex>=0&&seatIndex<(seating[seat]?.length??0))restored.seatIndex=seatIndex;
   }
   return {checkpoint:restored,ledgers};
 });
 return games.every(Boolean)?games:[];
}
async function importSaveBackup(event){
 const input=event.currentTarget;
 const file=input.files[0];
 if(!file)return;
 try{
   if(file.size>2*1024*1024)throw new Error();
   const games=validateSaveBackup(JSON.parse(await file.text()));
   if(!games.length)throw new Error();
   const existing=savedRuns();
   const now=Date.now();
   const imported=games.map(({checkpoint,ledgers},i)=>{
     const id=newSaveId();
     for(const [role,ledger] of Object.entries(ledgers))saveWrite(gameLedgerKey(id,role),JSON.stringify(ledger));
     return {...checkpoint,id,updated:now-i};
   });
   saveWrite(saveIndexKey,JSON.stringify([...imported,...existing]));
   updateMenu();
   saveTransferMessage(imported.length===1?'Ein Spielstand importiert.':imported.length+' Spielstände importiert.');
 }catch{
   saveTransferMessage('Diese Datei konnte nicht als Werner-Spielstand geladen werden.');
 }finally{
   input.value='';
 }
}
document.querySelector('#save-backup').addEventListener('click',downloadSaveBackup);
document.querySelector('#save-restore').addEventListener('change',importSaveBackup);
