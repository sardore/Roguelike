// 16층 · 단성(段城). 경계대가 철수 명령을 받고 버린 성채의 안쪽이다. 남쪽 승강장에서 북쪽 장대까지 한 축 위에 다섯 단이
// 차례로 높아진다. 단마다 방과 복도가 빽빽하게 들어찬 닫힌 건물이고, 단과 단 사이는 석축(R)이 가른다. 좌우는 대칭이다.
//   입장  대승강장: 벽 두른 큰 승강판에 실린 채로 들어와 곧장 0단 앞마당까지 올라간다
//   0단 대문간(전돌)        승강장 앞마당, 양옆 경계대 숙소와 곳간. 서쪽 암문 계단의 아래 끝, 동쪽 승강기의 아래 문
//   1단 문루(박석)          위병소와 옹성 앞길, 가운데 옹성: 양옆 바깥문과 북쪽 안문이 번갈아 열린다(옹성 안 도르래)
//   2단 회랑(다듬은 돌)     가운데 열주 회랑, 무기고·위병실·마루 숙소·광. 동쪽 승강기는 0단에서 곧장 2단으로
//   3단 내궁(대리석)        가운데 큰 계단 위 큰 벽(7턴마다 두 턴 열린다), 양옆 우물 위 빛판 다리, 서회랑·서재·침전, 종각
//   4단 장대(판석)          신호종을 쳐야 장대 문이 열린다. 계단(출구)
// 구역: # 바위 · W 벽 · R 석축 · a 전돌 · b/e 마루 · c 박석 · o 옹성 · d 회랑 · f 대리석 · g 판석 · S 계단 · E 대승강장 갱도
//      v 우물 · l 승강 갱도 · L 빛판 · G 큰 벽 · I 옹성 안문 · O 옹성 바깥문 · K 장대 문 · A 암문 · D 문
const CLIFFKEEP16=Object.freeze({size:[59,72],start:{x:29,y:66},exit:{x:29,y:4},bell:{x:29,y:17},lever:{x:29,y:46},entry:{x:26,top:54,bottom:65}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,c:1,o:1,O:1,d:2,e:2,I:2,A:2,f:3,G:3,L:3,g:4,K:4});
// the west half, x 0..29 (29 is the axis); the east half is its mirror
const CLIFF_WEST=Object.freeze([
  '##############################',
  '##############################',
  '##################WWWWWWWWWWWW',
  '##################WgggWggggggg',
  '##################WgggWggggggg',
  '##################WgggDggggggg',
  '##################WgggWggggggg',
  '##################WWWWWggggggg',
  '######################Wggggggg',
  '######################Wggggggg',
  '######################RRRRRRKK',
  '######################Wfffffff',
  '####WWWWWWWWWWWWWWWWWWWfffffff',
  '####WWWWWWWfffffWfffffWWWWWWWD',
  '####WWWWWWWfffffDfffffWfffffff',
  '####WfffffWfffffWfffffDfffffff',
  '####WfffffWfffffWfffffWfffffff',
  '####WfffffDfffffWfffffWfffffff',
  '####WfffffWfffffWWWWWWWfffffff',
  '####WfffffWfffffWfffffWfffffff',
  '####WWWWWWWfffffWfffffWfffffff',
  '##########WfffffWfffffWfffffff',
  '##########WfffffDfffffWWWWWWWD',
  '##########WfffffWfffffDfffffff',
  '##########WfffffWWWWWWWfffffff',
  '##########RvvvLLvvvRRRRRRRRGGG',
  '##########RvvvLLvvvRRRRRRRRSSS',
  '##########RvvvLLvvvRRRRRRRRSSS',
  '####WdddddWvvvLLvvvWddddddWddd',
  '####WdddddWvvvLLvvvWddddddDddd',
  '####WdddddWvvvLLvvvWddddddWddd',
  '####WdddddWWWWddWWWWddddddWddd',
  '####WdddddDddddddddDddddddWddd',
  '####WdddddWddddddddWddddddWddd',
  '####WWWDWWWWWWDWWWWWWWDWWWWddd',
  '####WdddddWeeeeeeeeWddddddWddd',
  '####WdddddDeeeeeeeeWddddddDddd',
  '####WdddddWeeeeeeeeDddddddWddd',
  '####WdddddWeeeeeeeeWddddddWddd',
  '####WdddddWeeeeeeeeWddddddWddd',
  '####WdddddWeeeeeeeeWddddddWddd',
  '####WdddddWWWWDWWWWWWWDWWWWddd',
  '####WdddddddddddddddddddddDddd',
  '#######A##RRRRRRRRRRRRRRRRRIII',
  '#######S##WccccWcccccWWooooooo',
  '#######S##WccccDcccccOOooooooo',
  '#######S##WccccWcccccWWWoooooo',
  '#######S##WccccWcccccWWWWooooo',
  '#######S##WWDWWWcccccWWWWWWooo',
  '#######S##WccccccccccWWWWWWWWW',
  '#######S##Wccccccccccccccccccc',
  '#######S##RRRRRSSSRRRRRRRRRRRR',
  '#######S##Waaaaaaaaaaaaaaaaaaa',
  '#######S##Waaaaaaaaaaaaaaaaaaa',
  '#######S##WWWWDWWWWWaaWWWWEEEE',
  '#######S##WbbbbbbbbWaaWWWWEEEE',
  '####aaaaaaWbbbbbbbbWaaWWWWEEEE',
  '####aaaaaaWbbbbbbbbDaaWWWWEEEE',
  '####aaaaaaDbbbbbbbbWaaWWWWEEEE',
  '####aaaaaaWbbbbbbbbWaaWWWWEEEE',
  '######aaaaWbbbbbbbbWaaWWWWEEEE',
  '######aaaaWWWWWWWWWWWWWWWWEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '#########################WEEEE',
  '##############################',
  '##############################']);

