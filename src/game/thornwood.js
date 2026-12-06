/* ===== 가시숲 (thorn wood): a dense forest of thorn trees, cut by a web of trails, rotten cabins and clearings =====
   The forest is real trees, not a wall texture: every non-trail cell is TT.WALL (the forest floor), and a list of tree
   sprites (T.forest) is planted on those cells, low understory along the trails and tall trees behind them, exactly the way
   the 산채 2층 pines stand along its paths: the first two rows of forest beside a trail are tree tiles (movement blocked, sight
   passes between them) and each carries exactly one sprite; deeper forest is dense wall that stops the view. The look changes by zone (thorn / rot / fungus / web / blood): thornZoneAt.
   The way on is a long switchback of five bands joined at alternating ends, with a stream and plank bridges across it.
   Between the bands runs a tangle of narrow trails: connectors (most plugged by thorn bushes, green ones cut down with a few
   blows, red ones stab whoever comes near), side trails to clearings and cabins, loops, and cabins with a rear door and a back
   path. Floors 2 and 3 use the same generator for now. */
const THORN_W=121,THORN_H=129,THORN_SIZE=Object.freeze([THORN_W,THORN_H]);
// floor 3 is a tall narrow band, smaller than floor 1: spider country below the split, burrows above it, the great chamber at the very top
const THORN3_SPLIT=72,THORN3_HALF=23;
// every rebuilt stretch of the endless floor is worth this fraction of the one before it (creatures' xp and drops, and what lies on the ground)
const THORN_YIELD_DECAY=.93;
const THORN_ROSTER=Object.freeze([['쐐기벌레',6],['벌레덤불',3],['독가스 덩굴',3],['독꽃',2],['독거미',3],['모기',2]]);
// who is common where: every theme has its own few kinds that fill most of its ground, and the others only turn up now and then
const THORN_FOES1=Object.freeze({
 0:{'쐐기벌레':5,'벌레덤불':4,'독꽃':3,'독거미':2,'모기':1},
 1:{'독가스 덩굴':5,'모기':4,'독꽃':2,'쐐기벌레':2,'벌레덤불':1},
 4:{'모기':5,'독거미':3,'쐐기벌레':3,'벌레덤불':2,'독가스 덩굴':1}});
const THORN_FOES2=Object.freeze({
 0:{'쐐기벌레':5,'벌레덤불':4,'철갑충':3,'독거미':3,'푸른가시뱀':3,'독꽃':3,'말벌나무':1,'매미 허물':.5},
 1:{'알벌레':5,'병갑충':4,'모기':4,'독가스 덩굴':4,'독개미굴':3,'검은 뱀':3,'개미굴':2,'벌레덤불':1},
 2:{'환각 포자초':5,'실명 안개초':4,'독가스 덩굴':4,'독꽃':4,'알벌레':3,'독개미굴':2,'말벌나무':1},
 3:{'독거미':5,'거대 거미':4,'분홍거미':3,'가루나방':4,'매미 허물':1.5,'말벌나무':2,'알벌레':1},
 4:{'모기':5,'불개미굴':4,'병갑충':3,'철갑충':3,'검은 뱀':3,'쐐기벌레':2,'매미 허물':1,'말벌나무':2}});
const thornPickFoe=(table,r)=>{const e=Object.entries(table),tot=e.reduce((a,[,w])=>a+w,0);let x=r*tot;for(const[n,w]of e){if((x-=w)<0)return n}return e[e.length-1][0]};
// floor 3: spider country in the lower stretch, ants and centipedes in the burrow above; the earth-fist beasts are rare
const THORN_ROSTER3_SPIDER=Object.freeze([['독거미',4],['거대 거미',3],['분홍거미',3],['어미거미',1],['가루나방',3],['독꽃',2],['모기',3],['철갑충',2]]);
const THORN_ROSTER3_EARTH=Object.freeze([['개미굴',4],['독개미굴',3],['불개미굴',3],['지네',11],['병갑충',3],['철갑충',2],['푸른가시뱀',2]]);
const THORN_ROSTER3=Object.freeze([...THORN_ROSTER3_SPIDER,...THORN_ROSTER3_EARTH]);
// 0 thorn, 1 rot, 2 fungus, 3 web, 4 blood: big soft regions; the start is always the thorn zone
function thornZoneAt(x,y,T){
 if(T.level===3){const edge=THORN3_SPLIT+Math.round((thornNoise(x,y,9,T.zoneSeed)-.5)*7);return y<edge?5:3} // the upper stretch is the burrow, the lower one is spider country
 if(T.zoneMap)return T.zoneMap.charCodeAt(y*THORN_W+x)-48;
 if(T.down&&Math.hypot(x-T.down.x,y-T.down.y)<20)return 4;
 if(T.up&&Math.hypot(x-T.up.x,y-T.up.y)<26)return 0;
 const a=thornNoise(x,y,40,T.zoneSeed),b=thornNoise(x,y,54,T.zoneSeed+11);
 if(T.threeZones)return a<.38?1:a>.64?4:0;
 if(a<.30)return 1;if(a<.45&&b>.5)return 3;if(a>.76)return 4;if(b<.32)return 2;return 0;
}
// ---- floor 2: an endless-looking forest. Far from the middle the world is silently rebuilt around the player: the patch of forest in view
//      is copied to the centre of a freshly generated map, so nothing visible changes while everything beyond it does.
const THORN_ZONE_OF_THEME={blood:4,fungus:2,web:3,thorn:0,rot:1},THORN_THEME_OF_ZONE={4:'blood',2:'fungus',3:'web',0:'thorn',1:'rot'};
const isHallSurf=sf=>sf==='rotPlank'||sf==='rotWall'||sf==='hallFloor'||sf==='hallWall'||sf==='thornPave'||sf==='thornSpike'||sf==='hallSpike'||sf==='hallInlay'||sf==='earthWall'||String(sf).startsWith('bigSpike');
// ---- the field (floor 2): a procedural world sampled at (x,y)+offset, after the Abyss of Dungeon Crawl: a Voronoi net of cells whose borders are the
//      trails (so every trail joins another and nothing is sealed), each cell its own kind of ground, and rivers that run along the edges of a larger net.
function thornHash(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177))>>>0;h=Math.imul(h^(h>>>13),1103515245)>>>0;return(h^(h>>>16))>>>0}
function thornWorley(x,y,seed,scale){
 const gx=x/scale,gy=y/scale,ix=Math.floor(gx),iy=Math.floor(gy);let f1=1e9,f2=1e9,id1=0,id2=0,p1=null,p2=null;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const cx=ix+dx,cy=iy+dy,h1=thornHash(cx,cy,seed),h2=thornHash(cx,cy,seed+7),px=cx+.12+.76*(h1%1000)/1000,py=cy+.12+.76*(h2%1000)/1000,d=Math.hypot(px-gx,py-gy)*scale;
  if(d<f1){f2=f1;id2=id1;p2=p1;f1=d;id1=thornHash(cx,cy,seed+1);p1=[px,py]}else if(d<f2){f2=d;id2=thornHash(cx,cy,seed+1);p2=[px,py]}}
 // the true distance to the border between the two nearest sites (the difference f2-f1 alone widens the band far from the sites)
 const sep=p1&&p2?Math.hypot(p1[0]-p2[0],p1[1]-p2[1])*scale:1,edge=(f2*f2-f1*f1)/(2*Math.max(1,sep));
 return{f1,f2,id:id1,id2,edge}}
// 0 forest, 1 trail, 2 open ground, 3 water, 4 plank bridge; c: on the middle of a trail
function thornFieldAt(wx,wy,seed){
 const A=thornWorley(wx,wy,seed,28),e=A.edge*2,ek=thornHash(Math.min(A.id,A.id2),Math.max(A.id,A.id2),seed+3),open=ek%5!==0,tw=3+(ek%4)*.4,ct=thornHash(A.id,0,seed+5)%100;
 let kind=0,c=false;
 let pave=false;
 if(open&&e<tw){kind=1;c=e<tw*.5;pave=c&&thornNoise(wx,wy,15,seed+41)>.52}
 else if(ct>=58&&ct<66)kind=thornNoise(wx,wy,6,seed+9)>.46?0:2                                                  // a glade ringed and cut by groves
 else if(ct>=66&&ct<82)kind=thornNoise(wx,wy,5,seed+11)>.44?0:2                                                  // a thicket: blobs of forest with narrow passages between
 else if(ct>=82&&ct<90)kind=A.f1<6+thornHash(A.id,1,seed)%4?3:0                                                  // a pond at the heart of the cell
 else if(ct>=90&&ct<95){const dx=Math.abs(((wx%5)+5)%5-2),dy=Math.abs(((wy%5)+5)%5-2);kind=dx+dy<=1?0:2}           // a field of standing pillars
 else if(ct>=95)kind=thornNoise(wx,wy,4.5,seed+13)>.5?0:2                                                         // overgrown wastes
 const xr=wx+(thornNoise(wx,wy,11,seed+21)-.5)*18,yr=wy+(thornNoise(wx+50,wy,11,seed+22)-.5)*18,B=thornWorley(xr,yr,seed+31,64);
 if(B.f2-B.f1<3.2&&thornHash(Math.min(B.id,B.id2),Math.max(B.id,B.id2),seed+33)%4===0)kind=kind===1?4:3;
 return{k:kind,c,pv:pave&&kind===1}}
function thornVaultTransform(rows,rot,mir){let g=rows.map(r=>[...r]);if(mir)g=g.map(r=>r.reverse());for(let i=0;i<rot;i++){const h=g.length,w=g[0].length;g=Array.from({length:w},(_,x)=>Array.from({length:h},(_,y)=>g[h-1-y][x]))}return g}
// what the great halls hold depends on the way travelled and on whether the player still has a mark at all
function thornRewardKey(){const p=state.player;return thornRun().dir+':'+([...(p.inventory||[]),p.relic].some(i=>i?.thornTheme105)?1:0)}
function thornRun(){const w=state.branchWorld105||(state.branchWorld105={version:1,pages:{}});return w.thornRun||(w.thornRun={n:0,bigs:0,miss:0,gen:0,dir:'down',theme:'',seed:0})}
function thornKey(key,dx,dy){const[x,y]=key.split(',').map(Number);return(x+dx)+','+(y+dy)}
function thornShiftObj(o,dx,dy,keys){const r={...o};for(const f of keys)if(Number.isFinite(r[f]))r[f]+=f[0]==='y'||f==='cy'?dy:dx;return r}
function thornCapturePatch(){
 const T=state.branchTerrain105.thorn105,ter=state.branchTerrain105,m=state.map,p=state.player;
 let x0=Math.max(3,p.x-14),y0=Math.max(3,p.y-14),x1=Math.min(THORN_W-4,p.x+14),y1=Math.min(THORN_H-4,p.y+14);
 const boxes=[...T.cabins.map(c=>({x:c.x,y:c.y,w:c.w,h:c.h})),...T.bigs.map(c=>({x:c.x,y:c.y,w:c.w,h:c.h})),...T.halls.map(h=>({x:h.x-h.r-1,y:h.y-h.r-1,w:2*h.r+3,h:2*h.r+3})),...T.rafts.map(r=>({x:r.x-3,y:r.min-2,w:7,h:r.max-r.min+5})),...T.spirals.map(s=>({x:s.path.reduce((a,q)=>Math.min(a,q.x),999)-1,y:s.path.reduce((a,q)=>Math.min(a,q.y),999)-1,w:13,h:13}))];
 for(let pass=0;pass<3;pass++)for(const b of boxes)if(b.x<=x1&&b.x+b.w-1>=x0&&b.y<=y1&&b.y+b.h-1>=y0){x0=Math.max(3,Math.min(x0,b.x));y0=Math.max(3,Math.min(y0,b.y));x1=Math.min(THORN_W-4,Math.max(x1,b.x+b.w-1));y1=Math.min(THORN_H-4,Math.max(y1,b.y+b.h-1))}
 x0=Math.max(x0,p.x-30);x1=Math.min(x1,p.x+30);y0=Math.max(y0,p.y-30);y1=Math.min(y1,p.y+30);
 const inb=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1,cells=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const key=x+','+y;cells.push({x,y,t:m[y][x],s:ter.surfaces[key],z:thornZoneAt(x,y,T),p:T.props[key]||null,cd:T.cauldrons?.[key]||null,ul:state.terrainReactions105?.unlit?.[key]?1:0,b:T.bushes[key]||null,br:T.bridges[key]?1:0,d:T.deco[key]||null})}
 const rec=(list,test)=>list.filter(test).map(r=>structuredClone(r));
 const inRec=r=>inb(r.x,r.y)||inb(r.cx??r.x,r.cy??r.y);
 const seen=[];for(const key of state.seen){const[x,y]=key.split(',').map(Number);if(inb(x,y))seen.push(key)}
 return{ox:T.ox,oy:T.oy,box:{x0,y0,x1,y1},shift:{dx:(THORN_W>>1)-p.x,dy:(THORN_H>>1)-p.y},cells,
  cabins:rec(T.cabins,inRec),clearings:rec(T.clearings,inRec),halls:rec(T.halls,inRec),spirals:rec(T.spirals,s=>inb(s.x,s.y)),rafts:rec(T.rafts,r=>inb(r.x,r.min)),bigs:rec(T.bigs,inRec),backPaths:rec(T.backPaths,inRec),plugs:rec(T.plugs,inRec),
  lights:T.lights.filter(l=>inb(l.x,l.y)).map(l=>({...l})),forest:T.forest.filter(t=>inb(Math.floor(t.x),Math.floor(t.y-.5))).map(t=>({...t})),
  rafts2:state.rafts.filter(r=>inb(r.x,r.min)).map(r=>({...r})),portals:state.branchPortals105.filter(q=>inb(q.x,q.y)).map(q=>({...q})),rooms:state.rooms.filter(r=>inb(r.cx,r.cy)).map(r=>({...r})),
  monsters:state.monsters.filter(mon=>mon.hp>0&&inb(mon.x,mon.y)),items:state.items.filter(it=>inb(it.x,it.y)),seen};
}
function thornRestorePatch(patch){
 const{dx,dy}=patch.shift;for(const mon of patch.monsters){mon.x+=dx;mon.y+=dy;if(Number.isFinite(mon.homeX))mon.homeX+=dx;if(Number.isFinite(mon.homeY))mon.homeY+=dy;OccupancyService.addMonster(mon)}
 for(const it of patch.items){it.x+=dx;it.y+=dy;if(it.thornRewardFor105&&it.thornRewardKey105!==thornRewardKey())continue;state.items.push(it)}
 for(const key of patch.seen)state.seen.add(thornKey(key,dx,dy));
}
function thornRecenter(force=false){
 const b=state?.branchContext105;if(!b||b.id!=='thorn'||b.level!==2||state.dead||state.victory||state.generationInProgress57)return false;
 const T=state.branchTerrain105?.thorn105,p=state.player;if(!T)return false;
 const far=Math.max(Math.abs(p.x-(THORN_W>>1)),Math.abs(p.y-(THORN_H>>1)))>=34;
 const keyChanged=(!!T.rewardKey&&T.rewardKey!==thornRewardKey())||(!!T.markTheme&&!!p.relic?.thornTheme105&&T.markTheme!==p.relic.thornTheme105); // a mark lost, or re-coloured by a vial, calls for a forest built round the new colour
 if(!force&&((!far&&!keyChanged)||state.floorTurn-(T.lastRecenter||-99)<12))return false;
 const patch=thornCapturePatch(),transaction=captureGenerationSnapshot();
 try{globalThis.__THORN_PATCH105__=patch;buildBranch('thorn',2);thornRestorePatch(patch);
  state.branchTerrain105.thorn105.lastRecenter=state.floorTurn;
  resetVisualState();VisibilityService.compute();BRANCH_TILE_CACHE.clear();updateAll();
 }catch(e){restoreGenerationSnapshot(transaction);console.error('thorn recenter rollback',e);T.lastRecenter=state.floorTurn;return false}
 finally{globalThis.__THORN_PATCH105__=null}
 return true;
}
// ---- thorn bushes: cutting one costs blood; a red one also stabs whoever stands beside it
function thornBushCut(x,y,act,cost=1){
 const T=state.branchTerrain105.thorn105,key=k(x,y),kind=T.bushes[key]||'green',hits=T.bushHits||(T.bushHits={}),need=kind==='red'?3:2,dmg=kind==='red'?5:3;
 hits[key]=(hits[key]||0)+1;alertNearby(x,y,7);burst(x,y,kind==='red'?'#d0304a':'#8ab36b',10,.7);
 const d=damageEntity(state.player,dmg);if(d>0)floatText(state.player.x,state.player.y,'-'+d,'#d86a7a',13);applyHostileStatus('bleed',kind==='red'?4:3,1,{});
 if(hits[key]>=need){setTerrainTile58(state.map,x,y,TT.FLOOR);delete T.bushes[key];delete hits[key];addLog(`${kind==='red'?'붉은 ':''}가시덤불을 베어 통로를 냈다. 가시에 긁혀 피가 흐른다.`)}
 else addLog(`가시덤불을 쳤다. 가시가 손을 긁었다. (${hits[key]}/${need})`);
 if(state.player.hp<=0)die('가시덤불');
 commitPlayerAction57(act,cost);return true}
