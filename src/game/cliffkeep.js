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
  keys:{iron:{x:69,y:58},jade:{x:7,y:30},brass:{x:93,y:20}},guards:[[38,15],[48,15],[38,20],[48,20]],ambush:{x:64,y:55,w:11,h:6},treasury:{x:22,y:57},tier1:{x:30,y:49}});
const CLIFF_HEIGHT=Object.freeze({a:0,b:0,E:0,n:0,Q:0,B:0,p:0,H:0,m:0,q:0,c:1,o:1,O:1,Y:1,d:2,e:2,x:2,t:2,P:2,I:2,A:2,f:3,h:3,J:3,G:3,L:3,g:4,K:4});
const CLIFF_MAP=Object.freeze([
  '#####################################################################################################',
  '#####################################################################################################',
  '##WgggggWWWWWWWWWWWWWWggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWggggggggDgDggggWWW##',
  '##WgggggDDgggggggDgggDggggWWWWWWWWWWWgggggggggggggWWWWgggggggggggggggggWWWWWWWWWWggggggggWWWggggWWW##',
  '##WgggggWWgggggggWWWWWggggDgggggggggWgggggggggggggWWWWgggggggggggggggggWWWWWggggDggggggggWWWggggWWW##',
  '##WgggggWWgggggggWWWWWWWWWWWWWWWWWWgDgggggggggggggDggDggggWWWWgggggggggWWWWWDWWWWWWWWWWWWWWWggggWWW##',
  '##WgggggWWgggggggWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWggggWWWWgggggggggDDggggWWWWWWWWWWWWWWWggggWWW##',
  '##WgggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWgggggggggWWggggWWWWWWWWWWWWWWWggggWWW##',
  '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWgggggggggWWggggWWWWWWWWWWWWWWWWWWWWWW##',
  '##WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWgggggggggggggWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '###########RRRRRRRRRRRRRRRRR########RRRRRRKKKRRRRRR##################################################',
  '##WWWWWWWWWffffDfDffffffffffWWWWWWWWWfffffffffffffWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '##WWWWWWWWWffffWWWffffffffffWWWWWWWWWfffffffffffffWWWWWWWWfffffffffDfDfffffWWWWWWfffffDffDfffffWWWW##',
  '##WWWWWWWWWffffWWWffffffffffWWWWWWWWWWWWWWWDWWWWWWWWWWWWWWfffffffffWWWfffffWWWWWWfffffWWWWfffffWWWW##',
  '##WWWfffffDffffWWWffffffffffWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWfffffffffWWWfffffWfffWWfffffWWWWfffffWWWW##',
  '##WW#fffffWffffWWWffffffffffWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWfffffffffWWWfffffWfffWWWWWWWWWWWWDWWWWWWW##',
  '##WW#fffffWDWWDWWWWWWWWWWWDWWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWDWWWWWWWWWWWfffffWfffWWWWWWWWWWWWfWWWWWWW##',
  '##WW#fffffDfWWfWWWWWWWWWWWfWWWWWWWWWWhhhhhhhhhhhhhWWWWWWWWfWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWfWWWWWWW##',
  '##WW#fffffWfWWfWWWWWWWWWWWDWWWWWWfffJhhhhhhhhhhhhhJfffffWWDWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWDWWWWWWW##',
  '##WW#fffffWfWWfDffffDDfffffWWWWWWfWWWhhhhhhhhhhhhhWfWWWffffffffffffWWWffffffWWWWWWWWWWWWWWWffffWWWW##',
  '##WWWfffffffWWWWffffWWfffffWWWWWWDWWWhhhhhhhhhhhhhWfWWWffffffffffffWWWffffffDffDfffffffffffffffWWWW##',
  '##WWWWWWWWWWWWWWffffWWfffffDfDffffWWWhhhhhhhhhhhhhWfWWWffffffffffffWWWffffffWWWWfffffffffffffffWWWW##',
  '##WWWWWWWWWWWWWWDWWWWWWWWWWWWWffffWWWWWWWWWJWWWWWWWfWWWWWWWWWWWWWWWWWWffffffWWWWffffffffWWWWWWWWWWW##',
  '##WWWWWWWWWWWWfffWWWWWWWWWWWWWffffDfDfffffffffffffDfWWWWWWWWWWWWWWWWfffWWWWWWWWWffffffffWWWWWWWWWWW##',
  '##WWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWWWfffffffffffffWWWWWWWWWWWWWWWWWWffWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '##########RvvvLLvvvR#################RRRRGGGGGRRRRRRRRRRRRR#####RvvvLLvvvR###########################',
  '##########RvvvLLvvvR#################RRRRSSSSSRRRRRRRRRRRRR#####RvvvLLvvvR###########################',
  '##########RvvvLLvvvR#################RRRRSSSSSRRRRRRRRRRRRR#####RvvvLLvvvR###########################',
  '####WdddddWvvvLLvvvWWWWWWWWWWWWWWWWWWWWWWdddddWWWddddddddddWWWWWWvvvLLvvvWWWWWWWWWWWWWWWWWWWWWWWWW###',
  '####WdddddWvvvLLvvvWWWWWWWWWWWWWWWWWWWWeDdddddDdDddddddddddWWWWWWvvvLLvvvWWWWWWWWWWWWWWWWWWeeeeWWW###',
  '####WdddddWvvvLLvvvWWWWWWWWdddddWWWWWWWWWdddddWWWddddddddddWWWWWWvvvLLvvvWWWWWWWWWWWWWWWWWWeeeeWWW###',
  '####WdddddWWWWddWWWWWWWWWWWdddddWWWWWWWWWdddddWWWddddddddddWWWWWWW%WddW%WWWWWWddddddddddDdDeeeeWWW###',
  '####WdddddPddddddddDdWWWWWWdddddDeWWWWWWWdddddWWWDWWWWWWWWddddddDttttttttWWWWWddddddddddWWWeeeeWWW###',
  '####WdddddWddddddddWdWWWWWWWWWWWWeWWWWWWWdddddWWWeWWWWWWWWWWWWWWWttttttttDdeeDddddddddddWWWeeeeWWW###',
  '####WWWDWWWWWWDWWWWWdWWWWWWWWWWWWeWWWWWWWdddddWWWeWWWWWWWWWWWWWWWdeddeeddeeWWWddddddddddWWWDWWWWWW###',
  '####WxxxxxWeeeeeeeeWdWWWWdddWWWWWDWWWWWWWdddddWWWDWWWWWWWWWWWWWWWWWWeWWWWdWWWWWWWWWDWWWWWWWDWWWWWW###',
  '####WxxxxxWeeeeeeeeWdWWWWdddWWWWWdddddWWWdddddWWWddddddddWWWWdddWWWWDWWWWdWWWWWWWWWdWWWWWWWdddddWW###',
  '####WxxxxxWeeeeeeeeDeWWWWdddWWWWWdddddDdDdddddDdDddddddddWWWWdddWddddWWWWDWWWWWWWWWdWWWWWWWdddddWW###',
  '####WxxxxxDeeeeeeeeWdWWWWWWWWWWWWdddddWWWdddddWWWddddddddWWWWdddWddddWWWWddddWWWWWWDWWWWWWWdddddWW###',
  '####WxxxxxWeeeeeeeeWddddDddddddDddWWWWWWWdddddWWWddddddddWWWWWWWWddddWWWWddddWWWWWWdddddWWWWWWWWWW###',
  '####WxxxxxWeeeeeeeeWdWWWWddddddWWWWWWWWWWdddddWWWddddddddWWWWWWWWddddWWWWddddWWWWWWdddddWWWWWWWWWW###',
  '####WxxxxxWWWWWWWWWWdWWWWddddddWWWWWWWWWWdddddWWWDWWWWWWddddddddddddddddddddddddddddddddWWWWWWWWWW###',
  '####WddddddddddddddddWWWWWWWWWWWWWWWWWWWWedeedddddWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWedddWWWWWWWWWWWWWW###',
  '#######A##RRRRRRRRRRR##############RRRRRRIIIIIRRRRRR#####################RRRRRR#lll##################',
  '#######S##WWWWWccccccWWWWWWWWWWWWWWW%ooooooooooooo%WWWWWWWWWWWWWWWWWWWWWWWccccW#lll#W################',
  '#######S##WWWWWccccccDcccDcccccccDcOOoooooooooooooOOccccccccccWWWWWWWWWWcDccccW#lll#W################',
  '#######S##WWWWWccccccWWWWWcccccccWWWW%ooooooooooo%WWcWWWWWWWWccccccDcccccWccccW#lll#W################',
  '#######S##WWWWWccccccWWWWWcccccccWWWWW%ooooooooo%WWWcWWWWcccWccccccWWWWWcWccccW#lll#W################',
  '#######S##WWWWWcccWWWWWWWWcccccccWWWWWWWWWW%WWWWWWWWcWWWWcccWccccccWWWWWcWWWDWW#lll#W################',
  '#######S##WWWWcccccWWWWWWWcccccccDcccccccccccccccccccWWWWcccWccccccWWWWWccccccW#lll#W################',
  '#######S##WWWWcYYYcWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWccccccW#lll#W################',
  '#######S##R###RSSSRRRRR###RRRR######RRRRRRRRRRRRRRR#####################RRRRRRR#lll##################',
  '#######S##WWWWWaaabbbbbWWWaaaaWWWWWWaaaaaaaaaaaaaaaWWWWWWWWWWWWWWWWWWWWWbaaaaaW#lll##WWWWWWWWWWWWWW##',
  '#######S##WWWWWaWWWWWWbaaDaaaaWWWWWWaaaaaaaaaaaaaaaaWWWWWaaaaaaaaaaaaabbbaaaaaW#lll##WWWWWWWWWWWWWW##',
  '#######S##WWWWWaWWWWWWBWWWaaaaWWWWWWDWWWEEEEEEEWWWWaWWWWWaWWWWWWWWWWWQWWWWWWaaW#lll##WWWWWWWWWWWWWW##',
  '#######S##WWWWWaWWWWbbbbbWaaaaWWWWWaaaaWEEEEEEEWWWWDWWWWWDWWWWWWnaaaaaaaaanWaaW#lll##WWWWWWWWbbbbbW##',
  '####aaaaaaWWWWWaWWWWbbbbbWaaaaWWWWWaaaaWEEEEEEEWWWWbbbbbbbWWWWWWaaaaaaaaaaaWaaWaaaaaaaWWWWWWWbbbbbW##',
  '####aaaaaaWWWWWaWWWWbbbbbWaaaaWWWWWaaaaWEEEEEEEWWWWbbbbbbbWWWWWWaaaaaaaaaaaQaaWaaaaaaabWWWWWWbbbbbW##',
  '####aaaaaaDabaaaWWWWbbbbbWaaaaWWWWWWDWWWEEEEEEEWWWWbbbbbbbWWWWWWaaaaaaaaaaaWaaDaaaaaaDaWWWWWWbbbbbW##',
  '####aaaaaaWWbWWWWWWWbbbbbWDWDWWWWWWWDWWWEEEEEEEWWWWbbbbbbbWWWWWWaaaaaaaaaaaWaaWaaaaaabbWWWWWWDWWWWW##',
  '######aaaaWWbWWWWWWWbbbbbWaWbWWWWWbbbbbWEEEEEEEWWWWWWWWWWDWWWWWWnaaaaaaaaanWaaWaaaa##WbWWWWWWDWWWWW##',
  '######aaaaWWbWWWWWWWWWWWWWaWDWWWWWbbbbbWEEEEEEEWWWWWWWWWWDWWWWWWWWWWWWWWWWWWWWWaaaa##WDWWWaaaaaaaaW##',
  '###########WDWWWaaaaaaaaaaaWaaaaDDbbbbbWEEEEEEEWWWWWWbbbbbWWWWWWWWWWWWWWWWWWWaaabaaDaaaaDDaaaaaaaaW##',
  '###########WbbbbbWWWWWWWWWWWaaaaWWbbbbbWEEEEEEEWWWWWWbbbbbWWWWWWWWWWWWWWWWWWWDWWWWWWaaaaWWaaaaaaaaW##',
  '###########WbbbbbWWWWWWWWWWWaaaaWWbbbbbWEEEEEEEWWWWWWbbbbbWWWWWWWWWWWbbbbbbbbbWWWWWWaaaaWWaaaaaaaaW##',
  '###########WbbbbbWWWWWWWWWWWaaaaWWbbbbbWEEEEEEEWWWWWWbbbbbDaDaaaaaDbDbbbbbbbbbWWaaaWaaaaWWWWWWWWWWW##',
  '###########WbbbbbWWWWWWWWWWWaaaaWWbbbbbWEEEEEEEWWWWWWbbbbbWWWaaaaaWWWbbbbbbbbbWWaaaWaaaaWWWWWWWWWWW##',
  '###########WbbbbbWWWWWWWWWWWWWWWWWbbbbbWEEEEEEEWWWWWWbbbbbWWWaaaaaWWWbbbbbbbbbWWaaaWaaaaWWWWWWWWWWW##',
  '###########WWWWWWWWWWWWWWWWWWWWWWWWWWWWWEEEEEEEWWWWWWWWWWWWWWaaaaaWWWbbbbbbbbbWWWWWWWWWWWWWWWWWWWWW##',
  '###########WWWWWWWWWWWWWWWWWWWWWWWWWWWWWEEEEEEEWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
  '#####################################################################################################',
  '#####################################################################################################'
]);

