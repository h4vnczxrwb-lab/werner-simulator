'use strict';

const mobileTabs=[...document.querySelectorAll('#mobile-menu-tabs button')];
const mobileActionsPanel=document.querySelector('#mobile-actions');
const mobilePlacesPanel=document.querySelector('#mobile-places');
const mobileNoActions=document.querySelector('#mobile-no-actions');
const mobileNoPlaces=document.querySelector('#mobile-no-places');
const mobileSpotify=document.querySelector('#stereo-embed');
const mobileKerb=document.querySelector('#kerb-side-actions');
const mobileSetup=document.querySelector('#setup-menu');
const mobileMoves=Object.entries({
 'mobile-scene-links':['#front-entry','#after-kerb','#bladder-wc','#kerb-sick'],
 'mobile-actions':['#actions-menu'],
 'mobile-places':['#places-menu'],
 'mobile-info':['#inventory-open','#skill-tree-open','#table-talk','#promille-panel','.console > [data-ranking-mode]','#scoreboard'],
 'mobile-settings-buttons':['#game-music','#game-sound-test','#game-audio-status','#game-time-setting','#save-game-now','#save-game-status','#game-unlocked-films'],
 'mobile-game':['#stereo-embed','#stereo-track','#barbie-now','#setup-menu'],
 'mobile-kerb':['#kerb-side-actions'],
 'mobile-kerb-activities':['#kerb-puppet-panel','#kerb-guess-panel'],
}).flatMap(([target,selectors])=>selectors.map(selector=>{
 const node=document.querySelector(selector);
 const anchor=document.createComment('desktop menu position');
 node.before(anchor);
 return {node,anchor,target:document.getElementById(target)};
}));
let activeMobilePanel=null,desktopSetupOpen=mobileSetup.open;

function showMobilePanel(id){
 activeMobilePanel=id;
 if(id==='mobile-quests')renderQuestJournal();
 for(const button of mobileTabs){
   const active=button.dataset.mobilePanel===id;
   button.setAttribute('aria-expanded',String(active));
   document.getElementById(button.dataset.mobilePanel).hidden=!active;
 }
 if(id!=='mobile-actions')actionsMenu.open=false;
 if(id!=='mobile-places')placesMenu.open=false;
}
function dismissActionMenu(){
 if(compactMenus?.matches&&activeMobilePanel===mobileActionsPanel.id)showMobilePanel(null);
 else actionsMenu.open=false;
}
function updateMobileActionMenu(){
 if(!compactMenus?.matches)return;
 mobileNoActions.hidden=!actionsMenu.hidden;
 if(activeMobilePanel!==mobileActionsPanel.id)return;
 if(actionsMenu.hasAttribute('data-mirrored'))showMobilePanel(null);
 else actionsMenu.open=!actionsMenu.hidden;
}
function updateMobileLocationMenu(){
 if(!compactMenus?.matches)return;
 mobileNoPlaces.hidden=!placesMenu.hidden;
 if(activeMobilePanel===mobilePlacesPanel.id)placesMenu.open=!placesMenu.hidden;
}
function syncMobileMenus(){
 const mobile=compactMenus?.matches;
 if(mobile){
   desktopSetupOpen=mobileSetup.open;
   for(const {node,target} of mobileMoves)target.append(node);
   mobileSetup.open=true;
   mobileSpotify.open=false;
   showMobilePanel(null);
   updateMobileActionMenu();
   updateMobileLocationMenu();
 }else{
   for(const {node,anchor} of mobileMoves)anchor.after(node);
   mobileSetup.open=desktopSetupOpen;
   for(const button of mobileTabs)button.setAttribute('aria-expanded','false');
   activeMobilePanel=null;
 }
}
for(const button of mobileTabs)button.addEventListener('click',()=>{
 const id=button.dataset.mobilePanel;
 if(activeMobilePanel===id){
   showMobilePanel(null);
   return;
 }
 if(id==='mobile-actions'){
   if(actionsMenu.hidden||actionsMenu.hasAttribute('data-mirrored'))collectLocationActions();
   actionsMenu.open=!actionsMenu.hidden;
 }
 if(id==='mobile-places')placesMenu.open=!placesMenu.hidden;
 showMobilePanel(id);
});
actionsMenu.addEventListener('toggle',()=>{
 if(compactMenus?.matches&&actionsMenu.open&&!actionsMenu.hidden&&!actionsMenu.hasAttribute('data-mirrored'))showMobilePanel(mobileActionsPanel.id);
});
placesMenu.addEventListener('toggle',()=>{
 if(!compactMenus?.matches)return;
 if(placesMenu.open&&!placesMenu.hidden)showMobilePanel(mobilePlacesPanel.id);
 else if(activeMobilePanel===mobilePlacesPanel.id&&!placesMenu.hidden)showMobilePanel(null);
});
new MutationObserver(()=>{
 if(compactMenus?.matches&&activeMobilePanel==='mobile-kerb'&&mobileKerb.hidden)showMobilePanel(null);
}).observe(mobileKerb,{attributes:true,attributeFilter:['hidden']});
compactMenus?.addEventListener?.('change',syncMobileMenus);
syncMobileMenus();
