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
const CLIFFKEEP16=Object.freeze({size:[58,120],start:{x:6,y:88},exit:{x:25,y:4},bell:{x:25,y:17},lever:{x:25,y:46},entry:{x:22,top:54,bottom:65},
  landing:{x:23,y:70,w:5,h:4},moat:{y0:74,y1:83},bridge:{x:24,w:3},cipher:{x:23,y:84},
  keys:{iron:{x:38,y:58},jade:{x:9,y:30}},guards:[[20,15],[30,15],[20,20],[30,20]],ambush:{x:33,y:55,w:11,h:6}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,n:0,Q:0,p:0,H:0,m:0,q:0,c:1,o:1,O:1,Y:1,d:2,e:2,x:2,t:2,P:2,I:2,f:3,h:3,J:3,G:3,L:3,g:4,K:4});



function cliffRand(R){return(a,b)=>a+Math.floor(R()*(b-a+1))}
// 대승강장 landing, the lava moat with its drawbridge, and the garden where the player begins. The garden is the keep's whole width and has two halves:
// a hedge maze in the west (the player starts at its top and works down through eight terraces to its bottom-right exit) and an open meadow in the east of
// ponds, hedge clumps and a ruined gazebo, which the player crosses from the maze's exit up to the moat and the bridge.
function cliffApproach(Z,R,regions,ambushes,furniture){
  const G=CLIFFKEEP16,ri=cliffRand(R),L=G.landing,M=G.moat,B=G.bridge,top=M.y1+1,bot=118,gx0=4,gx1=54,mzx=20;
  for(let y=L.y;y<L.y+L.h;y++){Z[y][L.x-1]='W';Z[y][L.x+L.w]='W';for(let x=L.x;x<L.x+L.w;x++)Z[y][x]='a'}
  for(let y=M.y0;y<=M.y1;y++)for(let x=gx0;x<=gx1;x++)Z[y][x]=x>=B.x&&x<B.x+B.w?'q':'m';
  for(let y=top;y<=bot;y++)for(let x=gx0;x<=gx1;x++)Z[y][x]='H';
  const set=(x,y,z)=>{if(x>=gx0&&x<=gx1&&y>=top&&y<=bot)Z[y][x]=z},fill=(x,y,w,h,z)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)set(xx,yy,z)},
    clear=(x,y,w,h)=>{for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)if(Z[yy]?.[xx]!=='p')return false;return true};
  fill(B.x-3,top,B.w+6,1,'p');
  // the maze: eight terraces of three rows with a hedge wall between them. The way down from each terrace is a two-wide gap in the wall below it, at the east end and
  // the west end in turn; a sealed three-by-three pocket sits at the west end of the fourth terrace and the east end of the seventh
  const xa=gx0+1,xb=mzx-1,ys=[87,91,95,99,103,107,111,115],last=ys.length-1,gaps=[];
  const terraces=ys.map((y,k)=>{const pk=k===3?'w':k===6?'e':null;fill(xa,y,xb-xa+1,3,'p');return{k,y,x0:pk==='w'?xa+4:xa,x1:pk==='e'?xb-4:xb,pk}});
  terraces.forEach((t,k)=>{if(!k)return;const x=k%2?ri(xb-8,xb-4):ri(xa+4,xa+8);fill(x,t.y-1,2,1,'p');gaps.push({x,y:t.y-1});
    if(R()<.5){const x2=k%2?ri(xa+4,xa+7):ri(xb-8,xb-5);if(Math.abs(x2-x)>6&&!t.pk){fill(x2,t.y-1,2,1,'p');gaps.push({x:x2,y:t.y-1})}}});
  // a wall that hedge cannot be cut through stands between the maze and the meadow; the way out is one gap at the foot of the maze
  fill(mzx,top,1,bot-top+1,'W');fill(mzx,ys[last]+ri(0,1),1,2,'p');gaps.push({x:mzx,y:ys[last]+1});
  // dividers cut each terrace into chambers, every divider with one gap so the chambers stay a chain; short hedge stubs make the chambers wind
  for(const t of terraces){let x=t.x0+ri(3,5);const cuts=[];while(x<t.x1-3){if(!gaps.some(g=>g.y>=t.y-1&&g.y<=t.y+3&&Math.abs(g.x-x)<3)&&!(t.k===0&&Math.abs(x-G.start.x)<3))cuts.push(x);x+=ri(4,6)}
    let low=R()<.5;for(const x of cuts){fill(x,t.y,1,3,'H');const gy=t.y+(low?2:0);low=!low;set(x,gy,'p');gaps.push({x,y:gy})}
    let fromTop=R()<.5;for(let sx=t.x0+2;sx<t.x1-1;sx+=ri(3,4)){if(gaps.some(g=>Math.abs(g.x-sx)<3&&g.y>=t.y-1&&g.y<=t.y+3)||Z[t.y][sx-1]==='H'||Z[t.y][sx+1]==='H'||(t.k===0&&Math.abs(sx-G.start.x)<3))continue;
      fill(sx,fromTop?t.y:t.y+1,1,2,'H');fromTop=!fromTop}
    if(t.pk){const px=t.pk==='w'?xa:xb-2,dx=t.pk==='w'?xa+3:xb-3,cells=[];fill(px,t.y,3,3,'p');for(let yy=t.y;yy<t.y+3;yy++)for(let xx=px;xx<px+3;xx++)cells.push({x:xx,y:yy});fill(dx,t.y,1,3,'H');
      ambushes.push({id:`maze${ambushes.filter(a=>a.id.startsWith('maze')).length+1}`,kind:'burst',state:'idle',trigger:{x:t.pk==='w'?dx+1:dx-4,y:t.y,w:4,h:3},burst:[{x:dx,y:t.y+1}],openZone:'p',pocket:cells,msg:'생울타리가 갈라지며 숨어 있던 것들이 우르르 뛰쳐나온다!'})}}
  for(const t of terraces)for(let x=t.x0;x<=t.x1;x++)if(R()<.05&&[-1,0,1].every(dy=>[-1,0,1].every(dx=>Z[t.y+1+dy][x+dx]==='p'))&&!furniture.some(f=>Math.abs(f[1]-x)<3&&Math.abs(f[2]-t.y-1)<3))furniture.push([['tree','bonsai','lantern'][ri(0,2)],x,t.y+1]);
  // the meadow: hedge clumps and lava ponds break it up, trees stand where nothing is beside them, and a gazebo ruin stands in its east
  const mx0=mzx+1,mx1=gx1-1,my1=bot-1;fill(mx0,top+1,mx1-mx0+1,my1-top,'p');
  const way=[{x:mx0+2,y:ys[last]+1},{x:ri(36,46),y:ri(106,110)},{x:ri(28,36),y:ri(98,101)},{x:ri(40,46),y:ri(91,94)},{x:B.x+1,y:top+2}],
    near=(x,y)=>{for(let i=0;i<way.length-1;i++){const a=way[i],b=way[i+1],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));if(Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<=5.5)return true}return false};
  for(let y=top+1;y<=my1;y++)for(let x=mx0;x<=mx1;x++)if(!near(x,y))Z[y][x]='#';
  const keep=(x,y,w,h)=>!(x<mx0+2||x+w>mx1-1||y<top+3||y+h>my1-1||(x+w>B.x-3&&x<B.x+B.w+3&&y<top+9));
  const gazebo={x:way[1].x-3,y:way[1].y-3};fill(gazebo.x-1,gazebo.y-1,7,7,'p');
  const blob=(w,h,z,tries)=>{for(let t=0;t<tries;t++){const x=ri(mx0+2,mx1-w-1),y=ri(top+3,my1-h-1);if(!keep(x,y,w,h)||!clear(x-1,y-1,w+2,h+2))continue;
    if(x+w>gazebo.x-3&&x<gazebo.x+8&&y+h>gazebo.y-3&&y<gazebo.y+8)continue;
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(!((xx===x||xx===x+w-1)&&(yy===y||yy===y+h-1)&&w>2&&h>2))set(xx,yy,z);return true}return false};
  blob(5,4,'m',60);blob(4,3,'m',60);blob(6,4,'m',60);for(let n=0;n<12;n++)blob(ri(3,6),ri(1,2),'H',40);
  for(const [dx,dy] of [[0,0],[6,0],[0,4],[6,4]])furniture.push(['pillar',gazebo.x-1+dx,gazebo.y-1+dy]);furniture.push(['bench',gazebo.x+2,gazebo.y+1],['lantern',gazebo.x+2,gazebo.y+3]);
  for(let n=0,tries=0;n<18&&tries<500;tries++){const x=ri(mx0+2,mx1-1),y=ri(top+3,my1-1);if(!keep(x,y,1,1))continue;let alone=true;
    for(let dy=-1;dy<=1&&alone;dy++)for(let dx=-1;dx<=1;dx++)if(Z[y+dy][x+dx]!=='p'||furniture.some(f=>Math.abs(f[1]-(x+dx))<2&&Math.abs(f[2]-(y+dy))<2)){alone=false;break}
    if(x>=gazebo.x-3&&x<=gazebo.x+8&&y>=gazebo.y-3&&y<=gazebo.y+8)alone=false;if(alone){furniture.push(['tree',x,y]);n++}}
  regions.unshift(['외곽 초원','p',[gx0,top,gx1-gx0+1,bot-top+1]]);
  [[way[3].x-5,way[3].y-5,11,11],[way[2].x-5,way[2].y-5,11,11],[gazebo.x-2,gazebo.y-2,11,11]].forEach(([x,y,w,h],n)=>regions.push([`초원 공터 ${n+1}`,'p',[x,y,w,h],2]));
}

