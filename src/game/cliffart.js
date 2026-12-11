// 16층 · 벼랑 산성 전용 그림. cliffkeep.js의 계획(구역·높이·건물)만 읽어서 그린다. 범용 타일은 쓰지 않는다.
// - 공허: 해질녘 구름 바다(8px 블록, 경계는 체커 디더), 그 위로 땅 가장자리 아래에 벼랑 단면(가로 결 지층)이 높이만큼 매달려 구름 속으로 흐려진다.
// - 땅: 칸마다 세계 좌표 노이즈로 한 번 그려 캐시한다(타일 반복이 보이지 않게). 바위·흙마당과 박석·풀·성벽 위 길·옹성 전돌·장대 판석·내궁 대리석.
// - 성가퀴와 내궁 담: 이웃한 담 칸으로 팔을 뻗어 그려 곡선 성벽이 끊기지 않고 이어진다. 기와 지붕돌이 그 위를 따라간다.
// - 울타리: 걸을 수 있는 칸이 공허와 닿은 변을 따라서만 그린다(야영지·승강장은 밧줄 말뚝, 성 안은 목책, 내궁은 대리석 난간).
// - 빛판: 켜지면 천장 조명처럼 빛나는 판, 꺼지면 테두리만 보이고 다음 턴에 켜질 판은 미리 깜빡인다.
// - 큰 벽: 닫혀 있을 때 열리기까지 남은 턴을 금못 눈금으로 보여 준다.
// - 몸체 패스: 막사·창고·초소·정전 지붕과 정면, 종각·장대 누각 지붕. 플레이어와 보이는 몬스터 곁에서는 비쳐 보인다(cityNear를 그대로 쓴다).
// - 허가도면: 반듯한 사각 성의 청사진 선이 실제 성 위에 겹쳐, 도면 밖으로 삐져나간 벼랑 성을 보여 준다.
const CLIFF_CACHE=new Map();
function cliffOn(){return state?.floor===16&&state.floor16?.version===2&&!!state.floor16.plan&&!state.branchContext105&&!state.artifactDungeon46&&!state.duel}
function cliffZone(x,y){return state.floor16.plan.zone[y]?.[x]??'v'}
function cliffCanvas(key,w,h,paint){let c=CLIFF_CACHE.get(key);if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingEnabled=false;paint(q);CLIFF_CACHE.set(key,c);return c}
function cliffHex(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function cliffFbm(x,y,s){return cliffNoise(x,y,s)*.6+cliffNoise(x*2.1,y*2.1,s+7)*.28+cliffNoise(x*4.3,y*4.3,s+13)*.12}
const CLIFF_BAYER=[0,.5,.75,.25];
// a per-pixel sprite: shade(wx,wy) returns [r,g,b]; drawn in 2px blocks so it reads as pixel art
function cliffPixels(key,x,y,shade){return cliffCanvas(key,32,32,q=>{const img=q.createImageData(32,32),d=img.data;
  for(let by=0;by<32;by+=2)for(let bx=0;bx<32;bx+=2){const c=shade(x*32+bx,y*32+by,bx,by);for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const i=((by+yy)*32+bx+xx)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}}
  q.putImageData(img,0,0)})}
function cliffRamp(tones,v,wx,wy){const n=tones.length,f=Math.max(0,Math.min(.999,v))*n,i=Math.floor(f),fr=f-i,b=CLIFF_BAYER[((wx>>1)&1)+((wy>>1)&1)*2];return cliffHex(tones[Math.min(n-1,fr>.7&&b<(fr-.7)/.3?i+1:i)])}

// ---------------- ground ----------------
const CLIFF_TONES=Object.freeze({
  rock:['#3f3a35','#4f4840','#5f574c','#706657','#837766'],crag:['#2a2623','#37312c','#463e36','#574c41','#6b5d4f'],
  earth:['#56473a','#625142','#6e5c48','#7a6650'],stone:['#857e72','#938b7e','#a1998b','#aea596'],grass:['#36402a','#414d2f','#4d5a35','#5a683c','#6a7845'],
  walk:['#7c766a','#878074','#928b7e','#9d9588'],brick:['#5e5955','#69645f','#736d67','#7e7770'],slab:['#9c9382','#a69d8b','#b0a694','#bab09d'],
  marble:['#d7d1c3','#e0dbcf','#e8e4da','#f0ede5','#f7f5ef'],tower:['#4a4541','#55504a','#5f5953']
});
function cliffRock(x,y,crag){return cliffPixels(`rock|${crag?1:0}|${x}|${y}`,x,y,(wx,wy)=>{
  if(crag){// faceted crag: voronoi facets lit from the upper left
    const cx=Math.floor(wx/14),cy=Math.floor(wy/14);let b1=1e9,b2=1e9,id=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=(cx+i)*14+hash2(cx+i,cy+j,1631)*14,py=(cy+j)*14+hash2(cx+i,cy+j,1632)*14,d=Math.hypot(wx-px,wy-py);if(d<b1){b2=b1;b1=d;id=hash2(cx+i,cy+j,1633)}else if(d<b2)b2=d}
    const lit=.25+id*.55+cliffNoise(wx/9,wy/9,1634)*.2;return b2-b1<1.6?cliffHex('#1d1a18'):cliffRamp(CLIFF_TONES.crag,lit,wx,wy)}
  const v=cliffFbm(wx/46,wy/46,1641),vein=Math.abs(cliffNoise(wx/31,wy/19,1642)-.5)<.012,lichen=cliffNoise(wx/19,wy/19,1643)*.7+cliffNoise(wx/5,wy/5,1644)*.3;
  if(vein)return cliffHex('#3a342e');if(lichen>.8)return cliffHex(lichen>.84?'#7a7848':'#66664a');return cliffRamp(CLIFF_TONES.rock,v,wx,wy)})}