function cliffRand(R){return(a,b)=>a+Math.floor(R()*(b-a+1))}
// 대승강장 landing, the lava moat with its drawbridge, and the garden where the player begins. The garden reads south-west to north-east:
// a tight hedge maze in the west (the start), an open meadow of ponds, hedge clumps and a ruined gazebo in the middle (the way to the bridge),
// and a block of walled garden rooms in the east, two of them sealed with a pack inside.
function cliffApproach(Z,R,regions,ambushes,furniture){
  const G=CLIFFKEEP16,[W]=G.size,ri=cliffRand(R),L=G.landing,M=G.moat,B=G.bridge,top=M.y1+1,bot=118,east=98;
  for(let y=L.y;y<L.y+L.h;y++){Z[y][L.x-1]='W';Z[y][L.x+L.w]='W';for(let x=L.x;x<L.x+L.w;x++)Z[y][x]='a'}
  for(let y=M.y0;y<=M.y1;y++)for(let x=1;x<W-1;x++)Z[y][x]=x>=B.x&&x<B.x+B.w?'q':'m';
  for(let y=top;y<=bot;y++)for(let x=1;x<=east;x++)Z[y][x]='H';
  const set=(x,y,z)=>{if(x>=1&&x<=east&&y>=top&&y<=bot)Z[y][x]=z},fill=(x,y,w,h,z)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)set(xx,yy,z)},
    clear=(x,y,w,h)=>{for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)if(Z[yy]?.[xx]!=='p')return false;return true};
  fill(B.x-3,top,B.w+6,1,'p');
  // west: a narrow hedge maze, one cell per lane, with two sealed three-by-three pockets cut out of it
  const MX=15,MY=17,lx=i=>1+2*i,ly=j=>top+2+2*j,seen=Array.from({length:MY},()=>Array(MX).fill(false)),pockets=[];
  for(let tries=0;tries<300&&pockets.length<2;tries++){const i=ri(3,MX-4),j=ri(2,MY-3);
    if(i<=4&&j>=MY-5)continue;if(pockets.some(q=>Math.abs(q.i-i)<6&&Math.abs(q.j-j)<5))continue;pockets.push({i,j})}
  for(const q of pockets)for(let a=0;a<2;a++)for(let b=0;b<2;b++)seen[q.j+b][q.i+a]=true;
  const open=(i,j)=>{set(lx(i),ly(j),'p')},join=(i,j,i2,j2)=>set(lx(i)+(i2-i),ly(j)+(j2-j),'p');
  const stack=[[1,MY-2]];seen[MY-2][1]=true;open(1,MY-2);
  while(stack.length){const [i,j]=stack[stack.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&a<MX&&b<MY&&!seen[b][a]);
    if(!nb.length){stack.pop();continue}const [a,b]=nb[Math.floor(R()*nb.length)];seen[b][a]=true;open(a,b);join(i,j,a,b);stack.push([a,b])}
  for(let j=0;j<MY;j++)for(let i=0;i<MX;i++){if(pockets.some(q=>i>=q.i&&i<=q.i+1&&j>=q.j&&j<=q.j+1))continue;
    if(i+1<MX&&R()<.12&&!pockets.some(q=>i+1>=q.i&&i+1<=q.i+1&&j>=q.j&&j<=q.j+1))join(i,j,i+1,j);if(j+1<MY&&R()<.12&&!pockets.some(q=>i>=q.i&&i<=q.i+1&&j+1>=q.j&&j+1<=q.j+1))join(i,j,i,j+1)}
  pockets.forEach((q,n)=>{const x=lx(q.i),y=ly(q.j),cells=[];fill(x,y,3,3,'p');for(let yy=y;yy<y+3;yy++)for(let xx=x;xx<x+3;xx++)cells.push({x:xx,y:yy});
    ambushes.push({id:`maze${n+1}`,kind:'burst',state:'idle',trigger:{x:x-2,y:y-2,w:7,h:1},burst:[{x:x+1,y:y-1}],openZone:'p',pocket:cells,msg:'생울타리가 갈라지며 숨어 있던 것들이 우르르 뛰쳐나온다!'})});
  for(const j of [3,8,13])if(!pockets.some(q=>j>=q.j&&j<=q.j+1&&q.i>=12))set(lx(MX-1)+1,ly(j),'p');
  // middle: an open meadow. Hedge clumps and two lava ponds break it up, trees stand where nothing is beside them, and a gazebo ruin marks its east end
  const mx0=31,mx1=64;fill(mx0,top+1,mx1-mx0+1,bot-top,'p');
  const keep=(x,y,w,h)=>!(x<mx0+2||x+w>mx1-1||y<top+3||y+h>bot-1||(x+w>B.x-3&&x<B.x+B.w+3&&y<top+9));
  const gazebo={x:53,y:99};fill(gazebo.x-1,gazebo.y-1,7,7,'p');
  const blob=(w,h,z,tries)=>{for(let t=0;t<tries;t++){const x=ri(mx0+2,mx1-w-1),y=ri(top+3,bot-h-1);if(!keep(x,y,w,h)||!clear(x-1,y-1,w+2,h+2))continue;
    if(x+w>gazebo.x-3&&x<gazebo.x+8&&y+h>gazebo.y-3&&y<gazebo.y+8)continue;
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(!((xx===x||xx===x+w-1)&&(yy===y||yy===y+h-1)&&w>2&&h>2))set(xx,yy,z);return true}return false};
  blob(5,4,'m',60);blob(4,3,'m',60);for(let n=0;n<9;n++)blob(ri(3,6),ri(1,2),'H',40);
  for(const [dx,dy] of [[0,0],[6,0],[0,4],[6,4]])furniture.push(['pillar',gazebo.x-1+dx,gazebo.y-1+dy]);furniture.push(['bench',gazebo.x+2,gazebo.y+1],['lantern',gazebo.x+2,gazebo.y+3]);
  for(let n=0,tries=0;n<14&&tries<400;tries++){const x=ri(mx0+2,mx1-1),y=ri(top+3,bot-1);if(!keep(x,y,1,1))continue;let alone=true;
    for(let dy=-1;dy<=1&&alone;dy++)for(let dx=-1;dx<=1;dx++)if(Z[y+dy][x+dx]!=='p'||furniture.some(f=>Math.abs(f[1]-(x+dx))<2&&Math.abs(f[2]-(y+dy))<2)){alone=false;break}
    if(x>=gazebo.x-3&&x<=gazebo.x+8&&y>=gazebo.y-3&&y<=gazebo.y+8)alone=false;if(alone){furniture.push(['tree',x,y]);n++}}
  // east: walled garden rooms, a spanning tree of doors; the two rooms left without a door are the sealed ones
  const gx=mx1+1,leaves=[],split=(x,y,w,h)=>{if((w>=16||h>=14)&&!(w<22&&h<18&&R()<.3)){if(w>=16&&(h<14||R()<.55)){const c=ri(7,w-7);split(x,y,c,h);split(x+c,y,w-c,h)}else{const c=ri(6,h-6);split(x,y,w,c);split(x,y+c,w,h-c)}}else leaves.push({x,y,w,h})};
  split(gx,top+1,east-gx+1,bot-top);
  for(const r of leaves)fill(r.x+1,r.y+1,r.w-1,r.h-1,'p');
  const touch=(a,b)=>{if(a.x+a.w===b.x){const y0=Math.max(a.y,b.y)+2,y1=Math.min(a.y+a.h,b.y+b.h)-1;if(y1>=y0)return{x:b.x,y0,y1,dir:'x'}}
    if(a.y+a.h===b.y){const x0=Math.max(a.x,b.x)+2,x1=Math.min(a.x+a.w,b.x+b.w)-1;if(x1>=x0)return{y:b.y,x0,x1,dir:'y'}}return null};
  const edges=[];for(const a of leaves)for(const b of leaves)if(a!==b){const t=touch(a,b);if(t)edges.push({a,b,t})}
  const sealedLeaves=leaves.filter(r=>r.x>gx+1&&r.w>=8&&r.h>=6).sort(()=>R()-.5).slice(0,2);
  const root=leaves.filter(r=>r.x===gx&&!sealedLeaves.includes(r)).sort((a,b)=>b.h-a.h)[0],inTree=new Set([root]),live=leaves.filter(r=>!sealedLeaves.includes(r));
  const doorAt=e=>{const t=e.t;if(t.dir==='x')set(t.x,ri(t.y0,t.y1),'p');else set(ri(t.x0,t.x1),t.y,'p')};
  while(live.some(r=>!inTree.has(r))){const cand=edges.filter(e=>live.includes(e.a)&&live.includes(e.b)&&inTree.has(e.a)!==inTree.has(e.b));if(!cand.length)break;const e=cand[Math.floor(R()*cand.length)];doorAt(e);inTree.add(e.a);inTree.add(e.b)}
  for(const e of edges)if(live.includes(e.a)&&live.includes(e.b)&&R()<.15)doorAt(e);
  set(gx,root.y+Math.min(root.h-1,3),'p');for(const r of live)if(r.x===gx&&r!==root&&R()<.5)set(gx,r.y+Math.min(r.h-1,3),'p');
  sealedLeaves.forEach((r,n)=>{const e=edges.find(q=>(q.a===r&&live.includes(q.b))||(q.b===r&&live.includes(q.a)));if(!e){fill(r.x+1,r.y+1,r.w-1,r.h-1,'H');return}
    const o=e.a===r?e.b:e.a,t=e.t,bx=t.dir==='x'?t.x:Math.floor((t.x0+t.x1)/2),by=t.dir==='x'?Math.floor((t.y0+t.y1)/2):t.y,cells=[];
    for(let yy=r.y+1;yy<r.y+r.h;yy++)for(let xx=r.x+1;xx<r.x+r.w;xx++)cells.push({x:xx,y:yy});
    ambushes.push({id:`garden${n+1}`,kind:'burst',state:'idle',trigger:{x:o.x+1,y:o.y+1,w:o.w-1,h:o.h-1},burst:[{x:bx,y:by}],openZone:'p',pocket:cells,msg:'정원 담이 터지며 숨어 있던 것들이 우르르 뛰쳐나온다!'})});
  let gn=0;for(const r of live){if(r.w<5||r.h<5)continue;gn++;regions.push([`초원 정원 ${gn}`,'p',[r.x+1,r.y+1,r.w-1,r.h-1]]);
    for(const [dx,dy] of [[r.w-1,1],[r.w-1,r.h-1]])if(R()<.7)furniture.push([['bonsai','lantern','tree'][ri(0,2)],r.x+dx,r.y+dy])}
  regions.unshift(['외곽 초원','p',[1,top,east,bot-top+1]]);
  [[mx0+1,top+2,12,12],[gazebo.x-6,gazebo.y-6,15,15],[mx0+1,bot-12,15,12]].forEach(([x,y,w,h],n)=>regions.push([`초원 공터 ${n+1}`,'p',[x,y,w,h]]));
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
const CLIFF_FURNITURE=Object.freeze([['screen',42,3],['screen',44,3],['brazier',38,4],['brazier',48,4],['pillar',38,7],['pillar',48,7],['pillar',38,9],['pillar',48,9],['lamp',40,9],['lamp',46,9],['lamp',37,11],['lamp',49,11],['pillar',39,11],['pillar',47,11],['pillar',39,24],['pillar',47,24],['bonsai',37,24],['bonsai',49,24],['brazier',37,14],['brazier',49,14],['brazier',37,21],['brazier',49,21],['statue',5,16],['statue',5,18],['lamp',8,15],['lamp',8,19],['rack',5,28],['rack',7,28],['rack',9,28],['armor',5,31],['crate',9,30],['jar',12,33],['jar',17,33],['bed',12,36],['bed',12,40],['bed',16,40],['jar',18,35],['lamp',11,35],['pillar',41,31],['pillar',45,31],['pillar',41,35],['pillar',45,35],['pillar',41,39],['pillar',45,39],['crate',77,47],['rack',74,47],['lantern',77,49],['pillar',75,52],['crate',20,60],['crate',24,60],['jar',20,55],['jar',24,55],['pillar',67,57],['pillar',71,57],['lantern',4,59],['crate',9,61],['crate',79,61],['lantern',84,57],['table',3,4],['pillar',7,6],['screen',5,2],['pillar',3,6],['pillar',15,3],['table',12,3],['brazier',16,6],['screen',12,6],['pillar',24,2],['rack',23,4],['brazier',57,6],['pillar',62,7],['table',67,3],['table',64,3],['table',76,8],['rack',73,8],['screen',74,6],['brazier',86,4],['table',86,2],['brazier',82,4],['pillar',93,7],['table',92,4],['statue',12,11],['pillar',18,15],['statue',19,21],['pillar',18,19],['pillar',23,21],['statue',24,19],['screen',31,21],['table',32,23],['table',30,23],['bonsai',58,13],['pillar',60,19],['lamp',74,13],['statue',73,16],['screen',74,22],['table',72,22],['bonsai',74,19],['bonsai',70,21],['table',82,12],['table',84,14],['lamp',82,14],['lamp',85,20],['screen',83,20],['pillar',81,23],['pillar',94,14],['pillar',93,12],['lamp',91,12],['statue',94,19],['bonsai',92,21],['table',94,21],['rack',30,30],['table',29,32],['brazier',27,32],['rack',27,30],['rack',53,31],['brazier',86,31],['bench',81,34],['rack',84,31],['brazier',81,31],['table',91,29],['rack',29,41],['bench',35,38],['crate',36,36],['table',33,37],['bench',54,36],['brazier',56,37],['brazier',53,40],['bench',68,38],['brazier',66,37],['jar',76,39],['jar',73,39],['jar',87,40],['table',95,36],['bench',91,38],['jar',95,38],['brazier',20,47],['table',15,46],['crate',15,44],['table',30,49],['rack',28,45],['brazier',61,47],['brazier',66,49],['jar',63,46],['table',61,49],['table',16,66],['table',12,67],['bed',27,52],['lantern',29,56],['crate',26,57],['crate',26,55],['bed',30,62],['rack',28,64],['bed',30,66],['crate',28,66],['bed',38,55],['rack',38,57],['lantern',35,56],['bed',38,62],['jar',38,60],['jar',38,64],['crate',52,59],['jar',55,56],['table',57,58],['bed',53,56],['bed',97,57],['bed',93,56],['jar',55,67],['lantern',57,63],['crate',55,62],['crate',64,68],['jar',73,68],['table',76,68],['jar',72,64],['jar',75,64],['crate',87,67],['lantern',85,67],['bed',84,64],['crate',95,64],['jar',96,61]]);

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
  ["외곽 망루방 4","g",[54,3,4,4]],
  ["외곽 망루방 5","g",[62,3,9,6]],
  ["외곽 망루방 6","g",[73,6,4,3]],
  ["외곽 망루방 7","g",[81,2,8,3]],
  ["외곽 망루방 8","g",[92,2,4,6]],
  ["내궁 곁채 1","f",[11,11,4,5]],
  ["내궁 곁채 2","f",[18,11,10,5]],
  ["내궁 곁채 3","f",[16,19,4,3]],
  ["내궁 곁채 4","f",[22,19,5,3]],
  ["내궁 곁채 5","f",[30,21,4,3]],
  ["내궁 곁채 6","f",[58,12,9,4]],
  ["내궁 곁채 7","f",[55,19,12,3]],
  ["내궁 곁채 8","f",[70,12,5,5]],
  ["내궁 곁채 9","f",[70,19,6,4]],
  ["내궁 곁채 10","f",[81,12,5,3]],
  ["내궁 곁채 11","f",[80,20,8,4]],
  ["내궁 곁채 12","f",[90,12,5,3]],
  ["내궁 곁채 13","f",[91,19,4,3]],
  ["회랑 곁채 1","d",[27,30,5,3]],
  ["회랑 곁채 2","d",[49,28,10,4]],
  ["회랑 곁채 3","d",[78,31,10,4]],
  ["회랑 곁채 4","e",[91,29,4,5]],
  ["회랑 곁채 5","d",[25,39,6,3]],
  ["회랑 곁채 6","d",[33,36,5,3]],
  ["회랑 곁채 7","d",[49,36,8,5]],
  ["회랑 곁채 8","d",[65,37,4,4]],
  ["회랑 곁채 9","d",[73,38,4,3]],
  ["회랑 곁채 10","d",[83,39,5,3]],
  ["회랑 곁채 11","d",[91,36,5,3]],
  ["문루 곁방 1","c",[15,44,6,4]],
  ["문루 곁방 2","c",[26,45,7,5]],
  ["문루 곁방 3","c",[61,46,6,4]],
  ["대문간 곁채 1","b",[12,63,5,5]],
  ["대문간 곁채 2","a",[26,52,4,7]],
  ["대문간 곁채 3","a",[28,62,4,5]],
  ["대문간 곁채 4","a",[35,55,4,3]],
  ["대문간 곁채 5","b",[34,60,5,8]],
  ["대문간 곁채 6","b",[51,56,7,4]],
  ["대문간 곁채 7","b",[93,55,5,4]],
  ["대문간 곁채 8","b",[53,62,5,6]],
  ["대문간 곁채 9","a",[61,65,5,4]],
  ["대문간 곁채 10","b",[69,64,9,5]],
  ["대문간 곁채 11","a",[84,62,4,6]],
  ["대문간 곁채 12","a",[90,61,8,4]]]);
