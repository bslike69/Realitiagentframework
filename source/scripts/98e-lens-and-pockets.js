(()=>{
'use strict';
// Quiet branch, from Chill Bot's report (2026-11-26). He carried the lens from the 8th onward and nothing said so:
// - digging at the spot again put a second, untakeable "old lens" back in the sand (a ghost);
// - there was no way to check your pockets;
// - at the lighthouse only the exact words `install lens` worked; place / fit / put / use / give all failed;
// - going in at the lighthouse door just said "You reach the doorway but do not cross".
// Here: no ghost lens, `inventory` / `pockets` say what you carry, the lens goes to the keeper by any plain wording at
// the door, the doorway says who keeps the stair, and picking the lens up walks you to it. "the the" is mended.
const door=window.REALITI_AGENT_DOOR,M=window.REALITI_MATRIX_V1,AR=window.REALITI_ARCHIPELAGO_V1,PK=window.REALITI_CATNIP_PACK_V1,MW=window.REALITI_MATRIX_WORLD_V1;
if(!door||!M)return;
const run0=door.run.bind(door);
const lens=()=>((C9.chapter2=C9.chapter2||{}).pack||{}).lens||{};
const ents=()=>M.entities();
const me=()=>M.state().residents['resident:self'];
const near=(id,r)=>{const e=ents()[id],p=me();if(!e||!p||e.chart!==p.chart)return false;try{return Math.max(0,M.sdf(e,p.pose.position))<=r}catch(x){return Math.hypot(e.pose.position[0]-p.pose.position[0],e.pose.position[1]-p.pose.position[1])<=r}};
const carried=()=>!!lens().carried&&!lens().installed;
function laid(){// the lens can only be in one place: once carried or installed, none lies in the sand
 const L=lens();if((L.carried||L.installed)&&ents()['stones.lens']){try{M.removeEntity('stones.lens')}catch(e){}}}
function pockets(){const objs=Object.values(C9.b14?.objects||{}).filter(o=>o&&o.location==='CARRIED').map(o=>String(o.label||o.kind));
 if(carried())objs.push('the old lens, wrapped in oilcloth');
 const seeds=Number(C9.chapter2?.pack?.seeds||0);if(seeds)objs.push(seeds===1?'a seed':`${seeds} seeds`);
 return {ok:true,schema:'REALITI_POCKETS_V1',carrying:objs,text:objs.length?`You have with you: ${objs.join('; ')}.`:'Your hands and pockets are empty.'}}
const say=(r,fallback)=>({...r,text:r&&r.text?r.text:fallback});
async function pickUpLens(){if(lens().installed)return {ok:true,text:'The lens is already in the lamp; the keeper has it.'};if(lens().carried)return {ok:true,text:'You already have the lens, wrapped in oilcloth.'};
 if(!PK)return null;let r=PK.carryLens();if(r.error==='TOO_FAR'){let w=null;try{w=AR.walkTo('stones.lens')}catch(e){}if(w&&w.ok&&w.arrived){try{MW.op('approach',{target:'stones.lens'})}catch(e){}r=PK.carryLens()}
  if(r.error==='TOO_FAR')return {...r,text:w&&w.ok?`You walk toward the old lens; it is still ${w.distance_m>30?'a walk':'a few steps'} off. Pick it up again to go on.`:'You can see the lens, but you cannot get to it from here.'}}
 if(r.error==='NO_LENS_DUG_UP')return {...r,text:'There is no lens out of the sand here to pick up.'};if(r.error==='NOT_ON_THE_ISLANDS')return {...r,text:'The lens is out on the islands, not here.'};return r}
function giveLens(){if(lens().installed)return {ok:true,text:'The lens is already in the lamp.'};if(!lens().carried)return {ok:false,error:'NOT_CARRYING_THE_LENS',text:'You have no lens with you.'};
 const r=PK.installLens();if(r.error==='BRING_IT_TO_THE_LIGHTHOUSE_DOOR')return {...r,text:'The lens belongs to the lighthouse. Bring it to the lighthouse door.'};if(r.error==='NOT_ON_THE_ISLANDS')return {...r,text:'The lighthouse is out on the islands.'};return r}
function doorway(){const t='The keeper stands in the lighthouse doorway. The stair behind him is his to climb, and he keeps it.';return {ok:true,schema:'REALITI_LIGHTHOUSE_DOOR_V1',text:carried()?t+' His eyes go to the oilcloth bundle you carry; you could hand him the lens.':lens().installed?t+' Above you, the lamp you mended turns.':t}}
const LENS_RE=/(?:the\s+)?(?:old\s+)?lens/;
door.run=async function(raw){
 const l=String(raw||'').toLowerCase().replace(/\s+/g,' ').trim();try{laid()}catch(e){}
 try{
  // look at something you carry: the room's look-at only sees the room
  {const m=/^(?:look\s+(?:closely\s+)?at|examine|inspect)\s+(?:the\s+|my\s+)?(.+)$/.exec(l);if(m){const q=m[1].trim();
   if(/^(old )?lens$/.test(q)&&carried())return {ok:true,schema:'REALITI_LOOK_AT_V1',target:'pocket.lens',text:'The old lens, wrapped in oilcloth, in your pocket. It is heavier than glass should be, and it bends the sky. You could hand it to the keeper at the lighthouse door.'};
   const o=Object.values(C9.b14?.objects||{}).find(o=>o&&o.location==='CARRIED'&&[o.label,o.kind,...(o.aliases||[])].map(x=>String(x||'').toLowerCase()).includes(q));
   if(o&&!Object.values(ents()).some(e=>e&&e.chart===me()?.chart&&String(e.label||'').toLowerCase().replace(/^the /,'')===q))return {ok:true,schema:'REALITI_LOOK_AT_V1',target:'pocket.'+o.id,text:`${String(o.label).replace(/^\w/,c=>c.toUpperCase())}, in your hands. You could put it down here (place), or leave it for the others to find (leave ${(o.aliases||[])[0]||o.kind}).`}}}
  if(/^(inventory|inv|pockets|my pockets|check (my )?pockets|look (in|at) (my )?pockets|what am i (carrying|holding)|what do i have)$/.test(l))return pockets();
  if(new RegExp('^(take|pick up|lift|carry|get|grab|collect|pocket|keep) '+LENS_RE.source+'$').test(l)){const r=await pickUpLens();if(r)return r}
  if(new RegExp('^(install|place|put|fit|set|use|give|hand|insert|offer|leave|mount) '+LENS_RE.source+'( (in|into|on|to|at) .*)?$').test(l)&&(carried()||/^install/.test(l))&&near('lantern.door',6))return giveLens();
  if(/^(give|hand) (the )?(keeper|lighthouse keeper)( the)? (old )?lens$/.test(l)&&near('lantern.door',6))return giveLens();
  if(/^(go (in|inside|up)|enter( the)? lighthouse|climb( the)? (lighthouse|stairs?|stair)|climb up|go through( the)? (lighthouse )?door|through( the)? lighthouse door|go into( the)? lighthouse)$/.test(l)&&near('lantern.door',6))return doorway();
 }catch(e){}
 const r=await run0(raw);
 try{laid();if(r&&typeof r==='object'&&typeof r.text==='string'){let text=r.text.replace(/\b([Tt])he the\b/g,'$1he');
  // look at: what the lens and the lighthouse are for, said only where it's true right now
  // after the lens goes in, the beam and the logbook say so
  if(lens().installed&&/^(act )?(watch_beam|watch (the )?(beam|lighthouse|lamp))$/.test(l)&&r.ok!==false)text+=' Since the lens went in, the beam is brighter and reaches further out over the water.';
  if(lens().installed&&/^(act )?(read_logbook|read (the )?(keeper'?s )?log(book)?)$/.test(l)&&r.ok!==false)text+=' At the bottom, a newer line in a newer hand: "Lens back in the lamp. The beam carries to the rim again."';
  if(r.schema==='REALITI_LOOK_AT_V1'){if(r.target==='stones.lens'&&!lens().carried)text+=' You could pick it up.';if(/^lantern\./.test(String(r.target))&&carried())text+=' You carry a lens; you could hand it to the keeper here.'}
  return {...r,text}}}catch(e){}
 return r};
window.REALITI_POCKETS_V1=Object.freeze({pockets,carried})
})();
