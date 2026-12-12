// 16층 · 단성(段城). 경계대가 철수 명령을 받고 버린 성채의 안쪽이다. 남쪽 승강장에서 북쪽 장대까지 다섯 단이 한 축 위에
// 차례로 높아진다. 단마다 방과 복도가 빽빽한 닫힌 건물이고, 단과 단 사이는 석축(R)이 가른다. 큰 틀은 좌우 대칭이지만 날개마다 쓰임이 다르다.
// 길은 열쇠 셋으로 묶인다.
//   0단 대문간    오르는 계단은 철제 열쇠 문 뒤. 철제 열쇠는 동쪽 열쇠걸이 위병소에 걸려 있다: 떼면 철창이 내려오고 감실의 경계병이 깬다
//                서쪽 보고는 황동 열쇠 문, 서쪽 승강장은 암문 계단의 아래 끝, 동쪽 승강장은 동쪽 승강기의 아래 문
//   1단 문루      가운데 옹성: 바깥문과 안문이 번갈아 열리고(옹성 안 도르래), 벽의 총안이 한 턴 겨누고 다음 턴 쏜다
//                동쪽 기관실의 도르래를 풀어야 동쪽 승강기(0단↔2단)가 움직인다. 옹성을 맞으며 뚫든지, 돌아서 승강기를 타든지
//   2단 회랑      청옥 열쇠는 서쪽 무기고: 무너지는 마루로만 들어가고, 안에서만 열리는 빗장문으로 나온다
//                동쪽 총안 복도(함정)는 보관실과 동쪽 빛판 다리로 이어진다. 서쪽 복도 끝의 암문은 위에서만 열린다(0단 지름길)
//   3단 내궁      큰 계단 위 큰 벽(일곱 턴에 두 턴 열리고, 닫힐 때 선 자를 짓누른다), 양옆 우물 위 빛판 다리.
//                종각 대청은 청옥 문 셋으로 잠겨 있고, 수문 석인 넷이 안에 든 자를 두 턴에 한 걸음씩 쫓는다. 황동 열쇠는 서재
//   4단 장대      종각의 신호종을 쳐야 장대 문이 열린다. 계단(출구)
// 구역: # 바위 · W 벽 · % 총안 · R 석축 · a 전돌 · b/e 마루 · c 박석 · o 옹성 · d 회랑 · x 무너지는 마루 · t 총안 복도 · f 대리석
//      h 종각 대청 · g 판석 · S 계단 · E 대승강장 갱도 · v 우물 · l 승강 갱도 · L 빛판 · G 큰 벽 · I 옹성 안문 · O 옹성 바깥문
//      K 장대 문 · A 암문 · P 빗장문 · Q 철창 · Y 철제 열쇠 문 · J 청옥 열쇠 문 · B 황동 열쇠 문 · n 감실 · D 문
const CLIFFKEEP16=Object.freeze({size:[59,72],start:{x:29,y:66},exit:{x:29,y:4},bell:{x:29,y:17},lever:{x:29,y:46},engine:{x:46,y:44},entry:{x:26,top:54,bottom:65},
  keys:{iron:{x:39,y:58},jade:{x:7,y:30},brass:{x:20,y:16}},guards:[[24,15],[34,15],[24,20],[34,20]],ambush:{x:34,y:55,w:11,h:6},treasury:{x:22,y:57}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,n:0,Q:0,B:0,c:1,o:1,O:1,Y:1,d:2,e:2,x:2,t:2,P:2,I:2,A:2,f:3,h:3,J:3,G:3,L:3,g:4,K:4});