// courtyard: packed earth with patches of irregular flagstones
function cliffYard(x,y){return cliffPixels(`yard|${x}|${y}`,x,y,(wx,wy)=>{
  const pave=cliffNoise(wx/90,wy/90,1651);if(pave>.47){const S=18,cx=Math.floor(wx/S),cy=Math.floor(wy/S);let b1=1e9,b2=1e9,id=0,px0=0,py0=0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=(cx+i)*S+3+hash2(cx+i,cy+j,1652)*(S-6),py=(cy+j)*S+3+hash2(cx+i,cy+j,1653)*(S-6),d=Math.hypot(wx-px,wy-py);if(d<b1){b2=b1;b1=d;id=hash2(cx+i,cy+j,1654);px0=px;py0=py}else if(d<b2)b2=d}
    if(b2-b1>2.2&&id>.12){const edge=b2-b1<4.2,lit=(wx-px0)+(wy-py0)<-4;return cliffHex(edge?(lit?'#b8b1a2':'#6d675d'):CLIFF_TONES.stone[Math.floor(id*4)])}}
  const v=cliffFbm(wx/30,wy/30,1655);if(hash2(wx>>1,wy>>1,1656)>.985)return cliffHex('#9a8a70');return cliffRamp(CLIFF_TONES.earth,v,wx,wy)})}
function cliffGrass(x,y){return cliffPixels(`grass|${x}|${y}`,x,y,(wx,wy)=>{const v=cliffFbm(wx/34,wy/34,1661),blade=hash2(wx>>1,(wy>>1)-((wx>>1)%3),1662);
  if(blade>.93)return cliffHex(v>.5?'#8a9a54':'#76874a');if(hash2(wx>>2,wy>>2,1663)>.992)return cliffHex('#d9c27a');return cliffRamp(CLIFF_TONES.grass,v,wx,wy)})}
// coursed stone: rectangular blocks in staggered courses, joints dark, top edges lit
function cliffCoursed(kind,x,y,tones,bw,bh,joint){return cliffPixels(`${kind}|${x}|${y}`,x,y,(wx,wy)=>{const row=Math.floor(wy/bh),off=(row%2)*bw/2,col=Math.floor((wx+off)/bw),lx=(wx+off)-col*bw,ly=wy-row*bh;
  if(lx<2||ly<2)return cliffHex(joint);const h=hash2(col,row,kind.length*31),t=tones[Math.floor(h*tones.length)];if(ly<4)return cliffHex(tones[Math.min(tones.length-1,Math.floor(h*tones.length)+1)]);
  if(ly>=bh-2)return cliffHex(tones[0]);return hash2(wx>>1,wy>>1,1671)>.97?cliffHex(tones[0]):cliffHex(t)})}
function cliffMarble(x,y){return cliffPixels(`marble|${x}|${y}`,x,y,(wx,wy)=>{const S=64,lx=wx%S,ly=wy%S,band=(Math.floor(wx/S)%8===0&&lx<1)||(Math.floor(wy/S)%6===0&&ly<1);
  if(lx<1||ly<1)return cliffHex('#c4cdc5');const vein=Math.abs(cliffNoise(wx/23,wy/37,1681)-.5)<.018;if(vein)return cliffHex('#c2c8c0');
  return cliffRamp(CLIFF_TONES.marble,.35+cliffFbm(wx/70,wy/70,1682)*.65,wx,wy)})}

// ---------------- sky and cliff faces ----------------
const CLIFF_SKY=['#141228','#1a1731','#221d3b','#2c2444','#382b4c'],CLIFF_CLOUD=['#3a2d4c','#4f3b5b','#6a4c66','#8c6170','#b37f7f','#d6a38f'];
const CLIFF_BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
// the whole cloud sea is painted once at 8 pixels per cell (4px blocks on screen), so neighbouring cells never show seams
function cliffSkyCanvas(){const P=state.floor16.plan;return cliffCanvas(`sky|${P.W}|${P.H}`,P.W*8,P.H*8,q=>{const W=P.W*8,H=P.H*8,img=q.createImageData(W,H),D=img.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const th=CLIFF_BAYER4[(x&3)+(y&3)*4],depth=y/H;
    const sv=depth*4.2+cliffNoise(x/140,y/140,1691)*.9,si=Math.max(0,Math.min(4,Math.floor(sv+(sv%1>th?1:0)-.5)));
    const n=cliffFbm(x/90,y/38,1692)+depth*.2-.04,cv=(n-.46)*13;let c=CLIFF_SKY[si];if(cv>0){const ci=Math.min(5,Math.floor(cv)+(cv%1>th?1:0));c=ci>0?CLIFF_CLOUD[ci-1]:c}
    if(depth<.35&&hash2(x,y,1693)>.9985)c='#efe2c8';const rgb=cliffHex(c),i=(y*W+x)*4;D[i]=rgb[0];D[i+1]=rgb[1];D[i+2]=rgb[2];D[i+3]=255}
  q.putImageData(img,0,0)})}
