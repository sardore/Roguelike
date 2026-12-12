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
const CLIFFKEEP16=Object.freeze({size:[101,120],start:{x:3,y:116},exit:{x:43,y:4},bell:{x:43,y:17},lever:{x:43,y:46},engine:{x:76,y:44},entry:{x:40,top:54,bottom:65},
  landing:{x:41,y:70,w:5,h:4},moat:{y0:74,y1:83},bridge:{x:42,w:3},cipher:{x:41,y:84},
  keys:{iron:{x:69,y:58},jade:{x:7,y:30},brass:{x:94,y:14}},guards:[[38,15],[48,15],[38,20],[48,20]],ambush:{x:64,y:55,w:11,h:6},treasury:{x:22,y:57},tier1:{x:30,y:49}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,n:0,Q:0,B:0,p:0,H:0,m:0,q:0,c:1,o:1,O:1,Y:1,d:2,e:2,x:2,t:2,P:2,I:2,A:2,f:3,h:3,J:3,G:3,L:3,g:4,K:4});
const CLIFF_MAP=Object.freeze([
  '#####################################################################################################',
  '#####################################################################################################',
  '##WgggggWWWWWWWWWWWWWWggggDgggDggggWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '##WggggggggggggggDgggDggggWWWWWggggWWgggggggggggggWWWWWWWWWWWWgggggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '##WggggggggggggggWWWWWggggWWWWWggggWWgggggggggggggWWWWWWWWWWWWgggggggDgggDggggDgDgggggggggggggggWWW##',
  '##WgggggWWgggggggWWWWWWWWWWWWWWgggggDgggggggggggggDggggggggggDgggggggWWWWWggggWWWgggggggggggggggWWW##',
  '##WgggggWWgggggggWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWgggggggWWWWWggggWWWgggggggggggggggWWW##',
  '##WgggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWWWWWWWWWWWWWggggWWWgggggggggggggggWWW##',
  '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggggWWW##',
  '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '###RRRRRRRRR###########RRRRRRR######RRRRRRKKKRRRRRRRRRRRR#############RRRRRRRRRRRRRRRRRRRRR##########',
  '##WfffffffffWWWWWWWWWWWfffffffWWWWWWWfffffffffffffWffffffWWWWWWWWWWWWWfffffffffffffffffffffWWWWWWWW##',
  '##WfffffffffDfDfffffDfDfffffffWWWWWWWfffffffffffffWffffffDffDffffffDfDfffffWWWWWfffffffffffffWWWWWW##',
  '##WfffffffffWWWfffffWWWfffffffWWWWWWWWWWWWWDWWWWWWWffffffWWWWffffffWWWfffffWWWWWffffffffffffffffWWW##',
  '##WWWWWWWWWDWWWfffffWWWfffffffWWWWWWWhhhhhhhhhhhhhWWWWWWWWWWWffffffWWWfffffWWWWWffffffffffWWffffWWW##',
  '##WW#fffffWfWWWfffffWWWWWWWDWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWWWWffWWWWWWWfffffWfffWffffffffffWWffffWWW##',
  '##WW#fffffWfWWWWDWWWWWWWWWWfWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWWWWffWWWWffffffffWfffWffffffffffWWWWWWWWW##',
  '##WW#fffffDfWWWWfWWWWWWWWWWDWWWWWWWWWhhhhhhhhhhhhhWWWWWWWfffffffffffWWWWWWWWfffWDWWWWDWWWWWWWWWWWWW##',
  '##WW#fffffWWWWWWDWWWWWWWWWWfffffffWWJhhhhhhhhhhhhhJWWWWWWfffffffffffWWWWWWWWWWWWDWWWWDWWWWWWWWWWWWW##',
  '##WW#fffffWWWWWWfffffffWWWWfffffffWWWhhhhhhhhhhhhhWWWWWWWfffffffffffWWfffffffffffWWWWffffffffffffWW##',
  '##WWWWWWWWWWWWWWfffffffWWWWfffffffWWWhhhhhhhhhhhhhWWWWWWWfffffffffffWWfffffffffffWWWWffffffffffffWW##',
  '##WWWWWWWWWWWWWWfffffffWWWWfffffffWWWhhhhhhhhhhhhhWWWWWWWfffffffffffWWfffffffffffWWWWffffffffffffWW##',
  '##WWWWWWWWWWWWWWfffffffWWWWfffffffWWWWWWWWWJWWWWWWWWWWWWWfffffffffffWffffffffffffWWWWffffffffffffWW##',
  '##WWWWWWWWWWWWfffffffffWWWWfffffffDfDfffffffffffffDfffffffWWWWWWWWWfffWWWWWWWWWWWWWWWffffffffffffWW##',
  '##WWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWWWfffffffffffffWWWWWWWWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '##########RvvvLLvvvR#################RRRRGGGGGRRRR#RRRRRRRRRRRR#RvvvLLvvvR#RRRRR#######RRRRRRRR######',
  '##########RvvvLLvvvR#################RRRRSSSSSRRRR#RRRRRRRRRRRR#RvvvLLvvvR#RRRRR#######RRRRRRRR######',
  '##########RvvvLLvvvR#################RRRRSSSSSRRRR#RRRRRRRRRRRR#RvvvLLvvvR#RRRRR#######RRRRRRRR######',
  '####WdddddWvvvLLvvvWWWWWWWWWWWWWWWWWWWWWWdddddWWWWWeeeeDDeeeeeeWWvvvLLvvvWWeeeeeWWWWWWWeeeeeeeeWW####',
  '####WdddddWvvvLLvvvWWWWWddddddddddddDeedDdddddDdWWWeeeeWWeeeeeeWWvvvLLvvvWWeeeeeWWWWWWWeeeeeeeeWW####',
  '####WdddddWvvvLLvvvWWWWWddddddddddddWWWWWdddddWWWWWeeeeWWeeeeeeWWvvvLLvvvWWeeeeeWWWWWWWeeeeeeeeWW####',
  '####WdddddWWWWddWWWWWWWWddddddddddddWWWWWdddddWWWWWeeeeWWeeeeeeWWW%WddW%WWeeeeeeWWWWWWdeeeeeeeeWW####',
  '####WdddddPddddddddDdddddWWWWWWWWWWWWWWWWdddddWWWWWWWWDWWWWWWWddDttttttttWeWWWWWWWWWWWdWWDWWWWWWW####',
  '####WdddddWddddddddWWWWWeWWWWWWWWWWWWWWWWdddddWWWWWWWWeWWWWWWWDWWttttttttDdWWWeeeWWWWWdWWDWWWWWWW####',
  '####WWWDWWWWWWDWWWWWWWWWeWWWWWWWWWWWWWWWWdddddWWWWWWWWeDdddddddWWWWWWWWWWWWWWWeeeWWWWWDWWdddddddW####',
  '####WxxxxxWeeeeeeeeWWWWWDWWWWWWWWWWWWWWWWdddddWWWWWWWWWWdddddddDDddddddddWWWWWeeeWeeeeeDDdddddddW####',
  '####WxxxxxWeeeeeeeeWWWWdddddddddddWWWWWWWdddddWWWWWWdddWdddddddWWddddddddWWWWWWWWWeeeeeWWdddddddW####',
  '####WxxxxxWeeeeeeeeDddDdddddddddddWWWWWdDdddddDeWWWWdddWdddddddWWddddddddWWWWWWWWWeeeeeWWdddddddW####',
  '####WxxxxxDeeeeeeeeWWWWdddddddddddWWWWWWWdddddWWWWWWdddWdddddddWWddddddddWWWWWWWWWeeeeeWWdddddddW####',
  '####WxxxxxWeeeeeeeeWWWWdddddddddddWWWWWWWdddddWWWWWWWWWWdddddddWWddddddddWWWWWWWWWeeeeeWWdddddddW####',
  '####WxxxxxWeeeeeeeeWWWWdddddddddddWWWWWWWdddddWWWWWWWWWWdddddddWWWWWWWWWWWWWWWWWWWeeeeeWWWWWWWWWW####',
  '####WxxxxxWWWWWWWWWWWWWWDWWWWWWWWWWWWWWWWdddddWWWWWWWWWWWWWWWWDWWWWWWWWWWWWWWWWWWWDWWWWWWWWWWWWWW####',
  '####WddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddW###',
  '#######A##RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRIIIIIRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#lll##RRRRRRRRRRRR####',
  '#######S##WWcccccccWWWWWcccccccWWWWW%ooooooooooooo%WWWWWWWWWWWWWWWWWWWWWWWccccW#lll#W################',
  '#######S##WWcccccccWWWWWcccccccDcccOOoooooooooooooOOcWWWWWWWccccccWcccWWcDccccW#lll#W################',
  '#######S##WWcccccccWWWWWcccccccWWWWWW%ooooooooooo%WWWWWWWWWWccccccWcccWWcWccccW#lll#W################',
  '#######S##WWccccccccWWWWDWWWWWWWWWWWWW%ooooooooo%WWWWWWWWWWWccccccWcccWWcWccccW#lll#W################',
  '#######S##WWDWWWWWWcWWWWcWWWWWWWWWWWWWWWWWW%WWWWWWWWWWWWWWWWDWWWWWWWWWWWcWWWDWW#lll#W################',
  '#######S##WcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccW#lll#W################',
  '#######S##WccccYYYccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccW#lll#W################',
  '#######S##RRRRRSSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#lll##################',
  '#######S##WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaW#lll##WWWWWWWWWWWWWW##',
  '#######S##WaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaW#lll##WaaaaWWWWWWWWW##',
  '#######S##WaWWWWWWWWWWBWWWWWWWWWWaWWWWWWEEEEEEEWWWWDWWWWWWWWWWWWWWWWWQWWWWWWaaW#lll##Waaaaaaaaaaaaa##',
  '#######S##WaWWWWWWWWbbbbbWWWWWWWWaWWWWWWEEEEEEEWWWWaaaaaWWWWWWWWnaaaaaaaaanWaaW#lll##WaaaaaabbbbbWa##',
  '####aaaaaaWaWWWWWWWWbbbbbWWWWWWWWaWWWWWWEEEEEEEWWWWaaaaaWaaaWWWWaaaaaaaaaaaWaaWaaaaaaWDWWDWWbbbbbWa##',
  '####aaaaaaWaWWWWWWWWbbbbbWWWWWWWWaWWWWWWEEEEEEEWWWWaaaaaWaaaWWWWaaaaaaaaaaaQaaWaaaaaaWbWWaWWbbbbbWa##',
  '####aaaaaaDaaWWWWWWWbbbbbWWWWWWWWaWWWWWWEEEEEEEWWWWWWWWDWaaaWWWWaaaaaaaaaaaWaaDaaaaaaDaWWaWWWWWWWWa##',
  '####aaaaaaWWaaaaaaaWbbbbbWWWWWWWWaWWWWWWEEEEEEEWWWWWWWWbWWWWWWWWaaaaaaaaaaaWaaWaaaaaaWaWWaWWWWWWWWa##',
  '######aaaaWWaaaaaaaWbbbbbWWWWWWWWDWWWWWWEEEEEEEWWWWWWWWbWWWWWWWWnaaaaaaaaanWaaWaaaa##WaWWaWWWWWWWWa##',
  '######aaaaWWaaaaaaaWWWWWWWWWWWWWWaaaaaaWEEEEEEEWWWWWWWWbWWWWWWWWWWWWWWWWWWWWWWWaaaa##WaWWaWWWWWWWWa##',
  '###########WaaaaaaaDaDaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWbbDaaaaaDaDaaaaaWWWWWWWWWWWWWWWDWWaaaaWWWWWa##',
  '###########WaaaaaaaWWWaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWWWWaaaaaWWWaaaaaDaaaaaaaaaaDaaaaaaaaaaaaaaaa##',
  '###########WaaaaaaaWWWaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWWWWaaaaaWWWaaaaaWWWWWWWWWWWWaaaaaaaWWaaaaaaa##',
  '###########WaaaaaaaWWWaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWWWWaaaaaWWWaaaaaWWWWWWWWWWWWaaaaaaaWWaaaaaaa##',
  '###########WaaaaaaaWWWaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWWWWaaaaaWWWaaaaaWWWWWWWWWWWWaaaaaaaWWaaaaaaa##',
  '###########WWWWWWWWWWWaaaaWWWWWWWaaaaaaWEEEEEEEWWWWWWWWWWWaaaaaWWWaaaaaWWWWWWWWWWWWaaaaaaaWWaaaaaaa##',
  '###########WWWWWWWWWWWaaaaWWWWWWWWWWWWWWEEEEEEEWWWWWWWWWWWWWWWWWWWaaaaaWWWWWWWWWWWWaaaaaaaWWaaaaaaa##',
  '###########WWWWWWWWWWWWWWWWWWWWWWWWWWWWWEEEEEEEWWWWWWWWWWWWWWWWWWWWWWWaaaaaaaaaaaaaaaaaaaaaaaaaaaaa##',
  '#####################################################################################################',
  '#####################################################################################################'
]);