function thornSpikeHazard(){
 if(state?.branchContext105?.id!=='thorn'||state.dead)return;const ter=state.branchTerrain105;if(!ter?.thorn105)return;
 const up=(x,y)=>{const sf=ter.surfaces[k(x,y)];if(sf==='thornSpike'||sf==='hallSpike')return thornSpikePhase(x,y)===2;const o=thornBigSpikeOrigin(x,y);return !!o&&thornSpikePhase(o.x,o.y)===2},big=(x,y)=>!!thornBigSpikeOrigin(x,y),p=state.player;
 // the same blow for everyone standing on a raised plate: damage and bleeding alike
 const hit=e=>{const b=big(e.x,e.y),d=damageEntity(e,b?9:4);if(d>0)floatText(e.x,e.y,'-'+d,'#d86a7a',e===p?13:11);if(e.hp>0){if(e===p)applyHostileStatus('bleed',b?4:2,1,{});else applyCombatStatus(e,'bleed',b?4:2,1,{})}return b};
 if(up(p.x,p.y)){const b=hit(p);impact(p.x,p.y,(THORN_SPIKE_COL[thornZoneAt(p.x,p.y,ter.thorn105)]||THORN_SPIKE_COL[0])[0],6);addLog(b?'바닥에서 커다란 가시가 솟아 몸을 깊이 꿰뚫었다.':'바닥에서 가시가 솟아 몸을 꿰뚫었다.');if(p.hp<=0)die('가시 함정')}
 for(const m of state.monsters.slice()){if(m.hp<=0||m.flying||m.combatFixture54||!up(m.x,m.y))continue;hit(m);if(m.hp<=0)killMonster(m)}}
function thornBushHazard(){
 if(state?.branchContext105?.id!=='thorn'||state.dead)return;const T=state.branchTerrain105.thorn105,p=state.player;if(!T)return;
 for(const[dx,dy]of DIRS8){const x=p.x+dx,y=p.y+dy;if(T.bushes[k(x,y)]!=='red'||state.map[y]?.[x]!==TT.HEDGE)continue;
  const d=damageEntity(p,3);if(d>0)floatText(p.x,p.y,'-'+d,'#d0304a',13);applyHostileStatus('bleed',3,1,{});impact(x,y,'#d0304a',5);addLog('붉은 가시덤불이 곁을 지나는 몸을 찔렀다.');if(p.hp<=0)die('붉은 가시덤불');return}}
function thornRosterDefs(){
 const lv=state.branchContext105?.level||1,names=lv===1?THORN_ROSTER.map(r=>r[0]):lv===3?THORN_ROSTER3.map(r=>r[0]):['쐐기벌레','모기','알벌레','철갑충','병갑충','매미 허물','독거미','거대 거미','분홍거미','검은 뱀','푸른가시뱀','가루나방','독꽃'];
 return names.map(n=>MONSTERS.find(d=>d.name===n)).filter(Boolean)}

// ---- the cauldrons of the forest: a real hearth-pot (lit, or put out until fire is brought back), brewed once from the remains of the forest's own creatures
const THORN_REMAIN_OF=Object.freeze({'쐐기벌레':'쐐기 허물','벌레덤불':'쐐기 허물','알벌레':'쐐기 허물','독가스 덩굴':'포자 줄기','환각 포자초':'포자 줄기','실명 안개초':'포자 줄기','가루나방':'나방 가루','모기':'말벌 침','말벌':'말벌 침','전기말벌':'말벌 침','개미':'개미 턱','독개미':'개미 턱','불개미':'개미 턱','병갑충':'개미 턱','철갑충':'개미 턱','푸른가시뱀':'허물 조각','매미 허물':'허물 조각','큰사마귀':'허물 조각'});
const THORN_BREW_LIMIT=4,THORN_BREW_MAX=6,THORN_REMAIN_CAP=5,THORN_REMAIN_BASE=.26,THORN_REMAIN_DECAY=.62;
// what each remain pulls toward when brewed: its own kinds of vial are common, the three marks' vials (blood, fungus, web) are very rare
const THORN_REMAIN_BREW=Object.freeze({
 '쐐기 허물':{thorn:10,rot:3,shell:2,honey:1,mud:4.88,glow:1.3,blood:.06,fungus:.06,web:.06},
 '포자 줄기':{rot:8,thorn:3,honey:1.5,mud:6.5,glow:1.3,fungus:.15,blood:.05,web:.05},
 // the one remain that draws out the marks' own vials
 '나방 가루':{shell:4,honey:3,thorn:1,glow:2.6,mud:2.6,blood:3,fungus:3,web:3},
 '말벌 침':{honey:10,thorn:3,shell:2,glow:4.88,mud:1.95,blood:.15,fungus:.05,web:.05},
 '개미 턱':{rot:6,shell:5,thorn:3,mud:9.75,glow:1.62,fungus:.08,blood:.05,web:.05},
 '허물 조각':{shell:10,rot:2,honey:2,glow:6.5,mud:2.6,web:.12,blood:.05,fungus:.05}});
// a thorn mark worn as the relic takes its wearer's death once, whatever the death: the mark crumbles, the harmful states are washed
// off and the wearer gets up again at half health where they fell (out of water or the void the way the wards do it, off lava or
// mercury onto the nearest firm ground). The forest takes its price: two pieces of the gear being worn (as many as can still take
// a curse) are cursed on the spot. A duel is settled between two players, and the debug arena is a test bench: neither is spared.
function thornMarkRevive(by){
 const p=state?.player,mark=p?.relic;if(!mark?.thornTheme105||state.dead||state.duel||state.debugBattle57)return false;
 p.relic=null;cleanseStatuses(state.status);p.hp=Math.max(p.hp,Math.ceil(p.maxHp*.5));
 const worn=[...GEAR_SLOT_TYPES].map(slot=>p[slot]).filter(canReceiveHostileCurse991),cursed=[];
 while(cursed.length<2&&worn.length){const it=worn.splice(Math.floor(globalThis.__MANRU_RANDOM57__()*worn.length),1)[0];prepareGearCurse(it,{hostile:true,actor:p});if(it.curse991)cursed.push(it.name)}
 const hz=hazardTile(state.map[p.y]?.[p.x]);
 if(hz==='water')wardPulse('drown',10);else if(hz==='void')wardPulse('void',10);
 else if(hz)for(let r=1,land=null;r<=12&&!land;r++)for(let dy=-r;dy<=r&&!land;dy++)for(let dx=-r;dx<=r&&!land;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r||!safeLandFor1005(p,p.x+dx,p.y+dy))continue;land={x:p.x+dx,y:p.y+dy};resolvePlayerLanding57(land.x,land.y,{cause:'thorn-mark',hazard:false,resetVisual:true,forced:true})}
 FX.flashUntil=performance.now()+620;FX.flashColor='#a58ad8';FX.shakeUntil=performance.now()+200;FX.shakePower=3;
 burst(p.x,p.y,'#a58ad8',32,1.4);floatText(p.x,p.y,'되살아남','#e6d8ff',14);toast(`${mark.name}이 바스러졌다 · 부활`);
 addLog(`${by}(으)로 쓰러지는 순간 ${mark.name}이 바스러지며 죽음을 대신 받아냈다. 체력 절반으로 다시 일어섰다.`);if(cursed.length)addLog(`숲이 값을 받아 갔다. ${cursed.join('·')}에 저주가 스며들었다.`);updateAll();return true}
// the thorn cloak: now and then, when its wearer is struck, great thorns stand up across the 3x3 round them and stab everything there but the wearer
function thornCloakHit(source){
 const p=state.player,rule=p.cloak?.thornCloak105;if(!rule||state.thornCloakTurn105===state.turn)return;
 if(globalThis.__MANRU_RANDOM57__()>=rule.chance)return;state.thornCloakTurn105=state.turn;
 (FX.thornBursts||(FX.thornBursts=[])).push({x:p.x,y:p.y,start:performance.now()});FX.shakePower=Math.max(FX.shakePower||0,4);FX.shakeUntil=performance.now()+180;
 burst(p.x,p.y,'#a58ad8',22,1.1);floatText(p.x,p.y,'가시!','#e6d8ff',12);addLog('망토의 가시가 한꺼번에 솟아올랐다.');
 const cells=new Set();for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)cells.add(k(p.x+dx,p.y+dy));
 for(const m of state.monsters.slice()){if(m.hp<=0||!entityFootprintCells57(m).some(c=>cells.has(k(c.x,c.y))))continue;
  const d=damageEntity(m,rule.damage,p,'earth');if(d>0)floatText(m.x,m.y,'-'+d,'#d8c8ff',12);if(m.hp>0)applyCombatStatus(m,'bleed',rule.bleed,1,{source:p});else killMonster(m)}}
// the great mantis leaves a few foods, wood-spirit talismans and its thorned husk-cloak
function thornBossDrop(mon){
 if(mon.name!=='큰사마귀'||state.branchContext105?.id!=='thorn'||mon.combatFixture54||state.debugBattle57)return;
 const spot={x:mon.x,y:mon.y},give=(name,count)=>{const proto=itemPrototype(name);if(proto)PlacementService.placeItem({...clone(proto),count},spot,{requireReachable:false,preferEmpty:false})};
 give('주먹밥',2);give('말린 육포',2);give('식어버린 국밥',1);give('엽전 엿',2);give('막걸리',2);
 {const talisman=globalThis.__MANRU_TALISMAN74_ACTIONS__?.fusionItem?.('f_grass_upgrade');if(talisman)PlacementService.placeItem({...clone(talisman),count:2,identified:true},spot,{requireReachable:false,preferEmpty:false})}
 {const scythe=globalThis.__MANRU_LEGEND47__.defs().find(d=>d.id==='mantis_scythe');if(scythe){const it={...clone(scythe),type:'weapon',count:1};globalThis.__MANRU_ITEM_IDENTITY991__?.markGear?.(it);PlacementService.placeItem(it,spot,{requireReachable:false,preferEmpty:false})}}
 const cloak=CLOAKS.find(c=>c.name==='가시망토');if(cloak){const it={...clone(cloak),count:1,identified:true};globalThis.__MANRU_ITEM_IDENTITY991__?.markGear?.(it);PlacementService.placeItem(it,spot,{requireReachable:false,preferEmpty:false})}
 addLog('큰사마귀가 쓰러지며 낫과 가시 돋친 외피, 먹을 것을 남겼다.')}
function thornCauldronAt(x,y){const T=state?.branchContext105?.id==='thorn'?state.branchTerrain105?.thorn105:null;return T?.cauldrons?.[k(x,y)]||null}
// each remain that has already come out makes the next of its kind less likely, and no more than a few of a kind come out in a whole run
function thornRemainDrop(mon){
 const name=THORN_REMAIN_OF[mon.name];if(!name||mon.combatFixture54||state.branchContext105?.id!=='thorn')return;
 const got=thornRun().remains||(thornRun().remains={}),have=got[name]||0;if(have>=THORN_REMAIN_CAP)return;
 const boss=mon.name==='큰사마귀';if(!boss&&globalThis.__MANRU_RANDOM57__()>=THORN_REMAIN_BASE*Math.pow(THORN_REMAIN_DECAY,have))return;
 const proto=itemPrototype(name);if(!proto)return;const n=boss?Math.min(2,THORN_REMAIN_CAP-have):1;got[name]=have+n;
 PlacementService.placeItem({...clone(proto),count:n},{x:mon.x,y:mon.y},{requireReachable:false});floatText(mon.x,mon.y,name,'#d8c89a',9)}
// what the pot gives: most of what comes out is a vial of the forest, the rest an ordinary one
const THORN_POTION_OF=Object.freeze({blood:'thorn_blood',fungus:'thorn_fungus',web:'thorn_web',thorn:'thorn_thorn',rot:'thorn_rot',honey:'thorn_honey',shell:'thorn_shell',glow:'thorn_glow',mud:'thorn_mud'});
// more of one remain pulls harder: each kind weighs by the square of how many went in, the three marks' vials grow with the whole
// pot (x the number of remains), and a fuller pot gives a forest vial more often (72% with two remains, up to 92%)
const THORN_MARK_VIALS=Object.freeze(['blood','fungus','web']);
function thornBrew(sel){
 const weights={};let total=0;
 for(const v of sel){const n=Math.max(1,v.n|0);total+=n;const d=THORN_REMAIN_BREW[v.item.name];if(d)for(const[t,w]of Object.entries(d))weights[t]=(weights[t]||0)+w*n*n}
 for(const t of THORN_MARK_VIALS)if(weights[t])weights[t]*=Math.max(1,total);
 for(const t of ['glow','mud'])if(weights[t])weights[t]*=Math.max(1,total/2); // the rare vials thicken as more remains go in, so a fuller pot really is likelier to give them
 const themes=Object.keys(weights),rnd=globalThis.__MANRU_RANDOM57__;let potion=null;
 if(themes.length&&rnd()<Math.min(.92,.72+.05*Math.max(0,total-2))){let r=rnd()*themes.reduce((a,t)=>a+weights[t],0);let pick=themes[0];for(const t of themes){if((r-=weights[t])<0){pick=t;break}}potion=THORN_POTION_OF[pick]}
 else{const pool=['heal_small','heal_small','heal_medium','cleanse','focus','makgeolli','smoke'];potion=pool[Math.floor(rnd()*pool.length)]}
 const def=(window.MANRU_POTIONS||[]).find(q=>q.potionKind===potion)||(window.MANRU_POTIONS||[]).find(q=>q.potionKind==='heal_small');
 return{...clone(def),count:1}}