function drawCliffSky(px,py,x,y,now){X.imageSmoothingEnabled=false;X.drawImage(cliffSkyCanvas(),x*8,y*8,8,8,px,py,32,32)}
const CLIFF_FACE_DEPTH=Object.freeze({r:3,c:4,w:6,t:6,y:6,g:6,o:5,i:5,k:7,e:7,s:7,n:7,W:7,G:7,H:6,q:2});
function cliffVoidish(z){return z==='v'||z==='b'||z==='L'||z==='l'}
function cliffFaceSprite(x,d,hh,mat){return cliffCanvas(`face|${x&15}|${d}|${hh}|${mat}`,32,32,q=>{const img=q.createImageData(32,32),D=img.data;
  for(let py=0;py<32;py+=2)for(let px=0;px<32;px+=2){const wx=(x&15)*32+px,wy=(d-1)*32+py,t=wy/(hh*32);let c;
    if(mat==='m'&&d<=2){const row=Math.floor(wy/10),col=Math.floor((wx+(row%2)*9)/18),lx=(wx+(row%2)*9)%18,ly=wy%10;c=lx<2||ly<2?'#3b342c':['#8c8271','#968b79','#a09482'][Math.floor(hash2(col,row,1701)*3)]}
    else if(mat==='p'&&d<=2){c=d===1&&py<6?'#e8e2d4':'#cfc8b8';if(py>26&&d===1)c='#b9b1a0'}
    else{const s=cliffNoise(wx/60,wy/5+cliffNoise(wx/40,0,1702)*1.5,1703),crack=Math.abs(cliffNoise(wx/9,wy/50,1704)-.5)<.03;
      const tones=['#2a2421','#3a322c','#4b4138','#5d5145','#6e6152'];c=crack?'#1c1816':tones[Math.max(0,Math.min(4,Math.floor(s*5-t*2.2+.6)))]}
    const rgb=cliffHex(c),fade=Math.max(0,1-t*1.05);for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const i=((py+yy)*32+px+xx)*4;D[i]=rgb[0];D[i+1]=rgb[1];D[i+2]=rgb[2];D[i+3]=Math.round(255*Math.min(1,fade*1.15))}}
  q.putImageData(img,0,0);if(d===1){q.fillStyle='rgba(255,214,170,.35)';q.fillRect(0,0,32,2)}})}
function drawCliffFace(px,py,x,y){
  for(let d=1;d<=7;d++){const z=cliffZone(x,y-d);if(cliffVoidish(z)&&!(z==='b'&&state.map[y-d]?.[x]===TT.DRAWBRIDGE_DOWN))continue;
    if(z==='p'||z==='b'){if(d===1){X.fillStyle='#3b2a1a';X.fillRect(px+5,py,3,14);X.fillRect(px+24,py,3,14);X.strokeStyle='#4d3722';X.lineWidth=2;X.beginPath();X.moveTo(px+6,py+12);X.lineTo(px+16,py+1);X.lineTo(px+26,py+12);X.stroke();X.lineWidth=1}return}
    const hh=CLIFF_FACE_DEPTH[z]||4;if(d>hh)return;const mat='wWGH'.includes(z)?(z==='W'||z==='G'?'p':'m'):'r';
    X.drawImage(cliffFaceSprite(x,d,hh,mat),px,py);
    if(cliffVoidish(cliffZone(x-1,y-d))){X.fillStyle='rgba(255,220,180,.12)';X.fillRect(px,py,2,32)}if(cliffVoidish(cliffZone(x+1,y-d))){X.fillStyle='rgba(10,6,14,.45)';X.fillRect(px+29,py,3,32)}
    return}
}

// ---------------- walls drawn as connected arms ----------------
function cliffArms(q,x,y,set,width,color){q.strokeStyle=color;q.lineWidth=width;q.lineCap='square';let any=false;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){if(!set.includes(cliffZone(x+dx,y+dy)))continue;if(dx&&dy&&(set.includes(cliffZone(x+dx,y))||set.includes(cliffZone(x,y+dy))))continue;any=true;q.beginPath();q.moveTo(16,16);q.lineTo(16+dx*32,16+dy*32);q.stroke()}
  q.fillStyle=color;q.fillRect(16-width/2,16-width/2,width,width);return any}