function cliffRand(R){return(a,b)=>a+Math.floor(R()*(b-a+1))}
// 대승강장 landing, the lava moat with its drawbridge, and the hedge-maze meadow where the player begins
function cliffApproach(Z,R,regions,ambushes,furniture){
  const G=CLIFFKEEP16,[W]=G.size,ri=cliffRand(R),L=G.landing,M=G.moat,B=G.bridge;
  for(let y=L.y;y<L.y+L.h;y++){Z[y][L.x-1]='W';Z[y][L.x+L.w]='W';for(let x=L.x;x<L.x+L.w;x++)Z[y][x]='a'}
  for(let y=M.y0;y<=M.y1;y++)for(let x=1;x<W-1;x++)Z[y][x]=x>=B.x&&x<B.x+B.w?'q':'m';
  const nx=32,ny=11,cx=i=>2+3*i,cy=j=>86+3*j,seen=Array.from({length:ny},()=>Array(nx).fill(false)),pock=Array.from({length:ny},()=>Array(nx).fill(false));
  for(let x=1;x<=98;x++)Z[M.y1+1][x]='p';
  for(let y=M.y1+2;y<=118;y++)for(let x=1;x<=98;x++)Z[y][x]='H';
  const cell=(i,j)=>{for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)Z[cy(j)+dy][cx(i)+dx]='p'};
  const link=(i,j,i2,j2)=>{if(i2!==i){const x=cx(Math.min(i,i2))+2;Z[cy(j)][x]='p';Z[cy(j)+1][x]='p'}else{const y=cy(Math.min(j,j2))+2;Z[y][cx(i)]='p';Z[y][cx(i)+1]='p'}};
  // sealed hedge pockets: a pair of maze cells nobody can enter until the pack inside bursts through the hedge on its north side
  const pockets=[];
  for(let tries=0;tries<200&&pockets.length<4;tries++){const i=ri(3,nx-5),j=ri(1,ny-2);
    if(i<6&&j>ny-4)continue;if(j<2&&i>=6&&i<=12)continue;
    if(pockets.some(p=>Math.abs(p.i-i)<5&&Math.abs(p.j-j)<3))continue;pockets.push({i,j})}
  for(const p of pockets){pock[p.j][p.i]=pock[p.j][p.i+1]=true;seen[p.j][p.i]=seen[p.j][p.i+1]=true}
  const stack=[[0,ny-1]];seen[ny-1][0]=true;cell(0,ny-1);
  while(stack.length){const [i,j]=stack[stack.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&a<nx&&b<ny&&!seen[b][a]);
    if(!nb.length){stack.pop();continue}const [a,b]=nb[Math.floor(R()*nb.length)];seen[b][a]=true;cell(a,b);link(i,j,a,b);stack.push([a,b])}
  // loops, so the maze is not one long road
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(pock[j][i])continue;if(i+1<nx&&!pock[j][i+1]&&R()<.2)link(i,j,i+1,j);if(j+1<ny&&!pock[j+1][i]&&R()<.2)link(i,j,i,j+1)}
  // gaps in the bank hedge
  for(let n=0;n<8;n++){const i=ri(0,nx-1);if(pock[0][i])continue;const x=cx(i);Z[M.y1+2][x]='p';Z[M.y1+2][x+1]='p'}
  // open meadows: three clearings, two with a lava pond
  const clearings=[];
  for(let tries=0;tries<300&&clearings.length<3;tries++){const i=ri(1,nx-4),j=ri(1,ny-3);
    if(i<5&&j>ny-5)continue;if(j<3&&i>=6&&i<=12)continue;
    if(pockets.some(p=>i-1<=p.i+1&&i+3>=p.i&&j-1<=p.j&&j+2>=p.j))continue;
    if(clearings.some(c=>Math.abs(c.i-i)<5&&Math.abs(c.j-j)<4))continue;clearings.push({i,j})}
  clearings.forEach((c,n)=>{const x=cx(c.i),y=cy(c.j),w=cx(c.i+2)+2-x,h=cy(c.j+1)+2-y;
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)Z[yy][xx]='p';
    if(n<2)for(let yy=y+2;yy<y+4;yy++)for(let xx=x+3;xx<x+5;xx++)Z[yy][xx]='m';
    for(const [tx,ty] of [[x,y],[x+w-1,y],[x,y+h-1],[x+w-1,y+h-1]])furniture.push(['tree',tx,ty]);
    regions.push([`초원 공터 ${n+1}`,'p',[x,y,w,h]])});
  regions.unshift(['외곽 초원','p',[1,M.y1+1,98,118-M.y1]]);
  pockets.forEach((p,n)=>{const x=cx(p.i),y=cy(p.j),cells=[];
    for(let yy=y;yy<y+2;yy++)for(let xx=x;xx<x+5;xx++){Z[yy][xx]='p';cells.push({x:xx,y:yy})}
    ambushes.push({id:`field${n+1}`,kind:'burst',state:'idle',trigger:{x:x-1,y:cy(p.j-1),w:7,h:2},burst:[x+1,x+2,x+3].map(xx=>({x:xx,y:y-1})),openZone:'p',pocket:cells,
      msg:'풀숲이 갈라지며 숨어 있던 것들이 우르르 뛰쳐나온다!'})});
}

