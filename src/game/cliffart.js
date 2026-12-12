// 16층 · 단성 전용 그림. cliffkeep.js의 계획(구역·높이)만 읽어서 그린다.
// 이 층에만 있는 것(단마다 다른 바닥, 종각 대청의 고리 문양, 석축, 벽 정면, 총안, 우물과 무너진 마루, 빛판, 큰 벽, 승강 갱도, 대승강장, 계단, 난간, 겨눔 표시)만 여기서 그린다.
// 모두 한 방식이다: 칸마다 1px 단위로 한 번 칠해 캐시해 두고 그 그림만 붙인다. 그림자와 어둠도 4×4 디더로 그림에 구워 넣는다.
// 가구·문·성문·열쇠·함정·수문 석인·출구 계단은 게임 공용 그림을 그대로 쓰고, 옹성·기관실 도르래와 종각 신호종은 render.js의 연출 스위치 그림이 그린다.
const CLIFF_CACHE=new Map();
function cliffOn(){return state?.floor===16&&state.floor16?.version===3&&!!state.floor16.plan&&!state.branchContext105&&!state.artifactDungeon46&&!state.duel}
function cliffZone(x,y){return state.floor16.plan.zone[y]?.[x]??'#'}
function cliffH(x,y){return state.floor16.plan.height[y]?.[x]??null}
function cliffCanvas(key,w,h,paint){let c=CLIFF_CACHE.get(key);if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingEnabled=false;paint(q);CLIFF_CACHE.set(key,c);return c}
function cliffHex(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function cliffMul(h,f){return '#'+cliffHex(h).map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join('')}
function cliffMix(a,b,t){const A=cliffHex(a),B=cliffHex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function cliffNoise(x,y,s){const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hash2(x0,y0,s),b=hash2(x0+1,y0,s),c=hash2(x0,y0+1,s),d=hash2(x0+1,y0+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const CLIFF_BAYER=Object.freeze([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16));
function cliffDither(u,v){return CLIFF_BAYER[(u&3)+(v&3)*4]}
function cliffRamp(tones,v,wx,wy){const n=tones.length,f=Math.max(0,Math.min(.999,v))*(n-1),i=Math.floor(f);return tones[Math.min(n-1,f-i>cliffDither(wx,wy)?i+1:i)]}
// a w×h sprite painted pixel by pixel; paint(u,v) gives a colour or null for clear
function cliffSprite(key,w,h,paint){return cliffCanvas(key,w,h,q=>{const img=q.createImageData(w,h),d=img.data;
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){const col=paint(u,v);if(!col)continue;const c=cliffHex(col),i=(v*w+u)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  q.putImageData(img,0,0)})}
// one cell painted from world coordinates, so a material runs on across cells without a repeat
function cliffPixels(key,x,y,shade){return cliffSprite(key,32,32,(u,v)=>shade(x*32+u,y*32+v,u,v))}
function cliffVoronoi(wx,wy,S,seed){const cx=Math.floor(wx/S),cy=Math.floor(wy/S);let b1=1e9,b2=1e9,id=0,ox=0,oy=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const px=(cx+i)*S+S*.2+hash2(cx+i,cy+j,seed)*S*.6,py=(cy+j)*S+S*.2+hash2(cx+i,cy+j,seed+1)*S*.6,d=Math.hypot(wx-px,wy-py);if(d<b1){b2=b1;b1=d;id=hash2(cx+i,cy+j,seed+2);ox=wx-px;oy=wy-py}else if(d<b2)b2=d}
  return{gap:b2-b1,id,ox,oy}}
function cliffSolid(z){return z==='#'||z==='W'||z==='R'||z==='%'}
function cliffHollow(z){return z==='v'||z==='L'||z==='l'||z==='E'}
// darkness falling off into a pit: colour c at depth t (0 lit .. 1 black), dithered so there is no band
function cliffFade(c,t,u,v){return t>=1||cliffDither(u,v)<t*t?'#080706':cliffMul(c,1-t*.75)}

// ---------------- floors: one material per tier, brighter as it climbs ----------------
const CLIFF_FLOOR=Object.freeze({
  a:{tones:['#38332f','#3f3934','#46403a','#4d4741','#57504a'],joint:'#201d1a'},                 // 0단 전돌
  b:{tones:['#4a321e','#543922','#5e4026','#68472a','#734f30'],joint:'#22160b'},                 // 0단 숙소 마루
  c:{tones:['#524d47','#5a554f','#635d57','#6b655e','#757068'],joint:'#27241e'},                 // 1단 박석
  o:{tones:['#56473f','#604f47','#6a574e','#735f55','#7e675c'],joint:'#2a211c'},                 // 옹성 벽돌
  d:{tones:['#7e786d','#878175','#908a7e','#999387','#a39d91'],joint:'#4a453d'},                 // 2단 다듬은 돌
  e:{tones:['#664729','#704f2d','#7b5732','#855f37','#90683d'],joint:'#2c1d0f'},                 // 2단 숙소 마루
  f:{tones:['#d0cabd','#d9d4c8','#e2ded4','#ebe8df','#f3f1ea'],joint:'#b5beb6'},                 // 3단 대리석
  g:{tones:['#a9a08e','#b2a997','#bbb2a0','#c4bba9','#cdc5b4'],joint:'#776f5f'},                 // 4단 판석
  h:{tones:['#d0cabd','#d9d4c8','#e2ded4','#ebe8df','#f3f1ea'],joint:'#b5beb6'}                  // 종각 대청: 대리석 위에 석인을 묶는 고리 문양
});
function cliffFloorColour(z,wx,wy){const F=CLIFF_FLOOR[z];
  if(z==='a'){const tx=wx>>4,ty=wy>>4,lx=wx&15,ly=wy&15;if(lx===0||ly===0)return F.joint;if(lx===1||ly===1)return F.tones[0];if(lx===15||ly===15)return F.tones[4];const h=hash2(tx,ty,1601);
    if(h>.93&&Math.abs(lx-ly)<1)return F.joint;return cliffRamp(F.tones,.15+h*.5+cliffNoise(wx/9,wy/9,1602)*.3,wx,wy)}
  if(z==='b'||z==='e'){const beam=wx%64;if(beam<3)return beam===0?F.joint:beam===1?F.tones[0]:F.tones[1];const row=Math.floor(wy/8),ly=wy%8,seg=Math.floor((wx-3+row*23)/61),h=hash2(seg,row,1611);
    if(ly===0)return F.joint;if(ly===1)return F.tones[4];if((wx-3+row*23)%61===0)return F.joint;const grain=cliffNoise(wx/14,wy/1.6+h*9,1612);return cliffRamp(F.tones,.2+h*.45+grain*.35,wx,wy)}
  if(z==='c'){const v=cliffVoronoi(wx,wy,18,1621);if(v.gap<1.6)return F.joint;if(v.gap<3&&v.ox+v.oy<0)return F.tones[4];if(v.gap<3)return F.tones[0];return cliffRamp(F.tones,.15+v.id*.55+cliffNoise(wx/7,wy/7,1622)*.3,wx,wy)}
  if(z==='o'){const a=wx+wy,b=wx-wy+1024,u=a>>3,v=b>>4,lx=a&7,ly=b&15;if(lx===0||ly===0)return F.joint;if(lx===1)return F.tones[4];return cliffRamp(F.tones,.1+hash2(u,v,1631)*.6+cliffNoise(wx/6,wy/6,1632)*.25,wx,wy)}
  if(z==='d'){const axis=Math.abs(Math.floor(wx/32)-29)<=2,bw=axis?32:24,bh=16,row=Math.floor(wy/bh),off=axis?0:(row%2)*bw/2,col=Math.floor((wx+off)/bw),lx=(wx+off)-col*bw,ly=wy-row*bh;
    if(axis&&(wx===27*32||wx===27*32+1||wx===32*32-1||wx===32*32-2))return '#58534a';if(lx===0||ly===0)return F.joint;
    const t=axis?['#9c9588','#a39c8f','#aaa396','#b1aa9d','#b8b1a4']:F.tones;if(ly===1||lx===1)return t[4];if(ly===bh-1||lx===bw-1)return t[0];return cliffRamp(t,.2+hash2(col,row,1641)*.45+cliffNoise(wx/8,wy/8,1642)*.3,wx,wy)}
  if(z==='f'){const tx=Math.floor(wx/32);if(Math.abs(tx-29)<=1){const lx=wx-28*32;if(lx<3||lx>92)return lx===1||lx===94?'#e8cc7a':'#c9a756';if(lx<5||lx>90)return '#5c1d18';
      const m=(lx-5)%12,n=wy%12,dm=Math.abs(m-6)+Math.abs(n-6);if(dm===5)return '#c9a756';if(dm<2)return '#d8b866';return dm<5?'#8a3028':'#7a2620'}
    const lx=wx&63,ly=wy&63,cx=lx<32?lx:64-lx,cy=ly<32?ly:64-ly;if(cx+cy<7)return cx+cy<3?'#4f8275':cx+cy<5?'#5d8f83':'#8fb8ac';if(lx===0||ly===0)return F.joint;
    return cliffRamp(F.tones,.25+cliffNoise(wx/40,wy/40,1651)*.6,wx,wy)}
  if(z==='h'){const cx=29*32+16,cy=17*32+16,dx=wx-cx,dy=wy-cy,r=Math.hypot(dx,dy),runner=Math.abs(Math.floor(wx/32)-29)<=1;
    if(!runner){if(Math.abs(r-150)<1.5||Math.abs(r-92)<1.2)return r>120?(Math.abs(r-150)<.6?'#f0d890':'#c9a14a'):'#a8843e';
      if(r>92&&r<150){const a=(Math.atan2(dy,dx)/(Math.PI/4)+8)%1;if(Math.min(a,1-a)*r<1.4)return '#4f8275';if(Math.min(a,1-a)*r<2.6)return '#8fb8ac'}}
    return cliffFloorColour('f',wx,wy)}
  if(z==='g'){const S=32,lx=wx%S,ly=wy%S,h=hash2(Math.floor(wx/S),Math.floor(wy/S),1661);if(lx===0||ly===0)return F.joint;if(lx===1||ly===1)return F.tones[4];if(lx===31||ly===31)return F.tones[0];return cliffRamp(F.tones,.15+h*.5+cliffNoise(wx/7,wy/7,1662)*.3,wx,wy)}
  return '#333333'}
// shadows are baked into the floor: 1 under a retaining wall, 2/4 wall to the west/east, 8 under a wall front
function cliffShadowMask(x,y){const n=cliffZone(x,y-1);return (n==='R'?1:0)|(cliffSolid(cliffZone(x-1,y))?2:0)|(cliffSolid(cliffZone(x+1,y))?4:0)|((n==='#'||n==='W'||n==='%')?8:0)}
function cliffFloor(z,x,y,mask=0){return cliffPixels(`floor|${z}|${x}|${y}|${mask}`,x,y,(wx,wy,u,v)=>{const c=cliffFloorColour(z,wx,wy),d=cliffDither(u,v);let f=1;
  if(mask&1&&v<14)f*=.5+.5*Math.min(1,v/14+d*.25);
  if(mask&8&&v>=22&&v<29)f*=.55+.45*Math.min(1,(v-22)/7+d*.3);
  if(mask&2&&u<5)f*=.66+.34*Math.min(1,u/5+d*.3);if(mask&4&&u>26)f*=.72+.28*Math.min(1,(31-u)/5+d*.3);return f>.995?c:cliffMul(c,f)})}

// ---------------- retaining walls: the face of the tier above, down to the tier below ----------------
const CLIFF_FACE=Object.freeze({4:['#77705f','#817969','#8b8372','#958c7b','#d2c9b6'],3:['#b4ad9f','#beb7a9','#c8c1b3','#d2cbbd','#f4f0e7'],2:['#69635a','#726c62','#7b756a','#847e72','#b1aa9d'],1:['#4c4640','#554f48','#5e5850','#676158','#8a8379'],0:['#423d37','#49443d','#514b44','#59534b','#77705f']});
function cliffRetaining(x,y){let top=y;while(cliffZone(x,top-1)==='R')top--;let bot=y;while(cliffZone(x,bot+1)==='R')bot++;const h=cliffH(x,y)??2,d=y-top,n=bot-top+1;
  return cliffPixels(`ret|${h}|${x}|${d}|${n}`,x,y,(wx,wy,u,v)=>{const T=CLIFF_FACE[h]||CLIFF_FACE[2],gy=d*32+v;
    if(gy<6)return gy===0?cliffMul(T[4],.8):gy<4?(gy===1?T[4]:cliffMix(T[4],T[3],.4)):gy===4?T[1]:'#1c1915';
    const bh=h>=3?12:10,bw=h>=3?24:18,row=Math.floor((gy-6)/bh),sx=wx+(row%2)*bw/2,bx=sx%bw,by=(gy-6)%bh,dark=1-(gy/(n*32))*.5;
    if(bx===0||by===0)return cliffMul('#24201b',dark);const h0=hash2(Math.floor(sx/bw),row,1701);
    let c=by===1||bx===1?T[4]:by===bh-1||bx===bw-1?T[0]:cliffRamp(T.slice(0,4),.2+h0*.5+cliffNoise(wx/5,gy/5,1702)*.3,wx,gy);if(by===1||bx===1)c=cliffMix(c,T[2],.5);return cliffMul(c,dark)})}

// ---------------- walls: dark tops, and a dressed front drawn over the top of the floor cell below ----------------
function cliffWallTop(x,y,z){return cliffPixels(`wall|${z}|${x}|${y}`,x,y,(wx,wy,u,v)=>{
  const open=(dx,dy)=>!cliffSolid(cliffZone(x+dx,y+dy))&&cliffZone(x+dx,y+dy)!=='E';
  if(z==='W'){const eL=open(-1,0)?u:99,eR=open(1,0)?31-u:99,eT=open(0,-1)?v:99,e=Math.min(eL,eR,eT);
    if(e===0)return '#5a5043';if(e===1)return '#a59a86';if(e<4)return '#8a7f6c';if(e===4)return '#3a2e24';
    const g=cliffNoise(wx/3,wy/12,1712);return g>.62?'#33271e':g<.3?'#261c15':'#2c2119'}
  const vv=cliffVoronoi(wx,wy,22,1711);if(vv.gap<1.2)return '#0b0908';if(vv.gap<2.4&&vv.ox+vv.oy<0)return '#2a2420';return cliffRamp(['#14100d','#18140f','#1c1713','#201b16'],vv.id*.7+cliffNoise(wx/6,wy/6,1713)*.3,wx,wy)})}
const CLIFF_WALLFACE=Object.freeze({
  3:{plaster:['#d6cebc','#e2dbca','#ece6d8','#f4efe4'],beam:['#1b302d','#2f5650','#3e6c64','#6fa597'],post:['#5e1c13','#8e2f22','#a63a2c','#c45a42'],band:true,base:['#77705f','#a9a294','#c3bcae']},
  2:{plaster:['#a89a7b','#b6a888','#c4b697','#d0c3a5'],beam:['#24180e','#3a271a','#4a3322','#6a4c33'],post:['#2e1d11','#4e3322','#5e3f2a','#7a5638'],band:false,base:['#5e584e','#8a8374','#a49d8e']},
  1:{plaster:['#897c63','#978a6f','#a39579','#b0a386'],beam:['#24180e','#3a271a','#4a3322','#6a4c33'],post:['#2e1d11','#4e3322','#5e3f2a','#7a5638'],band:false,base:['#4a453e','#6e685d','#857f73']},
  0:{plaster:['#766a53','#82765d','#8e8167','#9a8d72'],beam:['#1e140b','#33241a','#3f2d20','#5a422e'],post:['#2a1a0e','#4a3222','#56392a','#6e4c34'],band:false,base:['#3e3a34','#5e584e','#736d62']}});
function cliffWallFrontSprite(h,L,R,x){const T=CLIFF_WALLFACE[Math.min(3,Math.max(0,h))];return cliffSprite(`wf|${h}|${L}|${R}|${x}`,32,22,(u,v)=>{const wx=x*32+u;
  if(v===0)return T.beam[0];if(v===1)return T.beam[3];if(v<=4){const g=cliffNoise(wx/5,v*1.7,1722);return g>.66?T.beam[2]:g<.28?T.beam[0]:T.beam[1]}if(v===5)return T.beam[0];
  let top=6;if(T.band){if(v<=9){const m=wx%16;if(v===6||v===9)return m===0?'#c9a14a':'#8e2f22';const dm=Math.abs(m-8)+Math.abs(v-7.5);if(dm<1.5)return '#f0d890';if(dm<2.6)return '#c9a14a';if(m<2||m>14)return '#2f5650';return v===7?'#4f8f7c':'#3e7a64'}top=10}
  if(v===19)return T.base[2];if(v===20)return T.base[1];if(v===21)return T.base[0];
  if(L&&u<5)return u===0?T.post[0]:u===1?T.post[3]:u===4?T.post[1]:T.post[2];if(R&&u>26)return u===31?T.post[0]:u===27?T.post[3]:u===30?T.post[1]:T.post[2];
  if(v===top)return T.plaster[0];const t=(v-top)/(19-top),n=cliffNoise(wx/4,v/4,1721);return cliffRamp(T.plaster,.9-t*.55+(n-.5)*.35,wx,v)})}
function drawCliffWallFront(x,y){const h=cliffH(x,y+1)??0,L=cliffZone(x-1,y)!==cliffZone(x,y)||!cliffSolid(cliffZone(x-1,y+1))||x%3===0,R=cliffZone(x+1,y)!==cliffZone(x,y)||!cliffSolid(cliffZone(x+1,y+1));
  X.drawImage(cliffWallFrontSprite(h,L?1:0,R?1:0,x),x*32,(y+1)*32)}

// ---------------- openings: wells, shafts, light panels, the great wall ----------------
function cliffPitSprite(key,face,left,right,T,x){return cliffSprite(key,32,32,(u,v)=>{const wx=x*32+u;
  if(face){if(v===0)return cliffMul(T[4],.8);if(v<3)return v===1?T[4]:T[3];if(v===3)return '#1c1915';
    const row=Math.floor((v-4)/7),by=(v-4)%7,bx=(wx+(row%2)*9)%18;const c=by===0||bx===0?'#24201b':by===1?T[3]:T[Math.floor(hash2(Math.floor((wx+(row%2)*9)/18),row,1731)*3)];const t=(v-4)/22;if(t<1)return cliffFade(c,t,u,v)}
  if(left&&u<3)return u===0?'#3a342d':'#26211c';if(right&&u>28)return '#030303';return hash2(wx,v,1732)>.992?'#1d1a16':'#080706'})}
function cliffPitAt(x,y){return cliffHollow(cliffZone(x,y))||cliffZone(x,y)==='x'&&state.map[y]?.[x]===TT.VOID}
function drawCliffWell(px,py,x,y){const h=cliffH(x,y-1)??cliffH(x,y-2)??3,face=cliffPitAt(x,y-1)?0:1,l=cliffPitAt(x-1,y)?0:1,r=cliffPitAt(x+1,y)?0:1;
  X.drawImage(cliffPitSprite(`well|${face}|${l}|${r}|${h}|${x}`,face,l,r,CLIFF_FACE[h]||CLIFF_FACE[3],x),px,py)}
// a shaft: steel guide rails along its walls, hoist chains hanging in it
function cliffShaftSprite(dx,w,face,x){return cliffSprite(`shaft|${dx}|${w}|${face}|${x}`,32,32,(u,v)=>{
  if(face&&v<12){if(v===0)return '#6e685d';if(v===1)return '#a49d8e';if(v===2)return '#858073';if(v===3)return '#1c1915';const c=(v%4===0)?'#2a2620':(u+v*3)%9===0?'#3a352f':'#4e483f';const t=(v-4)/9;if(t<1)return cliffFade(c,t,u,v)}
  const railL=dx===0,railR=dx===w-1,ru=railL?u-10:railR?21-u:-1;
  if(ru>=0&&ru<=7){if(ru===0||ru===7)return ru===0?'#8a7e6c':'#2c2622';if(ru===1||ru===6)return ru===1?'#5e554a':'#3a332c';if(v%16===4&&(ru===3||ru===4))return ru===3?'#b0a084':'#6d6255';return '#241f1a'}
  if(railL&&u<10||railR&&u>21){const row=Math.floor(v/8),bx=(u+(row%2)*8)%16;return v%8===0||bx===0?'#0f0d0b':cliffRamp(['#15120f','#1a1613','#1f1a16'],hash2(Math.floor((u+(row%2)*8)/16)+dx*7,row,1742),u,v)}
  const chain=w>3?(dx===1||dx===w-2):dx===1;if(chain){const m=v%12,cu=u-15.5;if(m<8){const r=Math.hypot(cu/3,(m-3.5)/3.8);if(r<1.1&&r>.62)return cu<0?'#9a8e7a':r>.9?'#2e2822':'#5e554a'}else if(Math.abs(cu)<1)return u===15?'#7a6e5e':'#3e372f'}
  return hash2(dx*32+u+x,v,1741)>.993?'#1d1a16':'#0b0908'})}
function drawCliffShaft(px,py,x,y,x0,w){X.drawImage(cliffShaftSprite(x-x0,w,cliffHollow(cliffZone(x,y-1))?0:1,x),px,py)}
function cliffPlank(gu,gv,horizontal,seed){const a=horizontal?gv:gu,b=horizontal?gu:gv,band=Math.floor(a/8),la=a%8,seg=Math.floor((b+band*29)/56),lb=(b+band*29)%56,h=hash2(band,seg,seed);
  if(la===0||lb===0)return '#2e2014';if(la===1)return '#9a7a50';if(lb===3&&(la===3||la===5))return '#c8b090';if(lb===2&&(la===3||la===5))return '#3a2a18';
  return cliffRamp(['#5e4329','#68492d','#735132','#7d5937','#87613c'],.15+h*.5+cliffNoise(horizontal?gu/16:gu/1.5,horizontal?gv/1.5:gv/16,seed+1)*.35,gu,gv)}
// the east lift's deck: planks in an iron frame, a pulley ring in the middle
function cliffLiftSprite(dx,dy){return cliffSprite(`lift|${dx}|${dy}`,32,32,(u,v)=>{const gu=dx*32+u,gv=dy*32+v,e=Math.min(gu,gv,95-gu,95-gv);
  if(e<4){if(e===0)return '#1a1816';if(e===1)return '#6a645a';if((gu+gv)%12===6&&e===2)return '#c0aa80';return e===2?'#3e3a35':'#2a2724'}
  const r=Math.hypot(gu-47.5,gv-47.5);if(r<11&&r>6){const lit=(gu-47.5)+(gv-47.5)<0;return r<7||r>10?'#5a4520':lit?'#e8cc7a':'#a8843e'}if(r<=6)return r<2.5?'#3a3632':'#1e1b18';
  return cliffPlank(gu,gv,true,1751)})}
// 대승강장: a 7×5 deck walled west, east and south by a lacquered parapet with gold caps, lanterns at the back corners and a taegeuk in its middle
function cliffEntrySprite(dx,dy,frame){return cliffSprite(`entry|${dx}|${dy}|${frame}`,32,32,(u,v)=>{const gu=dx*32+u,gv=dy*32+v,side=dx===0||dx===6,back=dy===4;
  if(side&&back){const cu=u-15.5,cv=v-15.5,r=Math.max(Math.abs(cu),Math.abs(cv));if(r>13.5)return r>14.5?'#1a1410':'#c9a14a';if(r>11.5)return r>12.5?'#6e2318':'#9a3324';
    if(Math.abs(cu)<1||Math.abs(cv)<1)return '#5a1a12';const g=Math.hypot(cu,cv)/11;return g<.35?(frame?'#fff8e0':'#fff0c8'):g<.7?(frame?'#ffd890':'#f8c870'):(frame?'#e89a50':'#d88a40')}
  if(side){const ru=dx===0?u:31-u,post=gv%32<6;
    if(ru<4)return ru===0?'#141210':ru===1?'#4a4540':'#2a2724';
    if(ru<22){if(post){const pv=gv%32;if(pv===0||pv===5)return '#6e5320';return ru<8?'#f0d890':ru>18?'#8a6a28':'#c9a14a'}const t=(ru-4)/18;return t<.12?'#5e1a12':t<.3?'#c45a42':t<.6?'#a63a2c':t<.9?'#8e2f22':'#6e2318'}
    if(ru<26)return ru===22?'#3a120c':cliffMul(cliffPlank(gu,gv,false,1761),.55);return cliffPlank(gu,gv,false,1761)}
  if(back){if(v<4)return v===0?cliffMul(cliffPlank(gu,gv,false,1761),.6):'#3a120c';if(v<6)return v===4?'#f0d890':'#c9a14a';if(v<15){const t=(v-6)/9;return t<.25?'#c45a42':t<.7?'#a63a2c':'#8e2f22'}
    if(v===15)return '#c9a14a';if(v<26){const m=gu%16;const dm=Math.abs(m-8)+Math.abs(v-20.5);if(dm<1.5)return '#f0d890';if(dm<3)return '#c9a14a';if(v===16||v===25)return '#8e2f22';return m<2?'#2f5650':v<21?'#4f8f7c':'#3e7a64'}
    if(v<28)return '#a63a2c';return v===31?'#140c08':'#3a1a12'}
  const cu=gu-112,cv=gv-64,r=Math.hypot(cu,cv);
  if(r<24){if(r>=21){const lit=cu+cv<0;return r>=23?'#4a3818':lit?(r<22?'#f0d890':'#c9a14a'):(r<22?'#a8843e':'#7a5e28')}if(r>=20)return '#2a1c12';
    const red=Math.hypot(cu+10,cv)<10?true:Math.hypot(cu-10,cv)<10?false:cv<0;const sh=(cu+cv)/40;return red?cliffMix('#b8402e','#7a2420',.5+sh):cliffMix('#3a5a92','#1e3462',.5+sh)}
  if(gv<4)return gv===0?'#141210':gv===1?'#5a554c':(gu%12===6?'#d8b45a':'#2e2b27');
  return cliffPlank(gu,gv,false,1761)})}
function cliffPanelSprite(mode,x){return cliffSprite(`panel|${mode}|${x}`,32,32,(u,v)=>{const e=Math.min(u,v,31-u,31-v);
  if(e<3){const glint=mode==='next';if(e===0)return glint?'#ffe9a8':'#2a1e10';if(e===1)return u<v?(glint?'#fff4c8':'#c8a050'):(glint?'#e8c070':'#6a4e22');return glint?'#f0c860':'#8a6a32'}
  if(mode!=='lit'){if(e===3)return mode==='next'?'#5a4520':'#1a140c';return null}
  if(e===3)return '#6a4e22';const lat=(u-3)%7===0||(v-3)%7===0;if(lat)return (u-3)%7===0&&(v-3)%7===0?'#e8c070':'#b8803c';
  const r=Math.hypot(u-15.5,v-15.5)/14;return cliffRamp(['#fffcf0','#fff6dc','#fde9b8','#f8d890','#f2c070'],r,u,v)})}
function drawCliffLightPanel(px,py,x,y,lit,now){const q=state.floor16,c=q.light.cells.find(c=>c.x===x&&c.y===y);
  if(lit){X.drawImage(cliffPanelSprite('lit',x),px,py);return}const next=c&&cliffLightLit(q,c,q.round+1)&&Math.floor(now/260)%2===0;
  drawCliffWell(px,py,x,y);X.drawImage(cliffPanelSprite(next?'next':'dark',x),px,py)}
// the great wall: an iron-banded timber leaf that rises out of a slot; its pip lights for each round left before it opens
function cliffSlamSprite(closed,pip,x,warn=0){return cliffSprite(`slam|${closed}|${pip}|${x}|${warn}`,32,32,(u,v)=>{const wx=x*32+u;
  if(!closed){if(v<12||v>19)return null;if(v===12)return warn?'#e8a050':'#a89878';if(v===13)return warn?'#9a4a24':'#5a4c38';if(v===19)return '#3a3228';if(warn&&v>=14&&v<=15&&(wx>>2)%2===0)return '#c8582a';return '#120e0a'}
  if(v===0||v===31)return '#140e09';if(v===1)return '#8a6440';
  if(v>=4&&v<=8||v>=23&&v<=27){const top=v===4||v===23,bot=v===8||v===27;if((wx%8===4)&&(v===6||v===25))return '#d8c08a';if((wx%8===5)&&(v===6||v===25))return '#6a5a3a';return top?'#6a6a70':bot?'#1e1e22':'#3a3a40'}
  const cu=u-15.5,cv=v-15.5,r=Math.hypot(cu,cv);if(r<5.5){if(r>4)return cu+cv<0?'#d8b45a':'#7a5e28';return pip?(r<2?'#fff4c0':'#ffc860'):(r<2?'#4a3420':'#2e2014')}
  const pl=wx%8;if(pl===0)return '#24170e';if(pl===1)return '#8a6440';return cliffRamp(['#4e321c','#583a21','#634227','#6e4a2c'],.2+hash2(wx>>3,0,1781)*.4+cliffNoise(wx/1.4,v/12,1782)*.4,wx,v)})}
function drawCliffSlam(px,py,x,y,closed){const s=state.floor16.slam,i=s.cells.findIndex(c=>c.x===x&&c.y===y),left=s.period-(state.floor16.round%s.period);
  if(!closed)X.drawImage(cliffFloor('f',x,y),px,py);X.drawImage(cliffSlamSprite(closed?1:0,closed&&i<left?1:0,x,!closed&&s.warn&&Math.floor((FX.frameNow||performance.now())/180)%2===0?1:0),px,py)}
const CLIFF_STEP=Object.freeze({4:['#ddd5c5','#c8bfad','#b8af9d','#8a8170','#6a6252'],3:['#ffffff','#f0ece4','#e2ddd2','#a9a294','#878073'],2:['#bcb5a8','#aaa396','#9c9588','#6e685d','#58534a'],1:['#8d867c','#7a736a','#6c665d','#4a443d','#38332d'],0:['#6a635a','#55504a','#4a453f','#2f2b26','#221f1b']});
function cliffStairSprite(h,L,R,x){const C=CLIFF_STEP[h]||CLIFF_STEP[2];return cliffSprite(`stair|${h}|${L}|${R}|${x}`,32,32,(u,v)=>{
  if(L&&u<4)return u===0?'#1e1a16':u===3?'#2a2520':C[3];if(R&&u>27)return u===31?'#1e1a16':u===28?'#2a2520':C[4];
  const s=v%8;if(s===0)return C[0];if(s<5)return cliffRamp(C.slice(1,3),cliffNoise((x*32+u)/5,v/3,1791),u,v);if(s===5)return C[3];return C[4]})}
// balustrade around a well, from above: a rail with posts every half cell
function cliffRailSprite(mask,marble){const R=marble?['#ffffff','#f1ece1','#d8d2c4','#a9a294','#6e685d']:['#c4bdb0','#a9a294','#918a7c','#6a6358','#45403a'];return cliffSprite(`rail|${mask}|${marble}`,32,32,(u,v)=>{
  const run=(a,b,along)=>{const post=along%16>=6&&along%16<=9;if(post&&a>=-2&&a<=5)return a===-2?R[4]:a===-1?R[1]:along%16===6?R[0]:along%16===9?R[3]:R[2];if(a>=0&&a<=3)return a===0?R[0]:a===3?R[4]:a===1?R[1]:R[2];return null};
  let c=null;if(mask&1)c=run(v-23,0,u);if(!c&&mask&2)c=run(v-1,0,u);if(!c&&mask&4)c=run(u-25,0,v);if(!c&&mask&8)c=run(u-3,0,v);return c})}

// ---------------- arrow slits, the aim they put on a cell, the wardens' eyes ----------------
// an arrow loop seen from above: an embrasure splayed wide on the room side, narrowing through the wall to a slot; the slot glows while it holds an aim
function cliffSlitSprite(dir,hot){return cliffSprite(`slit|${dir}|${hot}`,32,32,(u,v)=>{const [a,b]=dir==='N'?[v,u]:dir==='S'?[31-v,u]:dir==='W'?[u,v]:[31-u,v],c=Math.abs(b-15.5),half=a<14?7-a*.42:1.4;
  if(a>24)return null;if(c<half){if(a>=14)return hot?(c<.7?'#ffe0a0':'#d8602e'):'#050404';return cliffDither(u,v)<a/16?'#0b0908':'#1a1511'}
  if(c<half+1.2)return a<14?(b<15.5?'#a59a86':'#3a2e24'):hot?'#7a3a20':'#5a5043';return null})}
function cliffSlitDir(x,y){const room=z=>z==='o'||z==='t';return room(cliffZone(x,y-1))?'N':room(cliffZone(x,y+1))?'S':room(cliffZone(x-1,y))?'W':'E'}
// the cell a slit has marked: red corner brackets and a cross, drawn under whoever stands there
function cliffAimSprite(f){return cliffSprite(`aim|${f}`,32,32,(u,v)=>{const e=Math.min(u,v,31-u,31-v),cu=Math.abs(u-15.5),cv=Math.abs(v-15.5),corner=Math.min(u,31-u)<8&&Math.min(v,31-v)<8;
  if(e<2&&corner)return e===0?'#5a1a10':f?'#ff6a4a':'#d8402a';const d=Math.abs(cu-cv);if(d<1.2&&cu<7&&cu>2)return f?'#ff8a5a':'#c8402a';return null})}
// a warden about to step: a jade ring of light on the floor under it
function cliffWardenSprite(){return cliffSprite('warden',32,32,(u,v)=>{const r=Math.hypot(u-15.5,(v-22)*1.8);if(r>13.5||r<10)return null;return r>12.5||r<11?'#2f5650':cliffDither(u,v)<.6?'#8fd8c0':'#4f8f7c'})}
function drawCliffMarks(px,py,x,y,now){const q=state.floor16;
  for(const v of q.volleys||[])if(v.aim&&v.aim.x===x&&v.aim.y===y)X.drawImage(cliffAimSprite(Math.floor(now/160)%2),px,py);
  if(q.guards?.armed&&q.guards.stones.some(s=>s.x===x&&s.y===y))X.drawImage(cliffWardenSprite(),px,py)}

// ---------------- the tile pass ----------------
const CLIFF_FLOOR_OF=Object.freeze({I:'o',O:'c',K:'g',A:'d',x:'d',t:'d',P:'d',n:'a',Q:'a',B:'a',Y:'c',J:'f'});
function cliffFloorZoneAt(x,y,z){if(CLIFF_FLOOR_OF[z])return CLIFF_FLOOR_OF[z];
  if(z==='D'){for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const n=cliffZone(x+dx,y+dy);if(CLIFF_FLOOR[n])return n}return 'd'}return CLIFF_FLOOR[z]?z:'d'}
function drawCliffTile(base,t,px,py,x,y,time,props){
  const z=cliffZone(x,y),now=FX.frameNow||performance.now(),tile=state.map[y][x];
  if(z==='E'){const r=(state.rafts||[]).find(r=>r.f16Lift==='entry');if(r&&x>=r.x&&x<r.x+7&&y>=r.y&&y<r.y+5)X.drawImage(cliffEntrySprite(x-r.x,y-r.y,Math.floor(now/300)%2),px,py);else drawCliffShaft(px,py,x,y,26,7);return true}
  if(z==='%'){X.drawImage(cliffWallTop(x,y,'W'),px,py);X.drawImage(cliffSlitSprite(cliffSlitDir(x,y),(state.floor16.volleys||[]).some(v=>v.aim&&v.from?.x===x&&v.from?.y===y)?1:0),px,py);return true}
  if(z==='x'&&tile===TT.VOID){drawCliffWell(px,py,x,y);return true}
  if(z==='#'||z==='W'||tile===TT.WALL&&!'RG'.includes(z)){X.drawImage(cliffWallTop(x,y,z==='#'?'#':'W'),px,py);return true}
  if(z==='R'){X.drawImage(cliffRetaining(x,y),px,py);return true}
  if(z==='v'){drawCliffWell(px,py,x,y);return true}
  if(z==='L'){drawCliffLightPanel(px,py,x,y,tile===TT.MOON_STONE,now);return true}
  if(z==='l'){drawCliffShaft(px,py,x,y,state.floor16.plan.lift.x,3);const r=(state.rafts||[]).find(r=>r.f16Lift==='lift'&&x>=r.x&&x<r.x+3&&y>=r.y&&y<r.y+3);if(r)X.drawImage(cliffLiftSprite(x-r.x,y-r.y),px,py);return true}
  if(z==='G'){drawCliffSlam(px,py,x,y,tile===TT.WALL);return true}
  if(z==='S')X.drawImage(cliffStairSprite(cliffH(x,y)??2,cliffZone(x-1,y)!=='S'?1:0,cliffZone(x+1,y)!=='S'?1:0,x),px,py);
  else X.drawImage(cliffFloor(cliffFloorZoneAt(x,y,z),x,y,cliffShadowMask(x,y)),px,py);
  // the front of the wall to the north stands over the top of this cell, under any furniture drawn later in the prop pass
  if('#W%'.includes(cliffZone(x,y-1)))drawCliffWallFront(x,y-1);
  drawCliffMarks(px,py,x,y,now);
  let rail=0;if(z!=='S'&&z!=='x'){if(cliffHollow(cliffZone(x,y+1)))rail|=1;if(cliffHollow(cliffZone(x,y-1)))rail|=2;if(cliffHollow(cliffZone(x+1,y)))rail|=4;if(cliffHollow(cliffZone(x-1,y)))rail|=8}
  if(rail&&!'lE'.includes(cliffZone(x,y+1))&&!'lE'.includes(cliffZone(x,y-1)))X.drawImage(cliffRailSprite(rail,(cliffH(x,y)??0)>=3?1:0),px,py);
  // gates, doors, the exit and every piece of furniture keep the game's own art; the two switches are drawn by the authored-switch art
  if(tile===TT.SWITCH)drawAuthoredTerrain(tile,px,py,x,y,time);
  else if(![TT.FLOOR,TT.STONE_PATH,TT.MOON_STONE,TT.WOOD_FLOOR,TT.WALL,TT.VOID].includes(base)){if(!drawSpecialTerrain(base,px,py,x,y,time))drawInteractiveTerrain(base,px,py,x,y,time)}
  if(t!==base&&t!==TT.FLOOR&&t!==TT.WALL&&t!==TT.SWITCH)props.push({t,px,py,x,y});
  return true;
}