const CLIFF_MAP=Object.freeze([
  '###########################################################',
  '###########################################################',
  '##################WWWWWWWWWWWWWWWWWWWWWWW##################',
  '##################WgggWgggggggggggggWgggW##################',
  '##################WgggWgggggggggggggWgggW##################',
  '##################WgggDgggggggggggggDgggW##################',
  '##################WgggWgggggggggggggWgggW##################',
  '##################WWWWWgggggggggggggWWWWW##################',
  '######################WgggggggggggggW######################',
  '######################WgggggggggggggW######################',
  '######################RRRRRRKKKRRRRRR######################',
  '###########WWWWWWWWWWWWfffffffffffffWWWWWWWWWWWW###########',
  '###########WWWWWWWWWWWWfffffffffffffWWWWWWWWWWWW###########',
  '###########fffffWfffffWWWWWWWDWWWWWWWfffffWfffff###########',
  '###########fffffDfffffWhhhhhhhhhhhhhWfffffWfffff###########',
  '#####fffffWfffffWfffffWhhhhhhhhhhhhhWfffffDfffffWfffff#####',
  '#####fffffWfffffWfffffWhhhhhhhhhhhhhWfffffWfffffWfffff#####',
  '#####fffffDfffffWfffffWhhhhhhhhhhhhhWfffffWfffffDfffff#####',
  '#####fffffWfffffWWWWWWJhhhhhhhhhhhhhJWWDWWWfffffWfffff#####',
  '#####fffffWfffffWfffffWhhhhhhhhhhhhhWfffffWfffffWfffff#####',
  '###########fffffWfffffWhhhhhhhhhhhhhWfffffWfffff###########',
  '###########fffffWfffffWhhhhhhhhhhhhhWfffffDfffff###########',
  '###########fffffDfffffWWWWWWWJWWWWWWWfffffWfffff###########',
  '###########fffffWfffffDfffffffffffffDfffffWfffff###########',
  '###########fffffWWWWWWWfffffffffffffWWWWWWWfffff###########',
  '##########RvvvLLvvvRRRRRRRRGGGGGRRRRRRRRvvvLLvvvR##########',
  '##########RvvvLLvvvRRRRRRRRSSSSSRRRRRRRRvvvLLvvvR##########',
  '##########RvvvLLvvvRRRRRRRRSSSSSRRRRRRRRvvvLLvvvR##########',
  '####WdddddWvvvLLvvvWddddddWdddddWddddddWvvvLLvvvWdddddW####',
  '####WdddddWvvvLLvvvWddddddDdddddDddddddWvvvLLvvvWdddddW####',
  '####WdddddWvvvLLvvvWddddddWdddddWddddddWvvvLLvvvWdddddW####',
  '####WdddddWWWWddWWWWddddddWdddddWddddddWW%WddW%WWdddddW####',
  '####WdddddPddddddddDddddddWdddddWddddddDttttttttWdddddW####',
  '####WdddddWddddddddWddddddWdddddWddddddWttttttttDdddddW####',
  '####WWWDWWWWWWDWWWWWWWDWWWWdddddWWWWDWWWWW%WW%WWWWWWWWW####',
  '####WxxxxxWeeeeeeeeWddddddWdddddWddddddWeeeeeeeeWdddddW####',
  '####WxxxxxWeeeeeeeeWddddddWdddddWddddddWeeeeeeeeWdddddW####',
  '####WxxxxxWeeeeeeeeDddddddDdddddDddddddDeeeeeeeeWdddddW####',
  '####WxxxxxDeeeeeeeeWddddddWdddddWddddddWeeeeeeeeDdddddW####',
  '####WxxxxxWeeeeeeeeWddddddWdddddWddddddWeeeeeeeeWdddddW####',
  '####WxxxxxWeeeeeeeeWddddddWdddddWddddddWeeeeeeeeWdddddW####',
  '####WxxxxxWWWWWWWWWWWWWWWWWdddddWWWWWWWWWWWWWWWWWdddddW####',
  '####WdddddddddddddddddddddDdddddDdddddddddddddddddddddW####',
  '#######A##RRRRRRRRRRRRRRRRRIIIIIRRRRRRRRRRRRRRRRR#lll######',
  '#######S##WccccWcccccW%ooooooooooooo%WcccccWccccW#lll#W####',
  '#######S##WccccDcccccOOoooooooooooooOOcccccDccccW#lll#W####',
  '#######S##WccccWcccccWW%ooooooooooo%WWcccccWccccW#lll#W####',
  '#######S##WccccWcccccWWW%ooooooooo%WWWcccccWccccW#lll#W####',
  '#######S##WWDWWWcccccWWWWWWWW%WWWWWWWWcccccWWWDWW#lll#W####',
  '#######S##WcccccccccccccccccccccccccccccccccccccW#lll#W####',
  '#######S##WccccYYYccccccccccccccccccccccccccccccW#lll#W####',
  '#######S##RRRRRSSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#lll######',
  '#######S##WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaW#lll######',
  '#######S##WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaW#lll######',
  '#######S##WWWWDWWWWWWWBWWWEEEEEEEWWWWWWQWWWWWWaaW#lll######',
  '#######S##WbbbbbbbbWbbbbbWEEEEEEEWnaaaaaaaaanWaaW#lll######',
  '####aaaaaaWbbbbbbbbWbbbbbWEEEEEEEWaaaaaaaaaaaWaaWaaaaaa####',
  '####aaaaaaWbbbbbbbbWbbbbbWEEEEEEEWaaaaaaaaaaaQaaWaaaaaa####',
  '####aaaaaaDbbbbbbbbWbbbbbWEEEEEEEWaaaaaaaaaaaWaaDaaaaaa####',
  '####aaaaaaWbbbbbbbbWbbbbbWEEEEEEEWaaaaaaaaaaaWaaWaaaaaa####',
  '######aaaaWbbbbbbbbWbbbbbWEEEEEEEWnaaaaaaaaanWaaWaaaa######',
  '######aaaaWWWWWWWWWWWWWWWWEEEEEEEWWWWWWWWWWWWWWWWaaaa######',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '#########################WEEEEEEEW#########################',
  '###########################################################',
  '###########################################################',
]);
function cliffKeepPlan(){
  const [W,H]=CLIFFKEEP16.size,Z=CLIFF_MAP.map(r=>r.split(''));
  const height=Z.map(row=>row.map(z=>CLIFF_HEIGHT[z]??null));
  // stairs and the retaining wall take the height of the tier above them
  for(let y=H-2;y>0;y--)for(let x=0;x<W;x++)if(Z[y][x]==='S'||Z[y][x]==='R'){let yy=y;while(yy>0&&(Z[yy][x]==='S'||Z[yy][x]==='R'))yy--;height[y][x]=height[yy][x]??height[y+1]?.[x]??0}
  const cells=z=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]===z)out.push({x,y});return out},K=CLIFFKEEP16.keys;
  return{zone:Z,height,W,H,
    lift:{x:50,top:43,bottom:53,doors:[{at:43,cells:[50,51,52].map(x=>({x,y:42}))},{at:53,cells:[50,51,52].map(x=>({x,y:56}))}]},
    lightCells:cells('L'),slam:cells('G'),ongseong:{inner:cells('I'),outer:cells('O'),cells:cells('o')},keepGate:cells('K'),amun:cells('A')[0],
    portcullis:cells('Q'),slits:cells('%'),crumble:cells('x'),
    locks:[{keyId:'iron',key:K.iron,doors:cells('Y')},{keyId:'jade',key:K.jade,doors:cells('J')},{keyId:'brass',key:K.brass,doors:cells('B')}]};
}
// furniture, whole map. [kind, x, y]; nothing stands on a doorway's inner cell or across a route
const CLIFF_FURNITURE=Object.freeze([
  // 4단 장대와 양쪽 망루방
  ['screen',28,3],['screen',30,3],['brazier',24,4],['brazier',34,4],['pillar',24,7],['pillar',34,7],['pillar',24,9],['pillar',34,9],['lamp',26,9],['lamp',32,9],
  ['rack',19,3],['crate',21,3],['table',20,6],['rack',39,3],['crate',37,3],['table',38,6],
  // 3단 전실, 큰 계단 앞
  ['lamp',23,11],['lamp',35,11],['pillar',25,11],['pillar',33,11],['pillar',25,24],['pillar',33,24],['bonsai',23,24],['bonsai',35,24],
  // 종각 대청: 네 귀의 화로
  ['brazier',23,14],['brazier',35,14],['brazier',23,21],['brazier',35,21],
  // 서쪽 날개: 서회랑, 서재, 침전, 감실
  ['pillar',11,15],['pillar',11,20],['pillar',11,23],['lamp',15,18],
  ['screen',18,13],['screen',20,13],['crate',21,13],['table',19,15],['bonsai',17,17],
  ['bed',18,20],['bed',20,20],['lamp',21,19],['table',19,23],
  ['statue',5,16],['statue',5,18],['lamp',8,15],['lamp',8,19],
  // 동쪽 날개: 수라간(위·아래), 동회랑, 사당
  ['brazier',37,13],['jar',40,13],['jar',41,13],['table',39,15],['crate',37,17],
  ['jar',37,19],['table',38,21],['rack',41,19],['jar',40,23],
  ['pillar',47,13],['pillar',47,20],['pillar',47,23],['lamp',43,18],
  ['statue',53,17],['lamp',52,15],['lamp',52,19],['jar',49,15],
  // 2단 서쪽: 무기고, 우물 아래 복도, 위병실, 마루 숙소, 광
  ['rack',5,28],['rack',7,28],['rack',9,28],['armor',5,31],['crate',9,30],
  ['jar',12,33],['jar',17,33],
  ['brazier',20,28],['table',22,30],['crate',24,28],['rack',25,32],
  ['bed',12,36],['bed',12,40],['bed',16,40],['jar',18,35],['lamp',11,35],
  ['crate',20,40],['crate',21,40],['crate',24,40],['crate',25,40],['jar',20,35],['jar',25,35],
  // 2단 열주 회랑
  ['pillar',27,31],['pillar',31,31],['pillar',27,35],['pillar',31,35],['pillar',27,39],['pillar',31,39],
  // 2단 동쪽: 경계 초소, 보관실, 식당, 교대실, 동쪽 복도
  ['brazier',38,28],['table',35,30],['crate',33,33],
  ['crate',53,28],['crate',53,29],['jar',49,28],['rack',51,28],
  ['table',42,37],['table',45,37],['bench',42,36],['bench',45,36],['bench',42,38],['bench',45,38],['brazier',47,35],
  ['bed',33,36],['bed',33,39],['rack',38,40],
  ['lantern',53,36],['crate',53,40],
  // 1단: 위병소, 옹성 앞방 둘, 기관실, 아랫길
  ['rack',11,44],['rack',12,44],['table',13,46],['jar',14,47],
  ['brazier',16,44],['crate',16,48],['brazier',42,44],['crate',42,48],
  ['crate',47,47],['rack',44,47],
  ['lantern',11,49],['lantern',47,49],
  // 0단: 승강장 앞마당, 숙소, 보고, 열쇠걸이 위병소, 양쪽 승강장
  ['pillar',12,52],['pillar',19,52],['brazier',24,52],['lamp',25,52],['lamp',33,52],['brazier',34,52],['pillar',39,52],['pillar',45,52],
  ['bed',12,56],['bed',16,56],['bed',12,60],['bed',16,60],['table',14,58],['crate',18,59],
  ['crate',20,60],['crate',24,60],['jar',20,55],['jar',24,55],
  ['pillar',37,57],['pillar',41,57],
  ['lantern',4,59],['crate',9,61],['crate',49,61],['lantern',54,57]
]);
const CLIFF_FURNITURE_TILE=Object.freeze({pillar:'STONE_PILLAR',brazier:'BRAZIER',bed:'BED',crate:'CRATE',rack:'RACK',lantern:'LANTERN_POST',jar:'JAR',statue:'STATUE',armor:'STATUE',lamp:'GOLD_LAMP',bonsai:'FLOWERBED',table:'TABLE',screen:'SCREEN',bench:'BENCH'});