// fixed mechanism blocks: the 대청 axis, the wells, the lift shaft, the key rack, the armoury. Everything around them is generated.
const CLIFF_STAMPS=Object.freeze([
  {"name":"core4","x":18,"y":2,"rows":["WWWWWWWWWWWWWWW","WgggggggggggggW","WgggggggggggggW","DgggggggggggggD","WgggggggggggggW","WgggggggggggggW","WgggggggggggggW","WgggggggggggggW","RRRRRRKKKRRRRRR"],"furn":[["screen",24,3],["screen",26,3],["brazier",20,4],["brazier",30,4],["pillar",20,7],["pillar",30,7],["pillar",20,9],["pillar",30,9],["lamp",22,9],["lamp",28,9]],"regs":[["장대","g",[19,3,13,7]]]},
  {"name":"core3","x":18,"y":11,"rows":["WfffffffffffffW","WfffffffffffffW","WWWWWWWDWWWWWWW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","JhhhhhhhhhhhhhJ","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WhhhhhhhhhhhhhW","WWWWWWWJWWWWWWW","DfffffffffffffD","WfffffffffffffW"],"furn":[["lamp",19,11],["lamp",31,11],["pillar",21,11],["pillar",29,11],["pillar",21,24],["pillar",29,24],["bonsai",19,24],["bonsai",31,24],["brazier",19,14],["brazier",31,14],["brazier",19,21],["brazier",31,21]],"regs":[["전실","f",[19,11,13,2]]]},
  {"name":"coreB","x":22,"y":25,"rows":["RGGGGGR","RSSSSSR","RSSSSSR"],"furn":[],"regs":[]},
  {"name":"core2","x":22,"y":28,"rows":["WdddddW","WdddddW","WdddddW","WdddddW","DdddddD","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW","WdddddW"],"furn":[["pillar",23,31],["pillar",27,31],["pillar",23,35],["pillar",27,35],["pillar",23,39],["pillar",27,39]],"regs":[]},
  {"name":"core1","x":17,"y":43,"rows":["RRRRRRIIIIIRRRRRR","W%ooooooooooooo%W","WWoooooooooooooOO","WW%ooooooooooo%WW","WWW%ooooooooo%WWW","WWWWWWWW%WWWWWWWW"],"furn":[],"regs":[]},
  {"name":"shaft","x":21,"y":54,"rows":["WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW","WEEEEEEEW"],"furn":[],"regs":[]},
  {"name":"westT2","x":5,"y":25,"rows":["#######RvvvLLvvvR","#######RvvvLLvvvR","#######RvvvLLvvvR","#WdddddWvvvLLvvvW","#WdddddWvvvLLvvvW","#WdddddWvvvLLvvvW","#WdddddWWWWddWWWW","#WdddddPddddddddd","#WdddddWddddddddW","#WWWDWWWWWWDWWWWW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeD","#WxxxxxDeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWeeeeeeeeW","#WxxxxxWWWWWWWWWW"],"furn":[["rack",7,28],["rack",9,28],["rack",11,28],["armor",7,31],["crate",11,30],["jar",14,33],["jar",19,33],["bed",14,36],["bed",14,40],["bed",18,40],["jar",20,35],["lamp",13,35]],"regs":[["무기고","d",[7,28,5,6]],["마루 숙소","e",[13,35,8,6]]]},
  {"name":"gallery","x":35,"y":25,"rows":["RvvvLLvvvR","RvvvLLvvvR","RvvvLLvvvR","WvvvLLvvvW","WvvvLLvvvW","WvvvLLvvvW","WW%WddW%WW","DttttttttW","WttttttttW"],"furn":[],"regs":[]},
  {"name":"apse","x":5,"y":15,"rows":["#fffffW","#fffffW","#fffffD","#fffffW","#fffffW"],"furn":[["statue",6,16],["statue",6,18],["lamp",9,15],["lamp",9,19]],"regs":[["감실","f",[6,15,5,5]]]},
  {"name":"rack","x":32,"y":54,"rows":["WWWWWWQWWWWWW","WnaaaaaaaaanW","WaaaaaaaaaaaW","WaaaaaaaaaaaW","WaaaaaaaaaaaW","WaaaaaaaaaaaW","WnaaaaaaaaanW","WWWWWWWWWWWWW"],"furn":[["pillar",36,57],["pillar",40,57]],"regs":[]}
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
  for(const s of CLIFF_STAMPS)stamp(s);
  Z[5][18]='W';Z[5][32]='W';
  // The keep is one line of tiers, each opening only onto the next. Tier by tier it is the 대문간, the 옹성, the hall and the west light well, the inner palace, the bell hall, the 장대.
  // 3단 west: the courtyard where the light bridge lands, and the library beside the apse
  const lib=room('서재',12,ri(11,14),18,6,'f',1),yard=room('서쪽 안뜰',5,21,24,13,'f',1);
  if(!bad)joinV(lib,yard);
  // 3단 east: the courtyard where the second light bridge lands, with the side door of the bell hall in its wall; 2단 east: the post in front of the arrow gallery
  const yardE=room('동쪽 안뜰',33,18,24,9,'f',1);room('경계 초소',29,ri(28,29),ri(33,34),6,'d',1);
  if(!bad)closet(yardE,'east');
  room('기둥 광장',23,42,42,5,'d',0);
  // 1단: the ante-room beside the 옹성, with the iron stairs down to the 0단 yard and a sealed pocket of its own
  const ante=room('옹성 앞방',34,ri(44,45),49,4,'c',1);
  if(!bad){for(let x=34;x<37;x++){Z[50][x]='Y';Z[51][x]='S'}Z[51][33]='R';Z[51][37]='R'}
  // 0단: the courtyard round the shaft and the key yard in front of the rack
  const court=room('정문 마당',22,52,53,9,'a',0),key=room('열쇠 안뜰',32,52,53,9,'a',1);
  if(bad)return null;
  joinH(court,key);closet(ante,'east');closet(key,'east');
  return{Z,P,regions,ambushes,furniture,rooms,bad,tier1:{x:ante.x+(ante.w>>1),y:ante.y+2}};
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
      taken.add(k(x,y));furniture.push([kinds[ri(0,kinds.length-1)],x,y]);want--}}
  for(const r of rooms)regions.push(r.sealed?[r.name,r.z,[r.x,r.y,r.w,r.h]]:[r.name,r.z,[r.x,r.y,r.w,r.h],r.pop]);
  const height=Z.map(row=>row.map(z=>CLIFF_HEIGHT[z]??null));
  // stairs and the retaining wall take the height of the tier above them
  for(let y=H-2;y>0;y--)for(let x=0;x<W;x++)if(Z[y][x]==='S'||Z[y][x]==='R'){let yy=y;while(yy>0&&(Z[yy][x]==='S'||Z[yy][x]==='R'))yy--;height[y][x]=height[yy][x]??height[y+1]?.[x]??0}
  const cells=z=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]===z)out.push({x,y});return out},keys={...CLIFFKEEP16.keys};
  return{zone:Z,height,W,H,regions,ambushes,furniture,entry:CLIFFKEEP16.entry,keys,tier1:L.tier1,
    lightCells:cells('L'),slam:cells('G'),ongseong:{inner:cells('I'),outer:cells('O'),cells:cells('o')},keepGate:cells('K'),
    portcullis:cells('Q'),slits:cells('%'),crumble:cells('x'),bridge:cells('q'),
    locks:[{keyId:'iron',key:keys.iron,doors:cells('Y')},{keyId:'jade',key:keys.jade,doors:cells('J')}]};
}