function cliffKeepPlan(R){
  const [W,H]=CLIFFKEEP16.size,Z=Array.from({length:H},()=>Array(W).fill('#')),regions=[],ambushes=[],furniture=[];
  CLIFF_MAP.forEach((row,y)=>{for(let x=0;x<row.length;x++)Z[y][x]=row[x]});
  cliffApproach(Z,R,regions,ambushes,furniture);
  for(const a of CLIFF_AMBUSHES)ambushes.push({...a});
  const height=Z.map(row=>row.map(z=>CLIFF_HEIGHT[z]??null));
  // stairs and the retaining wall take the height of the tier above them
  for(let y=H-2;y>0;y--)for(let x=0;x<W;x++)if(Z[y][x]==='S'||Z[y][x]==='R'){let yy=y;while(yy>0&&(Z[yy][x]==='S'||Z[yy][x]==='R'))yy--;height[y][x]=height[yy][x]??height[y+1]?.[x]??0}
  const cells=z=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Z[y][x]===z)out.push({x,y});return out},K=CLIFFKEEP16.keys;
  return{zone:Z,height,W,H,regions,ambushes,furniture,entry:CLIFFKEEP16.entry,
    lift:{x:80,top:43,bottom:53,doors:[{at:43,cells:[80,81,82].map(x=>({x,y:42}))},{at:53,cells:[80,81,82].map(x=>({x,y:56}))}]},
    lightCells:cells('L'),slam:cells('G'),ongseong:{inner:cells('I'),outer:cells('O'),cells:cells('o')},keepGate:cells('K'),amun:cells('A')[0],
    portcullis:cells('Q'),slits:cells('%'),crumble:cells('x'),bridge:cells('q'),
    locks:[{keyId:'iron',key:K.iron,doors:cells('Y')},{keyId:'jade',key:K.jade,doors:cells('J')},{keyId:'brass',key:K.brass,doors:cells('B')}]};
}
const CLIFF_FURNITURE=Object.freeze([['screen',42,3],['screen',44,3],['brazier',38,4],['brazier',48,4],['pillar',38,7],['pillar',48,7],['pillar',38,9],['pillar',48,9],['lamp',40,9],['lamp',46,9],['lamp',37,11],['lamp',49,11],['pillar',39,11],['pillar',47,11],['pillar',39,24],['pillar',47,24],['bonsai',37,24],['bonsai',49,24],['brazier',37,14],['brazier',49,14],['brazier',37,21],['brazier',49,21],['statue',5,16],['statue',5,18],['lamp',8,15],['lamp',8,19],['rack',5,28],['rack',7,28],['rack',9,28],['armor',5,31],['crate',9,30],['jar',12,33],['jar',17,33],['bed',12,36],['bed',12,40],['bed',16,40],['jar',18,35],['lamp',11,35],['pillar',41,31],['pillar',45,31],['pillar',41,35],['pillar',45,35],['pillar',41,39],['pillar',45,39],['crate',77,47],['rack',74,47],['lantern',77,49],['pillar',75,52],['crate',20,60],['crate',24,60],['jar',20,55],['jar',24,55],['pillar',67,57],['pillar',71,57],['lantern',4,59],['crate',9,61],['crate',79,61],['lantern',84,57],['rack',3,4],['brazier',4,2],['pillar',7,7],['table',6,2],['rack',14,6],['screen',10,6],['screen',13,3],['rack',15,3],['rack',24,2],['pillar',24,4],['table',34,2],['brazier',32,2],['table',33,5],['screen',66,2],['brazier',75,4],['pillar',91,8],['pillar',85,4],['table',92,4],['statue',8,11],['lamp',5,11],['pillar',10,11],['statue',4,13],['bonsai',18,15],['pillar',18,12],['pillar',16,12],['table',24,11],['table',29,14],['screen',27,11],['statue',29,11],['screen',53,11],['bonsai',54,13],['screen',64,12],['pillar',62,12],['screen',64,14],['bonsai',22,22],['bonsai',20,23],['pillar',19,19],['screen',27,22],['pillar',30,23],['bonsai',33,20],['screen',33,18],['bonsai',67,18],['screen',72,11],['statue',70,14],['table',87,16],['lamp',83,16],['table',80,13],['pillar',92,15],['lamp',95,14],['lamp',76,19],['statue',72,19],['statue',76,22],['screen',70,19],['screen',92,23],['jar',34,31],['bench',33,29],['bench',27,29],['bed',51,30],['bench',53,28],['bench',62,28],['bench',59,28],['bench',79,29],['crate',78,31],['jar',77,28],['bed',87,28],['table',94,31],['bench',91,31],['rack',27,36],['bench',56,36],['jar',60,40],['jar',66,39],['table',70,35],['bench',72,37],['jar',82,37],['bed',84,40],['bench',95,35],['bench',91,39],['bench',91,34],['brazier',15,47],['crate',26,46],['jar',28,46],['rack',25,44],['crate',28,44],['crate',65,47],['jar',62,45],['brazier',64,45],['table',63,47],['rack',55,56],['rack',51,57],['crate',53,55],['crate',53,57],['crate',87,53],['lantern',96,56],['bed',12,60],['jar',25,68],['bed',22,64],['rack',33,66],['crate',38,65],['bed',35,61],['crate',62,67],['lantern',66,67],['lantern',66,65],['bed',83,65],['lantern',83,67],['rack',84,63],['lantern',89,65],['jar',94,63]]);