function cliffParapet(x,y,palace){const mask=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([dx,dy])=>cliffZone(x+dx,y+dy)).join('');
  return cliffCanvas(`parapet|${palace?1:0}|${mask}|${(x+y)&1}`,32,32,q=>{const set=palace?'WG':'w';
    q.lineCap='butt';
    if(palace){cliffArms(q,x,y,set,32,'#bcb5a6');cliffArms(q,x,y,set,28,'#f1ede4');cliffArms(q,x,y,set,18,'#33302e');q.setLineDash([3,2]);cliffArms(q,x,y,set,14,'#4c4744');q.setLineDash([]);cliffArms(q,x,y,set,3,'#cfc7b6');return}
    cliffArms(q,x,y,set,32,'#5d5446');cliffArms(q,x,y,set,28,'#b5a88f');cliffArms(q,x,y,set,18,'#2f2b28');q.setLineDash([3,2]);cliffArms(q,x,y,set,14,'#49423c');q.setLineDash([]);cliffArms(q,x,y,set,3,'#8f8678')})}

// ---------------- fences on the edges that face the drop ----------------
const CLIFF_FENCE=Object.freeze({r:'rope',y:'stake',g:'stake',n:'rail',o:null,k:null});
function drawCliffFence(px,py,x,y){
  const kind=CLIFF_FENCE[cliffZone(x,y)];if(!kind)return;const open=(dx,dy)=>cliffZone(x+dx,y+dy)==='v';
  const S=open(0,1),N=open(0,-1),E=open(1,0),Wd=open(-1,0);if(!S&&!N&&!E&&!Wd)return;
  const post=(cx,cy,tall)=>{if(kind==='rail'){X.fillStyle='#a9a294';X.fillRect(cx-3,cy-tall-1,6,tall+3);X.fillStyle='#f4f1ea';X.fillRect(cx-3,cy-tall-1,6,3);X.fillStyle='#2f5650';X.fillRect(cx-2,cy-tall-3,4,2)}
    else if(kind==='stake'){X.fillStyle='#4a3420';X.fillRect(cx-2,cy-tall,4,tall+2);X.fillStyle='#8a6a44';X.fillRect(cx-2,cy-tall-2,4,2);X.fillStyle='#6d5032';X.fillRect(cx-1,cy-tall,1,tall)}
    else{X.fillStyle='#4a3622';X.fillRect(cx-2,cy-tall,3,tall+2);X.fillStyle='#9b7a50';X.fillRect(cx-2,cy-tall-1,3,1)}};
  const rail=(x0,y0,x1,y1,lift)=>{if(kind==='rail'){X.fillStyle='#bdb6a8';X.fillRect(Math.min(x0,x1)-1,Math.min(y0,y1)-lift-1,Math.abs(x1-x0)+3,Math.abs(y1-y0)+3);X.fillStyle='#f0ece3';X.fillRect(Math.min(x0,x1)-1,Math.min(y0,y1)-lift-1,Math.abs(x1-x0)+3,1)}
    else if(kind==='stake'){for(let i=0;i<=8;i++){const cx=x0+(x1-x0)*i/8,cy=y0+(y1-y0)*i/8;X.fillStyle=i%2?'#5a4029':'#4a3420';X.fillRect(cx-1,cy-lift-1,3,lift+2);X.fillStyle='#8a6a44';X.fillRect(cx-1,cy-lift-2,3,1)}}
    else{X.strokeStyle='#c9b08a';X.lineWidth=1;for(const o of [0,4]){X.beginPath();X.moveTo(x0,y0-lift+o);X.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-lift+o+3,x1,y1-lift+o);X.stroke()}}};
  const l=px+3,r=px+29,t=py+5,b=py+29,tallS=kind==='rail'?9:10,tallN=4;
  if(N){rail(l,t,r,t,tallN);post(l,t,tallN);post(r,t,tallN)}
  if(Wd){rail(l,t,l,b,6);post(l,t,6);post(l,b,6)}if(E){rail(r,t,r,b,6);post(r,t,6);post(r,b,6)}
  if(S){rail(l,b,r,b,tallS);post(l,b,tallS);post(r,b,tallS);if(kind!=='rope')post(px+16,b,tallS)}
}

