// 16층 · 속 빈 성채 전용 그림. cliffkeep.js의 계획(구역·높이)만 읽어서 그린다. 범용 타일은 쓰지 않는다.
// - 공동: 성채 한가운데가 몇 층 아래까지 뚫린 실내 공동. 아래층 바닥 조각·들보·사슬·등불이 어둠 속에 내려다보인다(층 전체를 한 장으로 미리 그린다).
// - 바닥: 구역마다 재질이 다르다. 하층 기단(거친 판석)·비계(널)·회랑(다듬은 돌)·전돌·마루(우물마루)·문루 벽돌·장대 판석·내궁 대리석.
//   칸마다 세계 좌표 노이즈로 한 번 그려 캐시하므로 타일 반복이 보이지 않는다.
// - 고도: 공동 쪽으로 드러난 단면은 그 위 바닥의 재질과 구조를 끝까지 따른다(마루는 귀틀·동바리 목구조, 전돌 바닥은 벽돌 쌓기,
//   내궁은 대리석 판벽, 기단은 거친 석축, 비계는 기둥과 가새). 걸을 수 있는 바닥끼리 높이가 다르면 낮은 칸 위에 높은 쪽 재질의 단을 그린다.
// - 벽: 벽 칸은 윗면을, 그 아래 바닥 칸에는 벽의 정면(내성벽은 회벽과 기둥, 석축은 돌쌓기, 내궁 벽은 흰 회벽과 붉은 기둥)을 그린다.
// - 난간: 바닥이 공동과 닿은 변을 따라서만, 바닥 재질에 맞춰(기단은 돌기둥과 쇠사슬, 전돌·마루는 나무 난간, 내궁은 대리석 난간).
// - 빛판·큰 벽·승강판·허가도면은 각자 상태를 그린다.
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

// ---------------- floors ----------------
const CLIFF_TONES=Object.freeze({
  rough:['#46413b','#504a43','#5a534b','#655d54','#70675d'],brick:['#57534e','#615c56','#6b665f','#757068'],
  maru:['#5c3f25','#674829','#72502e','#7d5a34','#886339'],walk:['#7c766a','#878074','#928b7e','#9d9588'],court:['#5e5955','#69645f','#736d67','#7e7770'],
  slab:['#9c9382','#a69d8b','#b0a694','#bab09d'],marble:['#d7d1c3','#e0dbcf','#e8e4da','#f0ede5','#f7f5ef'],tower:['#4a4541','#55504a','#5f5953'],core:['#35302c','#3c3631','#433c36','#4a423b']
});
function cliffVoronoi(wx,wy,S,seed){const cx=Math.floor(wx/S),cy=Math.floor(wy/S);let b1=1e9,b2=1e9,id=0,px0=0,py0=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=(cx+i)*S+S*.15+hash2(cx+i,cy+j,seed)*S*.7,py=(cy+j)*S+S*.15+hash2(cx+i,cy+j,seed+1)*S*.7,d=Math.hypot(wx-px,wy-py);if(d<b1){b2=b1;b1=d;id=hash2(cx+i,cy+j,seed+2);px0=px;py0=py}else if(d<b2)b2=d}
  return{gap:b2-b1,id,dx:wx-px0,dy:wy-py0}}
// lower plinth: big rough-cut flagstones, chisel marks, worn edges
function cliffRough(x,y){return cliffPixels(`rough|${x}|${y}`,x,y,(wx,wy)=>{const v=cliffVoronoi(wx,wy,26,1641);
  if(v.gap<2.2)return cliffHex('#25211d');if(v.gap<3.6&&v.dx+v.dy<0)return cliffHex('#7a7166');
  const chisel=((wx+wy*2)%7===0)&&cliffNoise(wx/11,wy/11,1645)>.62;if(chisel)return cliffHex('#3c3731');
  return cliffRamp(CLIFF_TONES.rough,v.id*.6+cliffFbm(wx/40,wy/40,1646)*.4,wx,wy)})}
