// 16층 · 벼랑 산성. 지하 장고의 끝에서 능선을 따라 굽이치는 산성이 구름 바다 위로 솟아 있다. 경계대가 철수 명령을 받고 버린 전초다.
// 허가도면은 반듯한 사각 성이지만 실제 성벽은 능선을 따라 휘고, 도면 밖으로 삐져나간 잔도와 망루가 벼랑에 매달려 있다
// (cliffart.js가 도면 위의 청사진 선과 실제 성을 겹쳐 그린다).
// 아래에서 위로: 철수 야영지(시작) → 벼랑 잔도 → 승강장. 여기서 성벽 위로 오르는 길이 둘이다.
//  · 벼랑 승강기: 갱도를 오르내리는 승강판. 승강판이 닿아 있을 때만 위아래 석문이 열린다. 빠르지만 성벽 위 경비 한가운데로 내린다.
//  · 지그재그 잔도 → 옹성: 반달 옹성은 바깥문과 안문이 번갈아 열린다(옹성 안 도르래). 둘 다 열리는 때는 없다. 옹성 안은 치 위에서 내려다보인다.
// 그 밖에: 승강장 동쪽 출렁다리 끝의 공심돈(속 빈 망루), 야영지 북쪽 평형추 다리(무게판에 무게가 있는 동안만 내려온다) → 서쪽 벼랑 → 암문.
// 암문은 성 안쪽에서만 빗장을 풀 수 있다. 한 번 열면 성 안과 야영지가 이어지는 지름길이 된다.
// 성 안: 경계대 막사·창고·장독대·우물, 종각, 그리고 가장 높은 곳의 장대(계단). 종각의 신호종을 쳐야 장대 문이 열린다.
//
// 구역(zone): v 공허(구름 바다) · c 벼랑 바위(못 지나감) · r 벼랑 바위 땅 · p 잔도 · b 평형추 다리 자리 · l 승강 갱도
//            w 성가퀴(여장) · t 성벽 위 길 · o 옹성 안 · y 성 안 마당 · g 성 안 풀밭 · H 건물 · i 공심돈 안 · k 장대 단 · e 장대 난간 · s 장대 계단
const CLIFFKEEP16=Object.freeze({
  size:[95,67],
  wall:[[6,37],[16,36.5],[28,35],[40,34],[52,33],[62,30],[71,25],[78,18],[83,10],[86,2]],
  camp:{x:16,y:57,rx:11,ry:6},
  westLedge:{x:9,y:43.5,rx:5,ry:3},westStair:[[9,41],[10,38.5],[11,37]],
  palace:{x:31,y:10.5,rx:17,ry:5.4},lightSpan:{x:24},causeway:{x:41},
  landing:{x:55,y:52,rx:6,ry:2.8},
  pinnacle:{x:80,y:45,rx:6.5,ry:4.5},
  tower:{x:80,y:44,r:2.6},
  plankWalk:[[26,57],[34,59],[43,57],[50,53.5]],
  switchback:[[50,51],[45,48.5],[49,45],[43,42],[33,40.5],[29,37.5]],
  ropeBridge:[[60,52],[67,49],[74,46]],
  ongseong:{t:.29,r:4.6},
  bastions:[{t:.47,r:2.8},{t:.62,r:2.8},{t:.76,r:2.8}],
  lift:{x:53},
  keep:{x:76,y:9,rx:7.5,ry:4.6},
  buildings:[{id:1,name:'경계대 막사',x:8,y:27,w:9,h:3,rise:2,roof:'tile'},{id:2,name:'경계대 막사',x:44,y:24,w:9,h:3,rise:2,roof:'tile'},{id:3,name:'보급 창고',x:56,y:20,w:6,h:3,rise:2,roof:'thatch'},{id:4,name:'초소',x:66,y:14,w:4,h:2,rise:1,roof:'thatch'},{id:5,name:'내궁 정전',x:25,y:7,w:13,h:4,rise:3,roof:'palace'}],
  belfry:{x:41,y:9},
  jars:{x:20,y:28,w:4,h:2},
  well:{x:34,y:27},
  start:{x:16,y:58}
});
// smooth value noise on a lattice of hash2 values
function cliffNoise(x,y,s){const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const a=hash2(x0,y0,s),b=hash2(x0+1,y0,s),c=hash2(x0,y0+1,s),d=hash2(x0+1,y0+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
// signed distance to the wall line: negative inside (north-west of the line), with the line parameter t∈[0,1]
function cliffWallSide(x,y){
  const P=CLIFFKEEP16.wall;let best=1e9,side=1,tt=0,len=0,acc=0;const lens=[];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);lens.push(l);len+=l}
  for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],[bx,by]=P[i],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),qx=ax+dx*u,qy=ay+dy*u,d=Math.hypot(x-qx,y-qy);
    if(d<best){best=d;side=(dx*(y-ay)-dy*(x-ax))>=0?1:-1;tt=(acc+u*lens[i-1])/len}acc+=lens[i-1]}
  return{d:best*side,t:tt};
}
function cliffWallPoint(t){const P=CLIFFKEEP16.wall;let len=0;const lens=[];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);lens.push(l);len+=l}
  let r=t*len;for(let i=1;i<P.length;i++){if(r<=lens[i-1]||i===P.length-1){const u=Math.min(1,r/lens[i-1]),[ax,ay]=P[i-1],[bx,by]=P[i],dx=(bx-ax)/lens[i-1],dy=(by-ay)/lens[i-1];return{x:ax+(bx-ax)*u,y:ay+(by-ay)*u,nx:-dy,ny:dx}}r-=lens[i-1]}}