const CLIFF_FURNITURE_TILE=Object.freeze({pillar:'STONE_PILLAR',brazier:'BRAZIER',bed:'BED',crate:'CRATE',rack:'RACK',lantern:'LANTERN_POST',jar:'JAR',statue:'STATUE',armor:'STATUE',lamp:'GOLD_LAMP',bonsai:'FLOWERBED',table:'TABLE',screen:'SCREEN',bench:'BENCH',tree:'GARDEN_TREE'});

const CLIFF_TILE=Object.freeze({'#':'WALL',W:'WALL','%':'WALL',R:'WALL',a:'FLOOR',n:'FLOOR',b:'WOOD_FLOOR',e:'WOOD_FLOOR',c:'STONE_PATH',o:'STONE_PATH',d:'STONE_PATH',t:'STONE_PATH',x:'CRUMBLE',
  f:'MOON_STONE',h:'MOON_STONE',g:'MOON_STONE',S:'STONE_PATH',v:'VOID',l:'VOID',L:'VOID',G:'WALL',E:'VOID',I:'LOCKED_GATE',O:'STONE_PATH',K:'LOCKED_GATE',A:'LOCKED_GATE',
  P:'LOCKED_GATE',Q:'FLOOR',Y:'LOCKED_GATE',J:'LOCKED_GATE',B:'LOCKED_GATE',D:'DOOR',p:'GRASS',H:'HEDGE',m:'LAVA',q:'DRAWBRIDGE_UP'});