const CLIFF_FURNITURE_TILE=Object.freeze({pillar:'STONE_PILLAR',brazier:'BRAZIER',bed:'BED',crate:'CRATE',rack:'RACK',lantern:'LANTERN_POST',jar:'JAR',statue:'STATUE',armor:'STATUE',lamp:'GOLD_LAMP',bonsai:'FLOWERBED',table:'TABLE',screen:'SCREEN',bench:'BENCH',tree:'GARDEN_TREE'});

const CLIFF_TILE=Object.freeze({'#':'WALL',W:'WALL','%':'WALL',R:'WALL',a:'FLOOR',n:'FLOOR',b:'WOOD_FLOOR',e:'WOOD_FLOOR',c:'STONE_PATH',o:'STONE_PATH',d:'STONE_PATH',t:'STONE_PATH',x:'CRUMBLE',
  f:'MOON_STONE',h:'MOON_STONE',g:'MOON_STONE',S:'STONE_PATH',v:'VOID',L:'VOID',G:'WALL',E:'VOID',I:'LOCKED_GATE',O:'STONE_PATH',K:'LOCKED_GATE',
  P:'LOCKED_GATE',Q:'FLOOR',Y:'LOCKED_GATE',J:'LOCKED_GATE',D:'DOOR',p:'GRASS',H:'HEDGE',m:'LAVA',q:'DRAWBRIDGE_UP'});