// what each forest vial does when thrown: damage, its element, and the sickness it leaves
const THORN_POTION_FX=Object.freeze({
 blood:{col:'#a8283a',dmg:12,el:'fire',st:[['bleed',8]],say:'출혈'},
 fungus:{col:'#3fb8a0',dmg:8,el:'grass',st:[['poison',10]],say:'중독'},
 web:{col:'#c8c4d8',dmg:6,el:'earth',st:[['weaken',6],['stun',2]],say:'약화와 경직'},
 thorn:{col:'#8d63c8',dmg:10,el:'earth',st:[['bleed',6],['weaken',4]],say:'출혈과 약화'},
 rot:{col:'#8a8a3a',dmg:6,el:'grass',st:[['illness',8]],say:'중병'},
 honey:{col:'#e0a838',dmg:4,el:'fire',st:[['blind',8]],say:'실명'},
 shell:{col:'#cbb98f',dmg:8,el:'earth',st:[['skillSeal',8]],say:'기봉인'},
 mud:{col:'#9a6a3a'},glow:{col:'#f2e08a'}});
// the mud vial: four earthen walls rise round the spot where it lands, and two turns on each one crumbles and hurts everything around it
function thornMudThrow(item,tx,ty){
 const p=state.player,cells=[[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>({x:tx+dx,y:ty+dy})).filter(c=>palaceRootFloor(c.x,c.y));
 identifyItem(item,'사용 효과 관찰');
 if(!cells.length){addLog('진흙이 땅에 흩어졌지만 벽이 설 자리가 없었다.');return}
 addField('rootWall',tx,ty,2,cells,{rootWall105:{id:'player',faction:entityFaction(p),credit:'player',element:'earth',damage:14,stunTurns:2}});
 burst(tx,ty,'#9a6a3a',16,.8);impact(tx,ty,'#6e4726',3);addLog(`${item.name}: 떨어진 자리 둘레 네 칸에 흙벽이 솟을 채비를 한다.`)}
// the glow vial: it goes off at once, all round the drinker, in holy light; the drinker pays with five turns of blindness and a great noise
const THORN_GLOW={damage:60,reach:8,stun:5,noise:24,color:'#fff1a8',rgb:'255,240,170'};
function thornGlowDrink(item){
 const p=state.player,r=THORN_GLOW,rays=flashBombRays(p,r.reach,DIRS8),cells=[{x:p.x,y:p.y},...rays.flatMap(q=>q.cells)];
 flashDetonateFx(p,rays,{element:'holy',rgb:r.rgb,color:r.color});
 const effect=effectSource57(p);
 for(const m of state.monsters.slice()){if(m.hp<=0||!isHostileTarget57(m)||!entityFootprintCells57(m).some(c=>cells.some(q=>q.x===c.x&&q.y===c.y)))continue;
  resolveElementDamage57(m,'holy',r.damage,{effect,source:'발광 진액',color:r.color})}
 alertNearby(p.x,p.y,r.noise,'explosion');identifyItem(item,'사용 효과 관찰');
 applyCombatStatus(p,'stun',r.stun,1,{source:'발광 진액'});
 addLog(`${item.name}: 눈부신 빛이 사방으로 터졌다. 눈이 멀어 ${r.stun}턴 동안 움직일 수 없다. 숲 끝까지 소리가 울렸다.`)}
function thornPotionThrow(item,tx,ty){
 const p=state.player,theme=item.thornPotion105,fx=THORN_POTION_FX[theme],col=fx.col;
 if(theme==='mud')return thornMudThrow(item,tx,ty);
 if(tx===p.x&&ty===p.y)return thornVialSelfSplash(item,theme);
 if(theme==='fungus')return thornFungusThrow(item,tx,ty);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const m=findMonsterAt(tx+dx,ty+dy);if(!m||m.hp<=0||!isHostileTarget57(m))continue;
  const dealt=damageEntity(m,fx.dmg,state.player,fx.el);if(dealt>0)floatText(m.x,m.y,'-'+dealt,col,12);
  if(m.hp>0)for(const[st,turns]of fx.st)applyCombatStatus(m,st,turns,1,{source:state.player});
  if(m.hp<=0)killMonster(m)}
 identifyItem(item,'사용 효과 관찰');addLog(`${item.name}: 3×3에 ${fx.say}.`);
 if(theme==='honey')thornHoneyBees(tx,ty);
}
// the fungus vial bursts into a wide spore cloud: two of poison, blinding and hallucination gas, picked at random, over everyone standing in it
function thornFungusThrow(item,tx,ty){
 const p=state.player;
 const kinds=['poison','blind','drunk'],rnd=globalThis.__MANRU_RANDOM57__;kinds.splice(Math.floor(rnd()*3),1);
 for(const status of kinds)spawnJarGasField57(tx,ty,{status,duration:10,maxRadius:3,burstRadius:2,source:p});
 burst(tx,ty,THORN_POTION_FX.fungus.col,22,1);identifyItem(item,'사용 효과 관찰');const say={poison:'독',blind:'실명',drunk:'환각'};addLog(`${item.name}: 떨어진 자리에서 ${kinds.map(s=>say[s]).join('·')} 가스가 피어올랐다.`)}
// a mark vial splashed on the thrower's own cell: it heals and leaves a buff of its own colour, and it coats a worn thorn mark of another colour
const THORN_VIAL_HEAL_TURNS=10;
const THORN_SELF_SPLASH=Object.freeze({ // heal: [share of max health, least amount], as much as the small (.32, 10) and medium (.6, 18) healing draughts, given back over ten turns
 blood:{heal:[.6,18],say:'중회복 비약만큼 회복'},
 fungus:{heal:[.32,10],st:{regen:10,poisonResist57:10},clear:['poison','illness'],say:'재생 10턴·독 저항 10턴·중독과 중병 해제'},
 web:{heal:[.32,10],st:{webHaste105:6},say:'이동 속도 2배 6턴'},
 thorn:{heal:[.32,10],st:{thornResist105:5},say:'모든 원소 저항 +3 5턴'},
 rot:{heal:[.32,10],cleanse:true,say:'해로운 상태 모두 해제'}});
function thornVialSelfSplash(item,theme){
 const p=state.player,fx=THORN_SELF_SPLASH[theme],col=THORN_POTION_FX[theme].col;if(!fx){toast('이 진액은 자기 자리에 뿌릴 수 없다. 던질 곳을 고르시오.');return}
 const total=Math.max(fx.heal[1],Math.round(p.maxHp*fx.heal[0])),cur=state.vialHeal105;state.vialHeal105={left:(cur?.turns>0?cur.left:0)+total,turns:THORN_VIAL_HEAL_TURNS}; // healed slowly over the next turns, not at once
 for(const[st,turns]of Object.entries(fx.st||{}))state.status[st]=Math.max(state.status[st]||0,turns+1);
 for(const st of fx.clear||[])state.status[st]=0;if(fx.cleanse)cleanseStatuses(state.status);
 burst(p.x,p.y,col,24,1.1);floatText(p.x,p.y,'회복 중',col,12);identifyItem(item,'자기 자리에 뿌려 확인');
 addLog(`${item.name}을 몸에 뿌렸다. ${fx.say}.`);
 const def=RELICS.find(r=>r.thornTheme105===theme);
 /* only a thorn mark of another colour is coated; never overwrite a relic that is not a thorn mark */
 if(def&&p.relic?.thornTheme105&&p.relic.thornTheme105!==theme){p.relic={...clone(def),count:1,identified:true};thornRun().theme=theme;thornRun().n=0;floatText(p.x,p.y,def.name,col,12);addLog(`표식에도 스며들어 ${def.name}으로 바뀌었다. 가시숲 2층의 숲이 새 기운에 끌린다.`);globalThis.__MANRU_ITEM_IDENTITY991__?.markGear?.(p.relic)}}