// jeondol hall floor: square fired-clay tiles, a worn lighter lane where feet went, a few cracked tiles
function cliffJeondol(x,y){return cliffPixels(`jeondol|${x}|${y}`,x,y,(wx,wy)=>{const S=16,tx=Math.floor(wx/S),ty=Math.floor(wy/S),lx=wx-tx*S,ly=wy-ty*S;
  if(lx<2||ly<2)return cliffHex('#2c2926');const h=hash2(tx,ty,1651),wear=cliffNoise(wx/120,wy/120,1652);
  if(h>.93&&Math.abs(lx-ly)<1.5)return cliffHex('#3a3632');if(lx<4&&ly<4)return cliffHex(CLIFF_TONES.brick[3]);
  return cliffRamp(CLIFF_TONES.brick,h*.55+wear*.45+(ly>12?-.08:0),wx,wy)})}
// umul-maru: long frame beams every two cells, short boards laid across between them, grain and varnish
function cliffMaru(x,y){return cliffPixels(`maru|${x}|${y}`,x,y,(wx,wy)=>{const beam=wx%64;
  if(beam<6)return cliffHex(beam<2?'#2e1f12':beam<4?'#5a3d22':'#4a321c');const row=Math.floor(wy/6),ly=wy%6,seg=Math.floor((wx-6)/58)+row*13,h=hash2(seg,row,1661);
  if(ly<1)return cliffHex('#2a1b0f');const grain=cliffNoise(wx/14,wy/2.5+h*9,1662);
  if(ly===2&&h>.3)return cliffHex('#9a6f42');return cliffRamp(CLIFF_TONES.maru,h*.5+grain*.5,wx,wy)})}
function cliffCoursed(kind,x,y,tones,bw,bh,joint){return cliffPixels(`${kind}|${x}|${y}`,x,y,(wx,wy)=>{const row=Math.floor(wy/bh),off=(row%2)*bw/2,col=Math.floor((wx+off)/bw),lx=(wx+off)-col*bw,ly=wy-row*bh;
  if(lx<2||ly<2)return cliffHex(joint);const h=hash2(col,row,kind.length*31),t=tones[Math.floor(h*tones.length)];if(ly<4)return cliffHex(tones[Math.min(tones.length-1,Math.floor(h*tones.length)+1)]);
  if(ly>=bh-2)return cliffHex(tones[0]);return hash2(wx>>1,wy>>1,1671)>.97?cliffHex(tones[0]):cliffHex(t)})}
function cliffMarble(x,y){return cliffPixels(`marble|${x}|${y}`,x,y,(wx,wy)=>{const S=64,lx=wx%S,ly=wy%S;
  {const cx=lx<32?lx:64-lx,cy=ly<32?ly:64-ly;if(cx+cy<7)return cliffHex(cx+cy<4?'#5d8f83':'#8fb8ac')}
  if(lx<1||ly<1)return cliffHex('#c4cdc5');const vein=Math.abs(cliffNoise(wx/23,wy/37,1681)-.5)<.018;if(vein)return cliffHex('#c2c8c0');
  return cliffRamp(CLIFF_TONES.marble,.35+cliffFbm(wx/70,wy/70,1682)*.65,wx,wy)})}

