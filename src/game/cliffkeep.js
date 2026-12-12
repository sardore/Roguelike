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
const CLIFFKEEP16=Object.freeze({size:[82,120],start:{x:43,y:117},exit:{x:43,y:4},bell:{x:43,y:17},lever:{x:43,y:46},engine:{x:70,y:44},entry:{x:40,top:54,bottom:65},
  landing:{x:41,y:70,w:5,h:4},moat:{y0:74,y1:83},bridge:{x:42,w:3},cipher:{x:41,y:84},
  keys:{iron:{x:63,y:58},jade:{x:15,y:30}},guards:[[38,15],[48,15],[38,20],[48,20]],ambush:{x:58,y:55,w:11,h:6}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,n:0,Q:0,B:0,p:0,H:0,m:0,q:0,c:1,o:1,O:1,Y:1,d:2,e:2,x:2,t:2,P:2,I:2,A:2,f:3,h:3,J:3,G:3,L:3,g:4,K:4});



function cliffRand(R){return(a,b)=>a+Math.floor(R()*(b-a+1))}
// 대승강장 landing, the lava moat with its drawbridge, and the garden where the player begins. The garden is a band as wide as the keep's axis and reads south to
// north: a hedge maze built as four terraces stacked on top of each other, each cut into chambers by hedge dividers, with the way up to the next terrace
// alternating between the east and west end; then an open meadow of ponds, hedge clumps and a ruined gazebo; then the moat and the bridge.
function cliffApproach(Z,R,regions,ambushes,furniture){
  const G=CLIFFKEEP16,ri=cliffRand(R),L=G.landing,M=G.moat,B=G.bridge,top=M.y1+1,bot=118,gx0=27,gx1=59,belt=102;
  for(let y=L.y;y<L.y+L.h;y++){Z[y][L.x-1]='W';Z[y][L.x+L.w]='W';for(let x=L.x;x<L.x+L.w;x++)Z[y][x]='a'}
  for(let y=M.y0;y<=M.y1;y++)for(let x=gx0;x<=gx1;x++)Z[y][x]=x>=B.x&&x<B.x+B.w?'q':'m';
  for(let y=top;y<=bot;y++)for(let x=gx0;x<=gx1;x++)Z[y][x]='H';
  const set=(x,y,z)=>{if(x>=gx0&&x<=gx1&&y>=top&&y<=bot)Z[y][x]=z},fill=(x,y,w,h,z)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)set(xx,yy,z)},
    clear=(x,y,w,h)=>{for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)if(Z[yy]?.[xx]!=='p')return false;return true};
  fill(B.x-3,top,B.w+6,1,'p');
  // four terraces of three rows, a hedge wall between them. A sealed three-by-three pocket sits at the west end of the second terrace and at the east end of the third.
  const xa=gx0+1,xb=gx1-1,rows=[115,111,107,103],gaps=[],pocketAt=[{side:'w'},{side:'e'}];
  const terraces=rows.map((y,k)=>{const pk=k===1?'w':k===2?'e':null,x0=pk==='w'?xa+4:xa,x1=pk==='e'?xb-4:xb;fill(xa,y,xb-xa+1,3,'p');return{k,y,x0,x1,pk}});
  // the way up from terrace k: a two-wide gap in the wall above it, at the east end, the west end, the east end again, and finally in the middle
  const upX=[ri(xb-12,xb-6),ri(xa+6,xa+12),ri(xb-12,xb-6),G.start.x-1];
  terraces.forEach((t,k)=>{const wy=t.y-1;fill(upX[k],wy,2,1,'p');gaps.push({x:upX[k],y:wy});if(k<3&&R()<.5){const x=ri(t.x0+3,t.x1-4);if(Math.abs(x-upX[k])>5&&!terraces[k+1].pk){fill(x,wy,2,1,'p');gaps.push({x,y:wy})}}});
  // dividers cut each terrace into chambers; every divider has one gap so the chambers stay a chain
  for(const t of terraces){let x=t.x0+ri(3,5);const cuts=[];while(x<t.x1-3){if(!gaps.some(g=>g.y>=t.y-1&&g.y<=t.y+3&&Math.abs(g.x-x)<3)&&Math.abs(x-G.start.x)>2){cuts.push(x)}x+=ri(4,6)}
    let low=R()<.5;for(const x of cuts){fill(x,t.y,1,3,'H');const gy=t.y+(low?2:0);low=!low;set(x,gy,'p');gaps.push({x,y:gy})}
    let fromTop=R()<.5;for(let sx=t.x0+2;sx<t.x1-1;sx+=ri(3,4)){if(gaps.some(g=>Math.abs(g.x-sx)<3&&g.y>=t.y-1&&g.y<=t.y+3)||Z[t.y][sx-1]==='H'||Z[t.y][sx+1]==='H'||Math.abs(sx-G.start.x)<3&&t.k===0)continue;
      fill(sx,fromTop?t.y:t.y+1,1,2,'H');fromTop=!fromTop}
    if(t.pk){const px=t.pk==='w'?xa:xb-2,dx=t.pk==='w'?xa+3:xb-3,cells=[];fill(px,t.y,3,3,'p');for(let yy=t.y;yy<t.y+3;yy++)for(let xx=px;xx<px+3;xx++)cells.push({x:xx,y:yy});
      fill(dx,t.y,1,3,'H');const nx=t.pk==='w'?dx+1:dx-1;
      ambushes.push({id:`maze${ambushes.filter(a=>a.id.startsWith('maze')).length+1}`,kind:'burst',state:'idle',trigger:{x:t.pk==='w'?dx+1:dx-4,y:t.y,w:4,h:3},burst:[{x:dx,y:t.y+1}],openZone:'p',pocket:cells,msg:'생울타리가 갈라지며 숨어 있던 것들이 우르르 뛰쳐나온다!'});void nx}}
  for(const t of terraces)for(let x=t.x0;x<=t.x1;x++)if(R()<.05&&[-1,0,1].every(dy=>[-1,0,1].every(dx=>Z[t.y+1+dy][x+dx]==='p'))&&!furniture.some(f=>Math.abs(f[1]-x)<3&&Math.abs(f[2]-t.y-1)<3))furniture.push([['tree','bonsai','lantern'][ri(0,2)],x,t.y+1]);
  // the start sits in the middle of the first terrace
  // north: an open meadow. Hedge clumps and two lava ponds break it up, trees stand where nothing is beside them, and a gazebo ruin marks its middle
  const mx0=gx0+1,mx1=gx1-1,my1=belt-1;fill(mx0,top+1,mx1-mx0+1,my1-top,'p');
  const keep=(x,y,w,h)=>!(x<mx0+2||x+w>mx1-1||y<top+3||y+h>my1-1||(x+w>B.x-3&&x<B.x+B.w+3&&y<top+9));
  const gazebo={x:49,y:92};fill(gazebo.x-1,gazebo.y-1,7,7,'p');
  const blob=(w,h,z,tries)=>{for(let t=0;t<tries;t++){const x=ri(mx0+2,mx1-w-1),y=ri(top+3,my1-h-1);if(!keep(x,y,w,h)||!clear(x-1,y-1,w+2,h+2))continue;
    if(x+w>gazebo.x-3&&x<gazebo.x+8&&y+h>gazebo.y-3&&y<gazebo.y+8)continue;
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(!((xx===x||xx===x+w-1)&&(yy===y||yy===y+h-1)&&w>2&&h>2))set(xx,yy,z);return true}return false};
  blob(5,4,'m',60);blob(4,3,'m',60);for(let n=0;n<8;n++)blob(ri(3,6),ri(1,2),'H',40);
  for(const [dx,dy] of [[0,0],[6,0],[0,4],[6,4]])furniture.push(['pillar',gazebo.x-1+dx,gazebo.y-1+dy]);furniture.push(['bench',gazebo.x+2,gazebo.y+1],['lantern',gazebo.x+2,gazebo.y+3]);
  for(let n=0,tries=0;n<12&&tries<400;tries++){const x=ri(mx0+2,mx1-1),y=ri(top+3,my1-1);if(!keep(x,y,1,1))continue;let alone=true;
    for(let dy=-1;dy<=1&&alone;dy++)for(let dx=-1;dx<=1;dx++)if(Z[y+dy][x+dx]!=='p'||furniture.some(f=>Math.abs(f[1]-(x+dx))<2&&Math.abs(f[2]-(y+dy))<2)){alone=false;break}
    if(x>=gazebo.x-3&&x<=gazebo.x+8&&y>=gazebo.y-3&&y<=gazebo.y+8)alone=false;if(alone){furniture.push(['tree',x,y]);n++}}
  regions.unshift(['외곽 초원','p',[gx0,top,gx1-gx0+1,bot-top+1]]);
  [[mx0+1,top+2,12,10],[gazebo.x-6,gazebo.y-5,15,11],[mx1-12,top+2,12,10]].forEach(([x,y,w,h],n)=>regions.push([`초원 공터 ${n+1}`,'p',[x,y,w,h],2]));
}