// 벌집 진액의 단내가 벌을 부른다: 없음 40 · 벌떼 39 · 말벌 20 · 전기말벌 1. 숲의 야생 벌이라 'wild' 진영으로 나와 플레이어와 적을 가리지 않고 쏜다
function thornHoneyBees(tx,ty){
 const roll=globalThis.__MANRU_RANDOM57__()*100,name=roll<40?null:roll<79?'벌떼':roll<99?'말벌':'전기말벌';if(!name)return null;
 const def=MONSTERS.find(d=>d.name===name);if(!def)return null;
 const bee=scaledMonster(def,state.branchContext105?branchCombatFloor():state.floor);if(name!=='벌떼')applySummonSpec(bee);
 for(const[dx,dy]of[[0,0],...DIRS8]){Object.assign(bee,{x:tx+dx,y:ty+dy,alerted:true,spawnProvenance57:'summon',faction57:'wild',friendly47:false});if(!PlacementService.monsterCanStand(bee,bee.x,bee.y)||!OccupancyService.addMonster(bee))continue;playSummonArrival(null,bee);floatText(bee.x,bee.y,name+'!','#e4bd65',11);addLog(`단내를 맡은 ${name}${name==='벌떼'?'가':'이'} 날아들었다.`);return bee}
 return null;
}
function buildThornwood(level){
 const ter=state.branchTerrain105,m=state.map,def=BRANCH_DEFS105.thorn,W=COLS,H=ROWS;
 if(W!==THORN_W||H!==THORN_H)throw Error('Thornwood map size');
 state.keyPlan96=null;state.floor2Choice63=null;state.generationInProgress57=true;state.rafts=[];
 const rnd=()=>globalThis.__MANRU_RANDOM57__(),ri=(a,b)=>Math.floor(rnd()*(b-a+1))+a,pick=list=>list[ri(0,list.length-1)],clampi=(v,a,b)=>Math.max(a,Math.min(b,v));
 const T=ter.thorn105={version:2,threeZones:level===1,zoneSeed:ri(1,9999),up:null,bushes:{},bridges:{},ox:0,oy:0,level,nests:[],cabins:[],clearings:[],halls:[],spirals:[],rafts:[],bigs:[],start:null,plugs:[],backPaths:[],forest:[],props:{},deco:{},lights:[],shortcuts:[],cauldrons:{}};
 // a tree, a bush or a piece of furniture is an overlay that needs ground under it, like the mountain builder does
 const put=(x,y,tile,s)=>{if(x<1||y<1||x>=W-1||y>=H-1)return false;if(tile===TT.WINDOW)setTerrainTile58(m,x,y,TT.WALL);else if(terrainLayerCatalog58().overlays.has(tile)&&!terrainSurface58(terrainBaseTile58(x,y)))setTerrainTile58(m,x,y,TT.FLOOR);setTerrainTile58(m,x,y,tile);ter.surfaces[k(x,y)]=s;delete ter.props[k(x,y)];return true};
 const isWall=(x,y)=>m[y]?.[x]===TT.WALL;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)ter.surfaces[k(x,y)]='thicket';
 const L2=level===2,LAIR=level===3;
 // ---- the stream: a winding two-cell channel from the north edge to the south edge
 const sx=Math.round(W*.56)+ri(-4,4),water=new Set(),streamX=y=>sx+Math.round(3*Math.sin(y*.09)+2*Math.sin(y*.23+1));
 if(!L2&&!LAIR)for(let y=1;y<H-1;y++)for(let dx=0;dx<2;dx++){const x=streamX(y)+dx;put(x,y,TT.WATER,'stream');water.add(k(x,y))}
 const nearStream=(x,y)=>!L2&&!LAIR&&Math.abs(x-streamX(y))<=6;
 // ---- carving: discs of floor; where a trail crosses the stream the floor becomes a rotten plank bridge
 const route=new Set(),floor=new Set(),reserved=new Set();

 const PATCH=L2?globalThis.__THORN_PATCH105__:null,CX=W>>1,CY=H>>1,run=L2?thornRun():null;
 let fz=null;const openings=[],inFz=(x,y)=>!!fz&&x>=fz.x0&&x<=fz.x1&&y>=fz.y0&&y<=fz.y1;
 if(L2){if(!run.seed)run.seed=ri(1,99999);T.ox=PATCH?PATCH.ox-PATCH.shift.dx:0;T.oy=PATCH?PATCH.oy-PATCH.shift.dy:0;T.zoneSeed=run.seed;const rt=state.player.relic?.thornTheme105||'';if(run.theme!==rt){run.theme=rt;run.n=0}else run.n++;if(PATCH)run.gen=(run.gen||0)+1}
 // which theme this stretch of forest leans to: the worn mark pulls its own theme in, more strongly every time the forest is rebuilt
 // the worn mark's theme rules from the start (about 9 in 10 stretches, more with every rebuild); a thin share of thorn forest remains
 const regionZone=(()=>{if(!L2)return 0;if(!PATCH)return run.theme?THORN_ZONE_OF_THEME[run.theme]??4:run.dir==='up'?3:4;const z=THORN_ZONE_OF_THEME[run.theme]??4;const w=[[0,1],[z,Math.min(20,10+2*run.n)]];let r=rnd()*(1+w[1][1]);for(const[zz,ww]of w){if((r-=ww)<0)return zz}return 0})();
 const ovl=terrainLayerCatalog58().overlays;
 const pasteTile=(x,y,t,sf)=>{if(t===TT.RAFT)setTerrainTile58(m,x,y,TT.WATER);else if(t===TT.WINDOW)setTerrainTile58(m,x,y,TT.WALL);else if(ovl.has(t)&&!terrainSurface58(terrainBaseTile58(x,y)))setTerrainTile58(m,x,y,TT.FLOOR);setTerrainTile58(m,x,y,t);ter.surfaces[k(x,y)]=sf};
 if(L2&&PATCH){const{dx,dy}=PATCH.shift,bx=PATCH.box,sh=(r,keys)=>thornShiftObj(r,dx,dy,keys);fz={x0:bx.x0+dx,y0:bx.y0+dy,x1:bx.x1+dx,y1:bx.y1+dy};
  for(const c of PATCH.cells){const x=c.x+dx,y=c.y+dy,key=k(x,y);pasteTile(x,y,c.t,c.s);reserved.add(key);if(c.p)T.props[key]=c.p;if(c.cd){T.cauldrons[key]={...c.cd};if(c.ul)state.terrainReactions105.unlit[key]=true}if(c.b)T.bushes[key]=c.b;if(c.br)T.bridges[key]=true;if(c.d)T.deco[key]=c.d;
   if((x===fz.x0||x===fz.x1||y===fz.y0||y===fz.y1)&&(c.t===TT.FLOOR||c.t===TT.DOOR))openings.push({x,y})}
  for(const c of PATCH.cabins)T.cabins.push({...sh(c,['x','y','cx','cy']),door:sh(c.door,['x','y']),...(c.cells?{cells:c.cells.map(([x,y])=>[x+dx,y+dy])}:{}),old:true});
  for(const c of PATCH.clearings)T.clearings.push({...sh(c,['x','y']),old:true});
  for(const h of PATCH.halls)T.halls.push({...sh(h,['x','y']),gates:h.gates.map(g=>sh(g,['x','y'])),old:true});
  for(const sp of PATCH.spirals)T.spirals.push({...sh(sp,['x','y']),path:sp.path.map(q=>sh(q,['x','y'])),old:true});
  for(const r of PATCH.rafts)T.rafts.push({...r,x:r.x+dx,min:r.min+dy,max:r.max+dy});
  for(const r of PATCH.rafts2)state.rafts.push({...r,x:r.x+dx,y:r.y+dy,min:r.min+dy,max:r.max+dy});
  for(const b of PATCH.bigs)T.bigs.push({...sh(b,['x','y']),door:sh(b.door,['x','y']),reward:sh(b.reward,['x','y']),old:true});
  for(const q of PATCH.backPaths)T.backPaths.push(sh(q,['x','y']));for(const q of PATCH.plugs)T.plugs.push(sh(q,['x','y']));
  for(const l of PATCH.lights)T.lights.push(sh(l,['x','y']));for(const t of PATCH.forest)T.forest.push(sh(t,['x','y']));
  for(const q of PATCH.portals)state.branchPortals105.push(sh(q,['x','y']));for(const r of PATCH.rooms)state.rooms.push(sh(r,['x','y','cx','cy']));
 }else if(L2){
  // arrival: a blood-red hall with the way back and the mark of the wood set where nobody can miss it
  fz={x0:CX-9,y0:CY-7,x1:CX+9,y1:CY+9};
  for(let y=fz.y0;y<=fz.y1;y++)for(let x=fz.x0;x<=fz.x1;x++){pasteTile(x,y,TT.WALL,'thicket');reserved.add(k(x,y))}
  const ix0=CX-5,iy0=CY-3,iw=11,ih=7;
  for(let y=iy0-1;y<=iy0+ih;y++)for(let x=ix0-1;x<=ix0+iw;x++){const e=x===ix0-1||y===iy0-1||x===ix0+iw||y===iy0+ih;pasteTile(x,y,e?TT.WALL:TT.FLOOR,e?'hallWall':'hallFloor')}
  pasteTile(CX,iy0+ih,TT.DOOR,'hallFloor');for(let sy=1;sy<=fz.y1-(iy0+ih);sy++)for(let q=-1;q<=1;q++)pasteTile(CX+q,iy0+ih+sy,TT.FLOOR,'thornMoss');
  for(let q=-1;q<=1;q++)openings.push({x:CX+q,y:fz.y1});
  T.start={x:CX,y:CY,theme:run.dir==='up'?3:4};state.rooms.push({x:ix0,y:iy0,w:iw,h:ih,cx:CX,cy:CY});
 }
 const disc=(cx,cy,r,s,core=false)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>r*r+r*.7)continue;const x=cx+dx,y=cy+dy;if(x<2||y<2||x>=W-2||y>=H-2)continue;const key=k(x,y);if(reserved.has(key))continue;const bridge=water.has(key);if(!put(x,y,TT.FLOOR,bridge?'rotPlank':s))continue;if(bridge)T.bridges[key]=true;floor.add(key);if(core&&dx*dx+dy*dy<=2)route.add(key)}};
 const line4=(a,b,r,s,core)=>{let x=a.x,y=a.y;disc(x,y,r,s,core);while(x!==b.x||y!==b.y){if(Math.abs(b.x-x)>=Math.abs(b.y-y)&&x!==b.x)x+=Math.sign(b.x-x);else if(y!==b.y)y+=Math.sign(b.y-y);else x+=Math.sign(b.x-x);disc(x,y,r,s,core)}};
 // a winding trail: samples along a->b pushed sideways by a sine and some noise, joined 4-connected so it can always be walked
 const trail=(a,b,o={})=>{const len=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),n=Math.max(3,Math.round(len/4)),px=-(b.y-a.y)/len,py=(b.x-a.x)/len,ph=rnd()*6,amp=o.amp??3,kk=o.k??1.5,pts=[];
  for(let i=0;i<=n;i++){const t=i/n,env=Math.sin(t*Math.PI),off=(Math.sin(t*Math.PI*kk*2+ph)*amp+(rnd()-.5)*1.4)*env;pts.push({x:clampi(Math.round(a.x+(b.x-a.x)*t+px*off),3,W-4),y:clampi(Math.round(a.y+(b.y-a.y)*t+py*off),3,H-4)})}
  for(let i=1;i<pts.length;i++)line4(pts[i-1],pts[i],o.r??0,o.s??'thornTrail',o.core!==false);return pts};
 // ---- the maze: a randomized depth-first maze on a coarse grid (long winding corridors, many dead ends), then a few extra openings
 //      that make loops; the exit is the cell farthest from the entrance, so the way on is long and never a straight line
 const CS=L2?26:16,cols=L2?5:7,rows=L2?5:7,gx=i=>10+i*CS,gy=j=>12+j*CS,cid=(i,j)=>j*cols+i,center=id=>({x:gx(id%cols),y:gy((id/cols)|0)});
 const tree=[],visited=new Set([cid(0,rows-1)]),stack=[[0,rows-1]],adj=Array.from({length:cols*rows},()=>[]),DIR4=[[1,0],[-1,0],[0,1],[0,-1]];
 while(stack.length){const[ci,cj]=stack[stack.length-1],nbs=DIR4.map(([dx,dy])=>[ci+dx,cj+dy]).filter(([a,b])=>a>=0&&b>=0&&a<cols&&b<rows&&!visited.has(cid(a,b)));
  if(!nbs.length){stack.pop();continue}const[a,b]=pick(nbs);visited.add(cid(a,b));tree.push([cid(ci,cj),cid(a,b)]);adj[cid(ci,cj)].push(cid(a,b));adj[cid(a,b)].push(cid(ci,cj));stack.push([a,b])}
 const inTree=new Set(tree.map(([a,b])=>a<b?a+'-'+b:b+'-'+a)),extras=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)for(const[dx,dy]of[[1,0],[0,1]]){const a=cid(i,j),bi=i+dx,bj=j+dy;if(bi>=cols||bj>=rows)continue;const b=cid(bi,bj),key=a<b?a+'-'+b:b+'-'+a;if(!inTree.has(key))extras.push([a,b])}
 for(let i=extras.length-1;i>0;i--){const j2=ri(0,i);[extras[i],extras[j2]]=[extras[j2],extras[i]]}
 const loops=extras.slice(0,Math.max(6,Math.round(extras.length*.3)));
 const startId=cid(0,rows-1),dist=new Map([[startId,0]]),bq=[startId];for(let q=0;q<bq.length;q++)for(const n of adj[bq[q]])if(!dist.has(n)){dist.set(n,dist.get(bq[q])+1);bq.push(n)}
 let exitId=startId,far=-1;for(const[id,d]of dist)if(d>far||d===far&&rnd()<.5){far=d;exitId=id}
 const up=L2?{x:CX,y:CY}:LAIR?{x:W>>1,y:H-16}:center(startId),down=LAIR?{x:W>>1,y:26}:center(exitId);T.up={...up};if(level===1)T.down={...down};
 const freeBox=(x0,y0,w,h,mg=2)=>{for(let y=y0-mg;y<y0+h+mg;y++)for(let x=x0-mg;x<x0+w+mg;x++)if(x<3||y<3||x>=W-3||y>=H-3||!isWall(x,y)||reserved.has(k(x,y)))return false;return true};
 const loot=[],roomsOut=[],nodes=[];
 // ---- set pieces: random extras that break the rectangle habit. None is guaranteed on a map; each rolls on its own.
 const halls=T.halls,spirals=T.spirals,raftsOut=T.rafts,bonus=[],islandLoot=[];
 const bbox=cells=>{let a=1e9,b=1e9,c=-1,d=-1;for(const[x,y]of cells){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return{x0:a,y0:b,x1:c,y1:d}};
 // stamp an interior shape surrounded by log wall; returns its wall set, or null when there is no room
 const stamp=(cells,floorSurf,wallSurf)=>{const bb=bbox(cells);if(!freeBox(bb.x0-1,bb.y0-1,bb.x1-bb.x0+3,bb.y1-bb.y0+3,1))return null;
  const set=new Set(cells.map(([x,y])=>k(x,y))),walls=new Set();
  for(const[x,y]of cells)for(const[dx,dy]of DIRS8){const nk=k(x+dx,y+dy);if(!set.has(nk))walls.add(nk)}
  for(const key of walls){const[x,y]=key.split(',').map(Number);put(x,y,TT.WALL,wallSurf);reserved.add(key)}
  for(const[x,y]of cells){put(x,y,TT.FLOOR,floorSurf);reserved.add(k(x,y));floor.add(k(x,y))}return{set,walls}};
 // a wall cell with interior on one side and rock on the other can become a door; pick the one nearest/farthest from a point
 const doorSpots=(set,walls)=>{const r=[];for(const key of walls){const[x,y]=key.split(',').map(Number);for(const[dx,dy]of DIRS4)if(set.has(k(x+dx,y+dy))&&isWall(x-dx,y-dy)&&!walls.has(k(x-dx,y-dy))&&!reserved.has(k(x-dx,y-dy)))r.push({x,y,ox:-dx,oy:-dy})}return r};
 const apron=(d,surf,n=2)=>{for(let s=1;s<=n;s++)for(let q=-1;q<=1;q++){const x=d.x+d.ox*s+(d.oy?q:0),y=d.y+d.oy*s+(d.ox?q:0);if(reserved.has(k(x,y)))continue;put(x,y,TT.FLOOR,surf);floor.add(k(x,y));route.add(k(x,y))}};
 if(L2){const sd=run.seed;
  for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const key=k(x,y);if(reserved.has(key))continue;const f=thornFieldAt(x+T.ox,y+T.oy,sd);if(!f.k)continue;
   if(f.k===3){put(x,y,TT.WATER,'stream');water.add(key)}else{put(x,y,TT.FLOOR,f.k===4?'rotPlank':f.pv?'thornPave':f.k===2?'thornMoss':'thornTrail');floor.add(key);if(f.k===4)T.bridges[key]=true;if(f.c)route.add(key)}}}
 // ---- great halls (floor 2): stone compounds with a shape of their own, set into the forest between the trails. They are placed first and the trails
 //      are carved round them, so a hall never takes a road's place; each is tied to the trails by a door at its near end.
 const BIG_GUARDS={4:[['병갑충',2],['모기',2]],2:[['독가스 덩굴',2],['알벌레',2],['환각 포자초',1]],3:[['어미거미',1],['거대 거미',1],['독거미',2]],0:[['쐐기벌레',3],['철갑충',1]]};
 const hallCells=(theme,cx,cy,grand,small=false)=>{const set=new Map(),add=(x,y)=>set.set(k(x,y),[x,y]),disc2=(ox,oy,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+r*.8)add(ox+dx,oy+dy)},rect=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)add(x,y)};
  let reward,core=null;
  if(theme===4){const nh=small?2:3,tw=small?6:grand?9:8,ap=small?2:grand?4:3,top=small?5:6;rect(cx-nh,cy-top,cx+nh,cy+(small?4:5));rect(cx-tw,cy-2,cx+tw,cy+2);disc2(cx,cy-top-ap+1,ap);if(grand&&!small){rect(cx-tw,cy-2,cx-tw+2,cy+4);rect(cx+tw-2,cy-2,cx+tw,cy+4)}reward={x:cx,y:cy-top-ap+1}}
  else if(theme===2){const L=small?5:6,rr=small?2:3;disc2(cx,cy,rr);disc2(cx-L,cy,rr);disc2(cx+L,cy,rr);disc2(cx,cy-L,rr);disc2(cx,cy+L,rr);rect(cx-L,cy-1,cx+L,cy+1);rect(cx-1,cy-L,cx+1,cy+L);reward={x:cx,y:cy-L}}
  else if(theme===3){const ro=small?6:7;for(let dy=-ro;dy<=ro;dy++)for(let dx=-ro;dx<=ro;dx++){const d=dx*dx+dy*dy;if(d<=ro*ro+ro*.8&&d>=9)add(cx+dx,cy+dy)}core={x:cx,y:cy,r:2.6};reward={x:cx,y:cy-5}}
  else{const hw=small?4:5;rect(cx-hw,cy-4,cx+hw,cy+4);rect(cx-2,cy-6,cx+2,cy-5);reward={x:cx,y:cy-5}}
  return{cells:[...set.values()],reward,core}};

 // ---- vaults: hand-drawn buildings (thornvaults.js), set into the forest like the rune and exit vaults of the Abyss in Dungeon Crawl
 const VAULT_GUARDS={0:[['쐐기벌레',3],['철갑충',1]],1:[['쐐기벌레',3],['철갑충',1]]};
 const MOUND_OF={4:'불개미굴',2:'독개미굴'};
 const buildVault=(cx,cy,theme,opts={})=>{
  const cands=THORN_VAULTS.flatMap(v=>{const z=v.zones.find(q=>q[0]===theme);return z?Array(z[1]).fill(v):[]});if(!cands.length)return false;
  const v=pick(cands),g=thornVaultTransform(v.rows,v.square?ri(0,3):ri(0,1)*2,rnd()<.5),h=g.length,w=g[0].length,x0=cx-(w>>1),y0=cy-(h>>1);
  for(let y=y0-1;y<y0+h+1;y++)for(let x=x0-1;x<x0+w+1;x++){if(x<4||y<4||x>=W-4||y>=H-4||reserved.has(k(x,y)))return false;const t=m[y][x];if(t===TT.WALL)continue;if(t!==TT.FLOOR||ter.surfaces[k(x,y)]!=='thornMoss'||T.bridges[k(x,y)]||route.has(k(x,y)))return false}
  for(let y=y0-1;y<y0+h+1;y++)for(let x=x0-1;x<x0+w+1;x++)if(m[y][x]!==TT.WALL){put(x,y,TT.WALL,'thicket');floor.delete(k(x,y))}
  const sp={R:[],r:[],q:[],S:[],W:[],M:[],L:[]};let door=null;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=g[j][i],x=x0+i,y=y0+j,key=k(x,y);if(c===' ')continue;reserved.add(key);
   if(c==='#')put(x,y,TT.WALL,'hallWall');
   else if('.RrqSWML'.includes(c)){put(x,y,TT.FLOOR,'hallFloor');floor.add(key);if(sp[c])sp[c].push({x,y})}
   else if(c==='o'){put(x,y,TT.FLOOR,'thornMoss');floor.add(key)}
   else if(c==='='){put(x,y,TT.FLOOR,'rotPlank');T.bridges[key]=true;floor.add(key)}
   else if(c==='~'){put(x,y,TT.WATER,'stream');water.add(key)}
   else if(c==='+')put(x,y,TT.DOOR,'hallFloor');
   else if(c==='w'){put(x,y,TT.WALL,'hallWall');setTerrainTile58(m,x,y,TT.WINDOW)}
   else if(c==='i'){put(x,y,TT.FLOOR,'hallInlay');floor.add(key)}
   else if(c==='A'){put(x,y,v.openGate?TT.FLOOR:TT.DOOR,v.openGate?'thornMoss':'hallFloor');if(v.openGate)floor.add(key);door={x,y}}
   else if(c==='^'){put(x,y,TT.FLOOR,'hallSpike');floor.add(key)}
   else if(c==='P'){put(x,y,TT.STONE_PILLAR,'hallFloor');T.props[key]='pillar'}
   else if(c==='X'||c==='Y'){put(x,y,TT.HEDGE,'thornMoss');T.bushes[key]=c==='Y'?'red':'green'}}
  if(!door)return false;
  const ox=door.x===x0?-1:door.x===x0+w-1?1:0,oy=ox?0:door.y===y0?-1:1;apron({x:door.x,y:door.y,ox,oy},v.openGate?'thornMoss':'hallFloor');openings.push({x:door.x+ox*3,y:door.y+oy*3});
  let reward=sp.R[0];if(sp.r.length){const pickR=sp.r.splice(ri(0,sp.r.length-1),1)[0];reward=reward||pickR;for(const q of sp.r){put(q.x,q.y,TT.STONE_PILLAR,'hallFloor');T.props[k(q.x,q.y)]='pillar';floor.delete(k(q.x,q.y))}}
  if(!reward)return false;
  const side=!!opts.side,id=side?'s'+(T.vaultSeq=(T.vaultSeq||0)+1):'b'+(run.bigs++),guards=VAULT_GUARDS[theme]||BIG_GUARDS[theme]||BIG_GUARDS[0];
  T.bigs.push({id,x:x0-1,y:y0-1,w:w+2,h:h+2,cx,cy,theme,grand:false,door:{x:door.x,y:door.y},reward:{x:reward.x,y:reward.y},dirGiven:null,guards,side,vault:v.id,vaultName:v.name,spawns:sp.S,mounds:sp.M,wasps:sp.W,lamps:sp.L});
  state.rooms.push({x:x0,y:y0,w,h,cx:reward.x,cy:reward.y});
  for(const q of sp.q)loot.push(q);if(side){loot.push(reward);for(const q of sp.S.slice(0,2))loot.push(q)}
  return true};
 const buildBig=(cx,cy,theme,grand,small=false)=>{
  if(!small&&rnd()<.88&&buildVault(cx,cy,theme))return true;
  const{cells,reward,core}=hallCells(theme,cx,cy,grand,small),bb=bbox(cells);
  // the hall may stand on forest or on open ground (meadow, thicket, pillars), never on a trail, a bridge or water
  for(let y=bb.y0-3;y<=bb.y1+3;y++)for(let x=bb.x0-3;x<=bb.x1+3;x++){if(x<4||y<4||x>=W-4||y>=H-4||reserved.has(k(x,y)))return false;const t=m[y][x];if(t===TT.WALL)continue;if(t!==TT.FLOOR||ter.surfaces[k(x,y)]!=='thornMoss'||T.bridges[k(x,y)]||route.has(k(x,y)))return false}
  for(let y=bb.y0-3;y<=bb.y1+3;y++)for(let x=bb.x0-3;x<=bb.x1+3;x++)if(m[y][x]!==TT.WALL){put(x,y,TT.WALL,'thicket');floor.delete(k(x,y))}
  const st=stamp(cells,'hallFloor','hallWall');if(!st)return false;
  if(core)for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(dx*dx+dy*dy<=core.r*core.r&&!st.set.has(k(core.x+dx,core.y+dy))){put(core.x+dx,core.y+dy,TT.WALL,'hallWall');reserved.add(k(core.x+dx,core.y+dy))}
  const spots=doorSpots(st.set,st.walls),front=spots.filter(q=>q.oy===1&&Math.abs(q.x-cx)<=1).sort((a,b)=>b.y-a.y)[0];
  if(!front){for(const key of st.walls){const[x,y]=key.split(',').map(Number);put(x,y,TT.WALL,'thicket');reserved.delete(key)}for(const q of cells){put(q[0],q[1],TT.WALL,'thicket');floor.delete(k(q[0],q[1]));reserved.delete(k(q[0],q[1]))}return false}
  put(front.x,front.y,TT.DOOR,'hallFloor');apron(front,'hallFloor');openings.push({x:front.x+front.ox*3,y:front.y+front.oy*3});
  const back=spots.filter(q=>q.oy===-1).sort((a,b)=>Math.abs(a.x-cx)-Math.abs(b.x-cx)||a.y-b.y)[0];
  if(back&&rnd()<.7){put(back.x,back.y,TT.DOOR,'hallFloor');apron(back,'hallFloor');openings.push({x:back.x+back.ox*3,y:back.y+back.oy*3})}
  const id='b'+(run.bigs++);
  T.bigs.push({id,x:bb.x0-1,y:bb.y0-1,w:bb.x1-bb.x0+3,h:bb.y1-bb.y0+3,cx,cy,theme,grand,door:{x:front.x,y:front.y},reward,dirGiven:null,guards:BIG_GUARDS[theme]||BIG_GUARDS[0]});
  state.rooms.push({x:bb.x0,y:bb.y0,w:bb.x1-bb.x0+1,h:bb.y1-bb.y0+1,cx:front.x,cy:front.y-2});
  const pool=cells.filter(q=>Math.hypot(q[0]-front.x,q[1]-front.y)>4&&Math.hypot(q[0]-reward.x,q[1]-reward.y)>1.5);for(let n=0;n<(grand?7:4)&&pool.length;n++){const q=pool.splice(ri(0,pool.length-1),1)[0];loot.push({x:q[0],y:q[1]})}
  return true};
 if(L2){let placedAny=false;
  // several great halls per stretch of forest: on a fresh forest three (two of the worn mark's own theme), after a rebuild two, and the mark's theme is nearly certain
  const upWay=run.dir==='up',rounds=upWay?(!PATCH?6:4):(!PATCH?3:2); // coming back up from floor 3 the halls come much faster
  for(let rep=0;rep<rounds;rep++){const want=!PATCH||upWay||rep===0||rnd()<Math.min(.97,.7+.25*run.miss);if(!want)continue;
   // the first hall of every rebuild is always of the worn mark's own theme and is set a fair walk out from where the player stands; the rest fall anywhere
   const grand=run.bigs%3===2,own=!PATCH?(rep<(upWay?4:2)):(rep===0||rnd()<(upWay?.97:.92)),th=!PATCH?(own?(run.theme?THORN_ZONE_OF_THEME[run.theme]??4:run.dir==='up'?3:4):0):run.theme?(own?THORN_ZONE_OF_THEME[run.theme]:0):(own?4:0),gaps=[];
   if(own){const lo=PATCH?32:22,hi=PATCH?52:44;for(let n=0;n<500;n++){const a=rnd()*Math.PI*2,rr=ri(lo,hi),k2=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));gaps.push([Math.max(14,Math.min(W-15,Math.round(CX+Math.cos(a)*rr/k2))),Math.max(14,Math.min(H-15,Math.round(CY+Math.sin(a)*rr/k2)))])}}
   for(let n=0;n<700;n++)gaps.push([ri(14,W-15),ri(14,H-15)]);
   let placed=false;for(let i=0;i<gaps.length&&!placed;i++)placed=buildBig(gaps[i][0],gaps[i][1],th,grand&&i<250,i>=350);if(placed)placedAny=true}
  run.miss=placedAny?0:run.miss+1}
 // junction plazas, then the passages between cells (each one winding, some narrow and some wide)
 if(LAIR){
  // floor 3: one tall band. Below the split the way is plain and easy to follow but laid thick with great spike plates (spider country);
  // above it the forest gives way to a burrow of narrow, tangled tunnels and little chambers, and at the very top the great chamber whose
  // walls are pierced by tunnels ending in wasp trees
  const bx=down.x,by=down.y,R=11,cx0=W>>1,rooms=[],SPL=THORN3_SPLIT,bandX0=cx0-THORN3_HALF,bandX1=cx0+THORN3_HALF;
  // spider country: a broad trail zigzagging upward from the start, with a clearing at every bend and a few dead-end nooks
  const way=[{x:up.x,y:up.y}];for(let i=1;i<=3;i++)way.push({x:cx0+(i%2?-1:1)*ri(7,13),y:up.y-i*12});way.push({x:cx0,y:SPL+6});
  for(let i=0;i<way.length-1;i++)trail(way[i],way[i+1],{amp:2.4,k:1,r:2});
  for(const w of way){const r=w===way[0]?4:ri(3,5);disc(w.x,w.y,r,'thornMoss',true);rooms.push({x:w.x,y:w.y,r})}
  for(const w of way.slice(1,4)){const sx=w.x+(w.x<cx0?-1:1)*ri(8,12),sy=w.y+ri(-4,4),nr=ri(2,3);if(sx>bandX0+3&&sx<bandX1-3){trail(w,{x:sx,y:sy},{amp:2,k:1,r:1});disc(sx,sy,nr,'thornMoss',false);rooms.push({x:sx,y:sy,r:nr})}}
  // the burrow: a twisting maze of one-cell tunnels on a coarse grid, some nodes opened into little chambers
  const gx=i=>bandX0+3+i*4,gy=j=>40+j*4,GC=Math.floor((bandX1-bandX0-5)/4)+1,GR=8,seen=new Set(),open=new Set(),node=(i,j)=>({x:gx(i),y:gy(j)});
  const link=(a,b)=>{open.add(a+'|'+b);open.add(b+'|'+a);line4(node(...a.split(',').map(Number)),node(...b.split(',').map(Number)),0,'thornTrail',true)};
  const startN=Math.floor(GC/2)+','+(GR-1),stack=[startN];seen.add(startN);
  while(stack.length){const cur=stack[stack.length-1],[ci,cj]=cur.split(',').map(Number),nbs=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[ci+dx,cj+dy]).filter(([i,j])=>i>=0&&j>=0&&i<GC&&j<GR&&!seen.has(i+','+j));
   if(!nbs.length){stack.pop();continue}const[ni,nj]=pick(nbs),nk=ni+','+nj;seen.add(nk);link(cur,nk);stack.push(nk)}
  for(let j=0;j<GR;j++)for(let i=0;i<GC;i++){const key=i+','+j;if(i+1<GC&&!open.has(key+'|'+(i+1)+','+j)&&rnd()<.16)link(key,(i+1)+','+j);if(j+1<GR&&!open.has(key+'|'+i+','+(j+1))&&rnd()<.16)link(key,i+','+(j+1))}
  for(let j=0;j<GR;j++)for(let i=0;i<GC;i++)if(rnd()<.2){const r=ri(1,2),n=node(i,j);disc(n.x,n.y,r,'thornMoss',false);rooms.push({x:n.x,y:n.y,r})}
  // the mouth between the two stretches, and the way up out of the maze into the great chamber
  const mouth={x:cx0,y:SPL+2};line4(way[way.length-1],mouth,1,'thornTrail',true);line4(mouth,node(Math.floor(GC/2),GR-1),0,'thornTrail',true);rooms.push({x:mouth.x,y:mouth.y,r:2});
  const top=node(Math.floor(GC/2),0);
  disc(bx,by,R,'thornTrail',false);disc(bx,by,2,'thornMoss',true);line4(top,{x:cx0,y:by+R-2},0,'thornTrail',true);
  for(const deg of[160,200,235,270,305,340,20]){const a=deg*Math.PI/180,sx=Math.round(bx+Math.cos(a)*(R-1)),sy=Math.round(by+Math.sin(a)*(R-1)),ex=Math.round(bx+Math.cos(a)*(R+10)),ey=Math.round(by+Math.sin(a)*(R+10));if(ex<bandX0||ex>bandX1||ey<8||ey>=H-6)continue;line4({x:sx,y:sy},{x:ex,y:ey},0,'thornTrail',false);disc(ex,ey,1,'thornMoss',false);T.nests.push({x:ex,y:ey})}
  // everything in the burrow that is not tunnel is packed earth, not forest
  for(let y=6;y<=SPL+3;y++)for(let x=bandX0-1;x<=bandX1+1;x++)if(m[y][x]!==TT.FLOOR&&!reserved.has(k(x,y)))put(x,y,TT.WALL,'earthWall');
  for(let i=0;i<14&&T.lights.length<110;i++){const q=pick([...floor].map(key=>key.split(',').map(Number)).filter(([x,y])=>y<SPL));if(q)T.lights.push({x:q[0],y:q[1],color:'#e0a060',r:2.4,power:.14})}
  for(const q of rooms)state.rooms.push({x:q.x-q.r,y:q.y-q.r,w:2*q.r+1,h:2*q.r+1,cx:q.x,cy:q.y});state.rooms.push({x:bx-R,y:by-R,w:2*R+1,h:2*R+1,cx:bx,cy:by});T.clearings.push({x:bx,y:by,lair:true})
 }
 if(!L2&&!LAIR){for(let id=0;id<cols*rows;id++){const c=center(id);disc(c.x,c.y,ri(1,2),rnd()<.3?'thornMoss':'thornTrail',true)}
  disc(up.x,up.y,2,'thornMoss',true);disc(down.x,down.y,2,'thornMoss',true);
  for(const[a,b]of tree)trail(center(a),center(b),{amp:2.4,k:1,r:1})}
 const mainFloor=new Set(floor);
 const nearestFloor=(p,minD=0,avoid=null)=>{let best=null,bd=1e9;for(const key of floor){const[x,y]=key.split(',').map(Number),d=Math.hypot(x-p.x,y-p.y);if(d<minD||d>=bd)continue;if(avoid&&Math.hypot(x-avoid.x,y-avoid.y)<10)continue;if(reserved.has(key)||m[y][x]!==TT.FLOOR||T.bridges[key])continue;bd=d;best={x,y}}return best};
 // extra openings: loops, most of them plugged with thorn bushes (green ones are cut down, red ones stab)
 for(const[a,b]of L2||LAIR?[]:loops){const pts=trail(center(a),center(b),{amp:2.4,k:1,r:0});if(rnd()<.35)continue;
  const mid=Math.floor(pts.length/2),red=rnd()<.42,cells=[];
  for(let q=mid-1;q<=mid+1;q++){const p=pts[clampi(q,0,pts.length-1)];if(m[p.y][p.x]===TT.FLOOR&&!reserved.has(k(p.x,p.y))&&!T.bridges[k(p.x,p.y)]&&!cells.some(z=>z.x===p.x&&z.y===p.y))cells.push(p)}
  for(const p of cells){put(p.x,p.y,TT.HEDGE,'thornTrail');T.bushes[k(p.x,p.y)]=red?'red':'green';floor.delete(k(p.x,p.y))}
  if(cells.length){T.plugs.push({x:cells[0].x,y:cells[0].y,red});T.shortcuts.push({x:cells[0].x,y:cells[0].y,red})}}
 if(L2){const done=[];for(const o of openings){if(done.some(q=>Math.abs(q.x-o.x)+Math.abs(q.y-o.y)<5))continue;done.push(o);const t=nearestFloor(o,2);if(t)trail(o,t,{amp:2,k:1,r:1})}
  for(let y=fz.y0;y<=fz.y1;y++)for(let x=fz.x0;x<=fz.x1;x++)if(m[y][x]===TT.FLOOR)floor.add(k(x,y))}
 const buildCabin=(cx,cy)=>{
  const w=9,h=6,x0=cx-4,y0=cy-3;if(!freeBox(x0,y0,w,h,L2?1:2))return false;
  const target=nearestFloor({x:cx,y:cy});if(!target)return false;const frontSouth=target.y>=cy;
  for(let yy=y0;yy<y0+h;yy++)for(let xx=x0;xx<x0+w;xx++){const edge=xx===x0||yy===y0||xx===x0+w-1||yy===y0+h-1;put(xx,yy,edge?TT.WALL:TT.FLOOR,edge?'rotWall':'rotPlank');reserved.add(k(xx,yy));if(!edge)floor.add(k(xx,yy))}
  const doorY=frontSouth?y0+h-1:y0,out=frontSouth?1:-1,doorX=cx;put(doorX,doorY,TT.DOOR,'rotPlank');
  for(let s=1;s<=2;s++)for(let dx=-1;dx<=1;dx++){put(doorX+dx,doorY+out*s,TT.FLOOR,'rotPlank');floor.add(k(doorX+dx,doorY+out*s))}
  trail({x:doorX,y:doorY+out*3},target,{amp:2,k:1,r:1});
  // the rear door and a back path: it leads on to another trail (a loop through the house) or ends in a small mossy nook
  const bx0=cx+ri(-2,2),by0=frontSouth?y0:y0+h-1,back=-out;put(bx0,by0,TT.DOOR,'rotPlank');
  const t2=nearestFloor({x:bx0,y:by0+back*4},6,target);
  if(t2&&Math.hypot(t2.x-bx0,t2.y-by0)<26){trail({x:bx0,y:by0+back},t2,{amp:2,k:1,r:1});T.backPaths.push({x:bx0,y:by0,loop:true})}
  else{trail({x:bx0,y:by0+back},{x:bx0+ri(-3,3),y:by0+back*5},{amp:1,k:1,r:1});disc(bx0,by0+back*6,1,'thornMoss',true);T.backPaths.push({x:bx0,y:by0,loop:false});loot.push({x:bx0,y:by0+back*6})}
  // a lean-to shed built onto one side
  const sd=rnd()<.5?-1:1,sw=5,sh=4,sx0=sd>0?x0+w-1:x0-sw+1,sy0=y0+1;
  if(freeBox(sd>0?x0+w:x0-sw+1,sy0,sw-1,sh,1)){for(let yy=sy0;yy<sy0+sh;yy++)for(let xx=sx0;xx<sx0+sw;xx++){const shared=sd>0?xx===x0+w-1:xx===x0;if(shared)continue;const edge=xx===sx0||xx===sx0+sw-1||yy===sy0||yy===sy0+sh-1;put(xx,yy,edge?TT.WALL:TT.FLOOR,edge?'rotWall':'rotPlank');reserved.add(k(xx,yy));if(!edge)floor.add(k(xx,yy))}
   put(sd>0?x0+w-1:x0,sy0+1,TT.FLOOR,'rotPlank');loot.push({x:sd>0?sx0+2:sx0+sw-3,y:sy0+1})}
  const room={x:x0,y:y0,w,h,cx,cy:y0+(h>>1)};state.rooms.push(room);T.cabins.push({...room,door:{x:doorX,y:doorY}});roomsOut.push(room);
  loot.push({x:room.cx-1,y:room.cy},{x:room.cx+2,y:room.cy+(rnd()<.5?-1:1)});return true};
 const buildClearing=(cx,cy)=>{if(!freeBox(cx-3,cy-3,7,7,2))return false;const target=nearestFloor({x:cx,y:cy});if(!target)return false;
  disc(cx,cy,3,'thornMoss',true);for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)reserved.add(k(cx+dx,cy+dy));
  trail({x:cx,y:cy},target,{amp:3,k:1,r:1});T.clearings.push({x:cx,y:cy});state.rooms.push({x:cx-3,y:cy-3,w:7,h:7,cx,cy});loot.push({x:cx,y:cy});nodes.push({x:cx,y:cy});return true};
 // dead ends: a bigger mossy plaza with something to find at the end of the corridor
 for(let id=0;id<(L2||LAIR?0:cols*rows);id++){if(id===startId||id===exitId||adj[id].length!==1)continue;const c=center(id);if(nearStream(c.x,c.y))continue;disc(c.x,c.y,2,'thornMoss',true);T.clearings.push({x:c.x,y:c.y,deadEnd:true});loot.push({x:c.x,y:c.y})}
 const buildShapedCabin=(cx,cy)=>{
  const kind=pick(['L','T','round']),fx=rnd()<.5?-1:1,fy=rnd()<.5?-1:1,cells=[],seen=new Set(),add=(x,y)=>{if(!seen.has(k(x,y))){seen.add(k(x,y));cells.push([x,y])}};
  if(kind==='round'){for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(dx*dx+dy*dy<=10)add(cx+dx,cy+dy)}
  else if(kind==='L'){for(let y=0;y<3;y++)for(let x=0;x<8;x++)add(cx+fx*(x-3),cy+fy*(y-3));for(let y=3;y<7;y++)for(let x=0;x<3;x++)add(cx+fx*(x-3),cy+fy*(y-3))}
  else{for(let y=0;y<3;y++)for(let x=-4;x<=4;x++)add(cx+x,cy+fy*(y-2));for(let y=3;y<7;y++)for(let x=-1;x<=1;x++)add(cx+x,cy+fy*(y-2))}
  const target=nearestFloor({x:cx,y:cy});if(!target)return false;
  const st=stamp(cells,'rotPlank','rotWall');if(!st)return false;
  const spots=doorSpots(st.set,st.walls);if(spots.length<4)return false;
  spots.sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y));
  const front=spots[0],back=spots.slice().sort((a,b)=>Math.hypot(b.x-front.x,b.y-front.y)-Math.hypot(a.x-front.x,a.y-front.y))[0];
  put(front.x,front.y,TT.DOOR,'rotPlank');apron(front,'rotPlank');trail({x:front.x+front.ox*3,y:front.y+front.oy*3},target,{amp:2,k:1,r:1});
  put(back.x,back.y,TT.DOOR,'rotPlank');
  const t2=nearestFloor({x:back.x+back.ox*5,y:back.y+back.oy*5},6,target);
  if(t2&&Math.hypot(t2.x-back.x,t2.y-back.y)<26){trail({x:back.x+back.ox,y:back.y+back.oy},t2,{amp:2,k:1,r:1});T.backPaths.push({x:back.x,y:back.y,loop:true})}
  else{trail({x:back.x+back.ox,y:back.y+back.oy},{x:back.x+back.ox*5,y:back.y+back.oy*5},{amp:1,k:1,r:1});loot.push({x:back.x+back.ox*5,y:back.y+back.oy*5});T.backPaths.push({x:back.x,y:back.y,loop:false})}
  const bb=bbox(cells);let mid=cells[0],bd=1e9;for(const c of cells){const d=Math.hypot(c[0]-(bb.x0+bb.x1)/2,c[1]-(bb.y0+bb.y1)/2);if(d<bd){bd=d;mid=c}}
  const room={x:bb.x0,y:bb.y0,w:bb.x1-bb.x0+1,h:bb.y1-bb.y0+1,cx:mid[0],cy:mid[1]};state.rooms.push(room);
  T.cabins.push({...room,door:{x:front.x,y:front.y},cells,shape:kind});roomsOut.push(room);loot.push({x:mid[0]-1,y:mid[1]},{x:mid[0]+1,y:mid[1]+1});return true};
 // the round hall: a ring of log wall with two gates, a well in the middle, benches of stumps and lanterns round the rim
 const buildRoundHall=(cx,cy)=>{const R=4,cells=[];for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++)if(dx*dx+dy*dy<=R*R+2)cells.push([cx+dx,cy+dy]);
  const t1=nearestFloor({x:cx,y:cy});if(!t1)return false;const st=stamp(cells,'thornMoss','rotWall');if(!st)return false;
  const spots=doorSpots(st.set,st.walls);if(spots.length<4)return false;
  spots.sort((a,b)=>Math.hypot(a.x-t1.x,a.y-t1.y)-Math.hypot(b.x-t1.x,b.y-t1.y));const g1=spots[0];
  const t2=nearestFloor({x:cx+(cx-t1.x),y:cy+(cy-t1.y)},8,t1),g2=spots.slice().sort((a,b)=>Math.hypot(b.x-g1.x,b.y-g1.y)-Math.hypot(a.x-g1.x,a.y-g1.y))[0];
  for(const[g,t]of[[g1,t1],[g2,t2]]){if(!t)continue;put(g.x,g.y,TT.FLOOR,'thornMoss');floor.add(k(g.x,g.y));route.add(k(g.x,g.y));apron(g,'thornMoss');trail({x:g.x+g.ox*3,y:g.y+g.oy*3},t,{amp:2,k:1,r:1})}
  const room={x:cx-R,y:cy-R,w:2*R+1,h:2*R+1,cx,cy:cy+2};state.rooms.push(room);roomsOut.push(room);halls.push({x:cx,y:cy,r:R,gates:[g1,g2]});
  loot.push({x:cx-2,y:cy+1},{x:cx+2,y:cy-1},{x:cx+1,y:cy+3},{x:cx-1,y:cy-3});return true};
 // the spiral: one corridor winding in to a prize at the middle; it is long, dark and has company
 const buildSpiral=(cx,cy)=>{const N=11,x0=cx-5,y0=cy-5,lens=[10,10,8,8,6,6,4,4,2],dirs=[[1,0],[0,1],[-1,0],[0,-1]],base=[[0,0]];
  let px=0,py=0;lens.forEach((n,i)=>{const[dx,dy]=dirs[i%4];for(let s=0;s<n;s++){px+=dx;py+=dy;base.push([px,py])}});
  const target=nearestFloor({x:cx,y:cy});if(!target||!freeBox(x0,y0,N,N,1))return false;
  let best=null;for(let t=0;t<8;t++){const pts=base.map(([x,y])=>{let a=x,b=y;if(t&1)a=N-1-a;if(t&2)b=N-1-b;if(t&4)[a,b]=[b,a];return[x0+a,y0+b]});const d=Math.hypot(pts[0][0]-target.x,pts[0][1]-target.y);if(!best||d<best.d)best={d,pts}}
  const pts=best.pts;for(const[x,y]of pts){put(x,y,TT.FLOOR,'thornMoss');floor.add(k(x,y));route.add(k(x,y))}
  for(let yy=y0;yy<y0+N;yy++)for(let xx=x0;xx<x0+N;xx++)reserved.add(k(xx,yy));
  const s=pts[0],ox=Math.sign(s[0]-cx)||1,oy=Math.sign(s[1]-cy)||1;
  for(let q=1;q<=3;q++){if(reserved.has(k(s[0]+ox*q,s[1]+oy*q))||reserved.has(k(s[0]+ox*q,s[1]+oy*(q-1))))continue;put(s[0]+ox*q,s[1]+oy*q,TT.FLOOR,'thornTrail');floor.add(k(s[0]+ox*q,s[1]+oy*q));route.add(k(s[0]+ox*q,s[1]+oy*q));put(s[0]+ox*q,s[1]+oy*(q-1),TT.FLOOR,'thornTrail');floor.add(k(s[0]+ox*q,s[1]+oy*(q-1)))}
  trail({x:s[0]+ox*3,y:s[1]+oy*3},target,{amp:1.5,k:1,r:1});
  const end=pts[pts.length-1];spirals.push({x:end[0],y:end[1],path:pts.map(([x,y])=>({x,y}))});
  for(const q of[1,2,3])bonus.push({x:pts[pts.length-q][0],y:pts[pts.length-q][1]});state.rooms.push({x:x0,y:y0,w:N,h:N,cx:end[0],cy:end[1]});return true};
 // the raft crossing: a five-wide channel with a raft that ferries between two plank docks; the far dock is a shortcut or a treasure island
 const buildRaftCrossing=(cx,cy)=>{const len=ri(9,13),min=cy-(len>>1),max=min+len-1,x=cx;
  if(!freeBox(x-3,min-3,7,len+6,1))return false;
  const south=nearestFloor({x,y:max+4}),north=nearestFloor({x,y:min-4},6,south);if(!south)return false;
  for(let y=min;y<=max;y++)for(let dx=-2;dx<=2;dx++){put(x+dx,y,TT.WATER,'stream');reserved.add(k(x+dx,y))}
  for(const y of[min-1,max+1])for(let dx=-2;dx<=2;dx++){put(x+dx,y,TT.FLOOR,'rotPlank');floor.add(k(x+dx,y));reserved.add(k(x+dx,y));route.add(k(x+dx,y))}
  for(let dx=-3;dx<=3;dx++)for(const y of[min-2,max+2])reserved.add(k(x+dx,y));
  trail({x,y:max+2},south,{amp:2,k:1,r:1});
  let linked=false;if(north&&Math.hypot(north.x-x,north.y-min)<26&&rnd()<.5){trail({x,y:min-2},north,{amp:2,k:1,r:1});linked=true}
  for(let y=min;y<=max;y++)for(let dx=-2;dx<=2;dx++)put(x+dx,y,TT.WATER,'stream');
  const ry=min+ri(0,len-1);put(x,ry,TT.RAFT,'stream');state.rafts.push({x,y:ry,min,max,dir:rnd()<.5?1:-1});
  raftsOut.push({x,min,max,linked});
  if(!linked){islandLoot.push({x:x-1,y:min-1},{x:x+1,y:min-1},{x,y:min-1})}else loot.push({x:x-1,y:min-1});
  state.rooms.push({x:x-3,y:min-1,w:7,h:len+2,cx:x,cy:min-1});return true};
 {const plan=[['hall',buildRoundHall,.55],['spiral',buildSpiral,.55],['raft',buildRaftCrossing,.55],['vault',(x,y)=>buildVault(x,y,L2?regionZone:pick([0,1,4]),{side:true}),.85],['vault',(x,y)=>buildVault(x,y,L2?regionZone:pick([0,1,4]),{side:true}),.55]],gaps=[];
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++)gaps.push([gx(i)+CS/2,gy(j)+CS/2]);if(L2){gaps.length=0;for(let n=0;n<160;n++)gaps.push([ri(12,W-13),ri(12,H-13)])}
  for(let a=gaps.length-1;a>0;a--){const b=ri(0,a);[gaps[a],gaps[b]]=[gaps[b],gaps[a]]}
  for(const[,fn,p]of plan){if(LAIR||rnd()>=p)continue;for(const[gx0,gy0]of gaps){const x=gx0+ri(-1,1),y=gy0+ri(-1,1);if(nearStream(x,y))continue;if(fn(x,y))break}}
  for(let n=LAIR?0:ri(0,2);n>0;n--)for(const[gx0,gy0]of gaps){const x=gx0+ri(-1,1),y=gy0+ri(-1,1);if(!nearStream(x,y)&&buildShapedCabin(x,y))break}}
 // cabins and clearings sit in the walls between corridors, each tied to the maze by a short winding side trail
 // the caps count only what this build adds: cabins and clearings kept from the floor's seen part (a rebuilt floor) do not use them up
 if(L2){const c0=T.cabins.length,l0=T.clearings.length,cab=()=>T.cabins.length-c0<45,cl=()=>T.clearings.length-l0<9;for(let t=0;t<2500&&(cab()||cl());t++){const x=ri(10,W-11),y=ri(10,H-11),r=rnd();if(r<.6&&cab())buildCabin(x,y);else if(r<.78&&cl())buildClearing(x,y)}}
 else if(!LAIR)for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const x=gx(i)+CS/2+ri(-1,1),y=gy(j)+CS/2+ri(-1,1);if(nearStream(x,y))continue;const r=rnd();if(r<.16)buildCabin(x,y);else if(r<.5)buildClearing(x,y)}
 for(let tries=0;tries<60&&T.cabins.length<4&&!L2&&!LAIR;tries++){const i=ri(0,cols-2),j=ri(0,rows-2),x=gx(i)+CS/2,y=gy(j)+CS/2;if(!nearStream(x,y))buildCabin(x,y)}
 // loops between neighbouring clearings
 for(let i=0;i<nodes.length;i++)for(let j2=i+1;j2<nodes.length;j2++){const a=nodes[i],b=nodes[j2];if(Math.hypot(a.x-b.x,a.y-b.y)<24&&rnd()<.2)trail(a,b,{amp:3,k:1,r:1})}
 if(L2){
  const passable=(x,y)=>{const t=m[y]?.[x];return t===TT.FLOOR||t===TT.DOOR||t===TT.PORTAL};
  for(let pass=0;pass<3;pass++){
   const comp=new Int32Array(W*H).fill(-1),comps=[];
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(comp[y*W+x]!==-1||!passable(x,y))continue;const id=comps.length,list=[],stack=[[x,y]];comp[y*W+x]=id;while(stack.length){const[qx,qy]=stack.pop();list.push([qx,qy]);for(const[ddx,ddy]of DIRS4){const nx=qx+ddx,ny=qy+ddy;if(nx<1||ny<1||nx>=W-1||ny>=H-1||comp[ny*W+nx]!==-1||!passable(nx,ny))continue;comp[ny*W+nx]=id;stack.push([nx,ny])}}comps.push(list)}
   if(comps.length<2)break;
   let main=0;for(let i=1;i<comps.length;i++)if(comps[i].length>comps[main].length)main=i;
   const mainCells=comps[main].filter(([x,y])=>!reserved.has(k(x,y))&&m[y][x]===TT.FLOOR&&!T.bridges[k(x,y)]);let linked=0;
   for(let i=0;i<comps.length;i++){if(i===main)continue;if(comps[i].length<30)continue;const cs=comps[i].filter(([x,y])=>!reserved.has(k(x,y))&&m[y][x]===TT.FLOOR);if(!cs.length)continue;const a=cs[0];let best=null,bd=1e9;for(const q of mainCells){const d=Math.hypot(q[0]-a[0],q[1]-a[1]);if(d<bd){bd=d;best=q}}if(best){trail({x:a[0],y:a[1]},{x:best[0],y:best[1]},{amp:2,k:1,r:1});linked++}}
   if(!linked)break}
  // the colour map: patch cells keep what they had, the start hall is blood, great halls carry their own theme, the rest leans to this stretch's theme
  const zm=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)zm[y*W+x]=regionZone&&thornNoise(x+T.ox,y+T.oy,34,T.zoneSeed)<.66?regionZone:0;
  if(PATCH)for(const c of PATCH.cells)zm[(c.y+PATCH.shift.dy)*W+c.x+PATCH.shift.dx]=c.z;
  else for(let y=fz.y0;y<=fz.y1;y++)for(let x=fz.x0;x<=fz.x1;x++)zm[y*W+x]=T.start.theme;
  for(const b of T.bigs)if(!b.old)for(let y=b.y-2;y<b.y+b.h+2;y++)for(let x=b.x-2;x<b.x+b.w+2;x++)if(y>0&&x>0&&y<H&&x<W)zm[y*W+x]=b.theme;
  let zs='';for(let i=0;i<zm.length;i+=8192)zs+=String.fromCharCode(...Array.from(zm.subarray(i,i+8192),v=>v+48));T.zoneMap=zs;
  // what each great hall holds right now: stairs or two vials, set by theme and direction of travel; with no mark left at all, the mark of the hall's own theme instead
  const POT=window.MANRU_POTIONS||[],rewardKey=PATCH?thornRewardKey():run.dir+':1',hasMark=rewardKey.endsWith(':1'); // a fresh forest hands over its first mark at the start, so its halls count as held
  T.rewardKey=rewardKey;T.markTheme=state.player.relic?.thornTheme105||(PATCH?'':run.dir==='up'?'web':'blood');
  for(const b of T.bigs){if(b.side||b.dirGiven===rewardKey)continue;b.dirGiven=rewardKey;const r=b.reward;
   for(let i=state.items.length-1;i>=0;i--)if(state.items[i].thornRewardFor105===b.id)state.items.splice(i,1);
   state.branchPortals105=state.branchPortals105.filter(q=>q.bigId!==b.id);if(m[r.y][r.x]===TT.PORTAL)setTerrainTile58(m,r.x,r.y,TT.FLOOR);
   const stairs=run.dir==='down'&&b.theme===3?'down':run.dir==='up'&&b.theme===4?'bloodUp':null,tag={thornRewardFor105:b.id,thornRewardKey105:rewardKey};
   if(stairs){setTerrainTile58(m,r.x,r.y,TT.PORTAL);ter.surfaces[k(r.x,r.y)]='hallFloor';state.branchPortals105.push(stairs==='down'?{id:'down',kind:'branch',x:r.x,y:r.y,to:'thorn:3',arrival:'up',label:`${def.name} 3층`,bigId:b.id}:{id:'bloodUp',kind:'branch',x:r.x,y:r.y,to:'thorn:1',arrival:'down',label:`${def.name} 1층으로`,bigId:b.id})}
   if(!hasMark){ // a lost mark comes back where the potions would have been, in the hall's own colours, so nobody is shut in for good
    const markDef=RELICS.find(q=>q.thornTheme105===THORN_THEME_OF_ZONE[b.theme]),spot=stairs?{x:b.cx,y:b.cy}:r;
    if(markDef){const it={...clone(markDef),count:1,identified:true,...tag};globalThis.__MANRU_ITEM_IDENTITY991__?.markGear?.(it);PlacementService.placeItem(it,spot,{requireReachable:false})}}
   else if(!stairs){const give=run.dir==='down'?(b.theme===4?'fungus':b.theme===2?'web':null):(b.theme===3?'fungus':b.theme===2?'blood':null),
     // the thorn and rot halls hand out one of the three marks' vials at random
     pickGive=give||(b.theme===0&&run.dir==='down'&&run.theme==='blood'?'fungus':(b.theme===0||b.theme===1)?(b.randomGive||(b.randomGive=pick(['fungus','web','blood']))):null),def2=pickGive&&POT.find(q=>q.thornPotion105===pickGive);
    // already carrying two or more of that vial: the hall leaves charcoal instead
    const held=def2?(state.player.inventory||[]).filter(i=>i?.thornPotion105===pickGive).reduce((a,i)=>a+(i.count||1),0):0,coal=held>=2&&foodDef('검게 탄 숯');
    if(coal)PlacementService.placeItem({...clone(coal),count:2,...tag},{x:r.x,y:r.y},{requireReachable:false});
    else if(def2)PlacementService.placeItem({...clone(def2),count:2,...tag},{x:r.x,y:r.y},{requireReachable:false})}}
 }
 // ---- zone-aware dressing: thorn bushes along the trails (never on the lane that carries the way on), the red ones likelier in the blood zone
 const zoneAt=(x,y)=>thornZoneAt(x,y,T),near4=(x,y,t)=>DIRS4.some(([dx,dy])=>m[y+dy]?.[x+dx]===t);
 for(const key of floor){if(route.has(key))continue;const[x,y]=key.split(',').map(Number);if(m[y][x]!==TT.FLOOR||T.bridges[key]||inFz(x,y)||!near4(x,y,TT.WALL)||isHallSurf(ter.surfaces[key]))continue;
  const z=zoneAt(x,y),r=rnd(),redP=z===4?.05:.014,greenP=.045;if(r<greenP){put(x,y,TT.HEDGE,ter.surfaces[key]);T.bushes[key]='green'}else if(r<greenP+redP){put(x,y,TT.HEDGE,ter.surfaces[key]);T.bushes[key]='red'}}
 // ---- furniture, lanterns and clutter: blocking pieces are TT.STONE_PILLAR cells named in T.props, soft clutter lives in T.deco
 const LAMPS={paper:{c:'#c9a0ff',r:4,p:.26},firefly:{c:'#9be07a',r:3.4,p:.22},skull:{c:'#ffb15a',r:3.6,p:.24},iron:{c:'#ff8a4a',r:4,p:.26}};
 const prop=(x,y,kind,lamp,force=false)=>{const key=k(x,y);if(m[y]?.[x]!==TT.FLOOR||T.bridges[key]||T.props[key]||T.bushes[key]||(!force&&route.has(key)))return false;put(x,y,TT.STONE_PILLAR,ter.surfaces[key]);T.props[key]=kind;if(lamp)T.lights.push({x,y,color:LAMPS[lamp].c,r:LAMPS[lamp].r,power:LAMPS[lamp].p});return true};
 const furniture=(x,y,tile,force=false)=>{const key=k(x,y);if(m[y]?.[x]!==TT.FLOOR||T.bridges[key]||T.props[key]||T.bushes[key]||(!force&&route.has(key)))return false;put(x,y,tile,ter.surfaces[key]);return true};
 const lampKind=()=>{const r=rnd();return r<.35?['lanternPaper','paper']:r<.60?['lanternFirefly','firefly']:r<.75?['lanternSkull','skull']:['lanternIron','iron']};
 const edge=[...floor].map(key=>{const[x,y]=key.split(',').map(Number);return{x,y}}).filter(p=>m[p.y][p.x]===TT.FLOOR&&!inFz(p.x,p.y)&&!route.has(k(p.x,p.y))&&!T.bridges[k(p.x,p.y)]&&near4(p.x,p.y,TT.WALL)&&!isHallSurf(ter.surfaces[k(p.x,p.y)]));
 for(let i=edge.length-1;i>0;i--){const j=ri(0,i);[edge[i],edge[j]]=[edge[j],edge[i]]}
 const placed=[],spaced=(p,d)=>!placed.some(q=>Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y))<d);
 const lampAt=(x,y,force)=>{const[kind,lamp]=lampKind();if(prop(x,y,kind,lamp,force)){placed.push({x,y,lamp:true});return true}return false};
 // a hall's own lamps stand beside the prize and the door, but in a drawing whose corridor runs there they would plug it and seal the stairs: such a cell is left empty
 const inLine=(x,y,dx,dy)=>m[y+dy]?.[x+dx]===TT.FLOOR&&m[y-dy]?.[x-dx]===TT.FLOOR&&m[y+dx]?.[x+dy]!==TT.FLOOR&&m[y-dx]?.[x-dy]!==TT.FLOOR;
 const hallLampAt=(x,y)=>!(inLine(x,y,1,0)||inLine(x,y,0,1))&&lampAt(x,y,true);
 for(const q of L2?[]:[up,down])for(const d of[[2,-2],[2,2],[-2,-2],[-2,2],[3,-1],[3,1]]){if(lampAt(q.x+d[0],q.y+d[1],false))break}
 for(const c of T.cabins){if(c.old)continue;const out=c.door.y>c.cy?1:-1;for(const sx of[-1,1])lampAt(c.door.x+sx,c.door.y+out,true)}
 for(const b of T.bigs){if(b.old)continue;if(b.lamps?.length){for(const l of b.lamps)lampAt(l.x,l.y,true);continue}for(const dx of[-2,2])hallLampAt(b.reward.x+dx,b.reward.y);for(const dx of[-1,1])hallLampAt(b.door.x+dx,b.door.y-1)}
 if(T.start&&!PATCH){for(const[dx,dy]of[[-3,-2],[3,-2],[-3,2],[3,2],[-1,-2],[1,-2]])lampAt(CX+dx,CY+dy,true);T.deco[k(CX,CY-1)]='firepit'}
 for(const key of Object.keys(T.bridges)){const[x,y]=key.split(',').map(Number);if(rnd()<.35){const c=edge.find(e=>Math.abs(e.x-x)<=3&&Math.abs(e.y-y)<=4&&spaced(e,7));if(c)lampAt(c.x,c.y,false)}}
 let lamps=0;for(const p of edge){if(lamps>46)break;if(spaced(p,10)&&lampAt(p.x,p.y,false))lamps++}
 const CLUTTER={0:[['mound',3],['stump',4],['log',3],['signpost',2],['grave',3],['scarecrow',1],['cage',2]],1:[['mound',3],['stump',5],['log',5],['barrel',3],['cart',2],['grave',3],['cage',1]],2:[['mound',3],['stump',5],['log',3],['barrel',2]],3:[['mound',2],['cocoon',6],['hive',4],['stump',2],['cage',2],['grave',2]],4:[['mound',3],['grave',4],['cage',3],['scarecrow',2],['cocoon',2],['stump',2],['log',2]]};
 for(const p of edge){if(placed.length>120)break;if(m[p.y][p.x]!==TT.FLOOR||!spaced(p,4)||rnd()>.22)continue;const bag=(CLUTTER[zoneAt(p.x,p.y)]||CLUTTER[0]).flatMap(([n,w])=>Array(w).fill(n));if(prop(p.x,p.y,pick(bag)))placed.push(p)}
 for(const c of T.clearings){if(c.old)continue;
  if(rnd()<.5)prop(c.x+2,c.y-2,'well',null);else T.deco[k(c.x-2,c.y+1)]='firepit';
  for(const d of[[-2,-2],[3,1],[-3,0],[2,2]])if(rnd()<.6)prop(c.x+d[0],c.y+d[1],rnd()<.7?'stump':'log',null);
 }
 for(const c of T.cabins){if(c.old)continue;
  const out=c.door.y>c.cy?1:-1,rowNext=c.door.y-out,pieces=['bed','table','shelf','cauldron'].sort(()=>rnd()-.5),spots=[];
  if(c.cells){for(const[xx,yy]of c.cells){if(Math.abs(xx-c.door.x)+Math.abs(yy-c.door.y)<=3||(xx===c.cx&&yy===c.cy))continue;if(near4(xx,yy,TT.WALL))spots.push({x:xx,y:yy})}}else
  for(let yy=c.y+1;yy<c.y+c.h-1;yy++)for(let xx=c.x+1;xx<c.x+c.w-1;xx++){if(Math.abs(xx-c.door.x)<=1&&(yy===rowNext||Math.abs(yy-c.door.y)<=2))continue;if(xx===c.door.x)continue;if(near4(xx,yy,TT.WALL))spots.push({x:xx,y:yy})}
  spots.sort(()=>rnd()-.5);for(const kind of pieces){const sp=spots.find(q=>placed.every(o=>Math.abs(o.x-q.x)+Math.abs(o.y-q.y)>1));if(!sp)break;const ok=kind==='shelf'?furniture(sp.x,sp.y,TT.RACK,true):kind==='cauldron'?furniture(sp.x,sp.y,TT.COOKPOT,true):prop(sp.x,sp.y,kind,null,true);if(ok){placed.push(sp);if(kind==='cauldron'){const key=k(sp.x,sp.y);T.cauldrons[key]={used:false};if(rnd()<.35)state.terrainReactions105.unlit[key]=true}}}
 }
 for(const h of T.halls){if(h.old)continue;prop(h.x,h.y,'well',null,true);for(const[dx,dy]of[[3,3],[-3,-3],[3,-3],[-3,3]])lampAt(h.x+dx,h.y+dy,false);
  for(let i=0;i<8;i++){const a=i*.785+.4;if(rnd()<.65)prop(h.x+Math.round(Math.cos(a)*2.6),h.y+Math.round(Math.sin(a)*2.6),rnd()<.7?'stump':'log',null)}}