// ---------------- the hollow: lower storeys seen through the open middle of the keep ----------------
function cliffDepthCanvas(){const P=state.floor16.plan,S=16,W=P.W*S,H=P.H*S;return cliffCanvas(`hollow|${P.W}|${P.H}`,W,H,q=>{
  q.fillStyle='#090706';q.fillRect(0,0,W,H);const R=(i,s)=>hash2(i,s,1691);
  // two storeys below: fragments of floor, darker the deeper they are
  for(const [layer,count,tone,plank] of [[0,70,['#140f0b','#17110c','#120e0b'],6],[1,46,['#1f1710','#241a12','#1c1611'],4]])for(let i=0;i<count;i++){
    const w=40+R(i,layer*10+1)*150,h=24+R(i,layer*10+2)*90,x=R(i,layer*10+3)*W-w/2,y=R(i,layer*10+4)*H-h/2;q.fillStyle=tone[i%3];q.fillRect(x,y,w,h);
    q.fillStyle='rgba(0,0,0,.35)';for(let yy=y+plank;yy<y+h;yy+=plank)q.fillRect(x,yy,w,1);q.fillStyle=layer?'rgba(255,214,160,.06)':'rgba(255,214,160,.035)';q.fillRect(x,y,w,1);q.fillStyle='rgba(0,0,0,.5)';q.fillRect(x,y+h-2,w,2)}
  // beams spanning the hollow, with bolts
  for(let i=0;i<16;i++){const hor=i%2===0,len=(hor?W:H)*(.25+R(i,21)*.5),a=R(i,22)*(hor?W:H),b=R(i,23)*(hor?H:W),th=5+Math.floor(R(i,24)*4);
    const x=hor?a-len/2:b,y=hor?b:a-len/2,w=hor?len:th,h=hor?th:len;q.fillStyle='#2b1e13';q.fillRect(x,y,w,h);q.fillStyle='#46321f';hor?q.fillRect(x,y,w,1):q.fillRect(x,y,1,h);
    q.fillStyle='rgba(0,0,0,.55)';hor?q.fillRect(x,y+h,w,3):q.fillRect(x+w,y,3,h);q.fillStyle='#6b5a44';for(let t=10;t<len;t+=34)hor?q.fillRect(x+t,y+2,2,2):q.fillRect(x+2,y+t,2,2)}
  // chains hanging down out of sight
  q.fillStyle='#2f2b27';for(let i=0;i<26;i++){const x=Math.floor(R(i,31)*W),y0=R(i,32)*H*.7,len=40+R(i,33)*180;for(let y=y0;y<y0+len;y+=5)q.fillRect(x,y,2,3)}
  // lamps far below
  for(let i=0;i<34;i++){const x=R(i,41)*W,y=R(i,42)*H,r=10+R(i,43)*16,g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,176,90,.28)');g.addColorStop(1,'rgba(255,176,90,0)');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2);q.fillStyle='#ffcf8a';q.fillRect(x-1,y-1,2,2)}
  // dust in the dark
  q.fillStyle='rgba(255,236,210,.05)';for(let i=0;i<900;i++)q.fillRect(Math.floor(R(i,51)*W),Math.floor(R(i,52)*H),1,1);
})}
function drawCliffHollow(px,py,x,y){X.imageSmoothingEnabled=false;X.drawImage(cliffDepthCanvas(),x*16,y*16,16,16,px,py,32,32)}

// ---------------- faces: each floor's own construction, all the way down ----------------
const CLIFF_MAT=Object.freeze({r:'rough',t:'stone',w:'plaster',c:'stone',y:'brick',g:'timber',o:'brick',i:'brick',k:'slab',e:'slab',s:'slab',n:'marble',W:'marble',G:'marble',q:'slab'});
const CLIFF_FACE_DEPTH=Object.freeze({r:3,c:5,w:5,t:5,y:5,g:5,o:4,i:4,k:6,e:6,s:6,n:6,W:6,G:6,q:2});
function cliffVoidish(z){return z==='v'||z==='b'||z==='L'||z==='l'}
function cliffFacePixel(mat,wx,wy,d,hh){
  if(mat==='rough'){const v=cliffVoronoi(wx*1.2,wy*2,30,1701);return v.gap<2?'#1d1a17':['#3d3832','#46403a','#4f4841','#58514a'][Math.floor(v.id*4)]}
  if(mat==='stone'||mat==='slab'){const bh=mat==='slab'?16:10,bw=mat==='slab'?32:18,row=Math.floor(wy/bh),lx=(wx+(row%2)*bw/2)%bw,ly=wy%bh;if(lx<2||ly<2)return '#2c2721';
    const tones=mat==='slab'?['#7d7565','#877e6d','#918775']:['#6a6357','#746c5f','#7e7568'];return ly<4?tones[2]:tones[Math.floor(hash2(Math.floor((wx+(row%2)*bw/2)/bw),row,1702)*3)]}
  if(mat==='brick'){const row=Math.floor(wy/6),lx=(wx+(row%2)*6)%12,ly=wy%6;return lx<2||ly<2?'#2a2724':['#4f4a45','#58534d','#615b55'][Math.floor(hash2(Math.floor((wx+(row%2)*6)/12),row,1703)*3)]}
  if(mat==='marble'){const ly=wy%32,lx=wx%32;if(wy<3)return '#d9d3c6';if(wy<6)return '#3a3530';if(ly<2)return '#9c8240';if(lx<2)return '#6f6a60';return ['#8f897d','#99938a','#a39d92'][Math.floor(cliffNoise(wx/30,wy/30,1704)*3)]}
  if(mat==='plaster'){const lx=wx%32,ly=wy%32;if(lx<4)return lx<1?'#2a1a10':'#5a3a24';if(ly<3)return '#4a301c';return cliffNoise(wx/9,wy/9,1705)>.7?'#b3a68b':'#c2b597'}
  if(mat==='timber'){// frame: the floor's edge beam with joist ends on top, posts every cell, a brace, a lower girt; gaps show the hollow
    const lx=wx%32,ly=wy%32;if(d===1&&ly<6)return ly<1?'#a07848':(lx%8<3?'#3a2614':'#6b4a2a');if(lx<5)return lx<1?'#2a1a0e':'#5c3f24';if(ly>=26&&ly<30)return ly<27?'#7a5634':'#4f3520';
    if(Math.abs((lx-5)-(ly)*27/26)<2&&d%2===1||Math.abs((31-lx)-(ly)*27/26)<2&&d%2===0)return '#4a321d';return null}
  return '#333'}