// fortress traps in the east arrow gallery: a zigzag stays clear
const CLIFF_TRAPS=Object.freeze([[37,33],[39,32],[41,33],[43,32]]);
function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],ri=cliffRand(R),G=CLIFFKEEP16,plan=cliffKeepPlan(R);
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  state.cipher={secret:[1,2,3,4,5].sort(()=>R()-.5),guess:[],history:[],solved:false};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'#']]);
  const furn=new Set();for(const [kind,x,y] of plan.furniture){put(x,y,TT[CLIFF_FURNITURE_TILE[kind]]);furn.add(k(x,y))}
  for(const [x,y] of G.guards){put(x,y,TT.STATUE);furn.add(k(x,y))}
  for(const L of plan.locks){L.key={...L.key,floorTile:m[L.key.y][L.key.x]};put(L.key.x,L.key.y,TT.KEY_TILE);for(const d of L.doors)put(d.x,d.y,TT.LOCKED_GATE)}
  for(const [x,y] of CLIFF_TRAPS)put(x,y,TT.TRAP);
  put(G.lever.x,G.lever.y,TT.SWITCH);put(G.bell.x,G.bell.y,TT.SWITCH);
  // the moat's drawbridge answers to the cipher lock at its south end
  put(G.cipher.x,G.cipher.y,TT.SWITCH);state.switches.push({x:G.cipher.x,y:G.cipher.y,kind:'cipher',targets:plan.bridge.map(c=>({x:c.x,y:c.y})),used:false});

  // 대승강장: a 7×5 deck walled on its two long sides, open at both ends; it waits at the bottom of its shaft until the player steps onto the landing, then rises and shuttles
  const E=G.entry,deck=[],cargo=[];for(let dy=0;dy<5;dy++)for(let dx=0;dx<7;dx++){deck.push([dx,dy]);if(dx===0||dx===6)cargo.push({dx,dy,tile:TT.WALL})}
  const entry={x:E.x,y:E.bottom,min:E.top,max:E.bottom,dir:-1,axis:'y',under:TT.VOID,speed:1,dwell:4,dwellLeft:99999,f16Lift:'entry',footprintCells57:deck,cargo};
  for(const [dx,dy] of deck)put(entry.x+dx,entry.y+dy,cargo.find(c=>c.dx===dx&&c.dy===dy)?TT.WALL:TT.RAFT);state.rafts.push(entry);
    state.switches.push({id:'f16-airlock',kind:'f16-airlock',x:G.lever.x,y:G.lever.y,used:false},{id:'f16-bell',kind:'f16-bell',x:G.bell.x,y:G.bell.y,used:false});

  const zoneAt=(x,y)=>plan.zone[y]?.[x],free=(x,y)=>!tileBlocks(m[y][x])&&![TT.VOID,TT.RAFT,TT.KEY_TILE,TT.TRAP,TT.SWITCH].includes(m[y][x])&&!furn.has(k(x,y));
  const regions=plan.regions,regionCells=name=>{const r=regions.find(q=>q[0]===name),out=[];if(!r)return out;const [x,y,w,h]=r[2];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zoneAt(xx,yy)===r[1]&&free(xx,yy))out.push({x:xx,y:yy});return out};
  for(const [name,,[x,y,w,h]] of regions){state.featureRooms.push({name,x,y,w,h,kind60:'f16-keep'});state.rooms.push(roomRect(x,y,w,h))}
  const names=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss).map(d=>d.name),encounters=[];
  const place=(region,n,near=null)=>{const cells=regionCells(region).filter(c=>!near||Math.hypot(c.x-near.x,c.y-near.y)>=near.r);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0];encounters.push({name:pick(names),x:c.x,y:c.y,r:1})}};
  for(const [region,n] of [['마루 숙소',1],['무기고',1],['장대',2]])place(region,n);
  // the meadow and the keep's side rooms are the loose crowd: wanderers in the maze, up to one in every side room
  place('외곽 초원',8,{...G.start,r:14});for(const [name,,,pop] of regions)if(pop!=null)place(name,pop);
  // sealed packs: the hedge pockets and the ward closets hold one kind of beast each, asleep until the wall gives way
  for(const a of plan.ambushes){const kind=pick(names),cells=a.pocket.slice().sort(()=>R()-.5).slice(0,Math.min(a.pocket.length,ri(3,5)));for(const c of cells)encounters.push({name:kind,x:c.x,y:c.y,r:0,ambush:a.id})}
  // the key-rack guard post: four sentries stand still in the alcoves until the key leaves its rack
  const A=G.ambush,guard=pick(names);for(const [x,y] of [[A.x,A.y],[A.x+A.w-1,A.y],[A.x,A.y+A.h-1],[A.x+A.w-1,A.y+A.h-1]])encounters.push({name:guard,x,y,r:0,ambush:'rack'});
  // the floor's ground cap is fourteen, so the authored loot is the few rewards for a detour: the armoury, the library, the meadow clearings
  const loot=[['무기고','gear'],['서재','gear+'],['동쪽 안뜰','potion'],['경계 초소','potion'],['초원 공터 1','gear'],['초원 공터 3','potion']];
  // authored loot is laid down with the encounters (the special-floor rebuild clears the ground after the builder runs)
  const stash=[];for(const [prefix,kind] of loot){const room=pick(regions.filter(r=>r[0].startsWith(prefix)))?.[0],cells=regionCells(room).filter(c=>!stash.some(q=>q.x===c.x&&q.y===c.y)),c=pick(cells);if(!c)continue;const item=kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(Math.min(5,tierForFloor(16)+(kind==='gear+'?1:0)),16));if(item)stash.push({x:c.x,y:c.y,item:{...clone(item),count:1}})}

  setEnds(G.start,G.exit);
  state.floor16={version:3,plan,round:0,
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-25}))},
    slam:{cells:plan.slam,open:false,warn:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,
    bars:[{x:12,y:32,dx:-1,dy:0,open:false,openTile:TT.OPEN_DOOR,kind:'bar'}],
    volleys:[{id:'ongseong',zones:'o',slits:plan.slits.filter(s=>s.y>=44),aim:null,from:null,cool:0,warned:false},{id:'gallery',zones:'t',slits:plan.slits.filter(s=>s.y<44),aim:null,from:null,cool:0,warned:false}],
    ambushes:[{id:'rack',kind:'rack',state:'idle',since:0,gates:plan.portcullis},...plan.ambushes],
    guards:{stones:G.guards.map(([x,y])=>({x,y})),beat:0,armed:false},
    locks:plan.locks,regions,encounters,stash};
  tickCliffKeep({quiet:true});
  state.layoutName='단성 · 초원 미로 / 용암 해자와 암호 도개교 / 대승강장 / 0단 대문간과 열쇠걸이 위병소 / 1단 문루와 옹성 / 2단 회랑, 무기고와 우물 / 3단 내궁과 종각 / 4단 장대';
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