function cliffSegDist(x,y,pts){let best=1e9;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));best=Math.min(best,Math.hypot(x-ax-dx*u,y-ay-dy*u))}return best}

// The plan: zone and height per cell, plus the moving parts. Pure: it reads only CLIFFKEEP16 and hash2.
function cliffKeepPlan(){
  const G=CLIFFKEEP16,[W,H]=G.size,zone=Array.from({length:H},()=>Array(W).fill('v')),height=Array.from({length:H},()=>Array(W).fill(0));
  const set=(x,y,z,h)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;zone[y][x]=z;if(h!=null)height[y][x]=h};
  const at=(x,y)=>zone[y]?.[x]??'v';
  const warp=(x,y,s,a=1)=>(cliffNoise(x/4.5,y/4.5,s)-.5)*2*a;
  const blob=(e,z,h,s,a,over='v')=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const d=Math.hypot((x-e.x)/e.rx,(y-e.y)/e.ry);if(d<1+warp(x,y,s,a)*.22&&over.includes(at(x,y)))set(x,y,z,h)}};
  // the mountain inside the wall, its rim noisy against the cloud sea
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const s=cliffWallSide(x+.5,y+.5);
    const north=y>=2.5+warp(x,0,1601,1.6)*1.2,west=x>=4.5+warp(0,y,1602,1.6)*1.4,east=x<=91+warp(9,y,1603,1.6);
    if(s.d<-2.6&&s.d>-(8+cliffNoise(x/6,y/6,1605)*6)&&north&&west&&east)set(x,y,'y',3)}
  // the inner palace: a bright rock island across the sky ravine
  blob(G.palace,'n',4,1606,1.1,'vy');
  // the wall: parapet on the line, the wall walk just inside, crags falling away outside
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const s=cliffWallSide(x+.5,y+.5);
    if(s.d>=-.55&&s.d<.75)set(x,y,'w',3);else if(s.d<-.55&&s.d>=-2.6)set(x,y,'t',3);
    else if(s.d>=.75&&s.d<2.1+cliffNoise(x/3,y/3,1604)*2.6)set(x,y,'c',2)}
  // the bastions: half-rounds pushed out of the wall
  for(const b of G.bastions){const p=cliffWallPoint(b.t),cx=p.x+p.nx*1.6,cy=p.y+p.ny*1.6;
    for(let y=Math.floor(cy-5);y<=cy+5;y++)for(let x=Math.floor(cx-5);x<=cx+5;x++){const r=Math.hypot(x+.5-cx,y+.5-cy);if(cliffWallSide(x+.5,y+.5).d<-.55)continue;if(r<b.r-1)set(x,y,'t',3);else if(r<b.r)set(x,y,'w',3);else if(r<b.r+1.4&&at(x,y)==='v')set(x,y,'c',2)}}
  // the ongseong: a half-moon of wall in front of the gate, its opening on the west side
  const og=cliffWallPoint(G.ongseong.t),ogc={x:og.x+og.nx*.6,y:og.y+og.ny*.6};
  const ongCells=[],outerGate=[],innerGate=[];
  for(let y=Math.floor(ogc.y-7);y<=ogc.y+7;y++)for(let x=Math.floor(ogc.x-7);x<=ogc.x+7;x++){const s=cliffWallSide(x+.5,y+.5),r=Math.hypot(x+.5-ogc.x,y+.5-ogc.y);if(s.d<.75)continue;
    if(r<G.ongseong.r-1){set(x,y,'o',2);ongCells.push({x,y})}else if(r<G.ongseong.r)set(x,y,'w',3);else if(r<G.ongseong.r+1.6&&at(x,y)!=='w')set(x,y,'c',2)}
  // the inner gate: the parapet cells between the court and the wall walk, along the normal through the centre
  for(let y=Math.floor(ogc.y-3);y<=ogc.y+3;y++)for(let x=Math.floor(ogc.x-2);x<=ogc.x+2;x++){if(at(x,y)!=='w')continue;const off=Math.abs((x+.5-ogc.x)*og.nx*-1*0+(x+.5-ogc.x)*-og.ny+(y+.5-ogc.y)*og.nx);
    if(off<1.6&&cliffWallSide(x+.5,y+.5).d<.9){innerGate.push({x,y});set(x,y,'o',2)}}
  // the outer gate: the ring cells on the west side of the half-moon
  for(let y=Math.floor(ogc.y-6);y<=ogc.y+6;y++)for(let x=Math.floor(ogc.x-6);x<x+1&&x<=ogc.x-2;x++){if(at(x,y)!=='w')continue;const r=Math.hypot(x+.5-ogc.x,y+.5-ogc.y),ang=Math.atan2(y+.5-ogc.y,x+.5-ogc.x);
    if(r>=G.ongseong.r-1&&Math.abs(Math.abs(ang)-Math.PI*.82)<.32){outerGate.push({x,y});set(x,y,'o',2)}}
  // the lower world, hung on the cliff: camp, plank walk, landing, west ledge, pinnacle
  blob(G.camp,'r',0,1611,1.4);blob(G.westLedge,'r',1,1612,1.2,'vc');blob(G.landing,'r',0,1613,1,'vc');blob(G.pinnacle,'r',1,1614,1.2);
  const path=(pts,z,h,wid,over)=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(cliffSegDist(x+.5,y+.5,pts)<wid&&over.includes(at(x,y)))set(x,y,z,h)};
  path(G.plankWalk,'p',0,.95,'vc');path(G.westStair,'p',1,.8,'vc');path(G.switchback,'p',1,1.05,'vc');path(G.ropeBridge,'p',0,.7,'v');
  // the balcony shrine on the plank walk
  for(let y=58;y<=61;y++)for(let x=36;x<=39;x++)if(Math.hypot(x+.5-37.5,y+.5-59.8)<2.1&&'vc'.includes(at(x,y)))set(x,y,'p',0);
  // a ledge where the switchback reaches the ongseong's mouth
  const mouth=outerGate.length?outerGate.reduce((a,c)=>({x:a.x+c.x/outerGate.length,y:a.y+c.y/outerGate.length}),{x:0,y:0}):{x:29,y:37};
  for(let y=Math.floor(mouth.y-3);y<=mouth.y+3;y++)for(let x=Math.floor(mouth.x-4);x<=mouth.x;x++)if(Math.hypot(x+.5-(mouth.x-1.6),(y+.5-mouth.y-.6)*1.2)<2.4&&'vc'.includes(at(x,y)))set(x,y,'r',1);
  // the lift shaft at x..x+2, from the parapet down to the landing
  const lx=G.lift.x;let top=0;for(let y=20;y<H;y++)if(at(lx+1,y)==='w'){top=y;break}
  let bottom=top+1;while(bottom<H-1&&at(lx+1,bottom)!=='r')bottom++;
  for(let y=top+1;y<bottom;y++){for(let x=lx;x<lx+3;x++)set(x,y,'l',0);set(lx-1,y,'c',2);set(lx+3,y,'c',2)}
  const liftDoors=[{at:top+1,cells:[0,1,2].map(i=>({x:lx+i,y:top}))},{at:bottom-3,cells:[0,1,2].map(i=>({x:lx+i,y:bottom}))}];
  for(const c of liftDoors[0].cells)set(c.x,c.y,'t',3);
  // the counterweight bridge: void cells of columns 8..10 between the camp and the west ledge
  const bridgeCells=[];for(let x=8;x<=10;x++){let y=G.camp.y;while(y>1&&at(x,y)!=='v')y--;while(y>1&&at(x,y)==='v'){bridgeCells.push({x,y});y--}}
  for(const c of bridgeCells)set(c.x,c.y,'b',0);
  // the secret gate: the parapet cell nearest the west ledge's top
  let amun=null,ad=1e9;for(let y=30;y<40;y++)for(let x=6;x<20;x++){if(at(x,y)!=='w'||at(x,y+1)!=='r'&&at(x,y+1)!=='c'||at(x,y-1)!=='t')continue;const d=Math.hypot(x-G.westLedge.x,y-G.westLedge.y);if(d<ad){ad=d;amun={x,y}}}
  if(amun){set(amun.x,amun.y,'w',3);for(let y=amun.y+1;y<amun.y+4;y++)if(at(amun.x,y)==='c'||at(amun.x,y)==='v')set(amun.x,y,'r',1);else break}
  // the hollow tower on the pinnacle
  const T=G.tower,towerDoor={x:Math.round(T.x-T.r),y:T.y};for(let y=T.y-4;y<=T.y+4;y++)for(let x=T.x-4;x<=T.x+4;x++){const r=Math.hypot(x+.5-(T.x+.5),y+.5-(T.y+.5));if(r<T.r-1)set(x,y,'i',2);else if(r<T.r+.3)set(x,y,'w',3)}
  set(towerDoor.x,towerDoor.y,'i',2);set(towerDoor.x-1,towerDoor.y,'r',1);
  // the keep platform, its balustrade and its stair
  const K=G.keep;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const d=Math.hypot((x+.5-K.x)/K.rx,(y+.5-K.y)/K.ry);if(d<1&&'ytw'.includes(at(x,y))&&cliffWallSide(x+.5,y+.5).d<-.55)set(x,y,d>.8?'e':'k',4)}
  const keepGate=[];for(let i=-1;i<=1;i++){let x=Math.round(K.x-4)+i,y=K.y+K.ry;let yy=Math.floor(K.y);while(yy<H-1&&at(x,yy+1)!=='y'&&at(x,yy+1)!=='g')yy++;keepGate.push({x,y:yy});set(x,yy,'s',4)}
  // the two ways over the sky ravine into the inner palace: a span of light panels, and a causeway shut by the great wall
  const span=(x0,z,h)=>{const cells=[];for(let x=x0;x<x0+3;x++){let y=H-2;while(y>1&&!(at(x,y)==='v'&&'ygt'.includes(at(x,y+1))&&y<30))y--;while(y>1&&at(x,y)==='v'){cells.push({x,y});set(x,y,z,h);y--}}return cells};
  const lightCells=span(G.lightSpan.x,'L',4),causeCells=span(G.causeway.x,'q',3);
  const slam=[];for(let x=G.causeway.x-1;x<G.causeway.x+4;x++){let y=H-2;while(y>1&&at(x,y)!=='n')y--;for(let i=0;i<2;i++)if(at(x,y-i)==='n'){slam.push({x,y:y-i});set(x,y-i,'G',4)}}
  // the inner palace's own wall where its rim faces the ravine, open at the light span
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(at(x,y)==='n'&&at(x,y+1)==='v'&&!(x>=G.lightSpan.x-1&&x<=G.lightSpan.x+3))set(x,y,'W',4);
  // grass on the quiet slopes inside the wall
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(at(x,y)==='y'&&cliffNoise(x/6,y/6,1621)>.6)set(x,y,'g',3);
  // buildings
  const owner=Array.from({length:H},()=>Array(W).fill(0));
  for(const b of G.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){set(x,y,'H',3);owner[y][x]=b.id}
  return{zone,height,owner,W,H,lightCells,causeCells,slam,lift:{x:lx,top:top+1,bottom:bottom-3,doors:liftDoors},bridgeCells,amun,ongseong:{centre:ogc,cells:ongCells,outer:outerGate,inner:innerGate},towerDoor,keepGate,mouth};
}