// fixed mechanism blocks: the 대청 axis, the wells, the lift, the key rack, the armoury, the treasury. Everything around them is generated.
const CLIFF_STAMPS=Object.freeze([
  {"name":"core4","x":36,"y":2,"rows":["WWWWWWWWWWWWWWW","WgggggggggggggW","WgggggggggggggW","DgggggggggggggD","WgggggggggggggW","WgggggggggggggW","WgggggggggggggW","WgggggggggggggW","RRRRRRKKKRRRRRR"],"furn":[["screen",42,3],["screen",44,3],["brazier",38,4],["brazier",48,4],["pillar",38,7],["pillar",48,7],["pillar",38,9],["pillar",48,9],["lamp",40,9],["lamp",46,9]],"regs":[["장대","g",[37,3,13,7]]]},
  {"name":"core3","x":36,"y":11,"rows":["WfffffffffffffW","WfffffffffffffW","WWWWWWWDWWWWWWW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","JhhhhhhhhhhhhhJ","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WWWWWWWJWWWWWWW","DfffffffffffffD","WfffffffffffffW"],"furn":[["lamp",37,11],["lamp",49,11],["pillar",39,11],["pillar",47,11],["pillar",39,24],["pillar",47,24],["bonsai",37,24],["bonsai",49,24],["brazier",37,14],["brazier",49,14],["brazier",37,21],["brazier",49,21]],"regs":[["전실","f",[37,11,13,2]]]},
  {"name":"coreB","x":40,"y":25,"rows":["RGGGGGR","RSSSSSR","RSSSSSR"],"furn":[],"regs":[]},
  {"name":"core2","x":40,"y":28,"rows":["WdddddW","DdddddD","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","DdddddD","WdddddW","WdddddW","WdddddW","WdddddW"],"furn":[["pillar",41,31],["pillar",45,31],["pillar",41,35],["pillar",45,35],["pillar",41,39],["pillar",45,39]],"regs":[]},
  {"name":"core1","x":35,"y":43,"rows":["RRRRRRIIIIIRRRRRR","W%ooooooooooooo%W","OOoooooooooooooOO","WW%ooooooooooo%WW","WWW%ooooooooo%WWW","WWWWWWWW%WWWWWWWW"],"furn":[],"regs":[]},
  {"name":"shaft","x":39,"y":54,"rows":["WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW"],"furn":[],"regs":[]},
  {"name":"westT2","x":11,"y":25,"rows":["#######RvvvLLvvvR","#######RvvvLLvvvR","#######RvvvLLvvvR","#WdddddWvvvLLvvvW","#WdddddWvvvLLvvvW","#WdddddWvvvLLvvvW","#WdddddWWWWddWWWW","#WdddddPddddddddD","#WdddddWddddddddW","#WWWDWWWWWWDWWWWW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeD","#WxxxxxDeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWWWWWWWWWW"],"furn":[["rack",13,28],["rack",15,28],["rack",17,28],["armor",13,31],["crate",17,30],["jar",20,33],["jar",25,33],["bed",20,36],["bed",20,40],["bed",24,40],["jar",26,35],["lamp",19,35]],"regs":[["무기고","d",[13,28,5,6]],["마루 숙소","e",[19,35,8,6]]]},
  {"name":"amun","x":11,"y":43,"rows":["####A##R","####S##W","####S##W","####S##W","####S##W","####S##W","####S##W","####S##W","####S##R","####S##W","####S##W","####S##W","####S##W","#aaaaaaW","#aaaaaaW","#aaaaaaD","#aaaaaaW","###aaaaW","###aaaaW"],"furn":[["lantern",12,59],["crate",17,61]],"regs":[["서쪽 승강장","a",[12,56,6,6]]]},
  {"name":"apse","x":12,"y":15,"rows":["#fffffW","#fffffW","#fffffD","#fffffW","#fffffW"],"furn":[["statue",13,16],["statue",13,18],["lamp",16,15],["lamp",16,19]],"regs":[["감실","f",[13,15,5,5]]]},
  {"name":"treasury","x":19,"y":54,"rows":["WWWBWWW","WbbbbbW","WbbbbbW","WbbbbbW","WbbbbbW","WbbbbbW","WbbbbbW","WWWWWWW"],"furn":[["crate",20,60],["crate",24,60],["jar",20,55],["jar",24,55]],"regs":[["보고","b",[20,55,5,6]]]},
  {"name":"gallery","x":58,"y":25,"rows":["RvvvLLvvvR","RvvvLLvvvR","RvvvLLvvvR","WvvvLLvvvW","WvvvLLvvvW","WvvvLLvvvW","WW%WddW%WW","DttttttttW","WttttttttD"],"furn":[],"regs":[]},
  {"name":"liftEngine","x":67,"y":43,"rows":["RRRRRR#lll##","WccccW#lll#W","DccccW#lll#W","WccccW#lll#W","WccccW#lll#W","WWWDWW#lll#W","cccccW#lll#W","cccccW#lll#W","RRRRRR#lll##","aaaaaW#lll##","aaaaaW#lll##","WWWaaW#lll##","anWaaW#lll##"],"furn":[["crate",71,47],["rack",68,47],["lantern",71,49],["pillar",69,52]],"regs":[["기관실","c",[68,44,4,4]]]},
  {"name":"rack","x":57,"y":54,"rows":["WWWWWWQWWWWWWaaW#lll##","WnaaaaaaaaanWaaW#lll##","WaaaaaaaaaaaWaaWaaaaaa","WaaaaaaaaaaaQaaWaaaaaa","WaaaaaaaaaaaWaaDaaaaaa","WaaaaaaaaaaaWaaWaaaaaa","WnaaaaaaaaanWaaWaaaa##","WWWWWWWWWWWWWWWWaaaa##"],"furn":[["pillar",61,57],["pillar",65,57],["crate",73,61],["lantern",78,57]],"regs":[["동쪽 승강장","a",[73,56,6,6]]]}
]);