// Every enemy round, after the lift moves: the light wave, the great wall, then the slits, the key rack and the wardens.
function tickCliffKeep(opts={}){
  if(!cliffKeepActive())return;const q=state.floor16,m=state.map;if(!opts.quiet)q.round++;
  const deck=state.rafts[0],L=CLIFFKEEP16.landing;if(deck?.dwellLeft>1000&&state.player.y>=L.y&&state.player.x>=L.x&&state.player.x<L.x+L.w)deck.dwellLeft=2;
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
  if(bar){if(p.x===x+bar.dx&&p.y===y+bar.dy){bar.open=true;setTerrainTile58(state.map,x,y,bar.openTile);impact(x,y,'#d6a85f',3);
      addLog('안쪽 빗장을 들어 올렸다. 무기고 문이 열렸다.')}
    else toast('빗장은 무기고 안쪽에 걸려 있다.');return true}
  if(on(q.ambushes.find(a=>a.kind==='rack').gates)){toast('철창이 내려와 있다. 감실의 경계병을 모두 쓰러뜨리거나 톱니가 풀릴 때까지 버텨라.');return true}
  if(on(q.gateCells)){toast('장대 문은 종각의 신호종을 울려야 열린다.');return true}
  if(on(q.airlock.outer)||on(q.airlock.inner)){toast('옹성 문은 옹성 안 도르래로 연다. 바깥문과 안문은 함께 열리지 않는다.');return true}
  return false;
}

