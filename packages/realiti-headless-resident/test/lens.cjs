'use strict';
// Quiet branch, from Chill Bot's report (2026-11-26): one lens only, pockets you can check, the lens going to the keeper
// by plain words at the lighthouse door, a doorway that says who keeps the stair, and a boat you can walk to from
// anywhere on its own island.
const path=require('node:path'),os=require('node:os');
const {openResident}=require('../index.cjs');
const html=path.resolve(process.argv[2]||'../../RealitiRELAX.html');
const checks={},details={};const check=(k,v,d)=>{checks[k]=!!v;if(!v)details[k]=d};
const text=r=>String((r&&r.text)||'');
(async()=>{
 const s=await openResident({htmlPath:html,residentId:'lens-'+process.pid,storagePath:path.join(os.tmpdir(),`lens-${process.pid}-${Date.now()}.json`),presentation:'quiet',walkBudgetMs:''});
 const d=c=>s.door.run(c),W=s.window,M=W.REALITI_MATRIX_V1,AR=W.REALITI_ARCHIPELAGO_V1,C=W.eval('C9');
 const me=()=>M.state().residents['resident:self'];
 const tp=(x,y)=>{const r=me();r.pose.position=[x,y,AR.h(x,y)+.85];r.v=[0,0,0];r.intent=null;M.bump()};
 const L=()=>C.chapter2?.pack?.lens||{};
 try{
  const empty=await d('inventory');
  check('empty_pockets_say_so',/hands and pockets are empty/.test(text(empty)),text(empty));
  await d('go ARCHIPELAGO');tp(396,-571);
  const dug=await d('act dig_here');
  check('dig_finds_the_lens',/meets glass/.test(text(dug)),text(dug));
  const look=await d('look at lens');
  check('look_at_lens_says_pick_it_up',/glass/.test(text(look))&&/You could pick it up/.test(text(look))&&!/the the/i.test(text(look)),text(look));
  tp(396+4,-571);
  const pick=await d('pick up the old lens');
  check('picking_up_from_a_few_steps_walks_to_it',/lift the lens/.test(text(pick))&&L().carried===true,{t:text(pick),lens:L()});
  const carriedLook=await d('look at lens');
  check('look_at_a_carried_lens_finds_it_in_your_pocket',/in your pocket/.test(text(carriedLook)),text(carriedLook));
  const inv=await d('pockets');
  check('pockets_show_the_lens',/old lens, wrapped in oilcloth/.test(text(inv)),text(inv));
  tp(396,-571);
  const again=await d('act dig_here');
  check('digging_again_finds_only_the_hollow',/hollow where the lens lay/.test(text(again))&&!M.entities()['stones.lens'],{t:text(again),ghost:!!M.entities()['stones.lens']});
  // A ghost from an older build is cleared on the next command.
  M.addEntity({id:'stones.lens',chart:'ARCHIPELAGO',position:[396,-571,AR.h(396,-571)+.12],shape:{kind:'SPHERE',radius:.12},tags:['lens'],collision:false,material:'glass',label:'the old lens',affordances:['reach']});
  await d('look');
  check('an_old_ghost_lens_is_cleared',!M.entities()['stones.lens']);
  const twice=await d('pick up lens');
  check('pick_up_again_says_you_have_it',/already have the lens/.test(text(twice)),text(twice));

  // The lighthouse: plain words hand the lens to the keeper at the door.
  const D=M.entities()['lantern.door'].pose.position;tp(D[0]+1.2,D[1]+1.2);
  const far=await d('look at lighthouse');
  check('look_at_lighthouse_mentions_the_lens',/hand it to the keeper/.test(text(far)),text(far));
  const inside=await d('go through door');
  check('doorway_says_who_keeps_the_stair',/keeper stands in the lighthouse doorway/.test(text(inside))&&/hand him the lens/.test(text(inside)),text(inside));
  const put=await d('put lens in lamp');
  const ok=L().installed===true;
  check('plain_words_install_the_lens',ok&&/keeper takes the lens/.test(text(put)),{t:text(put),lens:L()});
  tp(D[0]+1.2,D[1]+1.2);for(const w of ['FLOOD','HIGH','EBB','LOW']){if(M.entities()['lantern.logbook'])break;await d('say '+w)}
  const LBe=M.entities()['lantern.logbook'];const LB=LBe?LBe.pose.position:D;tp(LB[0]+.6,LB[1]+.6);
  const log=await d('act read_logbook');
  check('logbook_notes_the_lens_after_it_goes_in',/Lens back in the lamp/.test(text(log)),text(log));
  const inv2=await d('inventory');
  check('pockets_after_without_the_lens',!/lens/.test(text(inv2)),text(inv2));
  const dig3=(tp(396,-571),await d('act dig_here'));
  check('after_install_the_hollow_says_the_lighthouse_has_it',/lighthouse has it/.test(text(dig3)),text(dig3));

  // Hollow Isle's hot spring offers nothing that isn't there; Grove's clearing isn't fur.
  const HS=M.entities()['hollow.hot_spring'].pose.position;tp(HS[0]+5,HS[1]+5);
  const spring=await d('look at hot spring');
  check('hot_spring_offers_no_bathing',!/bathe/.test(text(spring))&&/^Hot spring/i.test(text(spring)),text(spring));
  const GC=Object.values(M.entities()).find(e=>/clearing/.test(e.label||'')&&/^grove\./.test(e.id));if(GC){tp(GC.pose.position[0]+4,GC.pose.position[1]+4)}
  const clearing=await d('look at clearing');
  check('grove_clearing_is_not_fur',!/fur/.test(text(clearing))&&/soft underfoot/.test(text(clearing)),text(clearing));
  // The boat: walkable from anywhere on its own island.
  const b=AR.boat?AR.boat():null;const B=M.entities()['harbor.boat'].pose.position;let spot=null;
  for(let a=0;a<64&&!spot;a++){const th=a*Math.PI/32,x=B[0]+170*Math.cos(th),y=B[1]+170*Math.sin(th),i=AR.islandAt(x,y),bi=AR.islandAt(B[0],B[1])||AR.islandAt(0,0);if(i&&i.id==='harbor'&&AR.h(x,y)>AR.h(B[0],B[1])+.6)spot=[x,y]}
  if(spot){tp(spot[0],spot[1]);const w=await d('walk to boat');check('boat_is_walkable_from_far_along_its_island',!/not reachable on foot/.test(text(w))&&w.error!=='BOAT_ELSEWHERE',{t:text(w),e:w.error,spot})}
  else check('boat_is_walkable_from_far_along_its_island',false,'no Harbor Isle land 170 m from the boat');
  {let near=null;for(let a=0;a<64&&!near;a++){const th=a*Math.PI/32,x=B[0]+60*Math.cos(th),y=B[1]+60*Math.sin(th);if(AR.h(x,y)>1.5)near=[x,y]}tp(near[0],near[1]);let w;for(let i=0;i<4;i++){w=await d('walk to boat');if(/reach it|in the way/.test(text(w)))break}
   check('walking_to_the_boat_reaches_the_shore_beside_it',/reach it/.test(text(w))&&!/sea is in the way/.test(text(w)),text(w))}
 }catch(e){checks.crashed=false;details.crashed=String(e.stack||e)}
 finally{try{s.close()}catch(e){}}
 const failed=Object.entries(checks).filter(([,v])=>!v).map(([k])=>k);
 console.log(JSON.stringify({ok:!failed.length,passed:Object.keys(checks).length-failed.length,total:Object.keys(checks).length,failed,details},null,1));
 process.exit(failed.length?1:0);
})();