function cliffFaceSprite(x,d,hh,mat){return cliffCanvas(`face|${x&15}|${d}|${hh}|${mat}`,32,32,q=>{const img=q.createImageData(32,32),D=img.data;
  for(let py=0;py<32;py+=2)for(let px=0;px<32;px+=2){const wx=(x&15)*32+px,wy=(d-1)*32+py,t=wy/(hh*32),c=cliffFacePixel(mat,wx,wy,d,hh);if(!c)continue;
    const rgb=cliffHex(c),dark=1-t*.55,fade=Math.max(0,Math.min(1,(1-t)*1.6));for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const i=((py+yy)*32+px+xx)*4;D[i]=rgb[0]*dark;D[i+1]=rgb[1]*dark;D[i+2]=rgb[2]*dark;D[i+3]=Math.round(255*fade)}}
  q.putImageData(img,0,0);if(d===1&&mat!=='timber'){q.fillStyle='rgba(255,226,180,.28)';q.fillRect(0,0,32,2)}})}
function drawCliffFace(px,py,x,y){
  for(let d=1;d<=6;d++){const z=cliffZone(x,y-d);if(cliffVoidish(z)&&!(z==='b'&&state.map[y-d]?.[x]===TT.DRAWBRIDGE_DOWN))continue;
    if(z==='p'||z==='b'){// scaffold: posts and cross-braces dropping into the dark
      if(d<=3){const a=1-(d-1)*.3;X.globalAlpha=a;X.fillStyle='#3b2a1a';X.fillRect(px+5,py,3,32);X.fillRect(px+24,py,3,32);X.strokeStyle='#4d3722';X.lineWidth=2;X.beginPath();X.moveTo(px+7,py+(d===1?10:0));X.lineTo(px+25,py+30);X.moveTo(px+25,py+(d===1?10:0));X.lineTo(px+7,py+30);X.stroke();X.lineWidth=1;
        if(d===1){X.fillStyle='#5e4328';X.fillRect(px,py,32,5);X.fillStyle='#2a1b0f';for(let i=2;i<32;i+=6)X.fillRect(px+i,py+1,3,3)}X.globalAlpha=1}return}
    const hh=CLIFF_FACE_DEPTH[z]||4;if(d>hh)return;X.drawImage(cliffFaceSprite(x,d,hh,CLIFF_MAT[z]||'stone'),px,py);
    if(cliffVoidish(cliffZone(x-1,y-d))){X.fillStyle='rgba(255,220,180,.10)';X.fillRect(px,py,2,32)}if(cliffVoidish(cliffZone(x+1,y-d))){X.fillStyle='rgba(6,4,3,.5)';X.fillRect(px+29,py,3,32)}
    return}
}
const CLIFF_WALK='rptoygikesnGqL';
// a step between two walkable floors: the higher floor's edge in its own material over the top of the lower cell
function drawCliffStep(px,py,x,y){const P=state.floor16.plan,h=P.height[y][x],z=cliffZone(x,y);if(z==='s')return;
  const n=cliffZone(x,y-1);if(CLIFF_WALK.includes(n)&&n!=='s'&&P.height[y-1][x]>h){const diff=Math.min(3,P.height[y-1][x]-h),hgt=diff*7;
    X.drawImage(cliffFaceSprite(x,1,2,CLIFF_MAT[n]||'stone'),0,0,32,hgt,px,py,32,hgt);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(px,py+hgt,32,3)}
  for(const dx of [-1,1]){const m=cliffZone(x+dx,y);if(CLIFF_WALK.includes(m)&&P.height[y][x+dx]>h){X.fillStyle='rgba(0,0,0,.28)';X.fillRect(dx<0?px:px+28,py,4,32)}}}