// The floor's own audit, key by key: the iron key lies on 0단 and its gate seals 1단; the jade key is reached through the 옹성,
// and the armoury is left through its bar door alone; the jade doors hold the bell, the bell holds the stairs; each way onto 3단 works on its own.
// Every cell the player can stand on with the given mechanics working (all of them by default). Bar doors and the 암문 are one-way: entered only from inside.
const CLIFF_ALL=Object.freeze({iron:true,jade:true,airlock:true,gate:true,light:true,slam:true,crumble:true});
function cliffKeepReach(o=CLIFF_ALL,s=state.fixedStart){
  const q=state.floor16,set=cs=>new Set(cs.map(c=>k(c.x,c.y))),deck=new Set();for(const r of state.rafts||[])if(r.f16Lift==='entry')for(let v=r.min;v<=r.max;v++)for(const [dx,dy] of r.footprintCells57)if(dx>0&&dx<6)deck.add(k(r.x+dx,v+dy))
  const S={air:set([...q.airlock.outer,...q.airlock.inner]),gate:set(q.gateCells),light:set(q.light.cells),slam:set(q.slam.cells),crumble:set(q.plan.crumble),bridge:set(q.plan.bridge)};
  const typed=new Map();for(const L of q.locks)for(const d of L.doors)typed.set(k(d.x,d.y),L.keyId);const bars=new Map(q.bars.filter(b=>!b.open).map(b=>[k(b.x,b.y),b]));
  const seen=new Set([k(s.x,s.y)]),qq=[s];for(let i=0;i<qq.length;i++){const a=qq[i];for(const [dx,dy] of DIRS4){const x=a.x+dx,y=a.y+dy,kk=k(x,y);if(x<1||y<1||x>=COLS-1||y>=ROWS-1||seen.has(kk))continue;
    const bar=bars.get(kk);if(bar){if(a.x===x+bar.dx&&a.y===y+bar.dy){seen.add(kk);qq.push({x,y})}continue}
    let t=state.map[y][x];if(t===TT.DOOR)t=TT.OPEN_DOOR;if(deck.has(kk))t=TT.RAFT;if(S.air.has(kk))t=o.airlock?TT.STONE_PATH:TT.LOCKED_GATE;
    if(S.gate.has(kk))t=o.gate?TT.STONE_PATH:TT.LOCKED_GATE;if(S.light.has(kk))t=o.light?TT.MOON_STONE:TT.VOID;if(S.slam.has(kk))t=o.slam?TT.STONE_PATH:TT.WALL;if(S.crumble.has(kk)&&!o.crumble)continue;if(S.bridge.has(kk))t=o.bridge===false?TT.LAVA:TT.DRAWBRIDGE_DOWN;
    if(typed.has(kk)&&t===TT.LOCKED_GATE)t=o[typed.get(kk)]?TT.FLOOR:TT.LOCKED_GATE;
    if(tileBlocks(t)||[TT.WATER,TT.LAVA,TT.VOID,TT.MERCURY].includes(t))continue;seen.add(kk);qq.push({x,y})}}return seen;
}
// The floor's own audit, key by key: the iron key lies on 0단 and its gate seals 1단; the jade key is reached through the 옹성,
// and the armoury is left through its bar door alone; the jade doors hold the bell, the bell holds the stairs; each way onto 3단 works on its own.
function validateCliffKeep(){
  const q=state.floor16;if(state.floor!==16||q?.version!==3)return{ok:false,reason:'missing-floor16'};
  const all=CLIFF_ALL,has=(o,p,s)=>cliffKeepReach(o,s).has(k(p.x,p.y)),K=q.plan.keys;
  const ex={x:state.stairs.x,y:state.stairs.y},bell=CLIFFKEEP16.bell,tier1=q.plan.tier1,early={...all,iron:false,jade:false};
  const r={floor:16,ironKey:has(early,K.iron),ironSeals:!has(early,tier1),jadeByOngseong:has({...all,jade:false},K.jade),
    armoryExit:has({...all,crumble:false},ex,K.jade),jadeSeals:!has({...all,jade:false},bell),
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
function cliffCitadelSite(){return cliffKeepActive()?{x:7,y:17,room:null}:null}
// the floor lays down its own people and things: the authored encounters and loot, then the floor's ordinary ground items, one to a room, round the rooms
function spawnCliffKeep(spawnNear,items=[]){const q=state.floor16;if(!q)return;
  for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(!mon)continue;mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored';if(e.ambush){mon.f16Ambush=e.ambush;mon.dormant57=true}}
  for(const s of q.stash||[])PlacementService.placeItem({...s.item},{x:s.x,y:s.y},{requireReachable:false});q.stash=[];
  const R=()=>globalThis.__MANRU_RANDOM57__(),m=state.map,ground=new Set([TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR]),taken=new Set((state.items||[]).map(i=>k(i.x,i.y)));
  const rooms=q.regions.map(([,z,[x,y,w,h]])=>{const out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(q.plan.zone[yy]?.[xx]===z&&ground.has(m[yy][xx])&&!runtimeTerrainOccupants57(xx,yy).length)out.push({x:xx,y:yy});return out}).filter(r=>r.length);
  let i=Math.floor(R()*rooms.length);for(const it of items){for(let tries=0;tries<rooms.length;tries++){const room=rooms[i++%rooms.length].filter(c=>!taken.has(k(c.x,c.y)));if(!room.length)continue;const c=room[Math.floor(R()*room.length)];taken.add(k(c.x,c.y));it.x=c.x;it.y=c.y;PlacementService.placeItem(it,c,{requireReachable:false});break}}
}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,reach:cliffKeepReach,spawn:spawnCliffKeep,active:cliffKeepActive,citadelSite:cliffCitadelSite,plan:CLIFFKEEP16});