// ---------------- moving parts ----------------
function drawCliffPlanks(px,py,x,y){const run=('prb'.includes(cliffZone(x-1,y))||'prb'.includes(cliffZone(x+1,y)))&&!('prb'.includes(cliffZone(x,y-1))&&'prb'.includes(cliffZone(x,y+1)));
  const tones=['#6e4f2f','#7b5a35','#86643c','#93703f'];X.fillStyle='#24170d';X.fillRect(px,py,32,32);
  for(let i=0;i<6;i++){const h=hash2(run?x*6+i:y*6+i,run?y:x,1711);X.fillStyle=tones[Math.floor(h*4)];if(run)X.fillRect(px+i*5+1+(i>3?1:0),py+2,4,28);else X.fillRect(px+2,py+i*5+1+(i>3?1:0),28,4);
    X.fillStyle='rgba(255,230,180,.15)';if(run)X.fillRect(px+i*5+1,py+2,1,28);else X.fillRect(px+2,py+i*5+1,28,1);X.fillStyle='#2b1d10';if(run){X.fillRect(px+i*5+2,py+5,1,1);X.fillRect(px+i*5+2,py+26,1,1)}else{X.fillRect(px+5,py+i*5+2,1,1);X.fillRect(px+26,py+i*5+2,1,1)}}
  X.fillStyle='#3c2a18';if(run){X.fillRect(px,py+3,32,2);X.fillRect(px,py+27,32,2)}else{X.fillRect(px+3,py,2,32);X.fillRect(px+27,py,2,32)}
  const open=(dx,dy)=>cliffZone(x+dx,y+dy)==='v';X.strokeStyle='#cdb68c';X.lineWidth=1;
  for(const [dx,dy,x0,y0,x1,y1] of [[0,-1,px,py+3,px+32,py+3],[0,1,px,py+29,px+32,py+29],[-1,0,px+3,py,px+3,py+32],[1,0,px+29,py,px+29,py+32]])if(open(dx,dy)){X.beginPath();X.moveTo(x0,y0-(dy?6:0));X.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-(dy?3:0),x1,y1-(dy?6:0));X.stroke();X.fillStyle='#4a3420';X.fillRect(x0-1,y0-8,3,9)}
}
function drawCliffLightPanel(px,py,x,y,lit,now){const q=state.floor16,c=q.light.cells.find(c=>c.x===x&&c.y===y);
  if(lit){const g=X.createRadialGradient(px+16,py+16,2,px+16,py+16,22);g.addColorStop(0,'#fffbe9');g.addColorStop(.6,'#ffe7a8');g.addColorStop(1,'#f0b860');X.fillStyle=g;X.fillRect(px+1,py+1,30,30);
    X.fillStyle='rgba(120,84,40,.35)';for(let i=7;i<32;i+=8){X.fillRect(px+i,py+2,1,28);X.fillRect(px+2,py+i,28,1)}X.strokeStyle='#5a4a3a';X.lineWidth=2;X.strokeRect(px+1,py+1,30,30);X.lineWidth=1;
    X.fillStyle=`rgba(255,240,190,${(.12+.06*Math.sin(now/180+y)).toFixed(3)})`;X.fillRect(px-4,py-4,40,40);return}
  // dark: only the frame hangs in the air; the panel that lights next round blinks
  let next=false;if(c){const n=Math.max(...q.light.cells.map(c=>c.j))+1,cyc=n+4,ph=(q.round+1)%(cyc*2),pos=ph<cyc?ph:cyc*2-1-ph,jj=n-1-c.j;next=jj<=pos&&jj>pos-4}
  X.strokeStyle=next?`rgba(255,226,150,${(.5+.4*Math.sin(now/90)).toFixed(2)})`:'rgba(190,170,140,.45)';X.lineWidth=2;X.strokeRect(px+2,py+2,28,28);X.lineWidth=1;X.fillStyle='rgba(190,170,140,.35)';for(const [ox,oy] of [[2,2],[28,2],[2,28],[28,28]])X.fillRect(px+ox-1,py+oy-1,3,3)}
function drawCliffSlam(px,py,x,y,closed){const q=state.floor16,s=q.slam;
  if(!closed){X.drawImage(cliffMarble(x,y),px,py);X.fillStyle='#2a241c';X.fillRect(px,py+13,32,6);X.fillStyle='#8a7a5a';X.fillRect(px,py+13,32,1);return}
  X.fillStyle='#24170f';X.fillRect(px,py,32,32);X.fillStyle='#5b3b22';X.fillRect(px+1,py+2,30,28);X.fillStyle='#6b482a';for(let i=0;i<4;i++)X.fillRect(px+2+i*8,py+3,6,26);
  X.fillStyle='#2b2b2e';X.fillRect(px,py+6,32,3);X.fillRect(px,py+22,32,3);X.fillStyle='#d8b45a';for(const ox of [4,12,20,28])for(const oy of [7,23])X.fillRect(px+ox-1,py+oy,2,2);
  const left=s.period-(q.round%s.period),i=s.cells.findIndex(c=>c.x===x&&c.y===y);if(i>=0&&i<left){X.fillStyle='#ffd77a';X.fillRect(px+14,py+13,4,4)}else{X.fillStyle='#3a2a18';X.fillRect(px+14,py+13,4,4)}}
function drawCliffLift(px,py,x,y){const r=(state.rafts||[]).find(r=>r.f16Lift&&x>=r.x&&x<r.x+3&&y>=r.y&&y<r.y+3);if(!r)return false;const dx=x-r.x,dy=y-r.y;
  X.fillStyle='#1d1b19';X.fillRect(px,py,32,32);X.fillStyle='#6b5233';X.fillRect(px+1,py+1,30,30);for(let i=0;i<4;i++){X.fillStyle=i%2?'#76603c':'#614a2e';X.fillRect(px+1,py+1+i*8,30,7)}
  X.fillStyle='#2f2d2a';if(dy===0)X.fillRect(px,py,32,4);if(dy===2)X.fillRect(px,py+28,32,4);if(dx===0)X.fillRect(px,py,4,32);if(dx===2)X.fillRect(px+28,py,4,32);
  X.fillStyle='#8f877a';for(const [ox,oy] of [[2,2],[28,2],[2,28],[28,28]])if((ox<16?dx===0:dx===2)&&(oy<16?dy===0:dy===2)){X.fillRect(px+ox-1,py+oy-1,3,3);X.fillStyle='#5a5348';X.fillRect(px+ox,py+oy-40,1,40);X.fillStyle='#8f877a'}
  if(dx===1&&dy===1){X.strokeStyle='#c8a860';X.lineWidth=2;X.beginPath();X.arc(px+16,py+16,6,0,Math.PI*2);X.stroke();X.lineWidth=1}return true}