// sealed closets inside the keep: stepping into the trigger area makes the wall give way
const CLIFF_SIDE_ROOM=/^(초원 공터|초원 정원|외곽 망루방|내궁 곁채|회랑 곁채|문루 곁방|대문간 곁채)/;
const CLIFF_AMBUSHES=Object.freeze([
  {"id":"keep1","kind":"burst","state":"idle","trigger":{"x":70,"y":12,"w":5,"h":5},"burst":[{"x":75,"y":15}],"openZone":"f","pocket":[{"x":76,"y":14},{"x":77,"y":14},{"x":78,"y":14},{"x":76,"y":15},{"x":77,"y":15},{"x":78,"y":15},{"x":76,"y":16},{"x":77,"y":16},{"x":78,"y":16}],"msg":"내궁 곁채의 벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!"},
  {"id":"keep2","kind":"burst","state":"idle","trigger":{"x":65,"y":37,"w":4,"h":4},"burst":[{"x":64,"y":37}],"openZone":"d","pocket":[{"x":61,"y":36},{"x":62,"y":36},{"x":63,"y":36},{"x":61,"y":37},{"x":62,"y":37},{"x":63,"y":37},{"x":61,"y":38},{"x":62,"y":38},{"x":63,"y":38}],"msg":"회랑 곁채의 벽이 무너지며 숨어 있던 것들이 우르르 뛰쳐나온다!"},
  {"id":"keep3","kind":"burst","state":"idle","trigger":{"x":25,"y":39,"w":6,"h":3},"burst":[{"x":26,"y":38}],"openZone":"d","pocket":[{"x":25,"y":35},{"x":26,"y":35},{"x":27,"y":35},{"x":25,"y":36},{"x":26,"y":36},{"x":27,"y":36},{"x":25,"y":37},{"x":26,"y":37},{"x":27,"y":37}],"msg":"벽이 터지며 잠복해 있던 무리가 덮쳐 온다!"},
  {"id":"keep4","kind":"burst","state":"idle","trigger":{"x":84,"y":62,"w":4,"h":6},"burst":[{"x":83,"y":66}],"openZone":"a","pocket":[{"x":80,"y":65},{"x":81,"y":65},{"x":82,"y":65},{"x":80,"y":66},{"x":81,"y":66},{"x":82,"y":66},{"x":80,"y":67},{"x":81,"y":67},{"x":82,"y":67}],"msg":"대문간 곁채의 벽이 무너지며 숨어 있던 것들이 쏟아져 나온다!"},
  {"id":"keep5","kind":"burst","state":"idle","trigger":{"x":61,"y":46,"w":6,"h":4},"burst":[{"x":60,"y":48}],"openZone":"c","pocket":[{"x":57,"y":47},{"x":58,"y":47},{"x":59,"y":47},{"x":57,"y":48},{"x":58,"y":48},{"x":59,"y":48},{"x":57,"y":49},{"x":58,"y":49},{"x":59,"y":49}],"msg":"문루 곁방의 벽이 터지며 매복이 뛰쳐나온다!"}]);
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
  place('외곽 초원',8,{...G.start,r:14});for(const [name] of regions.filter(r=>CLIFF_SIDE_ROOM.test(r[0])))place(name,/^초원 공터/.test(name)?2:ri(0,1));
  // sealed packs: the hedge pockets and the ward closets hold one kind of beast each, asleep until the wall gives way
  for(const a of plan.ambushes){const kind=pick(names),cells=a.pocket.slice().sort(()=>R()-.5).slice(0,Math.min(a.pocket.length,ri(3,5)));for(const c of cells)encounters.push({name:kind,x:c.x,y:c.y,r:0,ambush:a.id})}
  // the key-rack guard post: four sentries stand still in the alcoves until the key leaves its rack
  const A=G.ambush,guard=pick(names);for(const [x,y] of [[A.x,A.y],[A.x+A.w-1,A.y],[A.x,A.y+A.h-1],[A.x+A.w-1,A.y+A.h-1]])encounters.push({name:guard,x,y,r:0,ambush:'rack'});
  // the floor's ground cap is fourteen, so the authored loot is the few rewards for a detour: the treasury, the armoury, the store room, the shrine
  const loot=[['보고','gear+'],['보고','gear+'],['보고','potion'],['무기고','gear'],['내궁 곁채','gear+'],['회랑 곁채','gear'],['회랑 곁채','potion'],['문루 곁방','gear'],['대문간 곁채','potion'],['초원 공터 1','gear'],['초원 공터 3','potion'],['초원 정원','gear'],['외곽 망루방','gear']];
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