// The rooms around the fixed mechanism blocks are generated each run. Each tier is a short chain of rooms of random size and height, joined by doors,
// so a tier reads as a handful of purposeful rooms along the way rather than a hall. A layout that does not fit is thrown away and drawn again.
const CLIFF_CLOSET_MSG=Object.freeze(['벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!','곁벽이 터지며 숨어 있던 것들이 우르르 뛰쳐나온다!','아래 벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!']);
function cliffKeepRooms(R){
  const [W,H]=CLIFFKEEP16.size,ri=cliffRand(R),Z=Array.from({length:H},()=>Array(W).fill('#')),P=Array.from({length:H},()=>Array(W).fill(false)),
    regions=[],ambushes=[],furniture=[],rooms=[];let bad=false;
  const stamp=(s,ox=0,oy=0)=>{s.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){Z[s.y+oy+j][s.x+ox+i]=row[i];P[s.y+oy+j][s.x+ox+i]=true}});
    for(const [kind,x,y] of s.furn)furniture.push([kind,x+ox,y+oy]);for(const [n,z,[x,y,w,h]] of s.regs)regions.push([n,z,[x+ox,y+oy,w,h]])};
  const rock=(x,y,w,h)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(Z[yy]?.[xx]!=='#'||P[yy][xx])return false;return true};
  const room=(name,x,y0,y1,w,z,pop,o={})=>{const h=y1-y0+1,r={name,x,y:y0,w,h,xr:x+w-1,yr:y1,z,pop,...o};
    if(w<3||h<1||x<1||y0<1||x+w>W-1||y1>=H-1||!rock(x,y0,w,h)){bad=true;return r}
    for(let yy=y0;yy<=y1;yy++)for(let xx=x;xx<=r.xr;xx++)Z[yy][xx]=z;rooms.push(r);return r};
  const joinH=(A,B)=>{const lo=Math.max(A.y,B.y),hi=Math.min(A.yr,B.yr);if(hi<lo||B.x-A.xr!==2){bad=true;return}Z[ri(lo,hi)][A.xr+1]='D'};
  const joinV=(A,B)=>{const lo=Math.max(A.x,B.x),hi=Math.min(A.xr,B.xr);if(hi<lo||B.y-A.yr<2){bad=true;return}const x=ri(lo,hi);for(let y=A.yr+1;y<B.y;y++)Z[y][x]='D'};
  // a sealed 3x3 pocket cut out of the rock beside a room; the wall cell between them gives way when someone enters that room
  const closet=(t,side)=>{for(let n=0;n<10;n++){let px,py,bx,by;
      if(side==='up'){px=ri(t.x+1,t.xr-3);py=t.y-4;bx=px+1;by=t.y-1}else if(side==='down'){px=ri(t.x+1,t.xr-3);py=t.yr+2;bx=px+1;by=t.yr+1}else{px=t.xr+2;py=ri(t.y,t.yr-2);bx=t.xr+1;by=py+1}
      if(!rock(px-1,py-1,5,5)||!rock(bx,by,1,1))continue;const cells=[];for(let y=py;y<py+3;y++)for(let x=px;x<px+3;x++){Z[y][x]=t.z;cells.push({x,y})}
      ambushes.push({id:`keep${ambushes.length+1}`,kind:'burst',state:'idle',trigger:{x:t.x,y:t.y,w:t.w,h:t.h},burst:[{x:bx,y:by}],openZone:t.z,pocket:cells,msg:CLIFF_CLOSET_MSG[ambushes.length%CLIFF_CLOSET_MSG.length]});return true}return false};
  for(const s of CLIFF_STAMPS)if(s.name!=='treasury')stamp(s);
  Z[5][36]='W';Z[5][50]='W';
  // 3단 west: a library (brass key, the way to the apse) above the courtyard where the light bridge lands, a bedchamber beside the courtyard and an inner hall over it
  // that is joined to both the library and the bedchamber, so the four rooms form a ring
  const lib=room('서재',19,ri(11,13),ri(17,18),ri(6,8),'f',1),yard=room('서쪽 안뜰',19,lib.yr+2,24,ri(9,11),'f',1),bed=room('침전',yard.xr+2,ri(16,18),ri(23,24),35-(yard.xr+2)+1,'f',1),
    loft=room('내당',lib.xr+2,11,ri(13,14),35-(lib.xr+2)+1,'f',0);
  if(!bad){joinV(lib,yard);joinH(yard,bed);joinV(loft,bed);joinH(lib,loft);closet(lib,'up')}
  // 3단 east: the refectory with the side door and the courtyard where the second light bridge lands, a shrine above the refectory and a pavilion above the
  // courtyard, joined in a ring the same way
  const ex=ri(59,61),exr=ri(65,68),shx=51+ri(0,1),ref=room('수라간',51,ri(16,18),ri(23,24),ex-52,'f',1),yardE=room('동쪽 안뜰',ex,ri(20,22),24,exr-ex+1,'f',1),
    shr=room('사당',shx,11,ref.y-2,ex-2-shx+1,'f',0),pav=room('동쪽 누각',ex,11,yardE.y-2,exr-ex+1,'f',1);
  if(!bad){joinH(ref,yardE);joinV(shr,ref);joinH(shr,pav);joinV(pav,yardE);closet(pav,'east')}
  // 2단 west: supply room and guard room side by side, a parade ground under both; the crumbling armoury floor lands on a short yard
  const sup=room('보급소',28,ri(28,30),ri(32,33),ri(3,4),'d',1),grd=room('위병실',sup.xr+2,ri(28,29),ri(32,33),39-(sup.xr+2)+1,'d',1),
    par=room('열병청',28,ri(35,36),ri(40,41),12,'e',2),yd2=room('서쪽 마당',13,42,42,7,'d',0);
  if(!bad){joinH(sup,grd);joinV(sup,par);joinV(grd,par);Z[41][19]='D'}
  // 2단 east: a post and a store room in front of the arrow gallery, a sealed mess hall under them, a waiting room for the lift beyond the gallery
  const post=room('경계 초소',47,ri(28,29),ri(32,33),ri(3,4),'d',1),store=room('보관실',post.xr+2,ri(28,30),ri(33,34),57-(post.xr+2)+1,'d',1),
    mess=room('식당',47,ri(36,37),ri(40,41),ri(5,7),'e',null,{sealed:true}),wait=room('승강 대기실',68,ri(32,33),41,ri(9,11),'d',1);
  if(!bad){joinH(post,store);Z[37][46]='W';const cells=[];for(let y=mess.y;y<=mess.yr;y++)for(let x=mess.x;x<=mess.xr;x++)cells.push({x,y});
    ambushes.push({id:`keep${ambushes.length+1}`,kind:'burst',state:'idle',trigger:{x:41,y:33,w:5,h:8},burst:[{x:46,y:37}],openZone:'d',pocket:cells,msg:'복도 옆 벽이 터지며 숨어 있던 병사들이 우르르 뛰쳐나온다!'})}
  room('기둥 광장',41,42,42,5,'d',0);
  // 1단: the two ante-rooms of the 옹성, each with its own iron stairs down to the 0단 yard, and on the east the pulley store beside the engine room
  const sx=ri(21,25),gp=room('위병초소',19,ri(44,45),49,sx+3+ri(0,1)-19+1,'c',1),ante=room('옹성 서쪽 앞방',gp.xr+2,ri(44,45),ri(47,49),34-(gp.xr+2)+1,'c',0),
    ante2=room('옹성 동쪽 앞방',52,ri(44,45),49,ri(7,9),'c',1),depot=room('도르래 창고',ante2.xr+2,ri(44,45),ri(47,48),66-(ante2.xr+2)+1,'c',1);
  if(!bad){joinH(gp,ante);joinH(ante2,depot);Z[49][66]='c'}
  // 0단: the hub (iron stairs, treasury door, 암문 door), the courtyard round the shaft, the key yard in front of the rack
  const hub=room('서청',19,52,59,ri(10,12),'a',1),tx=ri(19,hub.xr-5),cx=ri(50,52),court=room('정문 마당',hub.xr+2,52,53,cx-(hub.xr+2)+1,'a',0),
    barracks=room('경계대 숙소',court.x,54,54+ri(4,6),Math.min(ri(5,7),38-court.x),'b',2,{furn:'barracks'}),guardYard=room('위병소 마당',49,54,54+ri(4,6),ri(5,7),'b',1),
    key=room('열쇠 안뜰',cx+2,52,53,65-(cx+2)+1,'a',1);
  if(bad||!rock(tx,60,7,8))return null;
  stamp(CLIFF_STAMPS.find(s=>s.name==='treasury'),tx-19,6);
  joinH(hub,court);joinH(court,key);Z[53][66]='D';closet(hub,'down');
  const stairs=sxx=>{for(let x=sxx;x<sxx+3;x++){Z[50][x]='Y';Z[51][x]='S'}Z[51][sxx-1]='R';Z[51][sxx+3]='R'},sx2=ri(Math.max(ante2.x,key.x)+1,Math.min(ante2.xr,key.xr)-3);
  if(bad||sx2+2>Math.min(ante2.xr,key.xr))return null;
  stairs(sx);stairs(sx2);
  return{Z,P,regions,ambushes,furniture,rooms,bad,brass:{x:lib.x+(lib.w>>1),y:lib.y+(lib.h>>1)},treasury:{x:tx+3,y:63},tier1:{x:ante.x+(ante.w>>1),y:ante.y+2}};
}