const CLIFF_TILE=Object.freeze({'#':'WALL',W:'WALL','%':'WALL',R:'WALL',a:'FLOOR',n:'FLOOR',b:'WOOD_FLOOR',e:'WOOD_FLOOR',c:'STONE_PATH',o:'STONE_PATH',d:'STONE_PATH',t:'STONE_PATH',x:'CRUMBLE',
  f:'MOON_STONE',h:'MOON_STONE',g:'MOON_STONE',S:'STONE_PATH',v:'VOID',l:'VOID',L:'VOID',G:'WALL',E:'VOID',I:'LOCKED_GATE',O:'STONE_PATH',K:'LOCKED_GATE',A:'LOCKED_GATE',
  P:'LOCKED_GATE',Q:'FLOOR',Y:'LOCKED_GATE',J:'LOCKED_GATE',B:'LOCKED_GATE',D:'DOOR'});
// rooms by name: [name, floor zone, [x,y,w,h]]; the hall, the crumbling floor and the forecourt are left out so no stray pack waits in them
const CLIFF_REGIONS=Object.freeze([
  ['장대','g',[23,3,13,7]],['서쪽 망루방','g',[19,3,3,4]],['동쪽 망루방','g',[37,3,3,4]],['전실','f',[23,11,13,2]],
  ['서회랑','f',[11,13,5,12]],['서재','f',[17,13,5,5]],['침전','f',[17,19,5,5]],['감실','f',[5,15,5,5]],['수라간','f',[37,13,5,11]],['동회랑','f',[43,13,5,12]],['사당','f',[49,15,5,5]],
  ['무기고','d',[5,28,5,6]],['위병실','d',[20,28,6,6]],['마루 숙소','e',[11,35,8,6]],['광','d',[20,35,6,6]],['열주 회랑','d',[27,28,5,15]],
  ['경계 초소','d',[33,28,6,6]],['보관실','d',[49,28,5,6]],['식당','e',[40,35,8,6]],['교대실','d',[33,35,6,6]],['동쪽 복도','d',[49,35,5,7]],
  ['위병소','c',[11,44,4,4]],['서쪽 옹성 앞방','c',[16,44,5,5]],['동쪽 옹성 앞방','c',[38,44,5,5]],['기관실','c',[44,44,4,4]],['문루 아랫길','c',[11,49,37,2]],
  ['경계대 숙소','b',[11,55,8,6]],['보고','b',[20,55,5,6]],['서쪽 승강장','a',[4,56,6,6]],['동쪽 승강장','a',[49,56,6,6]]]);