function cliffKeepPlan(){
  const [W,H]=CLIFFKEEP16.size,Z=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>CLIFF_WEST[y][x<30?x:W-1-x]));
  for(let y=43;y<=55;y++){for(let x=50;x<=52;x++)Z[y][x]='l';Z[y][49]='#';Z[y][53]='#'}
  const height=Z.map(row=>row.map(z=>CLIFF_HEIGHT[z]??null));
  // stairs and the retaining wall take the height of the tier above them
  for(let y=H-2;y>0;y--)for(let x=0;x<W;x++)if(Z[y][x]==='S'||Z[y][x]==='R'){let yy=y;while(yy>0&&(Z[yy][x]==='S'||Z[yy][x]==='R'))yy--;height[y][x]=height[yy][x]??height[y+1]?.[x]??0}
  const cells=z=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]===z)out.push({x,y});return out};
  return{zone:Z,height,W,H,
    lift:{x:50,top:43,bottom:53,doors:[{at:43,cells:[50,51,52].map(x=>({x,y:42}))},{at:53,cells:[50,51,52].map(x=>({x,y:56}))}]},
    lightCells:cells('L'),slam:cells('G'),ongseong:{inner:cells('I'),outer:cells('O'),cells:cells('o')},keepGate:cells('K'),amun:cells('A')[0]};
}
// furniture, west half; every piece is mirrored. [kind, x, y]
const CLIFF_FURNITURE=Object.freeze([
  // 4단 장대
  ['screen',28,3],['brazier',24,4],['pillar',24,7],['pillar',24,9],['lamp',26,9],['rack',19,6],['crate',21,3],['table',20,4],
  // 3단 내궁: 전실, 서회랑, 서재, 침전, 서쪽 감실, 종각 대청, 큰 벽 앞
  ['lamp',24,11],['pillar',11,15],['pillar',11,19],['pillar',11,23],['lamp',15,18],
  ['screen',18,13],['screen',20,13],['table',19,16],['bonsai',17,17],['crate',21,13],
  ['bed',18,20],['bed',20,20],['lamp',21,19],['table',19,23],
  ['statue',5,16],['statue',5,18],['lamp',8,15],['lamp',8,19],
  ['pillar',24,14],['pillar',24,18],['pillar',27,15],['pillar',27,19],['brazier',26,21],['bonsai',24,24],
  // 2단 회랑: 무기고, 우물 아래 복도, 위병실, 마루 숙소, 광, 서쪽 복도, 열주
  ['rack',5,28],['rack',7,28],['rack',9,28],['armor',5,30],['armor',5,32],['crate',9,30],
  ['jar',12,33],['jar',17,33],['jar',18,33],
  ['brazier',20,28],['table',22,30],['rack',25,31],['crate',24,28],
  ['bed',12,37],['bed',12,39],['bed',16,39],['jar',17,35],['table',17,40],['lamp',11,35],
  ['crate',20,39],['crate',21,39],['crate',24,39],['crate',25,39],['jar',20,35],['jar',24,35],
  ['lantern',5,38],['crate',9,39],
  ['pillar',27,31],['pillar',27,34],['pillar',27,39],
  // 1단 문루: 위병소, 옹성 앞길, 옹성, 아랫길
  ['rack',11,44],['rack',12,44],['table',13,46],['jar',11,47],['brazier',16,44],['brazier',20,47],['brazier',23,44],['lantern',11,49],
  // 0단 대문간: 승강장 앞마당, 숙소, 곳간, 서쪽 승강장
  ['pillar',12,52],['pillar',19,52],['pillar',23,52],['lamp',25,52],['brazier',26,52],
  ['bed',12,56],['bed',16,56],['bed',12,60],['bed',16,60],['table',14,58],['crate',18,59],
  ['crate',20,60],['crate',21,60],['crate',21,59],['jar',21,55],
  ['lantern',5,59],['crate',9,61],['rack',6,61]
]);
const CLIFF_FURNITURE_TILE=Object.freeze({pillar:'STONE_PILLAR',brazier:'LANTERN_POST',bed:'BED',crate:'CRATE',rack:'RACK',lantern:'LANTERN_POST',jar:'CRATE',statue:'STATUE',armor:'STATUE',lamp:'LANTERN_POST',bonsai:'FLOWERBED',table:'TABLE',screen:'SCREEN'});