function drawCliffShaft(px,py,x,y){X.fillStyle='#120f0e';X.fillRect(px,py,32,32);const L=state.floor16.plan.lift,dx=x-L.x;
  X.fillStyle='#2c2622';if(dx===0)X.fillRect(px,py,6,32);if(dx===2)X.fillRect(px+26,py,6,32);X.fillStyle='#6d6255';if(dx===0)X.fillRect(px+4,py,2,32);if(dx===2)X.fillRect(px+26,py,2,32);
  if(dx===1)for(let i=0;i<4;i++){X.fillStyle=i%2?'#5a5046':'#3b352d';X.fillRect(px+14,py+i*8,4,5)}X.fillStyle='rgba(255,170,90,.05)';X.fillRect(px,py,32,32)}

// ---------------- the permit drawing that does not fit ----------------
const CLIFF_PERMIT=Object.freeze({x0:12,y0:5,x1:84,y1:41,cuts:[{x:36},{x:60},{y:23}],marks:[{x:22,y:34,t:'37'},{x:47,y:31,t:'31'},{x:9,y:44,t:'도면 밖'},{x:80,y:47,t:'?'}]});
function drawCliffPermit(px,py,x,y,now){const P=CLIFF_PERMIT,a=.16+.05*Math.sin(now/900);X.fillStyle=`rgba(120,220,255,${a.toFixed(3)})`;
  const on=(v,lo,hi,w)=>v>=lo&&v<=hi;const dash=(i)=>i%2===0;
  if((y===P.y0||y===P.y1)&&on(x,P.x0,P.x1)){for(let i=0;i<4;i++)if(dash(i+x))X.fillRect(px+i*8,py+(y===P.y0?4:28),6,1)}
  if((x===P.x0||x===P.x1)&&on(y,P.y0,P.y1)){for(let i=0;i<4;i++)if(dash(i+y))X.fillRect(px+(x===P.x0?4:28),py+i*8,1,6)}
  for(const c of P.cuts){if(c.x===x&&on(y,P.y0,P.y1))for(let i=0;i<4;i+=2)X.fillRect(px+16,py+i*8,1,4);if(c.y===y&&on(x,P.x0,P.x1))for(let i=0;i<4;i+=2)X.fillRect(px+i*8,py+16,4,1)}
  const m=P.marks.find(m=>m.x===x&&m.y===y);if(m){X.font='bold 10px sans-serif';X.fillStyle='rgba(240,236,220,.7)';X.fillText(m.t,px+3,py+20)}}