// fortress traps in the east arrow gallery: a zigzag stays clear
const CLIFF_TRAPS=Object.freeze([[41,33],[43,32],[45,33],[47,32]]);

function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],G=CLIFFKEEP16,plan=cliffKeepPlan();
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'#']]);
  const furn=new Set();for(const [kind,x,y] of CLIFF_FURNITURE){put(x,y,TT[CLIFF_FURNITURE_TILE[kind]]);furn.add(k(x,y))}
  for(const [x,y] of G.guards){put(x,y,TT.STATUE);furn.add(k(x,y))}
  for(const [x,y] of CLIFF_TRAPS)put(x,y,TT.TRAP);
  for(const L of plan.locks){L.key={...L.key,floorTile:m[L.key.y][L.key.x]};put(L.key.x,L.key.y,TT.KEY_TILE);for(const d of L.doors)put(d.x,d.y,TT.LOCKED_GATE)}
  put(G.lever.x,G.lever.y,TT.SWITCH);put(G.bell.x,G.bell.y,TT.SWITCH);put(G.engine.x,G.engine.y,TT.SWITCH);

  const L=plan.lift,raft={x:L.x,y:L.bottom,min:L.top,max:L.bottom,dir:-1,axis:'y',under:TT.VOID,speed:2,dwell:3,dwellLeft:3,f16Lift:'lift',footprintCells57:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],cargo:[]};
  for(const [dx,dy] of raft.footprintCells57)put(raft.x+dx,raft.y+dy,TT.RAFT);state.rafts.push(raft);
  // 대승강장: a 7×5 deck walled on three sides, open to the north; the player arrives standing on it and it rises at once
  const E=G.entry,deck=[],cargo=[];for(let dy=0;dy<5;dy++)for(let dx=0;dx<7;dx++){deck.push([dx,dy]);if(dx===0||dx===6||dy===4)cargo.push({dx,dy,tile:TT.WALL})}
  const entry={x:E.x,y:E.bottom,min:E.top,max:E.bottom,dir:-1,axis:'y',under:TT.VOID,speed:1,dwell:4,dwellLeft:0,f16Lift:'entry',footprintCells57:deck,cargo};
  for(const [dx,dy] of deck)put(entry.x+dx,entry.y+dy,cargo.find(c=>c.dx===dx&&c.dy===dy)?TT.WALL:TT.RAFT);state.rafts.push(entry);
  const doors=L.doors.map(d=>({lift:0,at:d.at,cells:d.cells}));for(const d of doors)for(const c of d.cells)put(c.x,c.y,TT.LOCKED_GATE);
  state.switches.push({id:'f16-airlock',kind:'f16-airlock',x:G.lever.x,y:G.lever.y,used:false},{id:'f16-bell',kind:'f16-bell',x:G.bell.x,y:G.bell.y,used:false},{id:'f16-engine',kind:'f16-engine',x:G.engine.x,y:G.engine.y,used:false});

  const zoneAt=(x,y)=>plan.zone[y]?.[x],free=(x,y)=>!tileBlocks(m[y][x])&&![TT.VOID,TT.RAFT,TT.KEY_TILE,TT.TRAP,TT.SWITCH].includes(m[y][x])&&!furn.has(k(x,y));
  const regionCells=name=>{const r=CLIFF_REGIONS.find(q=>q[0]===name),[x,y,w,h]=r[2],out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zoneAt(xx,yy)===r[1]&&free(xx,yy))out.push({x:xx,y:yy});return out};
  for(const [name,,[x,y,w,h]] of CLIFF_REGIONS){state.featureRooms.push({name,x,y,w,h,kind60:'f16-keep'});state.rooms.push(roomRect(x,y,w,h))}
  const names=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss).map(d=>d.name),encounters=[];
  const place=(region,n)=>{const cells=regionCells(region);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0];encounters.push({name:pick(names),x:c.x,y:c.y,r:1})}};
  for(const [region,n] of [['경계대 숙소',1],['위병소',1],['동쪽 옹성 앞방',1],['기관실',1],['문루 아랫길',1],['위병실',1],['마루 숙소',1],['경계 초소',1],['교대실',1],['보관실',1],['식당',2],
    ['서회랑',1],['침전',1],['수라간',1],['동회랑',1],['사당',1],['장대',2]])place(region,n);
  // the key-rack guard post: four sentries stand still in the alcoves until the key leaves its rack
  const A=G.ambush,guard=pick(names);for(const [x,y] of [[A.x,A.y],[A.x+A.w-1,A.y],[A.x,A.y+A.h-1],[A.x+A.w-1,A.y+A.h-1]])encounters.push({name:guard,x,y,r:0,ambush:true});
  // the floor's ground cap is fourteen, so the authored loot is the few rewards for a detour: the treasury, the armoury, the store room, the shrine
  const loot=[['보고','gear+'],['보고','gear+'],['보고','potion'],['무기고','gear'],['보관실','gear'],['보관실','potion'],['사당','gear']];
  // authored loot is laid down with the encounters (the special-floor rebuild clears the ground after the builder runs)
  const stash=[];for(const [region,kind] of loot){const cells=regionCells(region).filter(c=>!stash.some(q=>q.x===c.x&&q.y===c.y)),c=pick(cells);if(!c)continue;const item=kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(Math.min(5,tierForFloor(16)+(kind==='gear+'?1:0)),16));if(item)stash.push({x:c.x,y:c.y,item:{...clone(item),count:1}})}

  setEnds(G.start,G.exit);
  const amun=plan.amun;
  state.floor16={version:3,plan,doors,round:0,
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-25}))},
    slam:{cells:plan.slam,open:false,warn:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,amun,amunOpen:false,engine:false,
    bars:[{x:10,y:32,dx:-1,dy:0,open:false,openTile:TT.OPEN_DOOR,kind:'bar'},{x:amun.x,y:amun.y,dx:0,dy:-1,open:false,openTile:TT.STONE_PATH,kind:'amun'}],
    volleys:[{id:'ongseong',zones:'o',slits:plan.slits.filter(s=>s.y>=44),aim:null,from:null,cool:0,warned:false},{id:'gallery',zones:'t',slits:plan.slits.filter(s=>s.y<44),aim:null,from:null,cool:0,warned:false}],
    ambush:{state:'idle',since:0,gates:plan.portcullis},
    guards:{stones:G.guards.map(([x,y])=>({x,y})),beat:0,armed:false},
    locks:plan.locks,encounters,stash};
  tickCliffKeep({quiet:true});
  state.layoutName='단성 · 대승강장 / 0단 대문간과 열쇠걸이 위병소 / 1단 문루, 옹성과 기관실 / 2단 회랑, 무기고와 총안 복도 / 3단 내궁과 종각 / 4단 장대';
}