const CLIFF_TILE=Object.freeze({'#':'WALL',W:'WALL',R:'WALL',a:'FLOOR',b:'WOOD_FLOOR',e:'WOOD_FLOOR',c:'STONE_PATH',o:'STONE_PATH',d:'STONE_PATH',f:'MOON_STONE',g:'MOON_STONE',S:'STONE_PATH',v:'VOID',l:'VOID',L:'VOID',G:'WALL',E:'VOID',I:'LOCKED_GATE',O:'STONE_PATH',K:'LOCKED_GATE',A:'LOCKED_GATE',D:'DOOR'});
const CLIFF_REGIONS=Object.freeze([['대문간','a',[4,56,6,6]],['경계대 숙소','b',[11,55,8,6]],['문루 마당','c',[11,44,10,7]],['옹성','o',[21,44,17,6]],['회랑','d',[5,28,21,15]],['마루 숙소','e',[11,35,8,6]],['내궁','f',[5,13,17,11]],['장대','g',[19,3,21,7]]]);

function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],G=CLIFFKEEP16,plan=cliffKeepPlan();
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'#']]);
  const furn=[];for(const [kind,x,y] of CLIFF_FURNITURE)for(const xx of x===29?[x]:[x,W-1-x]){const tile=TT[CLIFF_FURNITURE_TILE[kind]];put(xx,y,tile);furn.push({kind,x:xx,y,tile})}
  put(G.lever.x,G.lever.y,TT.SWITCH);put(G.bell.x,G.bell.y,TT.SWITCH);

  const L=plan.lift,raft={x:L.x,y:L.bottom,min:L.top,max:L.bottom,dir:-1,axis:'y',under:TT.VOID,speed:2,dwell:3,dwellLeft:3,f16Lift:'lift',footprintCells57:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],cargo:[]};
  for(const [dx,dy] of raft.footprintCells57)put(raft.x+dx,raft.y+dy,TT.RAFT);state.rafts.push(raft);
  // 대승강장: a 7×5 deck walled on three sides, open to the north; the player arrives standing on it and it rises at once
  const E=G.entry,deck=[],cargo=[];for(let dy=0;dy<5;dy++)for(let dx=0;dx<7;dx++){deck.push([dx,dy]);if(dx===0||dx===6||dy===4)cargo.push({dx,dy,tile:TT.WALL})}
  const entry={x:E.x,y:E.bottom,min:E.top,max:E.bottom,dir:-1,axis:'y',under:TT.VOID,speed:1,dwell:4,dwellLeft:0,f16Lift:'entry',footprintCells57:deck,cargo};
  for(const [dx,dy] of deck)put(entry.x+dx,entry.y+dy,cargo.find(c=>c.dx===dx&&c.dy===dy)?TT.WALL:TT.RAFT);state.rafts.push(entry);
  const doors=L.doors.map(d=>({lift:0,at:d.at,cells:d.cells}));for(const d of doors)for(const c of d.cells)put(c.x,c.y,TT.LOCKED_GATE);
  state.switches.push({id:'f16-airlock',kind:'f16-airlock',x:G.lever.x,y:G.lever.y,used:false},{id:'f16-bell',kind:'f16-bell',x:G.bell.x,y:G.bell.y,used:false});

  const zoneAt=(x,y)=>plan.zone[y]?.[x],free=(x,y)=>!tileBlocks(m[y][x])&&m[y][x]!==TT.VOID&&m[y][x]!==TT.RAFT;
  const regionCells=name=>{const r=CLIFF_REGIONS.find(q=>q[0]===name),[x,y,w,h]=r[2],out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zoneAt(xx,yy)===r[1]&&free(xx,yy))out.push({x:xx,y:yy});return out};
  for(const [name,,[x,y,w,h]] of CLIFF_REGIONS)for(const xx of x+w-1>=29?[x]:[x,W-x-w]){state.featureRooms.push({name,x:xx,y,w,h,kind60:'f16-keep'});state.rooms.push(roomRect(xx,y,w,h))}
  const names=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss).map(d=>d.name),encounters=[];
  // encounters come in mirrored pairs so the halls stay balanced
  const pair=(region,n)=>{const cells=regionCells(region).filter(c=>c.x<29&&Math.hypot(c.x-29,c.y-G.entry.top+1)>9);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0],name=pick(names);encounters.push({name,x:c.x,y:c.y,r:1},{name,x:W-1-c.x,y:c.y,r:1})}};
  pair('대문간',1);pair('경계대 숙소',1);pair('문루 마당',2);pair('회랑',3);pair('마루 숙소',1);pair('내궁',3);pair('장대',1);encounters.push({name:pick(names),x:26,y:45,r:1});
  const loot=[['경계대 숙소','food'],['문루 마당','potion'],['마루 숙소','gear'],['회랑','food'],['내궁','gear'],['내궁','potion'],['장대','gear']];
  for(const [region,kind] of loot){const c=pick(regionCells(region));if(!c)continue;const item=kind==='food'?naturalFoodPick():kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(tierForFloor(16),16));if(item)PlacementService.placeItem({...clone(item),count:1},c,{requireReachable:false})}

  setEnds(G.start,G.exit);
  state.floor16={version:3,plan,doors,round:0,furn,
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-25}))},
    slam:{cells:plan.slam,open:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,amun:plan.amun,amunOpen:false,encounters};
  tickCliffKeep({quiet:true});
  state.layoutName='단성 · 대승강장 / 0단 대문간 / 1단 문루와 옹성 / 2단 회랑과 승강기 / 3단 내궁, 빛판 다리와 큰 벽 / 4단 장대';
}

