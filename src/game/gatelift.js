// 16층 · 성문 승강장. 성채의 바깥 성문에서 시작해 거대한 승강 갱도를 건너 경계대 막사와 내성 종루로 올라간다.
// 남쪽부터: 공성 진지(시작) → 해자와 도개교(도르래를 감아야 내려온다) → 외성벽 성문 → 하층 승강장 →
// 승강 갱도(공허) → 상층 통로 → 경계대 막사 · 무기고 · 종루 앞뜰 → 내성(계단). 종을 쳐야 내성 문이 열린다.
// 갱도를 건너는 길은 셋이다.
//  · 서쪽 승강기: 하층에서 상층까지 한 번에 오르지만 가장 길고, 도착하면 경계대 막사 한가운데다.
//  · 가운데 환승로: 짧은 승강기 → 서쪽 망루섬 → 가로 셔틀 → 동쪽 망루섬 → 짧은 승강기. 섬마다 경비가 있다.
//  · 동쪽 평형추 다리: 평형추 창고의 무게판에 상자(또는 몹, 또는 나)가 올라가 있는 동안만 다리가 내려온다.
// 승강기 문은 승강판이 그 층에 닿아 있을 때만 열린다. 문간에 누가 서 있으면 닫히지 않는다.
const GATELIFT16=Object.freeze({
  size:[95,67],
  shaft:{x:3,y:15,w:89,h:24},
  railN:14,railS:39,
  lifts:[
    {id:'west',name:'서쪽 승강기',axis:'y',x:10,y:36,min:15,max:36,speed:2,dwell:3,doors:[{at:15,cells:[[10,14],[11,14],[12,14]]},{at:36,cells:[[10,39],[11,39],[12,39]]}]},
    {id:'low',name:'가운데 하층 승강기',axis:'y',x:32,y:36,min:31,max:36,speed:1,dwell:3,doors:[{at:31,cells:[[32,30],[33,30],[34,30]]},{at:36,cells:[[32,39],[33,39],[34,39]]}]},
    {id:'shuttle',name:'망루 셔틀',axis:'x',x:39,y:25,min:39,max:53,speed:2,dwell:3,doors:[{at:39,cells:[[38,25],[38,26],[38,27]]},{at:53,cells:[[56,25],[56,26],[56,27]]}]},
    {id:'high',name:'가운데 상층 승강기',axis:'y',x:60,y:20,min:15,max:20,speed:1,dwell:3,doors:[{at:15,cells:[[60,14],[61,14],[62,14]]},{at:20,cells:[[60,23],[61,23],[62,23]]}]}
  ],
  islands:[{x:28,y:23,w:11,h:8,name:'서쪽 망루섬'},{x:56,y:23,w:11,h:8,name:'동쪽 망루섬'}],
  bridge:{x:80,w:3,plate:{x:81,y:42},doors:[[80,14],[81,14],[82,14],[80,40],[81,40],[82,40]],retract:3},
  pillars:[[19,19],[19,33],[47,17],[46,35],[72,21],[71,34],[88,27],[6,27]],
  start:{x:47,y:63},exit:{x:47,y:3},bell:{x:47,y:11},winch:{x:43,y:57},
  gate:[[46,8],[47,8],[48,8]],drawbridge:[[46,53],[47,53],[48,53],[46,54],[47,54],[48,54],[46,55],[47,55],[48,55]]
});