function cliffKeepPlan(R){
  const [W,H]=CLIFFKEEP16.size,ri=cliffRand(R);let L=null;for(let tries=0;tries<80&&!L;tries++)L=cliffKeepRooms(R);
  if(!L)throw new Error('floor 16: no room layout fits');
  const {Z,regions,ambushes,furniture,rooms}=L;
  cliffApproach(Z,R,regions,ambushes,furniture);
  // retaining rows between tiers, then a wall round every floor
  const solid=c=>'#WR%'.includes(c),retain=(y0,y1,up,down)=>{for(let y=y0;y<=y1;y++)for(let x=0;x<W;x++)if(Z[y][x]==='#'&&((up>=0&&!solid(Z[up][x]))||(down<H&&!solid(Z[down][x]))))Z[y][x]='R'};
  retain(10,10,9,11);retain(25,27,24,28);retain(43,43,42,44);retain(51,51,50,52);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]==='#'&&[-1,0,1].some(dy=>[-1,0,1].some(dx=>{const c=Z[y+dy]?.[x+dx];return c&&!solid(c)&&!'pHmq'.includes(c)})))Z[y][x]='W';
  // furniture: along the walls of the generated rooms
  const KINDS={a:['crate','jar','rack','lantern','crate'],b:['table','crate','jar','lantern'],c:['rack','crate','brazier','jar','table'],d:['rack','crate','bench','table','brazier','jar'],e:['bench','table','bench','brazier'],f:['screen','bonsai','lamp','statue','pillar','table']},
    taken=new Set(furniture.map(([,x,y])=>k(x,y)));
  for(const r of rooms){if(r.sealed||r.h<3||r.w<4)continue;const kinds=r.furn==='barracks'?['bed','bed','crate']:KINDS[r.z];let want=Math.min(4,Math.max(1,Math.floor(r.w*r.h/18)));
    for(let t=0;t<60&&want>0;t++){const x=ri(r.x,r.xr),y=ri(r.y,r.yr);if(x!==r.x&&x!==r.xr&&y!==r.y&&y!==r.yr)continue;
      if([-1,0,1].some(dy=>[-1,0,1].some(dx=>taken.has(k(x+dx,y+dy))||'DJYBKOIAPQS'.includes(Z[y+dy]?.[x+dx]??'#'))))continue;
      if(x===L.brass.x&&y===L.brass.y)continue;taken.add(k(x,y));furniture.push([kinds[ri(0,kinds.length-1)],x,y]);want--}}
  for(const r of rooms)regions.push(r.sealed?[r.name,r.z,[r.x,r.y,r.w,r.h]]:[r.name,r.z,[r.x,r.y,r.w,r.h],r.pop]);
  const height=Z.map(row=>row.map(z=>CLIFF_HEIGHT[z]??null));
  // stairs and the retaining wall take the height of the tier above them
  for(let y=H-2;y>0;y--)for(let x=0;x<W;x++)if(Z[y][x]==='S'||Z[y][x]==='R'){let yy=y;while(yy>0&&(Z[yy][x]==='S'||Z[yy][x]==='R'))yy--;height[y][x]=height[yy][x]??height[y+1]?.[x]??0}
  const cells=z=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]===z)out.push({x,y});return out},keys={...CLIFFKEEP16.keys,brass:L.brass};
  return{zone:Z,height,W,H,regions,ambushes,furniture,entry:CLIFFKEEP16.entry,keys,treasury:L.treasury,tier1:L.tier1,
    lift:{x:74,top:43,bottom:53,doors:[{at:43,cells:[74,75,76].map(x=>({x,y:42}))},{at:53,cells:[74,75,76].map(x=>({x,y:56}))}]},
    lightCells:cells('L'),slam:cells('G'),ongseong:{inner:cells('I'),outer:cells('O'),cells:cells('o')},keepGate:cells('K'),amun:cells('A')[0],
    portcullis:cells('Q'),slits:cells('%'),crumble:cells('x'),bridge:cells('q'),
    locks:[{keyId:'iron',key:keys.iron,doors:cells('Y')},{keyId:'jade',key:keys.jade,doors:cells('J')},{keyId:'brass',key:keys.brass,doors:cells('B')}]};
}