const CLIFF_TILE=Object.freeze({v:'VOID',c:'WALL',r:'FLOOR',p:'DRAWBRIDGE_DOWN',b:'VOID',l:'VOID',w:'WALL',t:'STONE_PATH',o:'STONE_PATH',y:'FLOOR',g:'GRASS',H:'WALL',i:'FLOOR',k:'MOON_STONE',e:'WALL',s:'STONE_PATH',n:'MOON_STONE',W:'WALL',G:'WALL',q:'STONE_PATH',L:'VOID'});
const CLIFF_REGIONS=Object.freeze([
  ['철수 야영지','r',[4,50,24,14]],['벼랑 잔도','p',[24,52,28,10]],['승강장','r',[48,48,14,8]],['서쪽 벼랑','r',[3,38,10,10]],['지그재그 잔도','p',[26,36,26,16]],
  ['옹성','o',[25,32,12,8]],['공심돈 벼랑','r',[72,39,16,12]],['성벽 위 길','t',[5,1,85,36]],['경계대 전초','yg',[5,17,70,17]],['내궁','n',[16,3,34,14]],['장대','k',[66,3,18,11]]
]);

function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],G=CLIFFKEEP16,plan=cliffKeepPlan();
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'v']]);
  const zoneAt=(x,y)=>plan.zone[y]?.[x]??'v',free=(x,y)=>m[y]?.[x]!=null&&!tileBlocks(m[y][x])&&![TT.VOID,TT.DRAWBRIDGE_DOWN].includes(m[y][x]);

  // camp: the retreat bivouac, two tents, a dead fire, crates, the counterweight plate by the bridge foot
  put(15,56,TT.BRAZIER);for(const [x,y] of [[9,55],[10,55],[20,59],[21,59],[22,54]])put(x,y,TT.CRATE);put(19,53,TT.RACK);put(12,60,TT.RACK);put(23,57,TT.LANTERN_POST);put(17,61,TT.BENCH);
  const plate={x:12,y:52};put(plate.x,plate.y,TT.GILDED_FLOOR);put(13,53,TT.CRATE);
  // the plank walk's balcony shrine and the landing's winch posts
  put(37,60,TT.INCENSE_STAND);for(const [x,y] of [[51,51],[58,51]])put(x,y,TT.LANTERN_POST);put(60,53,TT.CRATE);
  // ongseong: the lever in the court
  const oc=plan.ongseong.cells.reduce((a,c)=>Math.hypot(c.x-plan.ongseong.centre.x,c.y-plan.ongseong.centre.y)<Math.hypot(a.x-plan.ongseong.centre.x,a.y-plan.ongseong.centre.y)?c:a,plan.ongseong.cells[0]);
  put(oc.x,oc.y,TT.SWITCH);
  // terrace: jars, well, racks, braziers along the wall walk
  for(let y=G.jars.y;y<G.jars.y+G.jars.h;y++)for(let x=G.jars.x;x<G.jars.x+G.jars.w;x++)if(free(x,y))put(x,y,TT.JAR);
  put(G.well.x,G.well.y,TT.BASIN);for(const [x,y] of [[30,24],[40,30],[60,26],[18,31]])if(free(x,y))put(x,y,TT.RACK);
  for(const [x,y] of [[12,31],[26,29],[48,28],[64,22],[70,17]])if(free(x,y))put(x,y,TT.BRAZIER);
  // inner palace: colonnade, lamps, flowers, the belfry
  for(let x=20;x<=46;x+=4)for(const y of [12])if(zoneAt(x,y)==='n')put(x,y,TT.STONE_PILLAR);
  for(const [x,y] of [[23,8],[39,8],[22,11],[44,11]])if(zoneAt(x,y)==='n')put(x,y,TT.GOLD_LAMP);
  for(const [x,y] of [[30,13],[31,13],[34,13],[35,13],[19,10],[45,9]])if(zoneAt(x,y)==='n')put(x,y,TT.FLOWERBED);
  const bf=G.belfry;for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]])put(bf.x+dx,bf.y+dy,TT.STONE_PILLAR);put(bf.x,bf.y,TT.SWITCH);
  // keep: the exit under the command pavilion
  const exit={x:G.keep.x,y:G.keep.y};for(const [dx,dy] of [[-3,-2],[3,-2],[-3,2],[3,2]])if(zoneAt(exit.x+dx,exit.y+dy)==='k')put(exit.x+dx,exit.y+dy,TT.STONE_PILLAR);
  // hollow tower: braziers inside
  put(G.tower.x+1,G.tower.y,TT.BRAZIER);

  // the lift
  const L=plan.lift,raft={x:L.x,y:L.bottom,min:L.top,max:L.bottom,dir:-1,axis:'y',under:TT.VOID,speed:2,dwell:3,dwellLeft:3,f16Lift:'cliff',footprintCells57:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],cargo:[]};
  for(const [dx,dy] of raft.footprintCells57)put(raft.x+dx,raft.y+dy,TT.RAFT);state.rafts.push(raft);
  const doors=L.doors.map(d=>({lift:0,at:d.at,cells:d.cells}));for(const d of doors)for(const c of d.cells)put(c.x,c.y,TT.LOCKED_GATE);
  // gates: ongseong outer (open) and inner (shut), the keep gate (shut), the secret gate (shut), the great wall (shut)
  for(const c of plan.ongseong.inner)put(c.x,c.y,TT.LOCKED_GATE);
  for(const c of plan.keepGate)put(c.x,c.y,TT.LOCKED_GATE);
  if(plan.amun)put(plan.amun.x,plan.amun.y,TT.LOCKED_GATE);
  state.switches.push({id:'f16-airlock',kind:'f16-airlock',x:oc.x,y:oc.y,used:false});
  state.switches.push({id:'f16-bell',kind:'f16-bell',x:bf.x,y:bf.y,used:false});

  // regions
  for(const [name,zs,[x,y,w,h]] of CLIFF_REGIONS){const cells=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zs.includes(zoneAt(xx,yy)))cells.push({x:xx,y:yy});if(!cells.length)continue;
    state.featureRooms.push({name,x,y,w,h,kind60:'f16-cliff'});state.rooms.push(roomRect(x,y,w,h))}

  // encounters and supplies, each drawn from the cells of its region
  const regionCells=name=>{const r=CLIFF_REGIONS.find(q=>q[0]===name);const [x,y,w,h]=r[2],out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(r[1].includes(zoneAt(xx,yy))&&free(xx,yy))out.push({x:xx,y:yy});return out};
  const defs=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss),names=defs.map(d=>d.name),encounters=[];
  const enc=(region,n,filter=()=>true)=>{const cells=regionCells(region).filter(filter);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0];encounters.push({name:pick(names),x:c.x,y:c.y,r:1})}};
  const far=c=>Math.hypot(c.x-G.start.x,c.y-G.start.y)>9;
  enc('철수 야영지',1,far);enc('승강장',2);enc('공심돈 벼랑',2);enc('서쪽 벼랑',1);enc('옹성',1);enc('성벽 위 길',5);enc('경계대 전초',7);enc('내궁',5);enc('장대',2);
  const loot=[['공심돈 벼랑','gear'],['서쪽 벼랑','potion'],['벼랑 잔도','food'],['경계대 전초','gear'],['경계대 전초','food'],['경계대 전초','potion'],['내궁','gear'],['내궁','potion'],['장대','gear'],['성벽 위 길','gear']];
  for(const [region,kind] of loot){const c=pick(regionCells(region));if(!c)continue;const item=kind==='food'?naturalFoodPick():kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(tierForFloor(16),16));if(item)PlacementService.placeItem({...clone(item),count:1},c,{requireReachable:false})}

  setEnds(G.start,exit);
  state.floor16={version:2,plan,doors,round:0,
    bridge:{cells:plan.bridgeCells,doors:[],plate,down:false,retract:0},
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-Math.min(...plan.lightCells.map(q=>q.y))}))},
    slam:{cells:plan.slam,open:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,amun:plan.amun,amunOpen:false,encounters};
  tickCliffKeep({quiet:true});
  state.layoutName='벼랑 산성 · 철수 야영지 / 벼랑 잔도 / 벼랑 승강기 / 옹성 / 공심돈 / 성벽 위 길 / 경계대 전초 / 빛판 다리 / 큰 벽 / 내궁 / 장대';
}