function buildGateLift(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],G=GATELIFT16;
  const W=COLS,H=ROWS;
  const put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  const rect=(x,y,w,h,t)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)put(xx,yy,t)};
  const box=(x,y,w,h,floor)=>{rect(x,y,w,h,TT.WALL);rect(x+1,y+1,w-2,h-2,floor)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT.WALL);

  // ---- 남쪽: 공성 진지와 해자
  rect(1,56,93,10,TT.GRASS);
  for(let y=56;y<66;y++)for(let x=1;x<94;x++)if(hash2(x,y,1601)<.32)put(x,y,TT.LIGHT_GRASS);
  rect(46,56,3,10,TT.STONE_PATH);rect(44,58,7,5,TT.STONE_PATH);
  for(const [x,y] of [[8,58],[14,62],[22,59],[31,63],[62,60],[70,63],[79,58],[88,61],[4,64],[90,57]])put(x,y,TT.GARDEN_TREE);
  for(const [x,y] of [[11,60],[27,57],[36,61],[58,57],[67,59],[84,64],[76,61]])put(x,y,TT.ROCK);
  // 경계대가 버리고 간 공성 진지: 천막 자리(목책), 보급 상자, 무기대, 등불
  for(const c of [[16,58],[72,58]]){const [cx,cy]=c;rect(cx-3,cy,7,5,TT.WOOD_FLOOR);for(let x=cx-3;x<=cx+3;x++){put(x,cy-1,TT.LOW_FENCE)}put(cx-3,cy+2,TT.RACK);put(cx+3,cy+1,TT.CRATE);put(cx+3,cy+3,TT.CRATE);put(cx,cy+2,TT.BENCH);put(cx-2,cy+4,TT.LANTERN_POST)}
  for(const [x,y] of [[44,64],[50,64],[44,57],[50,57]])put(x,y,TT.LANTERN_POST);
  put(G.winch.x,G.winch.y,TT.SWITCH);
  rect(1,53,93,3,TT.WATER);
  for(const [x,y] of G.drawbridge)put(x,y,TT.DRAWBRIDGE_UP);
  rect(1,52,93,1,TT.STONE_PATH);

  // ---- 외성벽과 성문루
  rect(1,49,93,3,TT.WALL);
  for(const tx of [4,22,40,50,68,86])rect(tx,48,5,5,TT.WALL);
  rect(46,48,3,5,TT.STONE_PATH);rect(45,52,5,1,TT.STONE_PATH);
  for(const x of [10,16,28,34,58,64,76,82])put(x,49,TT.WALL_BANNER);

  // ---- 하층 승강장
  rect(1,40,68,8,TT.STONE_PATH);
  for(let y=40;y<48;y++)for(let x=1;x<69;x++)if(hash2(x,y,1602)<.22)put(x,y,TT.MOON_STONE);
  box(2,41,9,6,TT.WOOD_FLOOR);put(6,41,TT.DOOR);put(4,43,TT.RACK);put(8,43,TT.BED);put(4,45,TT.CRATE);put(8,45,TT.JAR);
  for(const x of [16,24,42,52,60])put(x,41,TT.BRAZIER);
  for(const x of [20,28,38,56,64])for(const y of [43,46])put(x,y,TT.STONE_PILLAR);
  // 경계대 바리케이드: 승강기 앞을 막아 선 상자와 목책
  for(const [x,y,t] of [[30,42,TT.CRATE],[31,42,TT.LOW_FENCE],[35,42,TT.LOW_FENCE],[36,42,TT.CRATE],[14,43,TT.CRATE],[14,44,TT.LOW_FENCE],[46,44,TT.LOW_FENCE],[47,44,TT.CRATE],[48,44,TT.LOW_FENCE]])put(x,y,t);

  // ---- 평형추 창고
  box(69,40,24,9,TT.WOOD_FLOOR);put(69,44,TT.DOOR);put(69,45,TT.DOOR);
  for(const [x,y] of G.bridge.doors.filter(([,y])=>y===40))put(x,y,TT.WOOD_FLOOR);
  for(const [x,y] of [[72,41],[73,41],[90,41],[91,41],[91,42],[72,47],[73,47],[90,47],[91,47],[91,46]])put(x,y,TT.CRATE);
  for(const x of [75,77,85,87])for(const y of [44,45,46])put(x,y,TT.RACK);
  put(81,45,TT.CRATE);put(79,44,TT.CRATE);put(84,42,TT.CRATE);
  put(G.bridge.plate.x,G.bridge.plate.y,TT.GILDED_FLOOR);
  for(const [x,y] of [[78,41],[84,41]])put(x,y,TT.IRON_HOOK);

  // ---- 승강 갱도
  const S=G.shaft;rect(S.x,S.y,S.w,S.h,TT.VOID);
  rect(1,G.railN,93,1,TT.STONE_PATH);rect(1,G.railS,68,1,TT.STONE_PATH);
  for(let x=S.x;x<S.x+S.w;x++){put(x,G.railN,TT.LOW_FENCE);if(x<69)put(x,G.railS,TT.LOW_FENCE)}
  for(let x=69;x<93;x++){put(x,G.railS,TT.STONE_PATH);put(x,G.railS,TT.LOW_FENCE)}
  for(const isl of G.islands){rect(isl.x,isl.y,isl.w,isl.h,TT.STONE_PATH);for(let y=isl.y;y<isl.y+isl.h;y++)for(let x=isl.x;x<isl.x+isl.w;x++){const edge=x===isl.x||y===isl.y||x===isl.x+isl.w-1||y===isl.y+isl.h-1;if(edge)put(x,y,TT.LOW_FENCE);else if(hash2(x,y,1603)<.3)put(x,y,TT.MOON_STONE)}
    const cx=isl.x+Math.floor(isl.w/2),cy=isl.y+Math.floor(isl.h/2);put(cx,cy-1,TT.BRAZIER);put(isl.x+2,isl.y+2,TT.RACK);put(isl.x+isl.w-3,isl.y+isl.h-3,TT.CRATE);put(isl.x+2,isl.y+isl.h-3,TT.LANTERN_POST)}
  for(const [x,y] of G.pillars)put(x,y,TT.STONE_PILLAR);
  for(let y=S.y;y<S.y+S.h;y++)for(let x=G.bridge.x;x<G.bridge.x+G.bridge.w;x++)put(x,y,TT.VOID);

  // ---- 상층 통로와 경계대 구역
  rect(1,12,93,2,TT.STONE_PATH);
  rect(1,1,93,11,TT.STONE_PATH);
  for(let y=1;y<12;y++)for(let x=1;x<94;x++)if(hash2(x,y,1604)<.25)put(x,y,TT.MOON_STONE);
  // 경계대 막사(서): 침상 셋 칸
  box(2,1,30,11,TT.WOOD_FLOOR);for(const x of [12,22])rect(x,1,1,11,TT.WALL);
  for(const [rx,dx] of [[3,7],[13,17],[23,27]]){put(dx,11,TT.DOOR);for(let x=rx;x<rx+9;x+=2)put(x,2,TT.BED);put(rx,9,TT.RACK);put(rx+8,9,TT.JAR);put(rx+4,6,TT.TABLE);put(rx+3,6,TT.BENCH);put(rx+5,6,TT.BENCH)}
  put(12,5,TT.DOOR);put(22,5,TT.DOOR);
  // 무기고(동)
  box(63,1,31,11,TT.DARK_WOOD);for(const x of [73,83])rect(x,1,1,11,TT.WALL);
  for(const [rx,dx] of [[64,68],[74,78],[84,88]]){put(dx,11,TT.DOOR);for(let x=rx+1;x<rx+9;x+=2)put(x,2,TT.RUMOR_WEAPON_RACK);put(rx,5,TT.RACK);put(rx,7,TT.RACK);put(rx+8,9,TT.CRATE);put(rx+7,9,TT.CRATE)}
  put(73,6,TT.DOOR);put(83,6,TT.DOOR);
  // 내성: 계단과 문(종을 쳐야 열린다)
  box(39,1,17,8,TT.CARPET);for(let y=2;y<8;y++){put(40,y,TT.MOON_STONE);put(54,y,TT.MOON_STONE)}
  put(42,3,TT.STATUE);put(52,3,TT.STATUE);put(44,2,TT.GOLD_LAMP);put(50,2,TT.GOLD_LAMP);put(43,1,TT.WALL_BANNER);put(51,1,TT.WALL_BANNER);
  for(const [x,y] of G.gate)put(x,y,TT.LOCKED_GATE);
  // 종루 앞뜰
  rect(36,9,23,4,TT.MOON_STONE);put(G.bell.x,G.bell.y,TT.SWITCH);for(const x of [39,55])put(x,10,TT.BRAZIER);for(const x of [37,57])put(x,9,TT.LANTERN_POST);
  for(const [x,y] of [[34,3],[34,7],[60,3],[60,7]])put(x,y,TT.LANTERN_POST);for(const [x,y] of [[35,5],[59,5]])put(x,y,TT.STONE_PILLAR);

  // ---- 승강판(뗏목과 같은 발판: 공허 위를 오간다)
  const lifts=G.lifts.map(def=>{const cells=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)cells.push([a,b]);
    const raft={x:def.x,y:def.y,min:def.min,max:def.max,dir:-1,axis:def.axis,under:TT.VOID,speed:def.speed,dwell:def.dwell,dwellLeft:def.dwell,f16Lift:def.id,footprintCells57:cells,cargo:[]};
    for(const [dx,dy] of cells)put(raft.x+dx,raft.y+dy,TT.RAFT);state.rafts.push(raft);return raft});
  const doors=[];G.lifts.forEach((def,i)=>{for(const d of def.doors)doors.push({lift:i,at:d.at,cells:d.cells.map(([x,y])=>({x,y}))})});
  for(const d of doors)for(const c of d.cells)put(c.x,c.y,TT.LOCKED_GATE);
  const bridgeCells=[];for(let y=G.shaft.y;y<G.shaft.y+G.shaft.h;y++)for(let x=G.bridge.x;x<G.bridge.x+G.bridge.w;x++)bridgeCells.push({x,y});
  const bridgeDoors=G.bridge.doors.filter(([,y])=>y===G.railN).map(([x,y])=>({x,y}));for(const c of bridgeDoors)put(c.x,c.y,TT.LOCKED_GATE);
  for(let x=G.bridge.x;x<G.bridge.x+G.bridge.w;x++)put(x,G.railS,TT.LOCKED_GATE);
  bridgeDoors.push(...[0,1,2].map(i=>({x:G.bridge.x+i,y:G.railS})));

  // ---- 스위치: 도르래(도개교), 종(내성 문)
  state.switches.push({id:'f16-winch',kind:'f16-winch',x:G.winch.x,y:G.winch.y,used:false,targets:G.drawbridge.map(([x,y])=>({x,y}))});
  state.switches.push({id:'f16-bell',kind:'f16-bell',x:G.bell.x,y:G.bell.y,used:false});

  // ---- 방과 구역 이름
  const zone=(name,x,y,w,h,kind60)=>{state.featureRooms.push({name,x,y,w,h,kind60});state.rooms.push(roomRect(x,y,w,h))};
  zone('공성 진지',1,56,93,10,'f16-camp');zone('하층 승강장',1,40,68,8,'f16-lower');zone('평형추 창고',70,41,22,7,'f16-counterweight');
  zone('서쪽 망루섬',29,24,9,6,'f16-isle');zone('동쪽 망루섬',57,24,9,6,'f16-isle');zone('경계대 막사',3,2,28,9,'f16-barracks');
  zone('경계대 무기고',64,2,29,9,'f16-armory');zone('종루 앞뜰',36,9,23,4,'f16-bell');state.rooms.push(roomRect(40,2,15,6));

  // ---- 조우와 보급
  const defs=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss);const names=defs.map(d=>d.name);
  const encounters=[];const enc=(x,y,n=1,r=2)=>{for(let i=0;i<n;i++)encounters.push({name:pick(names),x,y,r})};
  enc(16,60,2);enc(72,60,2);enc(30,44,2);enc(58,44,2);enc(8,44,1);enc(33,27,2);enc(61,27,2);enc(85,44,2);
  enc(24,13,1);enc(72,13,1);enc(7,6,2);enc(17,6,2);enc(27,6,2);enc(68,6,2);enc(78,6,2);enc(88,6,2);enc(47,10,2,3);
  const loot=[[6,44,'gear'],[33,25,'food'],[61,25,'potion'],[88,42,'potion'],[74,46,'gear'],[8,8,'food'],[18,8,'gear'],[28,4,'potion'],[70,8,'gear'],[80,4,'gear'],[90,8,'potion'],[47,5,'gear']];
  for(const [x,y,kind] of loot){const item=kind==='food'?naturalFoodPick():kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(tierForFloor(16),16));if(item)PlacementService.placeItem({...clone(item),count:1},{x,y},{requireReachable:false})}

  setEnds(G.start,G.exit);
  state.floor16={version:1,doors,bridge:{cells:bridgeCells,doors:bridgeDoors,plate:{...G.bridge.plate},down:false,retract:0},gateCells:G.gate.map(([x,y])=>({x,y})),gateOpen:false,
    drawbridge:G.drawbridge.map(([x,y])=>({x,y})),encounters,shaft:{...G.shaft}};
  tickGateLift({quiet:true});
  state.layoutName='성문 승강장 · 공성 진지 / 해자 도개교 / 하층 승강장 / 승강 갱도 / 망루섬 셔틀 / 평형추 다리 / 경계대 막사 / 내성 종루';
}