const CLIFF_FURNITURE_TILE=Object.freeze({pillar:'STONE_PILLAR',brazier:'BRAZIER',bed:'BED',crate:'CRATE',rack:'RACK',lantern:'LANTERN_POST',jar:'JAR',statue:'STATUE',armor:'STATUE',lamp:'GOLD_LAMP',bonsai:'FLOWERBED',table:'TABLE',screen:'SCREEN',bench:'BENCH',tree:'GARDEN_TREE'});

const CLIFF_TILE=Object.freeze({'#':'WALL',W:'WALL','%':'WALL',R:'WALL',a:'FLOOR',n:'FLOOR',b:'WOOD_FLOOR',e:'WOOD_FLOOR',c:'STONE_PATH',o:'STONE_PATH',d:'STONE_PATH',t:'STONE_PATH',x:'CRUMBLE',
  f:'MOON_STONE',h:'MOON_STONE',g:'MOON_STONE',S:'STONE_PATH',v:'VOID',l:'VOID',L:'VOID',G:'WALL',E:'VOID',I:'LOCKED_GATE',O:'STONE_PATH',K:'LOCKED_GATE',A:'LOCKED_GATE',
  P:'LOCKED_GATE',Q:'FLOOR',Y:'LOCKED_GATE',J:'LOCKED_GATE',B:'LOCKED_GATE',D:'DOOR',p:'GRASS',H:'HEDGE',m:'LAVA',q:'DRAWBRIDGE_UP'});