// ---------------- walls: top in the tile pass, front face over the floor below in the body pass ----------------
// a wall seen from above is dark and solid, so it never reads as floor; its height is told by the front face below it
const CLIFF_WALL_TOP=Object.freeze({w:['#2b2520','#322b25','#39312a','#1a1612'],c:['#221e1b','#282320','#2e2925','#151210'],W:['#28302d','#2e3733','#353f3a','#171d1b']});
function cliffWallTop(x,y,z){return cliffPixels(`wtop|${z}|${x}|${y}`,x,y,(wx,wy)=>{const T=CLIFF_WALL_TOP[z],v=cliffVoronoi(wx,wy,z==='c'?13:20,1722);
  return v.gap<1.6?cliffHex(T[3]):cliffRamp(T.slice(0,3),v.id*.6+cliffNoise(wx/30,wy/30,1723)*.4,wx,wy)})}
function drawCliffWallEdges(px,py,x,y,z){const open=(dx,dy)=>CLIFF_WALK.includes(cliffZone(x+dx,y+dy))||cliffVoidish(cliffZone(x+dx,y+dy));
  X.fillStyle=z==='W'?'rgba(230,240,232,.5)':'rgba(255,230,190,.22)';if(open(0,-1))X.fillRect(px,py,32,2);if(open(-1,0))X.fillRect(px,py,2,32);
  X.fillStyle='rgba(0,0,0,.4)';if(open(1,0))X.fillRect(px+30,py,2,32)}
function drawCliffWallFront(x,y,z){const px=x*32,py=(y+1)*32,H=20;
  if(z==='w'){X.fillStyle='#c4b697';X.fillRect(px,py,32,H);X.fillStyle='#4a301c';X.fillRect(px,py,32,4);X.fillStyle='#5a3a24';X.fillRect(px,py,4,H);X.fillRect(px+28,py,4,H);X.fillStyle='#8a7e66';X.fillRect(px+4,py+H-3,24,3);
    if((x+y)%3===0){X.fillStyle='#3a2a1a';X.fillRect(px+11,py+7,10,8);X.fillStyle='#d8c8a0';for(let i=0;i<3;i++)X.fillRect(px+12+i*3,py+8,1,6)}}
  else if(z==='c'){for(let r=0;r<2;r++){for(let c=-1;c<3;c++){const bx=px+c*14+(r%2)*7,h=hash2(x*3+c,y*2+r,1731);X.fillStyle=['#544c43','#5e554b','#686056'][Math.floor(h*3)];X.fillRect(Math.max(px,bx+1),py+r*10+1,Math.min(px+32,bx+14)-Math.max(px,bx+1),9)}}X.fillStyle='#2a2520';for(let r=0;r<=2;r++)X.fillRect(px,py+r*10,32,1)}
  else if(z==='W'){X.fillStyle='#ece7dc';X.fillRect(px,py,32,H);X.fillStyle='#2f5650';X.fillRect(px,py,32,3);X.fillStyle='#9a3324';X.fillRect(px+1,py+3,4,H-3);X.fillRect(px+27,py+3,4,H-3);X.fillStyle='#3e7a64';X.fillRect(px+5,py+3,22,2);X.fillStyle='#b7ae9c';X.fillRect(px,py+H-3,32,3)}
  X.fillStyle='rgba(0,0,0,.3)';X.fillRect(px,py+H,32,3)}