function cliffKeepActive(){return state?.floor===16&&state.floor16?.version===2&&!state.branchContext105&&!state.artifactDungeon46}
function cliffOccupied(x,y){return runtimeTerrainOccupants57(x,y).length>0||(state.items||[]).some(i=>i.x===x&&i.y===y)}
function cliffSetGate(cells,open,openTile=TT.STONE_PATH){const m=state.map;let changed=false;for(const c of cells){const t=m[c.y][c.x];
  if(open&&t===TT.LOCKED_GATE){setTerrainTile58(m,c.x,c.y,openTile);changed=true}else if(!open&&t===openTile&&!cliffOccupied(c.x,c.y)){setTerrainTile58(m,c.x,c.y,TT.LOCKED_GATE);changed=true}}return changed}
function cliffFall(cells,cause){const fallen=[state.player,...state.monsters].filter(e=>e&&e.hp>0&&cells.some(c=>c.x===e.x&&c.y===e.y));for(const e of fallen)globalThis.__MANRU_HAZARD_CORE__?.standing?.(e,cause)}

// Every enemy round, after the lift moves: its doors follow it; the bridge follows its plate; the light panels run their wave;
// the great wall opens for two rounds in seven.
function tickCliffKeep(opts={}){
  if(!cliffKeepActive())return;const q=state.floor16,m=state.map;if(!opts.quiet)q.round++;
  for(const d of q.doors){const raft=state.rafts[d.lift];if(raft)cliffSetGate(d.cells,raft.y===d.at)}
  const b=q.bridge,p=b.plate,pressed=m[p.y][p.x]===TT.CRATE||runtimeTerrainOccupants57(p.x,p.y).length>0;
  if(pressed){b.retract=0;if(!b.down){b.down=true;for(const c of b.cells)if(m[c.y][c.x]===TT.VOID)setTerrainTile58(m,c.x,c.y,TT.DRAWBRIDGE_DOWN);if(!opts.quiet){addLog('평형추가 내려앉았다. 벼랑 위로 나무 다리가 펼쳐진다.');impact(p.x,p.y,'#d6a85f',3)}}}
  else if(b.down){if(!b.retract){b.retract=3;if(!opts.quiet)addLog('무게판이 비었다. 다리가 3턴 뒤 걷힌다.')}
    else if(--b.retract<=0){b.down=false;for(const c of b.cells)if(m[c.y][c.x]===TT.DRAWBRIDGE_DOWN)setTerrainTile58(m,c.x,c.y,TT.VOID);cliffFall(b.cells,'f16-bridge');if(!opts.quiet)addLog('다리가 벼랑 속으로 걷혔다.')}}
  // light panels: a lit band four panels long climbs the span, then comes back down
  const n=Math.max(...q.light.cells.map(c=>c.j))+1,cyc=n+4,ph=q.round%(cyc*2),up=ph<cyc,pos=up?ph:cyc*2-1-ph,dark=[];
  for(const c of q.light.cells){const jj=n-1-c.j,lit=jj<=pos&&jj>pos-4;const t=m[c.y][c.x];if(lit&&t===TT.VOID)setTerrainTile58(m,c.x,c.y,TT.MOON_STONE);else if(!lit&&t===TT.MOON_STONE){setTerrainTile58(m,c.x,c.y,TT.VOID);dark.push(c)}}
  if(dark.length)cliffFall(dark,'f16-light');
  // the great wall
  const s=q.slam,open=q.round%s.period<s.openFor;
  if(open!==s.open){const moved=open?cliffSetGate(s.cells,true):cliffSetGate(s.cells,false);s.open=open;
    if(moved&&!opts.quiet&&s.cells.some(c=>state.visible.has(k(c.x,c.y)))){addLog(open?'내궁의 큰 벽이 한꺼번에 솟구쳐 열렸다!':'큰 벽이 쿵 하고 내려앉았다.');const c=s.cells[Math.floor(s.cells.length/2)];impact(c.x,c.y,open?'#f3dfa0':'#c9b48a',open?3:5)}}
}