// fortress traps in the east arrow gallery: a zigzag stays clear
const CLIFF_TRAPS=Object.freeze([[60, 33], [62, 32], [64, 33], [66, 32]]);
function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],ri=cliffRand(R),G=CLIFFKEEP16,plan=cliffKeepPlan(R);
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  state.cipher={secret:[1,2,3,4,5].sort(()=>R()-.5),guess:[],history:[],solved:false};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'#']]);
  const furn=new Set();for(const [kind,x,y] of plan.furniture){put(x,y,TT[CLIFF_FURNITURE_TILE[kind]]);furn.add(k(x,y))}
  for(const [x,y] of G.guards){put(x,y,TT.STATUE);furn.add(k(x,y))}
  for(const [x,y] of CLIFF_TRAPS)put(x,y,TT.TRAP);
  for(const L of plan.locks){L.key={...L.key,floorTile:m[L.key.y][L.key.x]};put(L.key.x,L.key.y,TT.KEY_TILE);for(const d of L.doors)put(d.x,d.y,TT.LOCKED_GATE)}
  put(G.lever.x,G.lever.y,TT.SWITCH);put(G.bell.x,G.bell.y,TT.SWITCH);put(G.engine.x,G.engine.y,TT.SWITCH);
  // the moat's drawbridge answers to the cipher lock at its south end
  put(G.cipher.x,G.cipher.y,TT.SWITCH);state.switches.push({x:G.cipher.x,y:G.cipher.y,kind:'cipher',targets:plan.bridge.map(c=>({x:c.x,y:c.y})),used:false});

  const L=plan.lift,raft={x:L.x,y:L.bottom,min:L.top,max:L.bottom,dir:-1,axis:'y',under:TT.VOID,speed:2,dwell:3,dwellLeft:3,f16Lift:'lift',footprintCells57:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],cargo:[]};
  for(const [dx,dy] of raft.footprintCells57)put(raft.x+dx,raft.y+dy,TT.RAFT);state.rafts.push(raft);
  // 대승강장: a 7×5 deck walled on its two long sides, open at both ends; it waits at the bottom of its shaft until the player steps onto the landing, then rises and shuttles
  const E=G.entry,deck=[],cargo=[];for(let dy=0;dy<5;dy++)for(let dx=0;dx<7;dx++){deck.push([dx,dy]);if(dx===0||dx===6)cargo.push({dx,dy,tile:TT.WALL})}
  const entry={x:E.x,y:E.bottom,min:E.top,max:E.bottom,dir:-1,axis:'y',under:TT.VOID,speed:1,dwell:4,dwellLeft:99999,f16Lift:'entry',footprintCells57:deck,cargo};
  for(const [dx,dy] of deck)put(entry.x+dx,entry.y+dy,cargo.find(c=>c.dx===dx&&c.dy===dy)?TT.WALL:TT.RAFT);state.rafts.push(entry);
  const doors=L.doors.map(d=>({lift:0,at:d.at,cells:d.cells}));for(const d of doors)for(const c of d.cells)put(c.x,c.y,TT.LOCKED_GATE);
  state.switches.push({id:'f16-airlock',kind:'f16-airlock',x:G.lever.x,y:G.lever.y,used:false},{id:'f16-bell',kind:'f16-bell',x:G.bell.x,y:G.bell.y,used:false},{id:'f16-engine',kind:'f16-engine',x:G.engine.x,y:G.engine.y,used:false});

  const zoneAt=(x,y)=>plan.zone[y]?.[x],free=(x,y)=>!tileBlocks(m[y][x])&&![TT.VOID,TT.RAFT,TT.KEY_TILE,TT.TRAP,TT.SWITCH].includes(m[y][x])&&!furn.has(k(x,y));
  const regions=plan.regions,regionCells=name=>{const r=regions.find(q=>q[0]===name),out=[];if(!r)return out;const [x,y,w,h]=r[2];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zoneAt(xx,yy)===r[1]&&free(xx,yy))out.push({x:xx,y:yy});return out};
  for(const [name,,[x,y,w,h]] of regions){state.featureRooms.push({name,x,y,w,h,kind60:'f16-keep'});state.rooms.push(roomRect(x,y,w,h))}
  const names=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss).map(d=>d.name),encounters=[];
  const place=(region,n,near=null)=>{const cells=regionCells(region).filter(c=>!near||Math.hypot(c.x-near.x,c.y-near.y)>=near.r);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0];encounters.push({name:pick(names),x:c.x,y:c.y,r:1})}};
  for(const [region,n] of [['마루 숙소',1],['기관실',1],['무기고',1],['장대',2]])place(region,n);
  // the meadow and the keep's side rooms are the loose crowd: wanderers in the maze, up to one in every side room
  place('외곽 초원',8,{...G.start,r:14});for(const [name,,,pop] of regions)if(pop!=null)place(name,pop);
  // sealed packs: the hedge pockets and the ward closets hold one kind of beast each, asleep until the wall gives way
  for(const a of plan.ambushes){const kind=pick(names),cells=a.pocket.slice().sort(()=>R()-.5).slice(0,Math.min(a.pocket.length,ri(3,5)));for(const c of cells)encounters.push({name:kind,x:c.x,y:c.y,r:0,ambush:a.id})}
  // the key-rack guard post: four sentries stand still in the alcoves until the key leaves its rack
  const A=G.ambush,guard=pick(names);for(const [x,y] of [[A.x,A.y],[A.x+A.w-1,A.y],[A.x,A.y+A.h-1],[A.x+A.w-1,A.y+A.h-1]])encounters.push({name:guard,x,y,r:0,ambush:'rack'});
  // the floor's ground cap is fourteen, so the authored loot is the few rewards for a detour: the treasury, the armoury, the store room, the shrine
  const loot=[['보고','gear+'],['보고','gear+'],['보고','potion'],['무기고','gear'],['서재','gear+'],['사당','gear+'],['수라간','potion'],['보급소','gear'],['열병청','potion'],['초원 공터 1','gear'],['초원 공터 3','potion']];
  // authored loot is laid down with the encounters (the special-floor rebuild clears the ground after the builder runs)
  const stash=[];for(const [prefix,kind] of loot){const room=pick(regions.filter(r=>r[0].startsWith(prefix)))?.[0],cells=regionCells(room).filter(c=>!stash.some(q=>q.x===c.x&&q.y===c.y)),c=pick(cells);if(!c)continue;const item=kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(Math.min(5,tierForFloor(16)+(kind==='gear+'?1:0)),16));if(item)stash.push({x:c.x,y:c.y,item:{...clone(item),count:1}})}

  setEnds(G.start,G.exit);
  const amun=plan.amun;
  state.floor16={version:3,plan,doors,round:0,
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-25}))},
    slam:{cells:plan.slam,open:false,warn:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,amun,amunOpen:false,engine:false,
    bars:[{x:18,y:32,dx:-1,dy:0,open:false,openTile:TT.OPEN_DOOR,kind:'bar'},{x:amun.x,y:amun.y,dx:0,dy:-1,open:false,openTile:TT.STONE_PATH,kind:'amun'}],
    volleys:[{id:'ongseong',zones:'o',slits:plan.slits.filter(s=>s.y>=44),aim:null,from:null,cool:0,warned:false},{id:'gallery',zones:'t',slits:plan.slits.filter(s=>s.y<44),aim:null,from:null,cool:0,warned:false}],
    ambushes:[{id:'rack',kind:'rack',state:'idle',since:0,gates:plan.portcullis},...plan.ambushes],
    guards:{stones:G.guards.map(([x,y])=>({x,y})),beat:0,armed:false},
    locks:plan.locks,regions,encounters,stash};
  tickCliffKeep({quiet:true});
  state.layoutName='단성 · 초원 미로 / 용암 해자와 암호 도개교 / 대승강장 / 0단 대문간과 열쇠걸이 위병소 / 1단 문루, 옹성과 기관실 / 2단 회랑, 무기고와 총안 복도 / 3단 내궁과 종각 / 4단 장대 / 내궁 곁채와 숨은 벽방';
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
// ambushes. The key rack: taking the iron key (or striking a sentry) drops the portcullises and wakes the four alcove sentries.
// Sealed packs (hedge pockets in the meadow, closets behind the ward walls): whoever steps into the trigger area makes the wall give way and the pack bursts out.
function cliffWake(m){m.dormant57=false;m.alerted=true;m.lastSeenPosition={x:state.player.x,y:state.player.y,bornTurn:state.floorTurn||0};m.searchTurns=8}
function cliffAmbushRack(q,a){const guards=state.monsters.filter(m=>m.f16Ambush==='rack'&&m.hp>0),key=CLIFFKEEP16.keys.iron;if(a.state==='done')return;
  if(a.state==='idle'){if(state.map[key.y][key.x]===TT.KEY_TILE&&!guards.some(m=>m.hp<m.maxHp))return;
    a.state='shut';a.since=q.round;for(const c of a.gates)if(!cliffOccupied(c.x,c.y))setTerrainTile58(state.map,c.x,c.y,TT.LOCKED_GATE);
    for(const m of guards)cliffWake(m);
    addLog('철창이 쾅 내려오고, 감실에 서 있던 경계병들이 눈을 뜬다!');impact(key.x,key.y,'#c1aa7b',4);return}
  if(!guards.length||q.round-a.since>=24){a.state='done';cliffSetGate(a.gates,true,TT.FLOOR);addLog(guards.length?'철창의 톱니가 풀려 다시 올라간다.':'마지막 경계병이 쓰러지자 철창이 올라간다.')}}