function gateLiftActive(){return state?.floor===16&&!!state.floor16&&!state.branchContext105&&!state.artifactDungeon46}
function gateLiftOccupied(x,y){return runtimeTerrainOccupants57(x,y).length>0||(state.items||[]).some(i=>i.x===x&&i.y===y)}

// Every enemy round, after the lifts move: lift doors follow the lifts, and the counterweight bridge follows its plate.
function tickGateLift(opts={}){
  if(!gateLiftActive())return;const q=state.floor16,m=state.map;
  for(const d of q.doors){
    const raft=state.rafts[d.lift];if(!raft)continue;const docked=(raft.axis==='x'?raft.x:raft.y)===d.at,open=docked;
    for(const c of d.cells){const t=m[c.y][c.x];if(open&&t===TT.LOCKED_GATE)setTerrainTile58(m,c.x,c.y,TT.STONE_PATH);else if(!open&&t===TT.STONE_PATH&&!gateLiftOccupied(c.x,c.y))setTerrainTile58(m,c.x,c.y,TT.LOCKED_GATE)}
  }
  const b=q.bridge,p=b.plate,pressed=m[p.y][p.x]===TT.CRATE||runtimeTerrainOccupants57(p.x,p.y).length>0;
  if(pressed){b.retract=0;if(!b.down){b.down=true;for(const c of b.cells)if(m[c.y][c.x]===TT.VOID)setTerrainTile58(m,c.x,c.y,TT.DRAWBRIDGE_DOWN);for(const c of b.doors)if(m[c.y][c.x]===TT.LOCKED_GATE)setTerrainTile58(m,c.x,c.y,TT.STONE_PATH);if(!opts.quiet){addLog('평형추가 내려앉았다. 갱도 위로 쇠다리가 펼쳐진다.');impact(p.x,p.y,'#d6a85f',3)}}}
  else if(b.down){
    if(!b.retract){b.retract=GATELIFT16.bridge.retract;if(!opts.quiet)addLog(`무게판이 비었다. 쇠다리가 ${b.retract}턴 뒤 걷힌다.`)}
    else if(--b.retract<=0){b.down=false;b.retract=0;for(const c of b.cells)if(m[c.y][c.x]===TT.DRAWBRIDGE_DOWN)setTerrainTile58(m,c.x,c.y,TT.VOID);for(const c of b.doors)if(m[c.y][c.x]===TT.STONE_PATH&&!gateLiftOccupied(c.x,c.y))setTerrainTile58(m,c.x,c.y,TT.LOCKED_GATE);
      const fallen=[state.player,...state.monsters].filter(e=>e&&e.hp>0&&b.cells.some(c=>c.x===e.x&&c.y===e.y));
      for(const e of fallen)globalThis.__MANRU_HAZARD_CORE__?.standing?.(e,'f16-bridge');if(!opts.quiet)addLog('쇠다리가 갱도 벽 속으로 걷혔다.')}
  }
}