function cliffKeepActive(){return state?.floor===16&&state.floor16?.version===3&&!state.branchContext105&&!state.artifactDungeon46}
function cliffOccupied(x,y){return runtimeTerrainOccupants57(x,y).length>0||(state.items||[]).some(i=>i.x===x&&i.y===y)}
function cliffSetGate(cells,open,openTile=TT.STONE_PATH,shutTile=TT.LOCKED_GATE){const m=state.map;let changed=false;for(const c of cells){const t=m[c.y][c.x];
  if(open&&t===shutTile){setTerrainTile58(m,c.x,c.y,openTile);changed=true}else if(!open&&t===openTile&&!cliffOccupied(c.x,c.y)){setTerrainTile58(m,c.x,c.y,shutTile);changed=true}}return changed}
function cliffFall(cells,cause){const fallen=[state.player,...state.monsters].filter(e=>e&&e.hp>0&&cells.some(c=>c.x===e.x&&c.y===e.y));for(const e of fallen)globalThis.__MANRU_HAZARD_CORE__?.standing?.(e,cause)}
function cliffLightLit(q,c,round){const n=6,cyc=n+4,ph=round%(cyc*2),pos=ph<cyc?ph:cyc*2-1-ph,jj=n-1-c.j;return jj<=pos&&jj>pos-4}