function cliffKeepActive(){return state?.floor===16&&state.floor16?.version===3&&!state.branchContext105&&!state.artifactDungeon46}
function cliffOccupied(x,y){return runtimeTerrainOccupants57(x,y).length>0||(state.items||[]).some(i=>i.x===x&&i.y===y)}
function cliffSetGate(cells,open,openTile=TT.STONE_PATH,shutTile=TT.LOCKED_GATE){const m=state.map;let changed=false;for(const c of cells){const t=m[c.y][c.x];
  if(open&&t===shutTile){setTerrainTile58(m,c.x,c.y,openTile);changed=true}else if(!open&&t===openTile&&!cliffOccupied(c.x,c.y)){setTerrainTile58(m,c.x,c.y,shutTile);changed=true}}return changed}
function cliffFall(cells,cause){const fallen=[state.player,...state.monsters].filter(e=>e&&e.hp>0&&cells.some(c=>c.x===e.x&&c.y===e.y));for(const e of fallen)globalThis.__MANRU_HAZARD_CORE__?.standing?.(e,cause)}
function cliffLightLit(q,c,round){const n=6,cyc=n+4,ph=round%(cyc*2),pos=ph<cyc?ph:cyc*2-1-ph,jj=n-1-c.j;return jj<=pos&&jj>pos-4}

function cliffHurt(e,lo,hi,cause,msgPlayer,msgMonster){const dmg=damageEntity(e,rand(lo,hi));if(dmg>0)floatText(e.x,e.y,'-'+dmg,'#ff9c7e',13);
  if(e===state.player)addLog(`${msgPlayer} -${dmg} HP`);else if(state.visible.has(k(e.x,e.y)))addLog(msgMonster(e));if(e.hp<=0){if(e===state.player)die(cause);else killMonster(e)}}
// the great wall comes down on whoever stands under it: they are shoved off the slot onto the stairs (or back into the lobby) and crushed
function cliffCrush(cells){const m=state.map,open=p=>!tileBlocks(m[p.y][p.x])&&m[p.y][p.x]!==TT.VOID&&!runtimeTerrainOccupants57(p.x,p.y).length;
  for(const c of cells){for(const e of [state.player,...state.monsters].filter(e=>e&&e.hp>0&&e.x===c.x&&e.y===c.y)){const to=[{x:c.x,y:c.y+1},{x:c.x,y:c.y-1}].find(open);if(!to)continue;
      e.x=to.x;e.y=to.y;impact(c.x,c.y,'#c9b48a',5);cliffHurt(e,10,16,'큰 벽','내려앉는 큰 벽에 짓눌려 튕겨 나갔다!',x=>`${x.name}이(가) 큰 벽에 짓눌렸다.`)}
    for(const it of (state.items||[]).filter(i=>i.x===c.x&&i.y===c.y))it.y=c.y+1}}