function cliffKeepSwitch(sw){
  if(!cliffKeepActive())return null;const q=state.floor16;
  if(sw.kind==='f16-airlock'){const a=q.airlock,next=!a.innerOpen;
    if(next&&a.outer.some(c=>cliffOccupied(c.x,c.y))||!next&&a.inner.some(c=>cliffOccupied(c.x,c.y))){addLog('문간에 누가 서 있어 도르래가 걸린다.');return true}
    a.innerOpen=next;for(const c of next?a.outer:a.inner)if(state.map[c.y][c.x]===TT.STONE_PATH)setTerrainTile58(state.map,c.x,c.y,TT.LOCKED_GATE);cliffSetGate(next?a.inner:a.outer,true);
    addLog(next?'도르래를 감았다. 바깥문이 내려앉고 안문이 올라간다. 치 위에서 활시위 소리가 난다.':'도르래를 풀었다. 안문이 닫히고 바깥문이 열린다.');alertNearby(sw.x,sw.y,10,'noise');impact(sw.x,sw.y,'#d6a85f',3);return true}
  if(sw.kind==='f16-bell'){if(sw.used){addLog('종은 이미 울렸다. 장대 문이 열려 있다.');return true}sw.used=true;q.gateOpen=true;cliffSetGate(q.gateCells,true);
    addLog('내궁 종각의 신호종을 쳤다. 성 반대편 장대의 문이 열리고, 성벽 위 경계병들이 몰려든다.');alertNearby(sw.x,sw.y,40,'explosion');impact(sw.x,sw.y,'#e8c070',5);return true}
  return null;
}