// rooms by name: [name, floor zone, [x,y,w,h]]; the hall, the crumbling floor and the forecourt are left out so no stray pack waits in them
const CLIFF_REGIONS=Object.freeze([
  ["장대","g",[37,3,13,7]],
  ["전실","f",[37,11,13,2]],
  ["감실","f",[5,15,5,5]],
  ["무기고","d",[5,28,5,6]],
  ["마루 숙소","e",[11,35,8,6]],
  ["기관실","c",[74,44,4,4]],
  ["보고","b",[20,55,5,6]],
  ["서쪽 승강장","a",[4,56,6,6]],
  ["동쪽 승강장","a",[79,56,6,6]],
  ["외곽 망루방 1","g",[3,2,5,6]],
  ["외곽 망루방 2","g",[10,3,7,4]],
  ["외곽 망루방 3","g",[22,2,4,3]],
  ["외곽 망루방 4","g",[31,2,4,4]],
  ["외곽 망루방 5","g",[62,2,7,5]],
  ["외곽 망루방 6","g",[74,4,4,4]],
  ["외곽 망루방 7","g",[81,4,15,5]],
  ["내궁 곁채 1","f",[3,11,9,3]],
  ["내궁 곁채 2","f",[15,12,5,4]],
  ["내궁 곁채 3","f",[23,11,7,4]],
  ["내궁 곁채 4","f",[51,11,6,3]],
  ["내궁 곁채 5","f",[61,12,6,3]],
  ["내궁 곁채 6","f",[16,19,7,5]],
  ["내궁 곁채 7","f",[27,18,7,6]],
  ["내궁 곁채 8","f",[57,17,11,6]],
  ["내궁 곁채 9","f",[70,11,4,5]],
  ["내궁 곁채 10","f",[80,12,10,5]],
  ["내궁 곁채 11","f",[92,13,4,3]],
  ["내궁 곁채 12","f",[70,19,11,4]],
  ["내궁 곁채 13","f",[85,19,12,5]],
  ["회랑 곁채 1","d",[24,29,12,3]],
  ["회랑 곁채 2","e",[51,28,4,4]],
  ["회랑 곁채 3","e",[57,28,6,4]],
  ["회랑 곁채 4","e",[75,28,5,4]],
  ["회랑 곁채 5","e",[87,28,8,4]],
  ["회랑 곁채 6","d",[23,36,11,5]],
  ["회랑 곁채 7","d",[56,34,7,7]],
  ["회랑 곁채 8","d",[65,35,8,5]],
  ["회랑 곁채 9","e",[82,35,5,6]],
  ["회랑 곁채 10","d",[89,34,7,6]],
  ["문루 곁방 1","c",[12,44,7,4]],
  ["문루 곁방 2","c",[24,44,7,3]],
  ["문루 곁방 3","c",[60,45,6,3]],
  ["대문간 곁채 1","a",[51,55,5,3]],
  ["대문간 곁채 2","a",[86,53,4,3]],
  ["대문간 곁채 3","b",[92,55,5,3]],
  ["대문간 곁채 4","a",[12,59,7,8]],
  ["대문간 곁채 5","a",[22,62,4,7]],
  ["대문간 곁채 6","a",[33,61,6,7]],
  ["대문간 곁채 7","a",[58,62,5,6]],
  ["대문간 곁채 8","a",[66,62,5,7]],
  ["대문간 곁채 9","a",[83,63,7,6]],
  ["대문간 곁채 10","a",[92,63,6,6]]]);