// arrow slits: when the player stands in the room they cover, the nearest slit marks the player's cell; next round an arrow lands there; then one quiet round
function cliffVolleys(q){const p=state.player;
  for(const v of q.volleys){
    if(v.aim){const a=v.aim;v.aim=null;v.cool=1;impact(a.x,a.y,'#e0b070',2);const hit=[p,...state.monsters].find(e=>e&&e.hp>0&&e.x===a.x&&e.y===a.y);
      if(hit)cliffHurt(hit,6,10,'총안 화살','총안에서 날아온 화살이 꽂혔다!',x=>`총안 화살이 ${x.name}을(를) 꿰뚫었다.`);continue}
    if(v.cool>0){v.cool--;continue}
    if(!v.zones.includes(q.plan.zone[p.y]?.[p.x]))continue;
    v.from=v.slits.reduce((b,s)=>Math.hypot(s.x-p.x,s.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?s:b);v.aim={x:p.x,y:p.y};
    if(!v.warned){v.warned=true;addLog('총안 너머에서 시위 당기는 소리가 난다. 붉게 겨눠진 칸에서 비켜서라.')}}}
// the key rack: taking the iron key (or striking a sentry) drops the portcullises and wakes the four alcove sentries
function cliffAmbush(q){const a=q.ambush,guards=state.monsters.filter(m=>m.f16Ambush&&m.hp>0),key=CLIFFKEEP16.keys.iron;if(a.state==='done')return;
  if(a.state==='idle'){if(state.map[key.y][key.x]===TT.KEY_TILE&&!guards.some(m=>m.hp<m.maxHp))return;
    a.state='shut';a.since=q.round;for(const c of a.gates)if(!cliffOccupied(c.x,c.y))setTerrainTile58(state.map,c.x,c.y,TT.LOCKED_GATE);
    for(const m of guards){m.dormant57=false;m.alerted=true;m.lastSeenPosition={x:state.player.x,y:state.player.y,bornTurn:state.floorTurn||0};m.searchTurns=8}
    addLog('철창이 쾅 내려오고, 감실에 서 있던 경계병들이 눈을 뜬다!');impact(key.x,key.y,'#c1aa7b',4);return}
  if(!guards.length||q.round-a.since>=24){a.state='done';cliffSetGate(a.gates,true,TT.FLOOR);addLog(guards.length?'철창의 톱니가 풀려 다시 올라간다.':'마지막 경계병이 쓰러지자 철창이 올라간다.')}}
// the bell hall's stone wardens: while the player is in the hall they step one cell toward the player every second round, and strike whoever stands next to them
function cliffHallAt(q,x,y){return q.plan.zone[y]?.[x]==='h'}
function cliffGuardians(q){const g=q.guards,p=state.player,bell=CLIFFKEEP16.bell;
  if(!cliffHallAt(q,p.x,p.y)&&!(p.x===bell.x&&p.y===bell.y)){g.armed=false;return}
  g.beat++;g.armed=g.beat%2===1;if(g.armed)return;
  const doorSide=(x,y)=>DIRS4.some(([dx,dy])=>{const z=q.plan.zone[y+dy]?.[x+dx];return z==='J'||z==='D'}),dist=(x,y)=>Math.max(Math.abs(x-p.x),Math.abs(y-p.y))+Math.hypot(x-p.x,y-p.y)*.01;
  for(const s of g.stones){if(Math.max(Math.abs(s.x-p.x),Math.abs(s.y-p.y))<=1){impact(p.x,p.y,'#8fb8ac',4);cliffHurt(p,9,14,'수문 석인','수문 석인이 돌주먹을 내리쳤다!',()=>'');if(state.dead||p.hp<=0)return;continue}
    let best=null,bd=dist(s.x,s.y);for(const [dx,dy] of DIRS8){const x=s.x+dx,y=s.y+dy;if(!cliffHallAt(q,x,y)||doorSide(x,y)||state.map[y][x]!==TT.MOON_STONE||cliffOccupied(x,y))continue;const d=dist(x,y);if(d<bd){bd=d;best={x,y}}}
    if(best){setTerrainTile58(state.map,s.x,s.y,TT.MOON_STONE);setTerrainTile58(state.map,best.x,best.y,TT.STATUE);s.x=best.x;s.y=best.y}}}

// Every enemy round, after the lifts move: lift doors, the light wave, the great wall, then the slits, the key rack and the wardens.
function tickCliffKeep(opts={}){
  if(!cliffKeepActive())return;const q=state.floor16,m=state.map;if(!opts.quiet)q.round++;
  const lift=state.rafts[0];if(lift&&!q.engine)lift.dwellLeft=Math.max(lift.dwellLeft||0,3);
  for(const d of q.doors){const raft=state.rafts[d.lift];if(raft)cliffSetGate(d.cells,raft.y===d.at)}
  const dark=[];for(const c of q.light.cells){const lit=cliffLightLit(q,c,q.round),t=m[c.y][c.x];if(lit&&t===TT.VOID)setTerrainTile58(m,c.x,c.y,TT.MOON_STONE);else if(!lit&&t===TT.MOON_STONE){setTerrainTile58(m,c.x,c.y,TT.VOID);dark.push(c)}}
  if(dark.length)cliffFall(dark,'f16-light');
  const s=q.slam,ph=q.round%s.period,open=ph<s.openFor,seen=s.cells.some(c=>state.visible.has(k(c.x,c.y)));s.warn=open&&ph===s.openFor-1;
  if(open!==s.open){if(!open&&!opts.quiet)cliffCrush(s.cells);const moved=cliffSetGate(s.cells,open,TT.STONE_PATH,TT.WALL);s.open=open;
    if(moved&&!opts.quiet&&seen){addLog(open?'내궁 계단 위의 큰 벽이 한꺼번에 솟구쳐 열렸다!':'큰 벽이 쿵 하고 내려앉았다.');const c=s.cells[2];impact(c.x,c.y,open?'#f3dfa0':'#c9b48a',open?3:5)}}
  else if(s.warn&&!opts.quiet&&seen)addLog('큰 벽이 삐걱이며 흔들린다. 곧 내려앉는다.');
  if(opts.quiet)return;
  cliffVolleys(q);if(state.dead)return;cliffAmbush(q);cliffGuardians(q);
}

function cliffKeepSwitch(sw){
  if(!cliffKeepActive())return null;const q=state.floor16;
  if(sw.kind==='f16-airlock'){const a=q.airlock,next=!a.innerOpen;
    if((next?a.outer:a.inner).some(c=>cliffOccupied(c.x,c.y))){addLog('문간에 누가 서 있어 도르래가 걸린다.');return true}
    a.innerOpen=next;cliffSetGate(next?a.outer:a.inner,false);cliffSetGate(next?a.inner:a.outer,true);
    addLog(next?'도르래를 감았다. 양옆 바깥문이 내려앉고 안문이 올라간다.':'도르래를 풀었다. 안문이 닫히고 양옆 바깥문이 열린다.');alertNearby(sw.x,sw.y,10,'noise');impact(sw.x,sw.y,'#d6a85f',3);return true}
  if(sw.kind==='f16-engine'){if(q.engine){addLog('승강기 도르래는 이미 돌고 있다.');return true}q.engine=true;sw.used=true;
    addLog('기관실의 큰 도르래를 풀었다. 쇠사슬이 팽팽해지며 동쪽 승강기가 0단과 2단 사이를 오르내리기 시작한다.');alertNearby(sw.x,sw.y,12,'noise');impact(sw.x,sw.y,'#d6a85f',3);return true}
  if(sw.kind==='f16-bell'){if(sw.used){addLog('종은 이미 울렸다. 장대 문이 열려 있다.');return true}sw.used=true;q.gateOpen=true;cliffSetGate(q.gateCells,true);
    addLog('종각의 신호종을 쳤다. 장대 문이 열리고, 성채 곳곳의 경계병들이 몰려든다.');alertNearby(sw.x,sw.y,40,'explosion');impact(sw.x,sw.y,'#e8c070',5);return true}
  return null;
}

function cliffKeepBump(x,y){
  if(!cliffKeepActive())return false;const q=state.floor16,p=state.player,on=cs=>cs.some(c=>c.x===x&&c.y===y),t=state.map[y]?.[x];
  if(t===TT.WALL&&on(q.slam.cells)){toast(`큰 벽은 ${q.slam.period}턴마다 한 번, 두 턴 동안 열린다. 닫힐 때 그 밑에 서 있으면 짓눌린다.`);return true}
  if(t===TT.STATUE&&q.guards.stones.some(s=>s.x===x&&s.y===y)){toast('수문 석인은 부서지지 않는다. 곁에 서 있지 마라.');return true}
  if(t!==TT.LOCKED_GATE)return false;
  const bar=q.bars.find(b=>b.x===x&&b.y===y);
  if(bar){if(p.x===x+bar.dx&&p.y===y+bar.dy){bar.open=true;if(bar.kind==='amun')q.amunOpen=true;setTerrainTile58(state.map,x,y,bar.openTile);impact(x,y,'#d6a85f',3);
      addLog(bar.kind==='amun'?'암문의 빗장을 풀었다. 대문간으로 내려가는 지름길이 열렸다.':'안쪽 빗장을 들어 올렸다. 무기고 문이 열렸다.')}
    else toast(bar.kind==='amun'?'암문은 위쪽에서 빗장이 걸려 있다.':'빗장은 무기고 안쪽에 걸려 있다.');return true}
  if(on(q.ambush.gates)){toast('철창이 내려와 있다. 감실의 경계병을 모두 쓰러뜨리거나 톱니가 풀릴 때까지 버텨라.');return true}
  if(on(q.gateCells)){toast('장대 문은 종각의 신호종을 울려야 열린다.');return true}
  if(on(q.airlock.outer)||on(q.airlock.inner)){toast('옹성 문은 옹성 안 도르래로 연다. 바깥문과 안문은 함께 열리지 않는다.');return true}
  if(q.doors.some(d=>on(d.cells))){toast(q.engine?'승강판이 이 단에 닿아야 석문이 열린다.':'승강기가 멈춰 있다. 1단 기관실의 도르래를 풀어야 움직인다.');return true}
  return false;
}

// The floor's own audit, key by key: the iron key lies on 0단 and its gate seals 1단; the jade key is reached through the 옹성 or by the engine-driven lift,
// and the armoury is left through its bar door alone; the jade doors hold the bell, the bell holds the stairs; each way onto 3단 works on its own.
// Every cell the player can stand on with the given mechanics working (all of them by default). Bar doors and the 암문 are one-way: entered only from inside.
const CLIFF_ALL=Object.freeze({iron:true,jade:true,brass:true,lift:true,airlock:true,gate:true,light:true,slam:true,crumble:true});
function cliffKeepReach(o=CLIFF_ALL,s=state.fixedStart){
  const q=state.floor16,set=cs=>new Set(cs.map(c=>k(c.x,c.y))),lift=new Set(),deck=new Set();for(const r of state.rafts||[])for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57){if(r.f16Lift==='lift')lift.add(k(r.x+dx,v+dy));else if(r.f16Lift==='entry'&&dx>0&&dx<6&&dy<4)deck.add(k(r.x+dx,v+dy))}
  const S={door:set(q.doors.flatMap(d=>d.cells)),air:set([...q.airlock.outer,...q.airlock.inner]),gate:set(q.gateCells),light:set(q.light.cells),slam:set(q.slam.cells),crumble:set(q.plan.crumble)};
  const typed=new Map();for(const L of q.locks)for(const d of L.doors)typed.set(k(d.x,d.y),L.keyId);const bars=new Map(q.bars.filter(b=>!b.open).map(b=>[k(b.x,b.y),b]));
  const seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;
    const bar=bars.get(kk);if(bar){if(a.x===x+bar.dx&&a.y===y+bar.dy){seen.add(kk);qq.push({x,y})}continue}
    let t=state.map[y][x];if(t===TT.DOOR)t=TT.OPEN_DOOR;if(deck.has(kk))t=TT.RAFT;if(lift.has(kk))t=o.lift?TT.RAFT:TT.VOID;if(S.door.has(kk))t=o.lift?TT.STONE_PATH:TT.LOCKED_GATE;if(S.air.has(kk))t=o.airlock?TT.STONE_PATH:TT.LOCKED_GATE;
    if(S.gate.has(kk))t=o.gate?TT.STONE_PATH:TT.LOCKED_GATE;if(S.light.has(kk))t=o.light?TT.MOON_STONE:TT.VOID;if(S.slam.has(kk))t=o.slam?TT.STONE_PATH:TT.WALL;if(S.crumble.has(kk)&&!o.crumble)continue;
    if(typed.has(kk)&&t===TT.LOCKED_GATE)t=o[typed.get(kk)]?TT.FLOOR:TT.LOCKED_GATE;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen;
}
// The floor's own audit, key by key: the iron key lies on 0단 and its gate seals 1단; the jade key is reached through the 옹성 or by the engine-driven lift,
// and the armoury is left through its bar door alone; the jade doors hold the bell, the bell holds the stairs; each way onto 3단 works on its own.
function validateCliffKeep(){
  const q=state.floor16;if(state.floor!==16||q?.version!==3)return{ok:false,reason:'missing-floor16'};
  const all=CLIFF_ALL,has=(o,p,s)=>cliffKeepReach(o,s).has(k(p.x,p.y)),K=CLIFFKEEP16.keys;
  const ex={x:state.stairs.x,y:state.stairs.y},bell=CLIFFKEEP16.bell,engine=CLIFFKEEP16.engine,tier1={x:30,y:49},early={...all,iron:false,jade:false,brass:false,lift:false};
  const r={floor:16,ironKey:has(early,K.iron),ironSeals:!has(early,tier1),engineByFoot:has({...early,iron:true,airlock:false},engine),
    jadeByOngseong:has({...all,jade:false,brass:false,lift:false},K.jade),jadeByLift:has({...all,jade:false,brass:false,airlock:false},K.jade),
    armoryExit:has({...all,crumble:false},ex,K.jade),jadeSeals:!has({...all,jade:false},bell),brassKey:has({...all,brass:false},K.brass),treasury:has(all,CLIFFKEEP16.treasury),brassSeals:!has({...all,brass:false},CLIFFKEEP16.treasury),
    lightRoute:has({...all,slam:false},bell),wallRoute:has({...all,light:false},bell),gateSeals:!has({...all,gate:false},ex),progression:has(all,ex)};
  r.ok=Object.values(r).every(v=>v!==false);return r;
}
// 흑성채's gate stands in the inner palace's west apse, between its two statues
function cliffCitadelSite(){return cliffKeepActive()?{x:6,y:17,room:null}:null}
// the floor lays down its own people and things: the authored encounters and loot, then the floor's ordinary ground items, one to a room, round the rooms
function spawnCliffKeep(spawnNear,items=[]){const q=state.floor16;if(!q)return;
  for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(!mon)continue;mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored';if(e.ambush){mon.f16Ambush=true;mon.dormant57=true}}
  for(const s of q.stash||[])PlacementService.placeItem({...s.item},{x:s.x,y:s.y},{requireReachable:false});q.stash=[];
  const R=()=>globalThis.__MANRU_RANDOM57__(),m=state.map,ground=new Set([TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR]),taken=new Set((state.items||[]).map(i=>k(i.x,i.y)));
  const rooms=CLIFF_REGIONS.map(([,z,[x,y,w,h]])=>{const out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(q.plan.zone[yy]?.[xx]===z&&ground.has(m[yy][xx])&&!runtimeTerrainOccupants57(xx,yy).length)out.push({x:xx,y:yy});return out}).filter(r=>r.length);
  let i=Math.floor(R()*rooms.length);for(const it of items){for(let tries=0;tries<rooms.length;tries++){const room=rooms[i++%rooms.length].filter(c=>!taken.has(k(c.x,c.y)));if(!room.length)continue;const c=room[Math.floor(R()*room.length)];taken.add(k(c.x,c.y));it.x=c.x;it.y=c.y;PlacementService.placeItem(it,c,{requireReachable:false});break}}
}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,reach:cliffKeepReach,spawn:spawnCliffKeep,active:cliffKeepActive,citadelSite:cliffCitadelSite,plan:CLIFFKEEP16});