function cliffAmbushBurst(q,a){if(a.state!=='idle')return;const p=state.player,t=a.trigger;
  if(p.x<t.x||p.y<t.y||p.x>=t.x+t.w||p.y>=t.y+t.h)return;
  a.state='done';const open=TT[CLIFF_TILE[a.openZone]];
  for(const c of a.burst){setTerrainTile58(state.map,c.x,c.y,open);q.plan.zone[c.y][c.x]=a.openZone;impact(c.x,c.y,'#b9a27a',4)}
  for(const m of state.monsters.filter(m=>m.f16Ambush===a.id&&m.hp>0))cliffWake(m);
  addLog(a.msg);alertNearby(a.burst[0].x,a.burst[0].y,10,'noise')}
function cliffAmbush(q){for(const a of q.ambushes)if(a.kind==='rack')cliffAmbushRack(q,a);else cliffAmbushBurst(q,a)}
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
  const deck=state.rafts[1],L=CLIFFKEEP16.landing;if(deck?.dwellLeft>1000&&state.player.y>=L.y&&state.player.x>=L.x&&state.player.x<L.x+L.w)deck.dwellLeft=2;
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
  if(on(q.ambushes.find(a=>a.kind==='rack').gates)){toast('철창이 내려와 있다. 감실의 경계병을 모두 쓰러뜨리거나 톱니가 풀릴 때까지 버텨라.');return true}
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
  const q=state.floor16,set=cs=>new Set(cs.map(c=>k(c.x,c.y))),lift=new Set(),deck=new Set();for(const r of state.rafts||[])for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57){if(r.f16Lift==='lift')lift.add(k(r.x+dx,v+dy));else if(r.f16Lift==='entry'&&dx>0&&dx<6)deck.add(k(r.x+dx,v+dy))}
  const S={door:set(q.doors.flatMap(d=>d.cells)),air:set([...q.airlock.outer,...q.airlock.inner]),gate:set(q.gateCells),light:set(q.light.cells),slam:set(q.slam.cells),crumble:set(q.plan.crumble),bridge:set(q.plan.bridge)};
  const typed=new Map();for(const L of q.locks)for(const d of L.doors)typed.set(k(d.x,d.y),L.keyId);const bars=new Map(q.bars.filter(b=>!b.open).map(b=>[k(b.x,b.y),b]));
  const seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;
    const bar=bars.get(kk);if(bar){if(a.x===x+bar.dx&&a.y===y+bar.dy){seen.add(kk);qq.push({x,y})}continue}
    let t=state.map[y][x];if(t===TT.DOOR)t=TT.OPEN_DOOR;if(deck.has(kk))t=TT.RAFT;if(lift.has(kk))t=o.lift?TT.RAFT:TT.VOID;if(S.door.has(kk))t=o.lift?TT.STONE_PATH:TT.LOCKED_GATE;if(S.air.has(kk))t=o.airlock?TT.STONE_PATH:TT.LOCKED_GATE;
    if(S.gate.has(kk))t=o.gate?TT.STONE_PATH:TT.LOCKED_GATE;if(S.light.has(kk))t=o.light?TT.MOON_STONE:TT.VOID;if(S.slam.has(kk))t=o.slam?TT.STONE_PATH:TT.WALL;if(S.crumble.has(kk)&&!o.crumble)continue;if(S.bridge.has(kk))t=o.bridge===false?TT.LAVA:TT.DRAWBRIDGE_DOWN;
    if(typed.has(kk)&&t===TT.LOCKED_GATE)t=o[typed.get(kk)]?TT.FLOOR:TT.LOCKED_GATE;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen;
}
// The floor's own audit, key by key: the iron key lies on 0단 and its gate seals 1단; the jade key is reached through the 옹성 or by the engine-driven lift,
// and the armoury is left through its bar door alone; the jade doors hold the bell, the bell holds the stairs; each way onto 3단 works on its own.
function validateCliffKeep(){
  const q=state.floor16;if(state.floor!==16||q?.version!==3)return{ok:false,reason:'missing-floor16'};
  const all=CLIFF_ALL,has=(o,p,s)=>cliffKeepReach(o,s).has(k(p.x,p.y)),K=q.plan.keys;
  const ex={x:state.stairs.x,y:state.stairs.y},bell=CLIFFKEEP16.bell,engine=CLIFFKEEP16.engine,tier1=q.plan.tier1,early={...all,iron:false,jade:false,brass:false,lift:false};
  const r={floor:16,ironKey:has(early,K.iron),ironSeals:!has(early,tier1),engineByFoot:has({...early,iron:true,airlock:false},engine),
    jadeByOngseong:has({...all,jade:false,brass:false,lift:false},K.jade),jadeByLift:has({...all,jade:false,brass:false,airlock:false},K.jade),
    armoryExit:has({...all,crumble:false},ex,K.jade),jadeSeals:!has({...all,jade:false},bell),brassKey:has({...all,brass:false},K.brass),treasury:has(all,q.plan.treasury),brassSeals:!has({...all,brass:false},q.plan.treasury),
    lightRoute:has({...all,slam:false},bell),wallRoute:has({...all,light:false},bell),gateSeals:!has({...all,gate:false},ex),progression:has(all,ex)};
  // the meadow and the wards: the moat shuts the keep off until the bridge is down, every ward room and meadow clearing is reachable, each sealed pack really is sealed and its trigger really reachable
  const full=cliffKeepReach(all),ambushes=q.ambushes.filter(a=>a.kind==='burst'),inRect=(t,c)=>c.x>=t.x&&c.x<t.x+t.w&&c.y>=t.y&&c.y<t.y+t.h;
  r.moatSeals=!has({...all,bridge:false},K.iron);
  r.cutOff=q.regions.filter(g=>{if(g[3]==null)return false;const [x,y,w,h]=g[2];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(full.has(k(xx,yy)))return false;return true}).map(g=>g[0]);r.roomsReachable=!r.cutOff.length;
  r.packsSealed=ambushes.every(a=>a.state!=='idle'||a.pocket.every(c=>!full.has(k(c.x,c.y))));
  r.triggersReachable=ambushes.every(a=>{for(let y=a.trigger.y;y<a.trigger.y+a.trigger.h;y++)for(let x=a.trigger.x;x<a.trigger.x+a.trigger.w;x++)if(full.has(k(x,y)))return true;return false});
  r.ok=Object.values(r).every(v=>v!==false);return r;
}
// 흑성채's gate stands in the inner palace's west apse, between its two statues
function cliffCitadelSite(){return cliffKeepActive()?{x:14,y:17,room:null}:null}
// the floor lays down its own people and things: the authored encounters and loot, then the floor's ordinary ground items, one to a room, round the rooms
function spawnCliffKeep(spawnNear,items=[]){const q=state.floor16;if(!q)return;
  for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(!mon)continue;mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored';if(e.ambush){mon.f16Ambush=e.ambush;mon.dormant57=true}}
  for(const s of q.stash||[])PlacementService.placeItem({...s.item},{x:s.x,y:s.y},{requireReachable:false});q.stash=[];
  const R=()=>globalThis.__MANRU_RANDOM57__(),m=state.map,ground=new Set([TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR]),taken=new Set((state.items||[]).map(i=>k(i.x,i.y)));
  const rooms=q.regions.map(([,z,[x,y,w,h]])=>{const out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(q.plan.zone[yy]?.[xx]===z&&ground.has(m[yy][xx])&&!runtimeTerrainOccupants57(xx,yy).length)out.push({x:xx,y:yy});return out}).filter(r=>r.length);
  let i=Math.floor(R()*rooms.length);for(const it of items){for(let tries=0;tries<rooms.length;tries++){const room=rooms[i++%rooms.length].filter(c=>!taken.has(k(c.x,c.y)));if(!room.length)continue;const c=room[Math.floor(R()*room.length)];taken.add(k(c.x,c.y));it.x=c.x;it.y=c.y;PlacementService.placeItem(it,c,{requireReachable:false});break}}
}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,reach:cliffKeepReach,spawn:spawnCliffKeep,active:cliffKeepActive,citadelSite:cliffCitadelSite,plan:CLIFFKEEP16});