// sealed closets inside the keep: stepping into the trigger area makes the wall give way
const CLIFF_SIDE_ROOM=/^(초원 공터|외곽 망루방|내궁 곁채|회랑 곁채|문루 곁방|대문간 곁채)/;
const CLIFF_AMBUSHES=Object.freeze([
  {"id":"keep1","kind":"burst","state":"idle","trigger":{"x":80,"y":12,"w":10,"h":5},"burst":[{"x":79,"y":16}],"openZone":"f","pocket":[{"x":76,"y":15},{"x":77,"y":15},{"x":78,"y":15},{"x":76,"y":16},{"x":77,"y":16},{"x":78,"y":16},{"x":76,"y":17},{"x":77,"y":17},{"x":78,"y":17}],"msg":"내궁 곁채의 벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!"},
  {"id":"keep2","kind":"burst","state":"idle","trigger":{"x":56,"y":34,"w":7,"h":7},"burst":[{"x":55,"y":37}],"openZone":"d","pocket":[{"x":52,"y":36},{"x":53,"y":36},{"x":54,"y":36},{"x":52,"y":37},{"x":53,"y":37},{"x":54,"y":37},{"x":52,"y":38},{"x":53,"y":38},{"x":54,"y":38}],"msg":"회랑 곁채의 벽이 무너지며 숨어 있던 것들이 우르르 뛰쳐나온다!"},
  {"id":"keep3","kind":"burst","state":"idle","trigger":{"x":75,"y":28,"w":5,"h":4},"burst":[{"x":79,"y":32}],"openZone":"e","pocket":[{"x":78,"y":33},{"x":79,"y":33},{"x":80,"y":33},{"x":78,"y":34},{"x":79,"y":34},{"x":80,"y":34},{"x":78,"y":35},{"x":79,"y":35},{"x":80,"y":35}],"msg":"벽이 터지며 잠복해 있던 무리가 덮쳐 온다!"},
  {"id":"keep4","kind":"burst","state":"idle","trigger":{"x":51,"y":55,"w":5,"h":3},"burst":[{"x":56,"y":57}],"openZone":"a","pocket":[{"x":57,"y":56},{"x":58,"y":56},{"x":59,"y":56},{"x":57,"y":57},{"x":58,"y":57},{"x":59,"y":57},{"x":57,"y":58},{"x":58,"y":58},{"x":59,"y":58}],"msg":"대문간 곁채의 벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!"},
  {"id":"keep5","kind":"burst","state":"idle","trigger":{"x":60,"y":45,"w":6,"h":3},"burst":[{"x":66,"y":46}],"openZone":"c","pocket":[{"x":67,"y":45},{"x":68,"y":45},{"x":69,"y":45},{"x":67,"y":46},{"x":68,"y":46},{"x":69,"y":46},{"x":67,"y":47},{"x":68,"y":47},{"x":69,"y":47}],"msg":"문루 곁방의 벽이 터지며 매복이 뛰쳐나온다!"}]);