function gateLiftSwitch(sw){
  if(!gateLiftActive())return null;const q=state.floor16;
  if(sw.kind==='f16-winch'){if(sw.used){addLog('도개교는 이미 내려와 있다.');return true}sw.used=true;for(const t of sw.targets)if(state.map[t.y][t.x]===TT.DRAWBRIDGE_UP)setTerrainTile58(state.map,t.x,t.y,TT.DRAWBRIDGE_DOWN);
    addLog('도르래를 감았다. 쇠사슬이 울리며 해자 위로 도개교가 내려온다. 성벽 위가 소란해졌다.');alertNearby(sw.x,sw.y,18,'explosion');impact(sw.x,sw.y,'#d6a85f',4);return true}
  if(sw.kind==='f16-bell'){if(sw.used){addLog('종은 이미 울렸다. 내성 문이 열려 있다.');return true}sw.used=true;q.gateOpen=true;for(const c of q.gateCells)if(state.map[c.y][c.x]===TT.LOCKED_GATE)setTerrainTile58(state.map,c.x,c.y,TT.OPEN_DOOR);
    addLog('경계대의 신호종을 쳤다. 내성 문이 열리고, 막사와 무기고에서 발소리가 쏟아진다.');alertNearby(sw.x,sw.y,40,'explosion');impact(sw.x,sw.y,'#e8c070',5);
    for(const m of state.monsters)if(m.hp>0&&!m.boss&&Math.abs(m.y-sw.y)<=12){m.alerted=true;m.lastSeenPosition={x:state.player.x,y:state.player.y}}return true}
  return null;
}