// ---------------- the tile pass ----------------
function drawCliffTile(base,t,px,py,x,y,time,props){
  const z=cliffZone(x,y),now=FX.frameNow||performance.now(),tile=state.map[y][x];
  if(z==='v'||z==='b'||z==='L'){drawCliffSky(px,py,x,y,now);drawCliffFace(px,py,x,y);
    if(z==='b'&&tile===TT.DRAWBRIDGE_DOWN)drawCliffPlanks(px,py,x,y);if(z==='L')drawCliffLightPanel(px,py,x,y,tile===TT.MOON_STONE,now);drawCliffPermit(px,py,x,y,now);return true}
  if(z==='l'){if(tile===TT.RAFT){drawCliffShaft(px,py,x,y);drawCliffLift(px,py,x,y)}else drawCliffShaft(px,py,x,y);return true}
  if(z==='p'){drawCliffSky(px,py,x,y,now);drawCliffFace(px,py,x,y);drawCliffPlanks(px,py,x,y)}
  else if(z==='c')X.drawImage(cliffRock(x,y,true),px,py);
  else if(z==='r')X.drawImage(cliffRock(x,y,false),px,py);
  else if(z==='y'||z==='H')X.drawImage(cliffYard(x,y),px,py);
  else if(z==='g')X.drawImage(cliffGrass(x,y),px,py);
  else if(z==='t')X.drawImage(cliffCoursed('walk',x,y,CLIFF_TONES.walk,16,10,'#4a453d'),px,py);
  else if(z==='w'){X.drawImage(cliffCoursed('walk',x,y,CLIFF_TONES.walk,16,10,'#4a453d'),px,py);X.drawImage(cliffParapet(x,y,false),px,py)}
  else if(z==='o')X.drawImage(cliffCoursed('brick',x,y,CLIFF_TONES.brick,12,6,'#37332f'),px,py);
  else if(z==='i')X.drawImage(cliffCoursed('tower',x,y,CLIFF_TONES.tower,10,6,'#2a2724'),px,py);
  else if(z==='k'||z==='e')X.drawImage(cliffCoursed('slab',x,y,CLIFF_TONES.slab,32,32,'#6a6152'),px,py);
  else if(z==='s'){X.fillStyle='#6f6656';X.fillRect(px,py,32,32);for(let i=0;i<5;i++){X.fillStyle=i%2?'#b3a994':'#a69c88';X.fillRect(px,py+i*6+1,32,5);X.fillStyle='#54493c';X.fillRect(px,py+i*6+5,32,1)}}
  else if(z==='n')X.drawImage(cliffMarble(x,y),px,py);
  else if(z==='W'){X.drawImage(cliffMarble(x,y),px,py);X.drawImage(cliffParapet(x,y,true),px,py)}
  else if(z==='G')drawCliffSlam(px,py,x,y,tile===TT.WALL);
  else if(z==='q'){drawCliffSky(px,py,x,y,now);X.drawImage(cliffCoursed('cause',x,y,CLIFF_TONES.slab,32,16,'#5a5244'),px+4,py,24,32);X.fillStyle='#8d8474';X.fillRect(px+2,py,3,32);X.fillRect(px+27,py,3,32);X.fillStyle='#e0d8c6';X.fillRect(px+2,py,1,32);X.fillRect(px+27,py,1,32)}
  if(z==='e'){X.fillStyle='#d9d2c2';X.fillRect(px+4,py+8,24,6);X.fillStyle='#f1ece1';X.fillRect(px+4,py+8,24,2);X.fillStyle='#9a917f';for(const ox of [5,15,25])X.fillRect(px+ox,py+14,3,10)}
  if(z==='y'||z==='g'||z==='r'){const n=cliffZone(x,y-1);if(cliffVoidish(n)){X.fillStyle='rgba(255,220,170,.18)';X.fillRect(px,py,32,2)}}
  drawCliffFence(px,py,x,y);
  if(tile===TT.LOCKED_GATE){X.fillStyle='#1d1a17';X.fillRect(px+1,py+1,30,30);X.fillStyle='#6d6455';X.fillRect(px+2,py+2,28,28);X.fillStyle='#857b6a';for(let i=0;i<3;i++)X.fillRect(px+3,py+3+i*9,26,8);X.fillStyle='#3a342c';for(let i=0;i<3;i++)X.fillRect(px+3,py+10+i*9,26,1);X.fillStyle='#c0914c';X.fillRect(px+14,py+13,4,5)}
  else if(![TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.GRASS,TT.WALL,TT.DRAWBRIDGE_DOWN,TT.VOID].includes(base)){if(!drawSpecialTerrain(base,px,py,x,y,time))drawInteractiveTerrain(base,px,py,x,y,time)}
  if(t!==base&&t!==TT.FLOOR&&t!==TT.WALL)props.push({t,px,py,x,y});
  drawCliffPermit(px,py,x,y,now);
  return true;
}

