// 16층 · 단성 전용 그림. cliffkeep.js의 계획(구역·높이)과 가구 목록만 읽어서 그린다.
// 모든 그림은 한 가지 방식으로만 그린다: 2px 한 점짜리 도트를 칸마다 한 번 칠해 두고(cliffSprite/cliffPixels) 그 그림만 붙인다.
// 그라디언트·반투명 사각형·선 긋기는 쓰지 않는다. 그림자도 도트로 바닥 그림에 구워 넣는다.
// 높이: 단마다 바닥 재질과 밝기가 다르고(위로 갈수록 밝고 곱다), 단 사이 석축(R)은 위 단의 정면으로, 벽은 아래 칸 위에 정면으로 선다.
// 가구와 스위치(옹성 도르래, 종각 신호종)는 이 층 전용으로 그린다: 공용 소품 그림은 이 층의 도트 밀도·광원·단청과 맞지 않는다.
const CLIFF_CACHE=new Map();
function cliffOn(){return state?.floor===16&&state.floor16?.version===3&&!!state.floor16.plan&&!state.branchContext105&&!state.artifactDungeon46&&!state.duel}
function cliffZone(x,y){return state.floor16.plan.zone[y]?.[x]??'#'}
function cliffH(x,y){return state.floor16.plan.height[y]?.[x]??null}
function cliffCanvas(key,w,h,paint){let c=CLIFF_CACHE.get(key);if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingEnabled=false;paint(q);CLIFF_CACHE.set(key,c);return c}
function cliffHex(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function cliffMul(h,f){return '#'+cliffHex(h).map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join('')}
function cliffNoise(x,y,s){const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hash2(x0,y0,s),b=hash2(x0+1,y0,s),c=hash2(x0,y0+1,s),d=hash2(x0+1,y0+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const CLIFF_BAYER=[0,.5,.75,.25];
function cliffDither(u,v){return CLIFF_BAYER[(u&1)+(v&1)*2]}
function cliffRamp(tones,v,wx,wy){const n=tones.length,f=Math.max(0,Math.min(.999,v))*n,i=Math.floor(f),fr=f-i,b=CLIFF_BAYER[((wx>>1)&1)+((wy>>1)&1)*2];return tones[Math.min(n-1,fr>.7&&b<(fr-.7)/.3?i+1:i)]}
// a sprite of w×h dots (each dot 2×2 px); paint(u,v) gives a colour or null for clear
function cliffSprite(key,w,h,paint){return cliffCanvas(key,w*2,h*2,q=>{const img=q.createImageData(w*2,h*2),d=img.data;
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){const col=paint(u,v);if(!col)continue;const c=cliffHex(col);for(let yy=0;yy<2;yy++)for(let xx=0;xx<2;xx++){const i=((v*2+yy)*w*2+u*2+xx)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}}
  q.putImageData(img,0,0)})}
// one cell painted from world coordinates, so materials run on across cells without a repeat
function cliffPixels(key,x,y,shade){return cliffSprite(key,16,16,(u,v)=>shade(x*32+u*2,y*32+v*2,u*2,v*2))}
function cliffEllipse(u,v,cx,cy,rx,ry){const a=(u-cx)/rx,b=(v-cy)/ry;return a*a+b*b}
function cliffVoronoi(wx,wy,S,seed){const cx=Math.floor(wx/S),cy=Math.floor(wy/S);let b1=1e9,b2=1e9,id=0,ox=0,oy=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=(cx+i)*S+S*.2+hash2(cx+i,cy+j,seed)*S*.6,py=(cy+j)*S+S*.2+hash2(cx+i,cy+j,seed+1)*S*.6,d=Math.hypot(wx-px,wy-py);if(d<b1){b2=b1;b1=d;id=hash2(cx+i,cy+j,seed+2);ox=wx-px;oy=wy-py}else if(d<b2)b2=d}
  return{gap:b2-b1,id,ox,oy}}
function cliffSolid(z){return z==='#'||z==='W'||z==='R'}
function cliffHollow(z){return z==='v'||z==='L'||z==='l'||z==='E'}

// ---------------- floors: one material per tier, brighter as it climbs ----------------
const CLIFF_FLOOR=Object.freeze({
  a:{tones:['#3c3733','#433d38','#4a443e','#514a44'],joint:'#221f1c'},                 // 0단 전돌
  b:{tones:['#4e3520','#583c24','#624328','#6b4a2c'],joint:'#24170c'},                 // 0단 숙소 마루
  c:{tones:['#55504a','#5e5852','#67615a','#706962'],joint:'#29261f'},                 // 1단 박석
  o:{tones:['#5a4a42','#64524a','#6e5a51','#776258'],joint:'#2c221d'},                 // 옹성 벽돌
  d:{tones:['#837d72','#8c867a','#958f83','#9e978b'],joint:'#4c473f'},                 // 2단 다듬은 돌
  e:{tones:['#6a4a2b','#75522f','#805a34','#8a6239'],joint:'#2e1e10'},                 // 2단 숙소 마루
  f:{tones:['#d4cec1','#ddd8cc','#e6e2d8','#efece4'],joint:'#b9c2ba'},                 // 3단 대리석
  g:{tones:['#ada492','#b6ad9b','#bfb6a4','#c8bfad'],joint:'#7a7262'}                  // 4단 판석
});
function cliffFloorColour(z,wx,wy){const F=CLIFF_FLOOR[z];
  if(z==='a'){const tx=wx>>4,ty=wy>>4,lx=wx&15,ly=wy&15;if(lx<2||ly<2)return F.joint;const h=hash2(tx,ty,1601);if(lx<4&&ly<4)return F.tones[3];if(h>.94&&Math.abs(lx-ly)<1.5)return F.joint;return cliffRamp(F.tones,h*.6+cliffNoise(wx/90,wy/90,1602)*.4,wx,wy)}
  if(z==='b'||z==='e'){const beam=wx%64;if(beam<4)return beam<2?F.joint:F.tones[0];const row=Math.floor(wy/6),ly=wy%6,h=hash2(Math.floor((wx-4)/60)+row*7,row,1611);if(ly<1)return F.joint;if(ly===2&&h>.35)return F.tones[3];return cliffRamp(F.tones,h*.5+cliffNoise(wx/12,wy/2+h*9,1612)*.5,wx,wy)}
  if(z==='c'){const v=cliffVoronoi(wx,wy,20,1621);if(v.gap<2)return F.joint;if(v.gap<3.5&&v.ox+v.oy<0)return F.tones[3];return cliffRamp(F.tones,v.id*.7+cliffNoise(wx/30,wy/30,1622)*.3,wx,wy)}
  if(z==='o'){const u=(wx+wy)>>3,v=(wx-wy+512)>>4,lx=(wx+wy)&7,ly=(wx-wy+512)&15;if(lx<1||ly<1)return F.joint;return F.tones[Math.floor(hash2(u,v,1631)*4)]}
  if(z==='d'){const axis=Math.abs(Math.floor(wx/32)-29)<=2,bw=axis?32:24,bh=16,row=Math.floor(wy/bh),off=axis?0:(row%2)*bw/2,col=Math.floor((wx+off)/bw),lx=(wx+off)-col*bw,ly=wy-row*bh;
    if(axis&&(Math.floor(wx/32)===27&&(wx&31)<2||Math.floor(wx/32)===31&&(wx&31)>29))return '#5a554c';if(lx<2||ly<2)return F.joint;const t=axis?['#a59e91','#aca598','#b3ac9f']:F.tones;return ly<4?t[t.length-1]:t[Math.floor(hash2(col,row,1641)*t.length)]}
  if(z==='f'){const tx=Math.floor(wx/32),axis=Math.abs(tx-29)<=1;if(axis){const lx=wx-(28*32);if(lx<3||lx>93)return '#c9a756';if(lx<5||lx>91)return '#5c1d18';return ((wy>>3)+(lx>>3))%2?'#7d2a22':'#86302a'}
    const lx=wx&63,ly=wy&63,cx=lx<32?lx:64-lx,cy=ly<32?ly:64-ly;if(cx+cy<6)return cx+cy<3?'#5d8f83':'#8fb8ac';if(lx<1||ly<1)return F.joint;return cliffRamp(F.tones,.3+cliffNoise(wx/70,wy/70,1651)*.7,wx,wy)}
  if(z==='g'){const S=32,lx=wx%S,ly=wy%S,h=hash2(Math.floor(wx/S),Math.floor(wy/S),1661);if(lx<2||ly<2)return F.joint;return cliffRamp(F.tones,h*.6+cliffNoise(wx/20,wy/20,1662)*.4,wx,wy)}
  return '#333333'}
// shadows are baked into the floor: 1 under a retaining wall, 2/4 wall to the west/east, 8 under a wall front
function cliffShadowMask(x,y){const n=cliffZone(x,y-1);return (n==='R'?1:0)|(cliffSolid(cliffZone(x-1,y))?2:0)|(cliffSolid(cliffZone(x+1,y))?4:0)|((n==='#'||n==='W')?8:0)}
function cliffFloor(z,x,y,mask=0){return cliffPixels(`floor|${z}|${x}|${y}|${mask}`,x,y,(wx,wy,lx,ly)=>{const c=cliffFloorColour(z,wx,wy),d=cliffDither(lx>>1,ly>>1);let f=1;
  if(mask&1&&ly<14)f*=ly<4?.5:ly<8?(d<.75?.62:.8):(d<.25?.75:.9);
  if(mask&8&&ly>=22&&ly<28)f*=ly<24?.55:ly<26?.7:(d<.5?.8:1);
  if(mask&2&&lx<4)f*=lx<2?.68:.82;if(mask&4&&lx>27)f*=lx>29?.72:.86;return f===1?c:cliffMul(c,f)})}

// ---------------- retaining walls: the face of the tier above, down to the tier below ----------------
const CLIFF_FACE=Object.freeze({4:['#7c7464','#867d6c','#908674','#d2c9b6'],3:['#b9b2a4','#c3bcae','#cdc6b8','#f4f0e7'],2:['#6e685d','#777065','#80796d','#b1aa9d'],1:['#504a43','#59524b','#625b53','#8a8379'],0:['#45403a','#4c4640','#544e47','#77705f']});
function cliffRetaining(x,y){let top=y;while(cliffZone(x,top-1)==='R')top--;let bot=y;while(cliffZone(x,bot+1)==='R')bot++;const h=cliffH(x,y)??2,d=y-top,n=bot-top+1;
  return cliffPixels(`ret|${h}|${x}|${d}|${n}`,x,y,(wx,wy,lx,ly)=>{const T=CLIFF_FACE[h]||CLIFF_FACE[2],gy=d*32+ly;if(gy<5)return gy<4?T[3]:'#1f1c18';
    const bh=h>=3?12:10,bw=h>=3?24:18,row=Math.floor((gy-5)/bh),bx=(wx+(row%2)*bw/2)%bw,by=(gy-5)%bh;if(bx<2||by<2)return '#26221d';
    const t=T[Math.floor(hash2(Math.floor((wx+(row%2)*bw/2)/bw),row,1701)*3)];if(by<4)return T[2];return cliffMul(t,1-(gy/(n*32))*.55)})}

// ---------------- walls: dark tops, and a dressed front over the floor below ----------------
function cliffWallTop(x,y,z){return cliffPixels(`wall|${z}|${x}|${y}`,x,y,(wx,wy,lx,ly)=>{
  const open=(dx,dy)=>!cliffSolid(cliffZone(x+dx,y+dy))&&cliffZone(x+dx,y+dy)!=='E';
  if(z==='W'&&(open(-1,0)||open(1,0)||open(0,-1)||open(0,1))){if((open(-1,0)&&lx<4)||(open(1,0)&&lx>27)||(open(0,-1)&&ly<4))return lx<2&&open(-1,0)||ly<2&&open(0,-1)?'#8d8270':'#6f6553';return ((wx>>1)+(wy>>1))%7===0?'#251c16':'#2c211a'}
  const v=cliffVoronoi(wx,wy,22,1711);return v.gap<1.5?'#0c0a09':['#16120f','#1a1613','#1e1916'][Math.floor(v.id*3)]})}
const CLIFF_WALLFACE=Object.freeze({
  3:{plaster:['#ece6d8','#e0d9c8','#d3cbb8'],beam:['#24423e','#2f5650','#6fa597'],post:['#b04a36','#8e2f22','#6e2318'],band:['#3e7a64','#a63a2c'],base:['#a9a294','#77705f'],glass:'#f2e8cc'},
  2:{plaster:['#c4b697','#b6a888','#a89a7b'],beam:['#2a1c12','#3a271a','#5a4330'],post:['#6a4a30','#4e3322','#3a2616'],band:null,base:['#8a8374','#5e584e'],glass:'#d6c49a'},
  1:{plaster:['#a39579','#978a6f','#897c63'],beam:['#2a1c12','#3a271a','#5a4330'],post:['#6a4a30','#4e3322','#3a2616'],band:null,base:['#6e685d','#4a453e'],glass:'#c8b68c'},
  0:{plaster:['#8e8167','#82765d','#766a53'],beam:['#24180e','#33241a','#4e3a2a'],post:['#5e4430','#4a3222','#362416'],band:null,base:['#5e584e','#3e3a34'],glass:'#b8a67c'}});
function cliffWallFrontSprite(h,L,R,win,x){const T=CLIFF_WALLFACE[Math.min(3,Math.max(0,h))];return cliffSprite(`wf|${h}|${L}|${R}|${win}|${x}`,16,11,(u,v)=>{
  if(v===0)return T.beam[0];if(v===1)return T.beam[2];if(v===2)return T.beam[1];
  if(T.band&&v===3)return T.band[0];if(T.band&&v===4)return (u+x*16)%6<1?'#d8c27a':T.band[1];
  if(v===9)return T.base[0];if(v===10)return T.base[1];
  if(L&&u<2)return T.post[u];if(R&&u>13)return T.post[u===14?1:2];
  if(win&&u>=4&&u<=11&&v>=4&&v<=8){if(u===4||u===11||v===4||v===8)return T.post[2];return (u%2===0||v===6)?T.glass:'#1a120c'}
  const s=hash2(x*16+u,v,1721);return T.plaster[s>.86?2:s>.6?1:0]})}
function drawCliffWallFront(x,y){const h=cliffH(x,y+1)??0,L=cliffZone(x-1,y)!==cliffZone(x,y)||!cliffSolid(cliffZone(x-1,y))||x%3===0,R=cliffZone(x+1,y)!==cliffZone(x,y)||!cliffSolid(cliffZone(x+1,y));
  X.drawImage(cliffWallFrontSprite(h,L?1:0,R?1:0,0,x),x*32,(y+1)*32)}

// ---------------- openings: wells, lift shafts, light panels, the great wall, gates and doors ----------------
function cliffWellSprite(face,left,right,h,x){const T=CLIFF_FACE[h]||CLIFF_FACE[3];return cliffSprite(`well|${face}|${left}|${right}|${h}|${x}`,16,16,(u,v)=>{
  if(face){if(v===0)return T[3];const fade=v/16+cliffDither(u,v)*.18;if(fade<.95){const course=v%5===0;return cliffMul(course?'#26221d':T[1+Math.floor(hash2((x*16+u)>>2,v>>2,1731)*2)],1-fade*.95)}}
  if(left&&u<2)return '#2c2722';if(right&&u>13)return '#020202';return hash2(x*16+u,v,1732)>.985?'#1a1714':'#070605'})}
function drawCliffWell(px,py,x,y){const h=cliffH(x,y-1)??cliffH(x,y-2)??3;X.drawImage(cliffWellSprite(cliffHollow(cliffZone(x,y-1))?0:1,cliffHollow(cliffZone(x-1,y))?0:1,cliffHollow(cliffZone(x+1,y))?0:1,h,x),px,py)}
function cliffShaftSprite(dx,w,face){return cliffSprite(`shaft|${dx}|${w}|${face}`,16,16,(u,v)=>{
  if(face&&v<9){if(v===0)return '#8a8374';if(v===1)return '#5e584e';const f=v/9+cliffDither(u,v)*.2;if(f<.9)return cliffMul(v%4===0?'#2a2620':'#4a453e',1-f)}
  const railL=dx===0,railR=dx===w-1;if(railL&&u>=5&&u<=8||railR&&u>=7&&u<=10){const e=railL?u===5:u===10;return e?'#6d6255':(u===6||u===9)?'#4a4540':'#2c2622'}
  if(railL&&u<5||railR&&u>10)return (v+(railL?0:1))%4===0?'#1c1916':'#14110f';
  const chain=w>3?(dx===1||dx===w-2):dx===1;if(chain&&u>=7&&u<=8)return (v%4<2)?'#5a5046':'#3b352d';if(chain&&(u===6||u===9)&&v%4===1)return '#3b352d';
  return hash2(dx*16+u,v,1741)>.97?'#1a1613':'#0e0c0a'})}
function drawCliffShaft(px,py,x,y,x0,w){X.drawImage(cliffShaftSprite(x-x0,w,cliffHollow(cliffZone(x,y-1))?0:1),px,py)}
// the east lift's deck: plank boards in an iron frame, a pulley ring in the middle
function cliffLiftSprite(dx,dy){return cliffSprite(`lift|${dx}|${dy}`,16,16,(u,v)=>{const gu=dx*16+u,gv=dy*16+v;
  if(gu<2||gu>45||gv<2||gv>45)return (gu+gv)%6===0?'#8a7a5a':'#2f2d2a';const r=Math.hypot(gu-23.5,gv-23.5);if(r<5.5&&r>3.5)return r<4.5?'#c8a860':'#8a6a32';
  if(gu%8===2)return '#3a2a18';return ['#614a2e','#6b5233','#76603c'][Math.floor(hash2(gu>>3,gv>>4,1751)*3)]})}
// 대승강장: a 7×5 deck, walled on the west, east and south by a lacquered parapet with gold caps and corner lanterns, a taegeuk in its middle
function cliffEntrySprite(dx,dy,frame){return cliffSprite(`entry|${dx}|${dy}|${frame}`,16,16,(u,v)=>{const gu=dx*16+u,gv=dy*16+v,side=dx===0||dx===6,back=dy===4;
  if(side&&back){const r=Math.hypot(u-7.5,v-7.5);if(r<3)return frame?'#ffe9b0':'#ffd98a';if(r<4.5)return '#c9a14a';if(r<6)return '#6e2318';return '#2f2a24'}
  if(side&&dy===0&&v<5)return u>=5&&u<=10?(v<2?'#e8cc7a':'#c9a14a'):'#2f2a24';
  if(back){if(v<=3)return '#2a1c12';if(v<=5)return v===4?'#c9a14a':'#9a3324';if(v<=9)return gu%8===0?'#c9a14a':v===6?'#b94a35':'#8e2f22';if(v<=11)return v===10?'#3e7a64':'#a63a2c';return v<=13?'#6e2318':'#3a1a12'}
  if(side){const ru=dx===0?u:15-u;if(ru<=2)return '#2f2a24';if(ru<=4)return ru===3?'#c9a14a':'#9a3324';if(ru<=9)return gv%8===0?'#c9a14a':ru===5?'#b94a35':'#8e2f22';if(ru<=11)return '#6e2318';return '#2a1c12'}
  const cu=gu-56,cv=gv-36,r=Math.hypot(cu,cv);
  if(r<13){if(r>=11)return r<12?'#e8cc7a':'#8a6a32';if(r>=10)return '#2a1c12';return cv<4.5*Math.sin(cu/10*Math.PI)?'#a63a2c':'#2e4a7a'}
  if(gv<2)return gu%6<2?'#c9a14a':'#3a3632';
  if(gu%12===0)return '#3a2a18';const plank=Math.floor(gu/12);if((gv+plank*13)%40===0)return '#3a2a18';
  return ['#6b5233','#76603c','#806a44'][Math.floor(hash2(plank,Math.floor((gv+plank*13)/40),1761)*3)]})}
function cliffPanelSprite(mode,x){return cliffSprite(`panel|${mode}|${x}`,16,16,(u,v)=>{const edge=u===0||u===15||v===0||v===15;
  if(mode==='lit'){if(edge)return '#7a5a2a';if(u===1||u===14||v===1||v===14)return '#c08a40';if(u%5===2||v%5===2)return '#d9a85a';const r=Math.hypot(u-7.5,v-7.5)/8;return r<.35?'#fffbe9':r<.6?'#fff3cf':r<.85?'#ffe7a8':'#f6cf86'}
  if(edge)return mode==='next'?'#ffe296':'#4a3a22';if(mode==='next'&&(u===1||u===14||v===1||v===14)&&(u+v)%2===0)return '#c8a050';return null})}
function drawCliffLightPanel(px,py,x,y,lit,now){const q=state.floor16,c=q.light.cells.find(c=>c.x===x&&c.y===y);
  if(lit){X.drawImage(cliffPanelSprite('lit',x),px,py);return}const next=c&&cliffLightLit(q,c,q.round+1)&&Math.floor(now/260)%2===0;
  drawCliffWell(px,py,x,y);X.drawImage(cliffPanelSprite(next?'next':'dark',x),px,py)}
// the great wall: an iron-banded timber leaf that rises from a slot; a pip per round shows how long until it opens
function cliffSlamSprite(closed,pip,x){return cliffSprite(`slam|${closed}|${pip}|${x}`,16,16,(u,v)=>{
  if(!closed){if(v>=6&&v<=9)return v===6?'#8a7a5a':v===9?'#3a3228':'#1a1510';return null}
  if(v===0||v===15)return '#1a120c';if(v===2||v===3||v===12||v===13){if(u%4===1&&(v===2||v===12))return '#d8b45a';return v===2||v===12?'#3a3a3e':'#2b2b2e'}
  if(u%4===0)return '#2a1c12';if(u>=6&&u<=9&&v>=6&&v<=9)return (u===6||u===9||v===6||v===9)?'#2a1c12':pip?'#ffd77a':'#4a3420';
  return ['#5b3b22','#6b482a','#634228'][Math.floor(hash2(x*4+(u>>2),v>>3,1781)*3)]})}
function drawCliffSlam(px,py,x,y,closed){const s=state.floor16.slam,i=s.cells.findIndex(c=>c.x===x&&c.y===y),left=s.period-(state.floor16.round%s.period);
  if(!closed)X.drawImage(cliffFloor('f',x,y),px,py);X.drawImage(cliffSlamSprite(closed?1:0,i<left?1:0,x),px,py)}
function cliffGateSprite(){return cliffSprite('gate',16,16,(u,v)=>{if(u<1||u>14||v<1||v>14)return '#1d1712';if(u===1||u===14||v===1||v===14)return '#2a1c12';
  if(v===4||v===11)return u%3===0?'#8a8a8a':'#2b2b2e';if((u===7||u===8)&&v>=6&&v<=9)return v===6||v===9?'#8a6a32':'#c0914c';
  if(u%3===2)return '#3e2a18';return ['#5a3d24','#6b4a2c','#634328'][(u/3|0)%3]})}
// doors: in a wall that runs east-west the leaf faces us; in a wall that runs north-south it is seen from above
function cliffDoorSprite(across,open,h){const T=CLIFF_WALLFACE[Math.min(3,Math.max(0,h))];return cliffSprite(`door|${across}|${open}|${h}`,16,16,(u,v)=>{
  if(across){if(v<3)return v===1?T.beam[2]:T.beam[1];if(u<2||u>13)return T.post[u<1||u>14?2:1];if(v>10)return null;
    if(open){if(u<4||u>11)return u===3||u===12?'#2a1c12':'#6b4a2c';return null}
    if(u===7||u===8)return u===7?'#2a1c12':'#3e2a18';if(v===5||v===9)return u%3===0?'#c9a14a':'#3a3632';return u%2?'#6b4a2c':'#5a3d24'}
  if(u<3||u>12)return null;if(v<2||v>13)return u===3||u===12?'#3a271a':'#6b6256';
  if(open){if(v<=4&&u>=7)return v===2||v===4?'#2a1c12':'#6b4a2c';return null}
  if(u<6||u>9)return null;if(u===6||u===9)return '#2a1c12';return v%4===0?'#c9a14a':'#6b4a2c'})}
const CLIFF_STEP=Object.freeze({4:['#d6cebe','#c8bfad','#8a8170'],3:['#fbf8f1','#f0ece4','#a9a294'],2:['#b4ada0','#aaa396','#6e685d'],1:['#857e74','#7a736a','#4a443d'],0:['#615a52','#55504a','#2f2b26']});
function cliffStairSprite(h,L,R){const C=CLIFF_STEP[h]||CLIFF_STEP[2];return cliffSprite(`stair|${h}|${L}|${R}`,16,16,(u,v)=>{if(L&&u<2)return u===0?'#2a2520':'#4a443d';if(R&&u>13)return u===15?'#2a2520':'#3a352f';const s=v%4;return s===0?C[0]:s===3?C[2]:C[1]})}
function cliffExitSprite(){return cliffSprite('exit',16,16,(u,v)=>{if(u<2||u>13||v<2)return u<1||u>14||v<1?'#5e584e':'#8a8374';const s=(v-2)%3;
  return cliffMul(s===0?'#b6ad9b':s===2?'#6e685d':'#958c7b',1-(v-2)/14*.85)})}
// balustrade around a well, from above
function cliffRailSprite(mask,marble){const rail=marble?['#fbf8f1','#e6e0d2','#bdb6a8']:['#b4ada0','#9a9284','#6a6358'];return cliffSprite(`rail|${mask}|${marble}`,16,16,(u,v)=>{
  if(mask&1&&v>=11&&v<=12)return v===11?rail[0]:rail[1];if(mask&1&&v>=13&&(u%7===1||u%7===2))return rail[2];
  if(mask&2&&v<=1)return v===0?rail[0]:rail[1];
  if(mask&4&&u>=13&&u<=14)return u===13?rail[0]:rail[1];if(mask&4&&u===15&&v%7<2)return rail[2];
  if(mask&8&&u>=1&&u<=2)return u===1?rail[0]:rail[1];if(mask&8&&u===0&&v%7<2)return rail[2];return null})}

// ---------------- furniture, each drawn for this floor ----------------
const CLIFF_FURN_ART=Object.freeze({
  pillar:[16,26,(u,v,h)=>{const body=h>=2?['#c45a42','#9a3324','#83291c','#6e2318']:['#7a5634','#5a3a22','#4a2f1b','#3e2716'],hi=h>=3;
    if(v>=21){if(u<2||u>13)return null;if(v===21)return '#d3ccbe';if(v===25)return '#4a443d';return u<4?'#b9b2a4':u>11?'#77705f':'#a9a294'}
    if(v<=4){if(u<2||u>13)return null;if(v===0)return '#2f2a24';if(v===1)return hi?'#2f5650':'#3a271a';if(v===2)return hi?(u%3===0?'#d8c27a':'#4f8f7c'):(u%3===0?'#8a6a42':'#5a4330');if(v===3)return hi?'#a63a2c':'#4e3322';return u<4||u>11?null:'#2f2a24'}
    if(u<5||u>10)return null;return body[u===5?0:u===10?3:u===9?2:1]}],
  brazier:[16,22,(u,v,h,f)=>{if(v>=17){if(u===3||u===12||u===7||u===8)return v===21?'#1e1b18':'#3a3632';return null}
    if(v>=12){const w=[[2,13,'#7a746c'],[2,13,'#4a4540'],[3,12,'#3a3632'],[4,11,'#2e2a27'],[5,10,'#24211e']][v-12];return u>=w[0]&&u<=w[1]?w[2]:null}
    if(v===11)return u>=3&&u<=12?['#ff8a2a','#c8401a','#5a1a0a'][Math.floor(hash2(u,f,1801)*3)]:null;
    const cx=7.5+(hash2(v,f,1802)-.5)*1.4,hw=4.8*Math.pow(v/11,.8)+(hash2(v,f,1803)-.5)*1.2,d=Math.abs(u-cx);if(d>hw)return null;const r=d/Math.max(.5,hw);return r<.45&&v>4?'#fff2b0':r<.8?'#ffb347':'#e8582a'}],
  bed:[16,16,(u,v,h)=>{if(u<1||u>14)return null;if(v<2)return v===0?'#6f4a2c':'#5a3a22';if(u===1||u===14||v===15)return '#4a2f1b';const B=h>=2?['#7a2e2a','#9a4a40','#5e2220']:['#2e4a7a','#4a6aa0','#22385e'];
    if(v<=4&&u>=4&&u<=11)return v===4?'#cfc6b4':'#efe9dc';if(v<=5)return '#d9cfb8';if(v===6)return B[1];if(v===8)return '#c9a14a';return u===13?B[2]:B[0]}],
  crate:[16,18,(u,v)=>{if(u<1||u>14)return null;if(v===17)return '#2a1c12';if(v<=5)return v===0?'#a07850':v===5?'#5a3a22':'#8a6640';if(u===1)return '#4e3322';if(u===14)return '#3e2716';
    if(u===3||u===4||u===11||u===12)return (v===7||v===15)&&(u===3||u===12)?'#8a8a8a':'#3a3632';if(u>=7&&u<=8&&v>=9&&v<=11)return v===9?'#e8cc7a':'#c9a14a';if(v===9||v===13)return '#4e3322';return '#6b4a2c'}],
  rack:[16,24,(u,v)=>{if(v>=22)return u>=1&&u<=14?'#3a271a':null;if((u===2||u===13)&&v>=4)return u===2?'#6a4a30':'#4e3322';if((v===9||v===18)&&u>=2&&u<=13)return '#5a3a22';
    for(const s of [5,8,11]){if(v<=3){const w=v===0||v===3?0:1;if(Math.abs(u-s)<=w)return u<s?'#eef1f4':u>s?'#8a9096':'#c9cdd2'}else if(v<=5){if(Math.abs(u-s)<=1)return '#a63a2c'}else if(u===s)return '#8a6a42'}return null}],
  lantern:[16,26,(u,v,h,f)=>{const st=u<6?'#c9c2b4':u>9?'#77705f':'#a9a294';
    if(v<=2)return u>=7&&u<=8?'#9a9488':null;if(v<=5){const w=[5,3,2][v-3];return u>=w&&u<=15-w?(v===5?'#5e594f':v===3?'#c9c2b4':'#9a9488'):null}
    if(v===6||v===12)return u>=3&&u<=12?st:null;if(v<=11){if(u<4||u>11)return null;if(u<=5||u>=10)return st;return f?'#ffe9b0':'#ffd98a'}
    if(v<=20)return u>=6&&u<=9?(u===6?'#c9c2b4':u===9?'#77705f':'#a9a294'):null;if(v===21)return u>=4&&u<=11?st:null;if(v<=24)return u>=3&&u<=12?st:null;return u>=2&&u<=13?'#4a443d':null}],
  jar:[16,16,(u,v)=>{if(v===2)return u>=7&&u<=8?'#3a2214':null;if(v<=4)return u>=4&&u<=11?(v===3?'#5e3a22':'#4a2a18'):null;if(v===15)return u>=4&&u<=11?'#24140c':null;
    const e=cliffEllipse(u,v,7.5,10,6.5,5.2);if(e>1)return null;if(u>=4&&u<=5&&v>=6&&v<=7)return '#9a6a48';const a=(u-7.5)/6.5;return a<-.45?'#7a4a2e':a>.5?'#3e2416':'#5a3420'}],
  statue:[16,26,(u,v)=>{if(v>=20){if(u<2||u>13)return null;return v===20?'#d3ccbe':v===25?'#4a443d':u<4?'#b9b2a4':u>11?'#77705f':'#a9a294'}
    const sh=a=>a<-.4?'#d0cabd':a>.45?'#8c867a':'#b8b2a6';
    if(v<=1)return u>=7&&u<=8?'#8c867a':null;
    if(v<=9){const e=cliffEllipse(u,v,7.5,5,4.6,4);if(e>1)return null;if(v===5&&(u===5||u===10))return '#2a2620';if(v>=7&&u>=6&&u<=9)return '#a8a294';if(e>.62&&(u+v)%2===0)return '#7a7468';return sh((u-7.5)/4.6)}
    if(v>=15&&(u===4||u===5||u===10||u===11))return '#8c867a';const e=cliffEllipse(u,v,7.5,14,5.2,6);if(e>1)return null;return sh((u-7.5)/5.2)}],
  armor:[16,24,(u,v)=>{if(v===0)return u>=7&&u<=8?'#a63a2c':null;if(v<=3)return u>=5&&u<=10?(u===5?'#5a5a66':'#3a3a42'):null;if(v===4)return u>=4&&u<=11?'#2a2a30':null;
    if(v<=6)return u>=2&&u<=13?(v===5?'#5a5a66':'#4a4a56'):null;if(v<=15){if(u<4||u>11)return null;if(v===11)return '#a63a2c';return v%2?'#5a5a66':'#3a3a46'}
    if(v<=18)return u>=3&&u<=12?(u%2?'#4a3a2a':'#3a2a1c'):null;if(v<=21)return u>=7&&u<=8?'#3a271a':null;return u>=4&&u<=11?'#2a1c12':null}],
  lamp:[16,26,(u,v,h,f)=>{if(v<=1)return u>=7&&u<=8?'#3a271a':null;if(v===2||v===11)return u>=5&&u<=10?'#c9a14a':null;
    if(v<=10){const w=v===3||v===10?4:3;if(u<w||u>15-w)return null;const edge=u===w||u===15-w,cen=u>=6&&u<=9;if(v<=6)return edge?'#22385e':cen?(f?'#7a9ae0':'#6a8ad0'):'#2e4a7a';return edge?'#7a2420':cen?(f?'#ff8a6a':'#f07a5a'):'#b03a2e'}
    if(v===12)return u>=7&&u<=8?'#a63a2c':null;if(v<=23)return u>=7&&u<=8?(u===7?'#5a3a22':'#3a271a'):null;return u>=4&&u<=11?'#2a1c12':null}],
  bonsai:[16,18,(u,v)=>{if(v>=12){if(v===12)return u>=2&&u<=13?'#8fb8ac':null;if(v<=16)return u>=2&&u<=13?(u<4?'#7aa89a':u>11?'#3f6f63':'#5d8f83'):null;return u>=4&&u<=11?'#2a4a40':null}
    for(const [cx,cy] of [[4,5],[11,4],[8,2]]){const e=cliffEllipse(u,v,cx,cy,3.6,2.3);if(e<=1)return v<cy-.5?'#5a8a58':e>.7&&v>cy?'#2a4a30':'#3f7048'}
    if(v>=5&&v<=11&&u===7+((v>>1)%2))return '#5a3a22';return null}],
  table:[16,16,(u,v)=>{if(v<4)return null;if(v<=8){if(u<1||u>14)return null;if(v===4)return '#8a6640';if(v===8)return '#4e3322';if(v<=6&&u>=3&&u<=8)return u===3||u===8?'#8a2a20':'#efe9dc';if(v<=6&&u>=10&&u<=12)return '#222222';return '#6b4a2c'}
    if(v<=12)return u===2||u===3||u===12||u===13?'#4e3322':null;if(v===13)return u>=1&&u<=4||u>=11&&u<=14?'#3a271a':null;return null}],
  screen:[16,22,(u,v)=>{if(v===0)return null;if(v>=20)return (u>=1&&u<=2||u>=13&&u<=14)?'#2a1c12':null;if(v===1||v===19||u%5===0)return '#5a3a22';
    const ridge=11+2.5*Math.sin(u*.75)+1.5*Math.sin(u*1.9+1);if(u>=11&&u<=12&&v>=4&&v<=5)return '#c0392b';if(v>ridge)return v>ridge+4?'#5e7066':'#7a8a7a';return hash2(u,v,1811)>.9?'#ded4b8':'#e9e0c8'}]});
function cliffFurnSprite(kind,h,f){const a=CLIFF_FURN_ART[kind];if(!a)return null;const tier=kind==='pillar'||kind==='bed'?h:0;return{img:cliffSprite(`furn|${kind}|${tier}|${f}`,a[0],a[1],(u,v)=>a[2](u,v,tier,f)),h:a[1]}}
// switches: the ongseong's windlass and the inner palace's signal bell
function cliffSwitchSprite(kind,on,frame){
  if(kind==='f16-bell')return{h:28,img:cliffSprite(`bell|${on}|${frame}`,16,28,(u,v)=>{
    if(v<=2)return v===0?'#2f2a24':v===1?'#9a3324':'#3e7a64';if(u<=1||u>=14)return v>=26?'#2a1c12':u===0||u===15?'#6e2318':'#8e2f22';
    if(v===3)return u>=7&&u<=8?'#3a3632':null;if(v<=5)return u>=6&&u<=9?(v===4?'#7a6230':'#5a4a2a'):null;
    const sway=on&&v>12?(frame?1:-1):0,cu=u-sway;if(v<=20){const hw=3+(v-6)*.16;if(Math.abs(cu-7.5)>hw)return null;const a=(cu-7.5)/hw;
      if(v===9||v===16)return '#6a5228';if(v>=13&&v<=14&&cu>=7&&cu<=8)return on?'#f3dfa0':'#c9a85a';return a<-.45?(on?'#e8c070':'#b8944a'):a>.45?'#5a4420':'#8a6a32'}
    if(v===21)return Math.abs(cu-7.5)<=5.5?'#2a2010':null;if(v>=26)return u>=1&&u<=14?'#3a271a':null;return null})};
  return{h:20,img:cliffSprite(`windlass|${on}`,16,20,(u,v)=>{if(v>=17)return v===17?'#5a3a22':'#3a271a';if((u===1||u===2||u===13||u===14)&&v>=2)return u===1||u===13?'#6a4a30':'#4e3322';
    if(v>=6&&v<=12&&u>=3&&u<=12){if(v===6||v===12)return '#4e3322';return v%2?'#c9b48a':'#8a7a5a'}if(v===9&&(u===0||u===15))return '#3a3632';
    const hy=on?[2,8]:[9,15];if(u===15&&v>=hy[0]&&v<=hy[1])return '#8a8a8a';if(u===15&&v===(on?1:16))return '#c9a14a';return null})}}

// ---------------- the tile pass ----------------
const CLIFF_FURN_TILES=new Set(['STONE_PILLAR','BRAZIER','BED','CRATE','RACK','LANTERN_POST','JAR','STATUE','GOLD_LAMP','FLOWERBED','TABLE','SCREEN'].map(n=>TT[n]));
function cliffFloorZoneAt(x,y,z){if(z==='I')return 'o';if(z==='O')return 'c';if(z==='K')return 'g';if(z==='A')return 'd';
  if(z==='D'){for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const n=cliffZone(x+dx,y+dy);if(CLIFF_FLOOR[n])return n}return 'd'}return CLIFF_FLOOR[z]?z:'d'}