// Closed lift doors and the keep gate are not ordinary locked gates: no key opens them.
function gateLiftBump(x,y){
  if(!gateLiftActive()||state.map[y]?.[x]!==TT.LOCKED_GATE)return false;const q=state.floor16;
  if(q.gateCells.some(c=>c.x===x&&c.y===y)){toast('내성 문은 종루 앞뜰의 신호종을 울려야 열린다.');return true}
  if(q.bridge.doors.some(c=>c.x===x&&c.y===y)){toast('평형추 다리가 걷혀 있다. 창고의 무게판에 무게를 올려야 다리가 내려온다.');return true}
  if(q.doors.some(d=>d.cells.some(c=>c.x===x&&c.y===y))){toast('승강판이 이 층에 닿아야 문이 열린다.');return true}
  return false;
}

// The floor's own audit: with the drawbridge, the lifts, the bridge and the keep gate all open, the stairs are reachable from the
// start; with the keep gate shut they are not; and the drawbridge is the only way over the moat.
function validateGateLift(){
  const q=state.floor16;if(state.floor!==16||!q)return{ok:false,reason:'missing-floor16'};
  const lift=new Set();for(const r of state.rafts||[]){if(!r.f16Lift)continue;for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57){const x=r.axis==='x'?v+dx:r.x+dx,y=r.axis==='y'?v+dy:r.y+dy;lift.add(k(x,y))}}
  const doorSet=new Set(q.doors.flatMap(d=>d.cells).map(c=>k(c.x,c.y))),bridgeDoor=new Set(q.bridge.doors.map(c=>k(c.x,c.y))),gate=new Set(q.gateCells.map(c=>k(c.x,c.y))),drawbridge=new Set(q.drawbridge.map(c=>k(c.x,c.y))),bridge=new Set(q.bridge.cells.map(c=>k(c.x,c.y)));
  const flood=o=>{const s=state.fixedStart||state.player,seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;let t=state.map[y][x];
    if(t===TT.DOOR)t=TT.OPEN_DOOR;if(lift.has(kk)&&o.lifts)t=TT.RAFT;if(doorSet.has(kk)&&o.lifts)t=TT.STONE_PATH;if(bridgeDoor.has(kk))t=o.bridge?TT.STONE_PATH:TT.LOCKED_GATE;if(bridge.has(kk))t=o.bridge?TT.DRAWBRIDGE_DOWN:TT.VOID;if(gate.has(kk))t=o.gate?TT.OPEN_DOOR:TT.LOCKED_GATE;if(drawbridge.has(kk))t=o.drawbridge?TT.DRAWBRIDGE_DOWN:TT.DRAWBRIDGE_UP;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen};
  const ex=k(state.stairs.x,state.stairs.y),bell=state.switches.find(s=>s.kind==='f16-bell'),winch=state.switches.find(s=>s.kind==='f16-winch');
  const all=flood({lifts:true,bridge:true,gate:true,drawbridge:true}),liftsOnly=flood({lifts:true,bridge:false,gate:true,drawbridge:true}),bridgeOnly=flood({lifts:false,bridge:true,gate:true,drawbridge:true}),shut=flood({lifts:true,bridge:true,gate:false,drawbridge:true}),moat=flood({lifts:true,bridge:true,gate:true,drawbridge:false});
  const progressionReachAfterGate=all.has(ex),gateSeals=!shut.has(ex)&&shut.has(k(bell.x,bell.y)),moatSeals=!moat.has(k(bell.x,bell.y))&&moat.has(k(winch.x,winch.y)),liftRoute=liftsOnly.has(ex),bridgeRoute=bridgeOnly.has(ex);
  return{floor:16,progressionReachAfterGate,gateSeals,moatSeals,liftRoute,bridgeRoute,lifts:(state.rafts||[]).filter(r=>r.f16Lift).length,ok:progressionReachAfterGate&&gateSeals&&moatSeals&&liftRoute&&bridgeRoute};
}

function spawnGateLift(spawnNear){
  const q=state.floor16;if(!q)return;for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(mon)mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored'}
}

globalThis.__MANRU_GATELIFT16__=Object.freeze({build:buildGateLift,tick:tickGateLift,switch:gateLiftSwitch,bump:gateLiftBump,validate:validateGateLift,spawn:spawnGateLift,active:gateLiftActive,plan:GATELIFT16});