const DECO={0:[['flowers',5],['ferns',4],['mushrooms',2]],1:[['puddle',4],['mushrooms',3],['bones',2],['ferns',3]],2:[['mushrooms',9],['ferns',3]],3:[['web',6],['bones',3],['mushrooms',2]],4:[['bones',4],['flowers',3],['puddle',2],['web',1]]};
 // clutter comes in patches, not sprinkled on every cell: a patch noise decides where, a low base chance keeps a few strays
 for(const key of floor){const[x,y]=key.split(',').map(Number);if(m[y][x]!==TT.FLOOR||T.bridges[key]||T.deco[key]||inFz(x,y)||isHallSurf(ter.surfaces[key]))continue;
  const patch=thornNoise(x*1.0,y*1.0,9,T.zoneSeed+5)>.76;if(rnd()>(patch?.18:.005))continue;
  const kind=pick((DECO[zoneAt(x,y)]||DECO[0]).flatMap(([n,w])=>Array(w).fill(n)));if(kind==='web'&&!near4(x,y,TT.WALL))continue;T.deco[key]=kind;if(kind==='mushrooms'&&T.lights.length<110&&rnd()<.3)T.lights.push({x,y,color:'#7fd6ff',r:2.6,power:.14})}
// ---- thorn traps: small plates of spikes set into the trails (floors 1 and 2)
 if(true){const nTrap=level===1?30:level===3?70:12,okCell=(x,y)=>{const key=k(x,y);return m[y]?.[x]===TT.FLOOR&&floor.has(key)&&!inFz(x,y)&&(level!==3||y>=THORN3_SPLIT+4)&&!T.bridges[key]&&!T.deco[key]&&!T.props[key]&&!T.bushes[key]&&(ter.surfaces[key]==='thornTrail'||ter.surfaces[key]==='thornMoss')&&Math.hypot(x-up.x,y-up.y)>10&&Math.hypot(x-down.x,y-down.y)>6};
  const cand=[...floor].map(key=>{const[x,y]=key.split(',').map(Number);return{x,y}}).filter(q=>okCell(q.x,q.y));
  // the big ones first: a 2x2 slab of great thorns, drawn as four quarters of one picture (bigSpike0..3 = top-left, top-right, bottom-left, bottom-right)
  const nBig=level===1?6:level===3?40:7;
  for(let n=0,tries=0;n<nBig&&tries<400;tries++){const c=cand[ri(0,cand.length-1)];if(!c)break;const cells=[[0,0],[1,0],[0,1],[1,1]];if(!cells.every(([dx,dy])=>okCell(c.x+dx,c.y+dy)))continue;
   cells.forEach(([dx,dy],i)=>{ter.surfaces[k(c.x+dx,c.y+dy)]='bigSpike'+(dy*2+dx)});n++}
  // the small plates sit mostly along the sides of the trails, where the forest presses in, and every so often right in the way
  const edge=q=>near4(q.x,q.y,TT.GARDEN_TREE)||near4(q.x,q.y,TT.WALL),edgeCand=cand.filter(q=>edge(q)&&ter.surfaces[k(q.x,q.y)]==='thornTrail');
  for(let n=0;n<nTrap&&cand.length;n++){const pool=edgeCand.length&&rnd()<.78?edgeCand:cand,c=pool.splice(ri(0,pool.length-1),1)[0];if(!c)continue;const shape=pick([[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]]]);
   for(const[dx,dy]of shape)if(okCell(c.x+dx,c.y+dy)&&!String(ter.surfaces[k(c.x+dx,c.y+dy)]).startsWith('bigSpike')){ter.surfaces[k(c.x+dx,c.y+dy)]='thornSpike'}}}