// Every enemy round, after the lift moves: its doors follow it, the light panels run their wave, the great wall opens two rounds in seven.
function tickCliffKeep(opts={}){
  if(!cliffKeepActive())return;const q=state.floor16,m=state.map;if(!opts.quiet)q.round++;
  for(const d of q.doors){const raft=state.rafts[d.lift];if(raft)cliffSetGate(d.cells,raft.y===d.at)}
  const dark=[];for(const c of q.light.cells){const lit=cliffLightLit(q,c,q.round),t=m[c.y][c.x];if(lit&&t===TT.VOID)setTerrainTile58(m,c.x,c.y,TT.MOON_STONE);else if(!lit&&t===TT.MOON_STONE){setTerrainTile58(m,c.x,c.y,TT.VOID);dark.push(c)}}
  if(dark.length)cliffFall(dark,'f16-light');
  const s=q.slam,open=q.round%s.period<s.openFor;
  if(open!==s.open){const moved=cliffSetGate(s.cells,open,TT.STONE_PATH,TT.WALL);s.open=open;
    if(moved&&!opts.quiet&&s.cells.some(c=>state.visible.has(k(c.x,c.y)))){addLog(open?'내궁 계단 위의 큰 벽이 한꺼번에 솟구쳐 열렸다!':'큰 벽이 쿵 하고 내려앉았다.');const c=s.cells[2];impact(c.x,c.y,open?'#f3dfa0':'#c9b48a',open?3:5)}}
}

function cliffKeepSwitch(sw){
  if(!cliffKeepActive())return null;const q=state.floor16;
  if(sw.kind==='f16-airlock'){const a=q.airlock,next=!a.innerOpen;
    if((next?a.outer:a.inner).some(c=>cliffOccupied(c.x,c.y))){addLog('문간에 누가 서 있어 도르래가 걸린다.');return true}
    a.innerOpen=next;cliffSetGate(next?a.outer:a.inner,false);cliffSetGate(next?a.inner:a.outer,true);
    addLog(next?'도르래를 감았다. 양옆 바깥문이 내려앉고 안문이 올라간다.':'도르래를 풀었다. 안문이 닫히고 양옆 바깥문이 열린다.');alertNearby(sw.x,sw.y,10,'noise');impact(sw.x,sw.y,'#d6a85f',3);return true}
  if(sw.kind==='f16-bell'){if(sw.used){addLog('종은 이미 울렸다. 장대 문이 열려 있다.');return true}sw.used=true;q.gateOpen=true;cliffSetGate(q.gateCells,true);
    addLog('내궁 종각의 신호종을 쳤다. 장대 문이 열리고, 회랑의 경계병들이 몰려든다.');alertNearby(sw.x,sw.y,40,'explosion');impact(sw.x,sw.y,'#e8c070',5);return true}
  return null;
}