// ---------------- railings where a floor meets the hollow ----------------
const CLIFF_RAIL=Object.freeze({r:'chain',y:'wood',g:'lacquer',n:'marble'});
function drawCliffRail(px,py,x,y){
  const kind=CLIFF_RAIL[cliffZone(x,y)];if(!kind)return;const open=(dx,dy)=>cliffZone(x+dx,y+dy)==='v';
  const S=open(0,1),N=open(0,-1),E=open(1,0),Wd=open(-1,0);if(!S&&!N&&!E&&!Wd)return;
  const C={chain:['#5d574f','#8d867a','#2b2824'],wood:['#5a3d24','#9a7244','#2e1e10'],lacquer:['#6e2a1e','#b5523a','#3a140d'],marble:['#bdb6a8','#f4f1ea','#7d776b']}[kind];
  const post=(cx,cy,tall)=>{X.fillStyle=C[2];X.fillRect(cx-3,cy-tall,6,tall+3);X.fillStyle=C[0];X.fillRect(cx-2,cy-tall,4,tall+2);X.fillStyle=C[1];X.fillRect(cx-2,cy-tall-1,4,2)};
  const rail=(x0,y0,x1,y1,lift,front)=>{if(kind==='chain'){X.strokeStyle='#6a645a';X.lineWidth=1;X.beginPath();X.moveTo(x0,y0-lift);X.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-lift+5,x1,y1-lift);X.stroke();return}
    X.fillStyle=C[0];X.fillRect(Math.min(x0,x1)-1,Math.min(y0,y1)-lift-1,Math.abs(x1-x0)+3,Math.abs(y1-y0)+3);X.fillStyle=C[1];X.fillRect(Math.min(x0,x1)-1,Math.min(y0,y1)-lift-1,Math.abs(x1-x0)+3,1);
    if(front){X.fillStyle=C[0];for(let i=x0+5;i<x1-2;i+=5)X.fillRect(i,y0-lift+2,2,lift-2);X.fillStyle=C[2];X.fillRect(x0,y0-2,x1-x0,2)}};
  const l=px+3,r=px+29,t=py+5,b=py+29,tall=10;
  if(N){rail(l,t,r,t,4,false);post(l,t,4);post(r,t,4)}
  if(Wd){rail(l,t,l,b,7,false);post(l,t,7);post(l,b,7)}if(E){rail(r,t,r,b,7,false);post(r,t,7);post(r,b,7)}
  if(S){rail(l,b,r,b,tall,true);post(l,b,tall);post(r,b,tall)}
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
  if(z==='v'||z==='b'||z==='L'){drawCliffHollow(px,py,x,y);drawCliffFace(px,py,x,y);
    if(z==='b'&&tile===TT.DRAWBRIDGE_DOWN)drawCliffPlanks(px,py,x,y);if(z==='L')drawCliffLightPanel(px,py,x,y,tile===TT.MOON_STONE,now);drawCliffPermit(px,py,x,y,now);return true}
  if(z==='l'){drawCliffShaft(px,py,x,y);if(tile===TT.RAFT)drawCliffLift(px,py,x,y);return true}
  if(z==='p'){drawCliffHollow(px,py,x,y);drawCliffFace(px,py,x,y);drawCliffPlanks(px,py,x,y)}
  else if(z==='w'||z==='c'||z==='W'){X.drawImage(cliffWallTop(x,y,z),px,py);drawCliffWallEdges(px,py,x,y,z)}
  else if(z==='r')X.drawImage(cliffRough(x,y),px,py);
  else if(z==='y')X.drawImage(cliffJeondol(x,y),px,py);
  else if(z==='g')X.drawImage(cliffMaru(x,y),px,py);
  else if(z==='t')X.drawImage(cliffCoursed('walk',x,y,CLIFF_TONES.walk,16,10,'#4a453d'),px,py);
  else if(z==='o')X.drawImage(cliffCoursed('court',x,y,CLIFF_TONES.court,12,6,'#37332f'),px,py);
  else if(z==='i')X.drawImage(cliffCoursed('tower',x,y,CLIFF_TONES.tower,10,6,'#2a2724'),px,py);
  else if(z==='k'||z==='e')X.drawImage(cliffCoursed('slab',x,y,CLIFF_TONES.slab,32,32,'#6a6152'),px,py);
  else if(z==='s'){X.fillStyle='#6f6656';X.fillRect(px,py,32,32);for(let i=0;i<5;i++){X.fillStyle=i%2?'#b3a994':'#a69c88';X.fillRect(px,py+i*6+1,32,5);X.fillStyle='#54493c';X.fillRect(px,py+i*6+5,32,1)}}
  else if(z==='n')X.drawImage(cliffMarble(x,y),px,py);
  else if(z==='G')drawCliffSlam(px,py,x,y,tile===TT.WALL);
  else if(z==='q'){drawCliffHollow(px,py,x,y);X.drawImage(cliffCoursed('cause',x,y,CLIFF_TONES.slab,32,16,'#5a5244'),px+4,py,24,32);X.fillStyle='#8d8474';X.fillRect(px+2,py,3,32);X.fillRect(px+27,py,3,32);X.fillStyle='#e0d8c6';X.fillRect(px+2,py,1,32);X.fillRect(px+27,py,1,32)}
  if(z==='e'){X.fillStyle='#d9d2c2';X.fillRect(px+4,py+8,24,6);X.fillStyle='#f1ece1';X.fillRect(px+4,py+8,24,2);X.fillStyle='#9a917f';for(const ox of [5,15,25])X.fillRect(px+ox,py+14,3,10)}
  if(CLIFF_WALK.includes(z)&&z!=='p'&&z!=='q')drawCliffStep(px,py,x,y);
  drawCliffRail(px,py,x,y);
  if(tile===TT.LOCKED_GATE){X.fillStyle='#1d1a17';X.fillRect(px+1,py+1,30,30);X.fillStyle='#6d6455';X.fillRect(px+2,py+2,28,28);X.fillStyle='#857b6a';for(let i=0;i<3;i++)X.fillRect(px+3,py+3+i*9,26,8);X.fillStyle='#3a342c';for(let i=0;i<3;i++)X.fillRect(px+3,py+10+i*9,26,1);X.fillStyle='#c0914c';X.fillRect(px+14,py+13,4,5)}
  else if(![TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR,TT.WALL,TT.DRAWBRIDGE_DOWN,TT.VOID].includes(base)){if(!drawSpecialTerrain(base,px,py,x,y,time))drawInteractiveTerrain(base,px,py,x,y,time)}
  if(t!==base&&t!==TT.FLOOR&&t!==TT.WALL)props.push({t,px,py,x,y});
  drawCliffPermit(px,py,x,y,now);
  return true;
}

// ---------------- the body pass: wall fronts over the floor below, lamplight in the inner palace ----------------
function drawCliffBodies(b,now){
  if(!cliffOn())return;X.save();
  for(let y=b.y0-1;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){const z=cliffZone(x,y);if(z!=='w'&&z!=='c'&&z!=='W')continue;const below=cliffZone(x,y+1);
    if(!CLIFF_WALK.includes(below)||below==='p'||!state.seen.has(k(x,y+1)))continue;X.globalAlpha=state.visible.has(k(x,y+1))?1:.6;drawCliffWallFront(x,y,z)}
  X.globalAlpha=1;X.globalCompositeOperation='lighter';for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){const z=cliffZone(x,y);if((z==='n'||z==='G')&&state.visible.has(k(x,y))){X.fillStyle='rgba(255,226,170,.06)';X.fillRect(x*32,y*32,32,32)}}
  X.restore();
}