function cliffKeepBump(x,y){
  if(cliffKeepBlocked(x,y))return true;
  if(!cliffKeepActive()||state.map[y]?.[x]!==TT.LOCKED_GATE)return false;const q=state.floor16,on=cs=>cs.some(c=>c.x===x&&c.y===y);
  if(q.amun&&q.amun.x===x&&q.amun.y===y){if(state.player.y<y){q.amunOpen=true;setTerrainTile58(state.map,x,y,TT.STONE_PATH);addLog('암문의 빗장을 풀었다. 야영지로 내려가는 지름길이 열렸다.');impact(x,y,'#d6a85f',3)}else toast('암문은 안쪽에서 빗장이 걸려 있다.');return true}
  if(on(q.gateCells)){toast('장대 문은 내궁 종각의 신호종을 울려야 열린다.');return true}
  if(on(q.airlock.outer)||on(q.airlock.inner)){toast('옹성 문은 옹성 안 도르래로 연다. 바깥문과 안문은 함께 열리지 않는다.');return true}
  if(q.doors.some(d=>on(d.cells))){toast('승강판이 이 층에 닿아야 석문이 열린다.');return true}
  return false;
}
function cliffKeepBlocked(x,y){if(!cliffKeepActive())return false;const q=state.floor16;if(q.slam.cells.some(c=>c.x===x&&c.y===y)&&state.map[y][x]===TT.WALL){toast(`큰 벽은 ${q.slam.period}턴마다 한 번, 두 턴 동안 열린다.`);return true}return false}