// ---------------- the body pass: roofs ----------------
function cliffRoofSprite(b){const w=b.w*32+16,hh=(b.h+b.rise)*32+10;return cliffCanvas(`roof|${b.id}|${b.roof}`,w,hh,q=>{
  const roofH=b.h*32+6,faceTop=roofH-4,faceH=hh-faceTop;
  const R={tile:['#262c35','#323a45','#3f4856','#cfc8b8'],thatch:['#6e5428','#8f6f36','#b08a4a','#d8b878'],palace:['#2e5a52','#3f7468','#5d978a','#e2c066'],tent:['#8a7d66','#a89a7e','#c7b998','#efe4c8']}[b.roof]||[];
  // the front face: pillars, plaster, lattice, a stone step; the palace hall gets dancheong under its eaves
  q.fillStyle='#4a4136';q.fillRect(8,hh-8,w-16,8);q.fillStyle='#d2c6a8';q.fillRect(10,faceTop,w-20,faceH-8);
  const bays=Math.max(2,Math.round(b.w/2));for(let i=0;i<=bays;i++){const x=10+Math.round(i*(w-24)/bays);q.fillStyle=b.roof==='palace'?'#8e2f22':'#5a3424';q.fillRect(x,faceTop,4,faceH-8)}
  for(let i=0;i<bays;i++){const x0=10+Math.round(i*(w-24)/bays)+7,x1=10+Math.round((i+1)*(w-24)/bays)-3;if(b.roof==='tent')continue;q.fillStyle='#6b4a30';q.fillRect(x0,faceTop+8,x1-x0,faceH-22);q.fillStyle='#e8dcc0';for(let yy=faceTop+10;yy<hh-16;yy+=4)for(let xx=x0+2;xx<x1-1;xx+=4)q.fillRect(xx,yy,2,2)}
  if(b.roof==='palace'){q.fillStyle='#3e7a64';q.fillRect(8,faceTop,w-16,5);q.fillStyle='#a63a2c';q.fillRect(8,faceTop+5,w-16,2);q.fillStyle='#f0e6c8';for(let x=12;x<w-12;x+=6)q.fillRect(x,faceTop+1,2,2)}
  // the roof: eaves sweep up at the corners, tile rows run down the slope, a ridge with mortar caps
  q.save();q.beginPath();q.moveTo(0,roofH-14);q.quadraticCurveTo(w/2,roofH+2,w,roofH-14);q.lineTo(w-14,10);q.lineTo(14,10);q.closePath();q.clip();
  q.fillStyle=R[1];q.fillRect(0,0,w,roofH+4);
  if(b.roof==='thatch'||b.roof==='tent'){for(let yy=8;yy<roofH;yy+=5){q.fillStyle=yy%10?R[2]:R[0];q.fillRect(0,yy,w,2)}for(let x=6;x<w;x+=9){q.fillStyle=R[0];q.fillRect(x,0,1,roofH)}}
  else{for(let x=2;x<w;x+=6){q.fillStyle=R[2];q.fillRect(x,0,3,roofH);q.fillStyle=R[0];q.fillRect(x+3,0,1,roofH)}const g=q.createLinearGradient(0,0,0,roofH);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.25)');q.fillStyle=g;q.fillRect(0,0,w,roofH)}
  q.restore();
  q.strokeStyle=R[0];q.lineWidth=3;q.beginPath();q.moveTo(0,roofH-14);q.quadraticCurveTo(w/2,roofH+2,w,roofH-14);q.stroke();
  if(b.roof!=='thatch'&&b.roof!=='tent'){q.fillStyle='#4a5260';for(let x=4;x<w-4;x+=6){const t=x/w,yy=(1-t)*(1-t)*(roofH-14)+2*(1-t)*t*(roofH+2)+t*t*(roofH-14);q.fillRect(x,yy-2,4,4)}}
  q.fillStyle=R[0];q.fillRect(10,4,w-20,8);q.fillStyle=R[3];q.fillRect(12,5,w-24,3);
  if(b.roof!=='thatch'&&b.roof!=='tent'){q.fillStyle=R[0];q.fillRect(6,0,8,10);q.fillRect(w-14,0,8,10);q.fillStyle=R[3];q.fillRect(7,1,3,3);q.fillRect(w-10,1,3,3)}
})}
const CLIFF_BODIES=new WeakMap();
function cliffBodies(){const q=state.floor16;if(CLIFF_BODIES.has(q))return CLIFF_BODIES.get(q);const G=CLIFFKEEP16,b=[...G.buildings.map(b=>({...b}))];
  b.push({id:'tentA',x:10,y:53,w:3,h:2,rise:1,roof:'tent'},{id:'tentB',x:18,y:59,w:3,h:2,rise:1,roof:'tent'},{id:'belfry',x:G.belfry.x-1,y:G.belfry.y-1,w:3,h:3,rise:2,roof:'palace',open:true},{id:'keep',x:G.keep.x-3,y:G.keep.y-2,w:7,h:5,rise:2,roof:'tile',open:true});
  CLIFF_BODIES.set(q,b);return b}
const CLIFF_FADE=new Map();
function drawCliffBodies(b,now){
  if(!cliffOn())return;const dt=Math.min(100,now-(CLIFF_FADE.get('t')??now));CLIFF_FADE.set('t',now);const p=state.player;
  for(const bd of cliffBodies()){
    if(bd.x+bd.w<b.x0-1||bd.x>b.x1+1||bd.y+bd.h<b.y0-1||bd.y-bd.rise>b.y1+1)continue;
    let seen=false,lit=false;for(let y=bd.y;y<bd.y+bd.h&&!lit;y++)for(let x=bd.x;x<bd.x+bd.w;x++){const kk=k(x,y);if(state.seen.has(kk))seen=true;if(state.visible.has(kk)){lit=true;break}}
    if(!seen)continue;const under=bd.open&&p.x>=bd.x&&p.x<bd.x+bd.w&&p.y>=bd.y&&p.y<bd.y+bd.h;let a=CLIFF_FADE.get(bd.id);const target=under?.15:1;a=a==null?target:a+(target-a)*Math.min(1,dt/120);CLIFF_FADE.set(bd.id,a);
    const sprite=cliffRoofSprite(bd),ox=bd.x*32-8,oy=(bd.y-bd.rise)*32-10;X.save();
    const sh=bd.open?bd.h:bd.h+bd.rise;for(let cy=0;cy<Math.ceil(sprite.height/32);cy++)for(let cx=0;cx<Math.ceil(sprite.width/32);cx++){const wx=Math.floor((ox+cx*32+16)/32),wy=Math.floor((oy+cy*32+16)/32);X.globalAlpha=(lit?1:.6)*a*cityNear(wx,wy);if(X.globalAlpha<=.02)continue;
      const sw=Math.min(32,sprite.width-cx*32),shh=Math.min(32,sprite.height-cy*32);X.drawImage(sprite,cx*32,cy*32,sw,shh,ox+cx*32,oy+cy*32,sw,shh)}
    X.restore();
  }
  // the inner palace stands in daylight above the cloud sea
  X.save();X.globalCompositeOperation='lighter';for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){const z=cliffZone(x,y);if((z==='n'||z==='W'||z==='G')&&state.visible.has(k(x,y))){X.fillStyle='rgba(255,236,190,.07)';X.fillRect(x*32,y*32,32,32)}}X.restore();
}