function drawCliffTile(base,t,px,py,x,y,time,props){
  const z=cliffZone(x,y),now=FX.frameNow||performance.now(),tile=state.map[y][x];
  if(z==='E'){const r=(state.rafts||[]).find(r=>r.f16Lift==='entry');if(r&&x>=r.x&&x<r.x+7&&y>=r.y&&y<r.y+5)X.drawImage(cliffEntrySprite(x-r.x,y-r.y,Math.floor(now/300)%2),px,py);else drawCliffShaft(px,py,x,y,26,7);return true}
  if(z==='#'||z==='W'||tile===TT.WALL&&!'RG'.includes(z)){X.drawImage(cliffWallTop(x,y,z==='#'?'#':'W'),px,py);return true}
  if(z==='R'){X.drawImage(cliffRetaining(x,y),px,py);return true}
  if(z==='v'){drawCliffWell(px,py,x,y);return true}
  if(z==='L'){drawCliffLightPanel(px,py,x,y,tile===TT.MOON_STONE,now);return true}
  if(z==='l'){drawCliffShaft(px,py,x,y,state.floor16.plan.lift.x,3);const r=(state.rafts||[]).find(r=>r.f16Lift==='lift'&&x>=r.x&&x<r.x+3&&y>=r.y&&y<r.y+3);if(r)X.drawImage(cliffLiftSprite(x-r.x,y-r.y),px,py);return true}
  if(z==='G'){drawCliffSlam(px,py,x,y,tile===TT.WALL);return true}
  if(z==='S')X.drawImage(cliffStairSprite(cliffH(x,y)??2,cliffZone(x-1,y)!=='S'?1:0,cliffZone(x+1,y)!=='S'?1:0),px,py);
  else X.drawImage(cliffFloor(cliffFloorZoneAt(x,y,z),x,y,cliffShadowMask(x,y)),px,py);
  let rail=0;if(z!=='S'){if(cliffHollow(cliffZone(x,y+1)))rail|=1;if(cliffHollow(cliffZone(x,y-1)))rail|=2;if(cliffHollow(cliffZone(x+1,y)))rail|=4;if(cliffHollow(cliffZone(x-1,y)))rail|=8}
  if(rail&&!'lE'.includes(cliffZone(x,y+1))&&!'lE'.includes(cliffZone(x,y-1)))X.drawImage(cliffRailSprite(rail,(cliffH(x,y)??0)>=3?1:0),px,py);
  if(tile===TT.LOCKED_GATE)X.drawImage(cliffGateSprite(),px,py);
  else if(tile===TT.DOOR||tile===TT.OPEN_DOOR){const across=cliffSolid(cliffZone(x-1,y))||cliffSolid(cliffZone(x+1,y));X.drawImage(cliffDoorSprite(across?1:0,tile===TT.OPEN_DOOR?1:0,cliffH(x,y+1)??cliffH(x,y-1)??cliffH(x+1,y)??0),px,py)}
  else if(tile===TT.STAIR)X.drawImage(cliffExitSprite(),px,py);
  else if(tile===TT.SWITCH||CLIFF_FURN_TILES.has(tile)){/* stood up in the body pass */}
  else if(![TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR,TT.WALL,TT.VOID].includes(base)){if(!drawSpecialTerrain(base,px,py,x,y,time))drawInteractiveTerrain(base,px,py,x,y,time)}
  if(t!==base&&t!==TT.FLOOR&&t!==TT.WALL&&t!==TT.SWITCH&&!CLIFF_FURN_TILES.has(t))props.push({t,px,py,x,y});
  return true;
}