// fortress traps in the east arrow gallery: a zigzag stays clear
const CLIFF_TRAPS=Object.freeze([[66, 33], [68, 32], [70, 33], [72, 32]]);
function buildCliffKeep(m){
  const R=()=>globalThis.__MANRU_RANDOM57__(),pick=a=>a[Math.floor(R()*a.length)],ri=cliffRand(R),G=CLIFFKEEP16,plan=cliffKeepPlan(R);
  const W=COLS,H=ROWS,put=(x,y,t)=>{if(x<1||y<1||x>=W-1||y>=H-1)return;setTerrainTile58(m,x,y,t)};
  state.rooms=[];state.routeTags=[];state.switches=[];state.featureRooms=[];state.rafts=[];state.decor=[];
  state.cipher={secret:[1,2,3,4,5].sort(()=>R()-.5),guess:[],history:[],solved:false};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)setTerrainTile58(m,x,y,TT[CLIFF_TILE[plan.zone[y]?.[x]??'#']]);
  const furn=new Set();for(const [kind,x,y] of [...CLIFF_FURNITURE,...plan.furniture]){put(x,y,TT[CLIFF_FURNITURE_TILE[kind]]);furn.add(k(x,y))}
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
  const regions=[...CLIFF_REGIONS,...plan.regions],regionCells=name=>{const r=regions.find(q=>q[0]===name),out=[];if(!r)return out;const [x,y,w,h]=r[2];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(zoneAt(xx,yy)===r[1]&&free(xx,yy))out.push({x:xx,y:yy});return out};
  for(const [name,,[x,y,w,h]] of regions){state.featureRooms.push({name,x,y,w,h,kind60:'f16-keep'});state.rooms.push(roomRect(x,y,w,h))}
  const names=floorEnemyDefinitions().filter(d=>!d.boss&&!d.miniBoss).map(d=>d.name),encounters=[];
  const place=(region,n,near=null)=>{const cells=regionCells(region).filter(c=>!near||Math.hypot(c.x-near.x,c.y-near.y)>=near.r);for(let i=0;i<n&&cells.length;i++){const c=cells.splice(Math.floor(R()*cells.length),1)[0];encounters.push({name:pick(names),x:c.x,y:c.y,r:1})}};
  for(const [region,n] of [['마루 숙소',1],['기관실',1],['무기고',1],['장대',2]])place(region,n);
  // the meadow and the keep's side rooms are the loose crowd: wanderers in the maze, up to one in every side room
  place('외곽 초원',10,{...G.start,r:14});for(const [name] of regions.filter(r=>CLIFF_SIDE_ROOM.test(r[0])))place(name,/^초원 공터/.test(name)?2:ri(0,1));
  // sealed packs: the hedge pockets and the ward closets hold one kind of beast each, asleep until the wall gives way
  for(const a of plan.ambushes){const kind=pick(names),cells=a.pocket.slice().sort(()=>R()-.5).slice(0,Math.min(a.pocket.length,ri(4,6)));for(const c of cells)encounters.push({name:kind,x:c.x,y:c.y,r:0,ambush:a.id})}
  // the key-rack guard post: four sentries stand still in the alcoves until the key leaves its rack
  const A=G.ambush,guard=pick(names);for(const [x,y] of [[A.x,A.y],[A.x+A.w-1,A.y],[A.x,A.y+A.h-1],[A.x+A.w-1,A.y+A.h-1]])encounters.push({name:guard,x,y,r:0,ambush:'rack'});
  // the floor's ground cap is fourteen, so the authored loot is the few rewards for a detour: the treasury, the armoury, the store room, the shrine
  const loot=[['보고','gear+'],['보고','gear+'],['보고','potion'],['무기고','gear'],['내궁 곁채','gear+'],['회랑 곁채','gear'],['회랑 곁채','potion'],['문루 곁방','gear'],['대문간 곁채','potion'],['초원 공터 1','gear'],['초원 공터 3','potion'],['외곽 망루방','gear']];
  // authored loot is laid down with the encounters (the special-floor rebuild clears the ground after the builder runs)
  const stash=[];for(const [prefix,kind] of loot){const room=pick(regions.filter(r=>r[0].startsWith(prefix)))?.[0],cells=regionCells(room).filter(c=>!stash.some(q=>q.x===c.x&&q.y===c.y)),c=pick(cells);if(!c)continue;const item=kind==='potion'?choice(ordinaryPotionPool(false,16)):choice(ordinaryGearPool(Math.min(5,tierForFloor(16)+(kind==='gear+'?1:0)),16));if(item)stash.push({x:c.x,y:c.y,item:{...clone(item),count:1}})}

  setEnds(G.start,G.exit);
  const amun=plan.amun;
  state.floor16={version:3,plan,doors,round:0,
    light:{cells:plan.lightCells.map(c=>({...c,j:c.y-25}))},
    slam:{cells:plan.slam,open:false,warn:false,period:7,openFor:2},
    airlock:{outer:plan.ongseong.outer,inner:plan.ongseong.inner,innerOpen:false},
    gateCells:plan.keepGate,gateOpen:false,amun,amunOpen:false,engine:false,
    bars:[{x:10,y:32,dx:-1,dy:0,open:false,openTile:TT.OPEN_DOOR,kind:'bar'},{x:amun.x,y:amun.y,dx:0,dy:-1,open:false,openTile:TT.STONE_PATH,kind:'amun'}],
    volleys:[{id:'ongseong',zones:'o',slits:plan.slits.filter(s=>s.y>=44),aim:null,from:null,cool:0,warned:false},{id:'gallery',zones:'t',slits:plan.slits.filter(s=>s.y<44),aim:null,from:null,cool:0,warned:false}],
    ambushes:[{id:'rack',kind:'rack',state:'idle',since:0,gates:plan.portcullis},...plan.ambushes],
    guards:{stones:G.guards.map(([x,y])=>({x,y})),beat:0,armed:false},
    locks:plan.locks,regions,encounters,stash};
  tickCliffKeep({quiet:true});
  state.layoutName='단성 · 초원 미로 / 용암 해자와 암호 도개교 / 대승강장 / 0단 대문간과 열쇠걸이 위병소 / 1단 문루, 옹성과 기관실 / 2단 회랑, 무기고와 총안 복도 / 3단 내궁과 종각 / 4단 장대 / 곳곳의 곁채와 숨은 벽방';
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
  const all=CLIFF_ALL,has=(o,p,s)=>cliffKeepReach(o,s).has(k(p.x,p.y)),K=CLIFFKEEP16.keys;
  const ex={x:state.stairs.x,y:state.stairs.y},bell=CLIFFKEEP16.bell,engine=CLIFFKEEP16.engine,tier1=CLIFFKEEP16.tier1,early={...all,iron:false,jade:false,brass:false,lift:false};
  const r={floor:16,ironKey:has(early,K.iron),ironSeals:!has(early,tier1),engineByFoot:has({...early,iron:true,airlock:false},engine),
    jadeByOngseong:has({...all,jade:false,brass:false,lift:false},K.jade),jadeByLift:has({...all,jade:false,brass:false,airlock:false},K.jade),
    armoryExit:has({...all,crumble:false},ex,K.jade),jadeSeals:!has({...all,jade:false},bell),brassKey:has({...all,brass:false},K.brass),treasury:has(all,CLIFFKEEP16.treasury),brassSeals:!has({...all,brass:false},CLIFFKEEP16.treasury),
    lightRoute:has({...all,slam:false},bell),wallRoute:has({...all,light:false},bell),gateSeals:!has({...all,gate:false},ex),progression:has(all,ex)};
  // the meadow and the wards: the moat shuts the keep off until the bridge is down, every ward room and meadow clearing is reachable, each sealed pack really is sealed and its trigger really reachable
  const full=cliffKeepReach(all),ambushes=q.ambushes.filter(a=>a.kind==='burst'),inRect=(t,c)=>c.x>=t.x&&c.x<t.x+t.w&&c.y>=t.y&&c.y<t.y+t.h;
  r.moatSeals=!has({...all,bridge:false},K.iron);
  r.cutOff=q.regions.filter(g=>{if(!CLIFF_SIDE_ROOM.test(g[0]))return false;const [x,y,w,h]=g[2];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(full.has(k(xx,yy)))return false;return true}).map(g=>g[0]);r.roomsReachable=!r.cutOff.length;
  r.packsSealed=ambushes.every(a=>a.state!=='idle'||a.pocket.every(c=>!full.has(k(c.x,c.y))));
  r.triggersReachable=ambushes.every(a=>{for(let y=a.trigger.y;y<a.trigger.y+a.trigger.h;y++)for(let x=a.trigger.x;x<a.trigger.x+a.trigger.w;x++)if(full.has(k(x,y)))return true;return false});
  r.ok=Object.values(r).every(v=>v!==false);return r;
}
// 흑성채's gate stands in the inner palace's west apse, between its two statues
function cliffCitadelSite(){return cliffKeepActive()?{x:6,y:17,room:null}:null}
// the floor lays down its own people and things: the authored encounters and loot, then the floor's ordinary ground items, one to a room, round the rooms
function spawnCliffKeep(spawnNear,items=[]){const q=state.floor16;if(!q)return;
  for(const e of q.encounters){const mon=spawnNear(e.name,e.x,e.y,e.r);if(!mon)continue;mon.spawnProvenance57=mon.spawnProvenance57||'f16-authored';if(e.ambush){mon.f16Ambush=e.ambush;mon.dormant57=true}}
  for(const s of q.stash||[])PlacementService.placeItem({...s.item},{x:s.x,y:s.y},{requireReachable:false});q.stash=[];
  const R=()=>globalThis.__MANRU_RANDOM57__(),m=state.map,ground=new Set([TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR]),taken=new Set((state.items||[]).map(i=>k(i.x,i.y)));
  const rooms=q.regions.map(([,z,[x,y,w,h]])=>{const out=[];for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(q.plan.zone[yy]?.[xx]===z&&ground.has(m[yy][xx])&&!runtimeTerrainOccupants57(xx,yy).length)out.push({x:xx,y:yy});return out}).filter(r=>r.length);
  let i=Math.floor(R()*rooms.length);for(const it of items){for(let tries=0;tries<rooms.length;tries++){const room=rooms[i++%rooms.length].filter(c=>!taken.has(k(c.x,c.y)));if(!room.length)continue;const c=room[Math.floor(R()*room.length)];taken.add(k(c.x,c.y));it.x=c.x;it.y=c.y;PlacementService.placeItem(it,c,{requireReachable:false});break}}
}

globalThis.__MANRU_CLIFFKEEP16__=Object.freeze({build:buildCliffKeep,tick:tickCliffKeep,switch:cliffKeepSwitch,bump:cliffKeepBump,validate:validateCliffKeep,reach:cliffKeepReach,spawn:spawnCliffKeep,active:cliffKeepActive,citadelSite:cliffCitadelSite,plan:CLIFFKEEP16});