// ---- the forest: tall trees stand only where their crown (the rectangle above the trunk) covers nothing but forest, so a trail, a
 //      cabin or a lantern is never hidden; low undergrowth sprites hug the trails instead. Sizes, shapes and mirroring vary widely.
 const depth=new Int8Array(W*H).fill(-1),queue=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sf=ter.surfaces[k(x,y)];if(m[y][x]!==TT.WALL||isHallSurf(sf)){depth[y*W+x]=0;queue.push(y*W+x)}}
 for(let i=0;i<queue.length;i++){const id=queue[i],x=id%W,y=(id/W)|0,d=depth[id];if(d>=8)continue;for(const[dx,dy]of DIRS4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nid=ny*W+nx;if(depth[nid]===-1){depth[nid]=d+1;queue.push(nid)}}}
 const plain=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&(m[y][x]===TT.WALL||m[y][x]===TT.GARDEN_TREE)&&!isHallSurf(ter.surfaces[k(x,y)]);
 const TREE_BOX=[[1,1.2],[2,3],[2.75,4.1],[4,6]];
 const crownClear=(tx,ty,tw,ch)=>{for(let yy=Math.floor(ty-ch);yy<=Math.floor(ty-.15);yy++)for(let xx=Math.floor(tx-tw/2);xx<=Math.floor(tx+tw/2);xx++)if(!plain(xx,yy))return false;return true};
 const cellsOrder=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(m[y][x]===TT.WALL&&!isHallSurf(ter.surfaces[k(x,y)])&&!inFz(x,y)&&depth[y*W+x]>=1&&depth[y*W+x]<=7)cellsOrder.push({x,y,d:depth[y*W+x]});
 for(let i=cellsOrder.length-1;i>0;i--){const j=ri(0,i);[cellsOrder[i],cellsOrder[j]]=[cellsOrder[j],cellsOrder[i]]}
 // the first four rows of forest beside every trail are real tree tiles (movement blocked, sight passes between them), like the pines
 // of 산채 2층; only the forest further in is dense wall that stops the view
 for(const c of cellsOrder)if(c.d<=4&&c.x>2&&c.y>2&&c.x<W-3&&c.y<H-3)put(c.x,c.y,TT.GARDEN_TREE,'thicket');
 const reg=tree=>T.forest.push(tree);
 const mk=(cx,cy,cls,v,sc,jit)=>({x:+(cx+.5+(rnd()-.5)*jit).toFixed(2),y:+(cy+.92+(rnd()-.5)*.12).toFixed(2),c:cls,t:zoneAt(cx,cy),v,s:+sc.toFixed(2),f:rnd()<.5?1:0});
 const open4=(x,y)=>!plain(x,y);
 for(const c of cellsOrder){if(m[c.y][c.x]!==TT.GARDEN_TREE)continue;
  // one sprite per tree tile: low things next to the trail, young and mid trees behind, tall trees deepest, and plenty of low things mixed in
  // everywhere so no row is the same tree repeated; a tree only grows where its crown falls on forest, never on a trail, cabin or lantern
  const low=()=>{if(rnd()<.16)reg(mk(c.x,c.y,0,ri(0,9),.85+rnd()*.35,.3))},tryTree=(cls,sc,jit)=>{const t=mk(c.x,c.y,cls,ri(0,7),sc,jit),[tw,th]=TREE_BOX[cls];if(!crownClear(t.x,t.y,tw*.9*t.s,th*.72*t.s))return false;reg(t);return true};
  const r=rnd();
  if(c.d===1){if(open4(c.x,c.y-1)||r>.35||!tryTree(1,.5+rnd()*.14,.3))low()}
  else if(c.d===2){if(r>.5||!tryTree(1,.75+rnd()*.3,.4))low()}
  else{ // deep rows: great trees (rare), tall trees (common), then mid trees; whatever cannot grow its crown falls back to the next smaller size
   const ok=r<.07?tryTree(3,.8+rnd()*.25,.5)||tryTree(2,.8+rnd()*.25,.4)||tryTree(1,.9+rnd()*.25,.4):r<.55?tryTree(2,.8+rnd()*.25,.4)||tryTree(1,.9+rnd()*.25,.4):r<.85?tryTree(1,.9+rnd()*.25,.4):false;if(!ok)low()}
 }
 T.forest.sort((a,b)=>a.y-b.y||a.x-b.x);
 // ---- portals and arrival
 const portal=(id,p,to,arrival,label)=>{setTerrainTile58(m,p.x,p.y,TT.PORTAL);ter.surfaces[k(p.x,p.y)]='thornMoss';state.branchPortals105.push({id,kind:'branch',...p,to,arrival,label})};
 if(!L2){portal('up',up,level===1?'main:11':`thorn:${level-1}`,level===1?'thorn':'down',level===1?'만루 11층으로':`${def.name} ${level-1}층으로`);
  if(level<def.count)portal('down',down,`thorn:${level+1}`,'up',`${def.name} ${level+1}층`)}
 else if(T.start&&!PATCH)portal('up',{x:CX,y:CY-3},'thorn:1','down',`${def.name} 1층으로`);
 Object.assign(state.player,up);state.fixedStart={...up};const way=L2?up:down;state.fixedExit={...way};state.stairs={...way};
 // ---- the way on must be walkable without cutting a single bush, and every cabin must be reachable
 let reach=ReachabilityService.playerSearch(up,{}).cells;
 if(!L2&&!reach.has(k(down.x,down.y)))throw Error('Thornwood: the way on is cut');
 for(const r of roomsOut)if(!L2&&!reach.has(k(r.cx,r.cy)))throw Error('Thornwood: a cabin is sealed');
 // a hall whose door the first trails missed is joined to the reachable forest by one more trail before anything is given up
 for(let pass=0;pass<3;pass++){const cut=T.bigs.filter(b=>!b.old&&!reach.has(k(b.door.x,b.door.y)));if(!cut.length)break;
  for(const b of cut){let start=null,sd=1e9;for(const key of floor){const[x,y]=key.split(',').map(Number);if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)continue;const d=Math.hypot(x-b.door.x,y-b.door.y);if(d<sd&&d<=7&&m[y][x]===TT.FLOOR){sd=d;start={x,y}}}
   if(!start)continue;let tgt=null,td=1e9;for(const key of reach){const[x,y]=key.split(',').map(Number);if(m[y][x]!==TT.FLOOR||(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h))continue;const d=Math.hypot(x-start.x,y-start.y);if(d>=2&&d<td){td=d;tgt={x,y}}}
   if(tgt)trail(start,tgt,{amp:2,k:1,r:1})}
  reach=ReachabilityService.playerSearch(up,{}).cells}
 T.forest=T.forest.filter(t=>m[Math.floor(t.y-.5)]?.[Math.floor(t.x)]===TT.GARDEN_TREE); // a trail cut after the trees were set takes its trees with it
 for(const b of T.bigs)if(!b.old&&!reach.has(k(b.door.x,b.door.y)))throw Error('Thornwood: a great hall is sealed');
 // ---- loot and the first floor's gentle population
 const portalNear=p=>Math.hypot(p.x-up.x,p.y-up.y)<8||Math.hypot(p.x-down.x,p.y-down.y)<5;
 // floor 2 is endless, so what lies on the ground in each rebuilt stretch dwindles the same way the creatures' rewards do (the halls' own potions and marks are not part of this)
 const lootF=L2&&(run.gen||0)>0?Math.pow(THORN_YIELD_DECAY,run.gen):1,keepLoot=()=>lootF>=1||rnd()<lootF;
 for(const p of loot){if(!reach.has(k(p.x,p.y))||m[p.y][p.x]!==TT.FLOOR||!keepLoot())continue;if(rnd()<.55)dropFloorLoot(p);else PlacementService.placeItem({...clone(naturalFoodPick()),count:ri(1,2)},p,{requireReachable:false})}
 for(const p of bonus){if(reach.has(k(p.x,p.y))&&m[p.y][p.x]===TT.FLOOR&&keepLoot())dropFloorLoot(p)}
 for(const p of islandLoot)if(m[p.y][p.x]===TT.FLOOR&&keepLoot()){if(rnd()<.7)dropFloorLoot(p);else PlacementService.placeItem({...clone(naturalFoodPick()),count:ri(1,2)},p,{requireReachable:false})}
 const open=[...floor].map(key=>{const[x,y]=key.split(',').map(Number);return{x,y}}).filter(p=>m[p.y][p.x]===TT.FLOOR&&!T.bridges[k(p.x,p.y)]&&reach.has(k(p.x,p.y))&&!portalNear(p));
 // floor 2 never runs out of creatures, so each rebuilt stretch of forest is worth exponentially less (xp and drops; the remains are not touched)
 const yieldF=L2&&(run.gen||0)>0?Math.pow(THORN_YIELD_DECAY,run.gen):1;
 const spawn=(name,p)=>{const mon=spawnNamed(name,p,{placementMode:'exact',provenance:'subbranch-random-v3'});if(mon){mon.branch105='thorn';if(yieldF<1){mon.thornYield105=yieldF;mon.xp=Math.round((mon.xp||0)*yieldF);mon.rewardPolicy57={xp:yieldF>=.04,drops:rnd()<yieldF,kills:true}}}return mon};
 if(!L2){
  if(level===3){ // each stretch draws its own creatures; none are set in the great chamber itself
   const SPL=THORN3_SPLIT,away=open.filter(q=>Math.hypot(q.x-down.x,q.y-down.y)>14),lower=away.filter(q=>q.y>=SPL+2),upper=away.filter(q=>q.y<SPL);
   for(const[name,count]of THORN_ROSTER3_SPIDER)for(let n=0;n<count&&lower.length;n++)spawn(name,lower.splice(ri(0,lower.length-1),1)[0]);
   for(const[name,count]of THORN_ROSTER3_EARTH)for(let n=0;n<count&&upper.length;n++)spawn(name,upper.splice(ri(0,upper.length-1),1)[0]);
   for(let n=0;n<2&&upper.length;n++){const q=upper.splice(ri(0,upper.length-1),1)[0],mon=spawnNamed('토맥 괴수',q,{placementMode:'exact',legendDungeon47:'earth_gauntlet',provenance:'subbranch-random-v3'});if(mon)mon.branch105='thorn'}
  }else
  {const total=THORN_ROSTER.reduce((a,[,c])=>a+Math.ceil(c*1.7),0);for(let n=0;n<total&&open.length;n++){const p=open.splice(ri(0,open.length-1),1)[0];spawn(thornPickFoe(THORN_FOES1[zoneAt(p.x,p.y)]||THORN_FOES1[0],rnd()),p)}}
  if(level===1){const wc=[...water].map(key=>{const[x,y]=key.split(',').map(Number);return{x,y}});for(let n=0;n<2&&wc.length;n++)spawn('검은소금쟁이',wc.splice(ri(0,wc.length-1),1)[0])}
  if(level===3){ // the great mantis lies in the farthest clearing, with the eggs of its brood about it
   const far=T.clearings.filter(c=>reach.has(k(c.x,c.y))).sort((a,b2)=>Math.hypot(b2.x-up.x,b2.y-up.y)-Math.hypot(a.x-up.x,a.y-up.y))[0]||down;
   const m2=spawn('큰사마귀',{x:far.x,y:far.y});if(m2){m2.alerted=false;T.boss=true}
   // the tunnels that pierce the great chamber's walls each end in a wasp tree
   for(const c of T.nests)spawn('말벌나무',{x:c.x,y:c.y})}
 }
 else{
  const farOpen=open.filter(p=>!inFz(p.x,p.y)&&Math.hypot(p.x-CX,p.y-CY)>12);
  for(let n=0;n<62&&farOpen.length;n++){const p=farOpen.splice(ri(0,farOpen.length-1),1)[0];spawn(thornPickFoe(THORN_FOES2[zoneAt(p.x,p.y)]||THORN_FOES2[0],rnd()),p)}
  const wc=[...water].map(key=>{const[x,y]=key.split(',').map(Number);return{x,y}}).filter(q=>!inFz(q.x,q.y));for(let n=0;n<3&&wc.length;n++)spawn('검은소금쟁이',wc.splice(ri(0,wc.length-1),1)[0]);for(let n=0;n<2&&wc.length;n++)spawn('식인 물고기',wc.splice(ri(0,wc.length-1),1)[0]);
  for(const b of T.bigs){if(b.old||b.guarded||b.vault)continue;b.guarded=true;const cs=open.filter(p=>p.x>b.x&&p.y>b.y&&p.x<b.x+b.w-1&&p.y<b.y+b.h-1&&Math.hypot(p.x-b.door.x,p.y-b.door.y)>4);for(const[name,count]of b.guards)for(let n=0;n<count*(b.grand?2:1)&&cs.length;n++)spawn(name,cs.splice(ri(0,cs.length-1),1)[0])}
 }
 // vault guests: guards stand on their marked spots, ant mounds and wasp trees where the drawing puts them (the strong ones only from floor 2)
 for(const b of T.bigs){if(b.old||b.populated||!b.vault)continue;b.populated=true;const names=b.guards.flatMap(([n,c])=>Array(c).fill(n));
  b.spawns.forEach((q,i)=>{if(names.length&&reach.has(k(q.x,q.y)))spawn(names[i%names.length],q)});
  if(level>=2){for(const q of b.mounds)if(reach.has(k(q.x,q.y)))spawn(MOUND_OF[b.theme]||'개미굴',q);for(const q of b.wasps)if(reach.has(k(q.x,q.y)))spawn('말벌나무',q)}}
 if(L2&&!PATCH&&!([...state.player.inventory,state.player.relic].some(i=>i?.thornTheme105))){const def2=RELICS.find(r=>r.thornTheme105===(run.dir==='up'?'web':'blood')),it={...clone(def2),count:1,identified:true};globalThis.__MANRU_ITEM_IDENTITY991__?.markGear?.(it);PlacementService.placeItem(it,{x:CX,y:CY-1},{requireReachable:false})}
 for(const sp of T.spirals)for(const f of[.3,.55,.8]){const c=sp.path[Math.floor(sp.path.length*f)];if(c&&m[c.y][c.x]===TT.FLOOR)spawn(f===.55?'독거미':'쐐기벌레',c)}
 state.generationInProgress57=false;
}