// ---------------- the body pass: wall fronts over the floor below, then furniture and switches standing in front of them ----------------
function drawCliffBodies(b,now){
  if(!cliffOn())return;X.save();
  for(let y=b.y0-1;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){const z=cliffZone(x,y);if(z!=='#'&&z!=='W')continue;const below=cliffZone(x,y+1);
    if('#WRvLlGE'.includes(below)||!state.seen.has(k(x,y+1)))continue;X.globalAlpha=state.visible.has(k(x,y+1))?1:.6;drawCliffWallFront(x,y)}
  const q=state.floor16,frame=Math.floor(now/170)%3,list=[];
  for(const f of q.furn||[])if(f.x>=b.x0-1&&f.x<=b.x1+1&&f.y>=b.y0-1&&f.y<=b.y1+2&&state.map[f.y]?.[f.x]===f.tile&&state.seen.has(k(f.x,f.y)))list.push(f);
  for(const s of state.switches||[])if(s.kind?.startsWith('f16-')&&state.map[s.y]?.[s.x]===TT.SWITCH&&state.seen.has(k(s.x,s.y)))list.push({kind:s.kind,x:s.x,y:s.y,sw:s});
  list.sort((a,c)=>a.y-c.y);
  for(const f of list){X.globalAlpha=state.visible.has(k(f.x,f.y))?1:.6;
    const s=f.sw?cliffSwitchSprite(f.kind,(f.kind==='f16-bell'?f.sw.used:q.airlock?.innerOpen)?1:0,Math.floor(now/400)%2):cliffFurnSprite(f.kind,cliffH(f.x,f.y)??0,f.kind==='brazier'?frame:(f.kind==='lantern'||f.kind==='lamp')?frame%2:0);
    if(s)X.drawImage(s.img,f.x*32,f.y*32+32-s.h*2)}
  X.restore();
}