function cliffKeepBump(x,y){
  if(!cliffKeepActive())return false;const q=state.floor16,on=cs=>cs.some(c=>c.x===x&&c.y===y),t=state.map[y]?.[x];
  if(t===TT.WALL&&on(q.slam.cells)){toast(`큰 벽은 ${q.slam.period}턴마다 한 번, 두 턴 동안 열린다.`);return true}
  if(t!==TT.LOCKED_GATE)return false;
  if(q.amun&&q.amun.x===x&&q.amun.y===y){if(state.player.y<y){q.amunOpen=true;setTerrainTile58(state.map,x,y,TT.STONE_PATH);addLog('암문의 빗장을 풀었다. 대문간으로 내려가는 지름길이 열렸다.');impact(x,y,'#d6a85f',3)}else toast('암문은 위쪽에서 빗장이 걸려 있다.');return true}
  if(on(q.gateCells)){toast('장대 문은 내궁 종각의 신호종을 울려야 열린다.');return true}
  if(on(q.airlock.outer)||on(q.airlock.inner)){toast('옹성 문은 옹성 안 도르래로 연다. 바깥문과 안문은 함께 열리지 않는다.');return true}
  if(q.doors.some(d=>on(d.cells))){toast('승강판이 이 단에 닿아야 석문이 열린다.');return true}
  return false;
}

// The floor's own audit: every way between tiers works on its own; the keep gate holds the stairs; the secret gate is a shortcut only.
function validateCliffKeep(){
  const q=state.floor16;if(state.floor!==16||q?.version!==3)return{ok:false,reason:'missing-floor16'};
  const set=cs=>new Set(cs.map(c=>k(c.x,c.y))),lift=new Set();const deck=new Set();for(const r of state.rafts||[])for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57){if(r.f16Lift==='lift')lift.add(k(r.x+dx,v+dy));else if(r.f16Lift==='entry'&&dx>0&&dx<6&&dy<4)deck.add(k(r.x+dx,v+dy))}
  const S={door:set(q.doors.flatMap(d=>d.cells)),air:set([...q.airlock.outer,...q.airlock.inner]),gate:set(q.gateCells),amun:set(q.amun?[q.amun]:[]),light:set(q.light.cells),slam:set(q.slam.cells)};
  const flood=o=>{const s=state.fixedStart,seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;let t=state.map[y][x];
    if(t===TT.DOOR)t=TT.OPEN_DOOR;if(deck.has(kk))t=TT.RAFT;if(lift.has(kk))t=o.lift?TT.RAFT:TT.VOID;if(S.door.has(kk))t=o.lift?TT.STONE_PATH:TT.LOCKED_GATE;if(S.air.has(kk))t=o.airlock?TT.STONE_PATH:TT.LOCKED_GATE;if(S.gate.has(kk))t=o.gate?TT.STONE_PATH:TT.LOCKED_GATE;
    if(S.amun.has(kk))t=o.amun?TT.STONE_PATH:TT.LOCKED_GATE;if(S.light.has(kk))t=o.light?TT.MOON_STONE:TT.VOID;if(S.slam.has(kk))t=o.slam?TT.STONE_PATH:TT.WALL;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen};
  const ex=k(state.stairs.x,state.stairs.y),bell=state.switches.find(s=>s.kind==='f16-bell'),bk=k(bell.x,bell.y),on={lift:true,airlock:true,gate:true,amun:false,light:true,slam:true};
  const r={floor:16,progression:flood(on).has(ex),liftRoute:flood({...on,airlock:false}).has(bk),ongseongRoute:flood({...on,lift:false}).has(bk),lightRoute:flood({...on,slam:false}).has(bk),wallRoute:flood({...on,light:false}).has(bk),
    gateSeals:!flood({...on,gate:false}).has(ex),liftOrGate:!flood({...on,lift:false,airlock:false}).has(bk)};
  r.ok=Object.values(r).every(v=>v!==false);return r;
}
// 흑성채's gate stands in the inner palace's west apse, between its two statues
function cliffCitadelSite(){return cliffKeepActive()?{x:6,y:17,room:null}:null}
function spawnCliffKeep(spawnNear){const q=state.floor16;if(!q)return;for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(mon)mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored'}}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,spawn:spawnCliffKeep,active:cliffKeepActive,citadelSite:cliffCitadelSite,plan:CLIFFKEEP16});