// The floor's own audit: every route alone reaches the bell; the keep gate holds the stairs; the secret gate only opens from inside.
function validateCliffKeep(){
  const q=state.floor16;if(state.floor!==16||q?.version!==2)return{ok:false,reason:'missing-floor16'};
  const set=cs=>new Set(cs.map(c=>k(c.x,c.y))),lift=new Set();for(const r of state.rafts||[])if(r.f16Lift)for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57)lift.add(k(r.x+dx,v+dy));
  const S={door:set(q.doors.flatMap(d=>d.cells)),outer:set(q.airlock.outer),inner:set(q.airlock.inner),gate:set(q.gateCells),amun:set(q.amun?[q.amun]:[]),bridge:set(q.bridge.cells),light:set(q.light.cells),slam:set(q.slam.cells)};
  const flood=o=>{const s=state.fixedStart,seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;let t=state.map[y][x];
    if(lift.has(kk))t=o.lift?TT.RAFT:TT.VOID;if(S.door.has(kk))t=o.lift?TT.STONE_PATH:TT.LOCKED_GATE;if(S.outer.has(kk)||S.inner.has(kk))t=o.airlock?TT.STONE_PATH:TT.LOCKED_GATE;if(S.gate.has(kk))t=o.gate?TT.STONE_PATH:TT.LOCKED_GATE;
    if(S.amun.has(kk))t=o.amun?TT.STONE_PATH:TT.LOCKED_GATE;if(S.bridge.has(kk))t=o.bridge?TT.DRAWBRIDGE_DOWN:TT.VOID;if(S.light.has(kk))t=o.light?TT.MOON_STONE:TT.VOID;if(S.slam.has(kk))t=o.slam?TT.STONE_PATH:TT.WALL;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen};
  const ex=k(state.stairs.x,state.stairs.y),bell=state.switches.find(s=>s.kind==='f16-bell'),bk=k(bell.x,bell.y),on={lift:true,airlock:true,gate:true,amun:true,bridge:true,light:true,slam:true};
  const all=flood(on),liftOnly=flood({...on,airlock:false,amun:false}),gateOnly=flood({...on,lift:false,amun:false}),lightOnly=flood({...on,slam:false}),slamOnly=flood({...on,light:false}),shut=flood({...on,gate:false}),noAmun=flood({...on,amun:false,lift:false,airlock:false});
  const r={floor:16,progression:all.has(ex),liftRoute:liftOnly.has(bk),ongseongRoute:gateOnly.has(bk),lightRoute:lightOnly.has(bk),wallRoute:slamOnly.has(bk),gateSeals:!shut.has(ex)&&shut.has(bk),amunAlone:!noAmun.has(bk)};
  r.ok=Object.values(r).every(v=>v!==false);return r;
}
function spawnCliffKeep(spawnNear){const q=state.floor16;if(!q)return;for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(mon)mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored'}}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,spawn:spawnCliffKeep,active:cliffKeepActive,plan:CLIFFKEEP16});
