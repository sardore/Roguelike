// The people of the inn and beyond: guards, bandits, archers, the dead. One small painter lays parts on a 32x36 pixel grid and
// shades each from the upper left, so every one of them is crisp at any zoom; the figures below only say what they wear and hold.
const FOLK_INK='#17110f',FOLK_SKIN='#d2a37c',FOLK_IRON='#aab4b8',FOLK_WOOD='#7d5433';
function mixHex(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function folkPainter(){
 const W=32,H=36,grid=new Array(W*H).fill(null),inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H,
 lay=(cells,color,flat)=>{
  const mask=new Set(cells.map(([x,y])=>y*W+x));if(!mask.size)return;
  let x0=99,x1=0,y0=99,y1=0;for(const[x,y]of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const light=mixHex(color,'#fff0cc',.30),dark=mixHex(color,'#1a1018',.40),has=(x,y)=>inside(x,y)&&mask.has(y*W+x);
  // a part throws a thin shade on whatever it lies over
  if(!flat)for(const[x,y]of cells)for(const[a,b]of[[1,0],[0,1]]){const i=(y+b)*W+x+a;if(inside(x+a,y+b)&&!mask.has(i)&&grid[i])grid[i]=mixHex(grid[i],'#130c12',.45)}
  for(const[x,y]of cells){
   let tone=color;
   if(!flat){const across=(x-x0)/Math.max(1,x1-x0),down=(y-y0)/Math.max(1,y1-y0);
    if(!has(x,y+1)&&y1-y0>2||!has(x+1,y)&&x1-x0>1||across*.65+down*.35>.74)tone=dark;
    else if(!has(x,y-1)||!has(x-1,y)&&x1-x0>2)tone=light}
   grid[y*W+x]=tone;
  }
 },
 poly=pts=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let on=false;const px=x+.5,py=y+.5;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)on=!on}if(on)out.push([x,y])}return out},
 box=(x,y,w,h)=>{const out=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(inside(x+a,y+b))out.push([x+a,y+b]);return out},
 disc=(cx,cy,rx,ry)=>{const out=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)out.push([x,y]);return out},
 stroke=(x0,y0,x1,y1,w)=>{const out=new Map(),n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));for(let i=0;i<=n;i++){const x=Math.floor(x0+(x1-x0)*i/n),y=Math.floor(y0+(y1-y0)*i/n);for(let a=0;a<w;a++)if(inside(x+a,y))out.set(y*W+x+a,[x+a,y])}return[...out.values()]};
 return{
  P:(color,pts)=>lay(poly(pts),color),B:(color,x,y,w,h)=>lay(box(x,y,w,h),color),E:(color,x,y,rx,ry)=>lay(disc(x,y,rx,ry),color),L:(color,x0,y0,x1,y1,w=1)=>lay(stroke(x0,y0,x1,y1,w),color,w<2),
  F:(color,x,y,w=1,h=1)=>lay(box(x,y,w,h),color,true),
  paint(q){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let c=grid[y*W+x];
    if(!c&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>inside(x+a,y+b)&&grid[(y+b)*W+x+a]))c=FOLK_INK;
    if(c){q.fillStyle=c;q.fillRect(x,y,1,1)}
   }
  }
 };
}
// Shared pieces. `y` carries the breathing of the upper body.
function folkLegs(g,cloth,boot,spread=0){g.P(cloth,[[10-spread,26],[16,26],[15,33],[9-spread,33]]);g.P(cloth,[[16,26],[22+spread,26],[23+spread,33],[17,33]]);g.B(boot,8-spread,32,7,3);g.B(boot,17+spread,32,7,3)}
function folkFace(g,y,skin=FOLK_SKIN,eye='#241712'){g.B(skin,12,y,9,7);g.F(eye,14,y+3,1,2);g.F(eye,18,y+3,1,2);g.F(mixHex(skin,'#5a2b1c',.35),16,y+4,1,2)}
function folkSpear(g,x,top,wood,tip){g.B(wood,x,top+6,2,34-top-6);g.P(tip,[[x+1,top-1],[x+4,top+5],[x+1,top+9],[x-2,top+5]]);g.F('#f6f1dc',x,top+2,1,4)}
function folkBlade(g,x0,y0,x1,y1,w=2){g.L(FOLK_IRON,x0,y0,x1,y1,w);g.L('#f3f6f0',x0,y0,x1,y1,1)}
const FOLK_ART={
 // 벙거지를 쓴 경비, 창고지기, 산채 창병, 두령, 간수
 inn_guard(g,{c,h,ac},b,name){
  const boss=name==='산채 대두령',black=name==='흑기 두령',jail=name==='쇠사슬 간수',store=name==='창고 파수꾼',hill=name==='산채 창병',wide=boss||black||jail?1:0,y=b;
  if(black){g.B(FOLK_WOOD,5,1,2,30);g.P('#231a26',[[7,2],[1,3],[2,8],[0,13],[7,12]]);g.F(ac,3,6,2,3)}
  if(!jail&&!boss&&!store&&!black)folkSpear(g,26,2,FOLK_WOOD,hill?'#b9ae97':ac);
  folkLegs(g,mixHex(c,'#20181a',.35),'#2c211d',wide);
  g.P(c,[[9-wide*2,15+y],[23+wide*2,15+y],[24+wide,28],[8-wide,28]]);
  if(boss||black){g.E(boss?'#8a7a63':'#50424f',8,16+y,5,4);g.E(boss?'#8a7a63':'#50424f',24,16+y,5,4);for(const x of[5,8,22,25])g.F(boss?'#c2b192':'#7d6b7d',x,14+y,1,3)}
  else if(jail){for(let r=0;r<3;r++)for(let x=10;x<23;x+=2)g.F(r%2?'#6d7378':'#878e92',x+(r&1),17+r*3+y,1,2)}
  else{g.P(h,[[9,15+y],[13,15+y],[17,22+y],[14,24+y]]);g.P(h,[[23,15+y],[19,15+y],[15,22+y],[18,24+y]])}
  g.B(jail?'#3a2c26':ac,9-wide,23+y,14+wide*2,3);g.F(mixHex(ac,'#fff0cc',.4),15,23+y,3,3);
  if(!jail&&!boss)g.P(ac,[[13,26+y],[16,26+y],[15,31],[12,30]]);
  // sleeves and hands
  g.P(mixHex(c,'#20181a',.12),[[9-wide*2,16+y],[11-wide,17+y],[9-wide,25+y],[5-wide,24+y]]);g.B(FOLK_SKIN,5-wide,24+y,4,3);
  g.P(mixHex(c,'#20181a',.12),[[23+wide*2,16+y],[21+wide,17+y],[23+wide,24+y],[27+wide,22+y]]);g.B(FOLK_SKIN,24+wide,21+y,4,3);
  folkFace(g,8+y);
  if(boss){g.P('#2b1d17',[[11,12+y],[22,12+y],[20,18+y],[16,20+y],[13,18+y]]);g.F(FOLK_SKIN,14,12+y,5,1);g.B('#2b1d17',11,4+y,11,4);g.B('#b2402f',10,7+y,13,2);g.P('#b2402f',[[10,7+y],[5,9+y],[8,12+y]]);
   g.B(FOLK_WOOD,28,20,2,8);g.P(FOLK_IRON,[[27,19],[31,18],[32,4],[29,1],[26,8]]);g.F('#f3f6f0',30,4,1,13);g.F(ac,27,19,4,1)}
  else if(black){g.P('#3b3440',[[10,9+y],[11,4+y],[21,4+y],[22,9+y]]);g.P(ac,[[10,6+y],[5,0+y],[12,3+y]]);g.P(ac,[[22,6+y],[27,0+y],[20,3+y]]);g.B(ac,10,8+y,13,1);folkBlade(g,28,22,30,4,2);g.B(ac,26,21,5,2)}
  else if(jail){g.P('#5c6468',[[11,3+y],[21,3+y],[23,14+y],[16,17+y],[10,14+y]]);g.F('#120e0e',13,9+y,2,2);g.F('#120e0e',18,9+y,2,2);g.F(ac,13,9+y,1,1);g.F(ac,18,9+y,1,1);for(let i=0;i<4;i++)g.F('#120e0e',13+i*2,13+y,1,2);
   for(let i=0;i<4;i++)g.F(i%2?'#aeb6b8':'#6f777a',26+(i%2),24+i*2,2,2);g.E('#5c6468',27,33,3.4,2.8);g.F('#c9d0d0',25,31,2,1)}
  else if(store){g.P(h,[[10,8+y],[12,4+y],[20,4+y],[23,8+y]]);g.B(c,9,7+y,15,2);g.B(FOLK_WOOD,28,12,2,12);g.P('#d98f36',[[25,14],[32,14],[31,21],[26,21]]);g.F('#ffe9a6',27,16,3,3);g.F('#3a2b20',26,13,6,1);g.F('#3a2b20',26,21,6,1);for(const x of[9,11])g.F('#e0cd8a',x,26,1,4)}
  else if(hill){g.P('#2b1d17',[[11,9+y],[12,4+y],[20,3+y],[22,9+y]]);g.B(ac,10,7+y,13,2);g.P(ac,[[10,7+y],[5,8+y],[7,13+y]]);g.P('#8a7a63',[[8,14+y],[24,14+y],[22,18+y],[10,18+y]])}
  else{g.P('#33261e',[[11,7+y],[12,2+y],[20,2+y],[21,7+y]]);g.P('#33261e',[[5,8+y],[9,6+y],[23,6+y],[28,8+y],[24,10+y],[9,10+y]]);g.B(ac,11,6+y,11,1);g.P('#b2402f',[[20,2+y],[25,0+y],[23,5+y]])}
 },
 // 두건 도둑, 수로 잠복꾼, 산채 칼잡이
 thief(g,{c,h,ac},b,name){
  const y=b,hill=name==='산채 도객',black=name==='흑산채 도객',water=name==='수로 잠복꾼',dark=mixHex(c,'#140e14',.35);
  // low, one leg forward
  g.P(dark,[[9,25],[16,25],[12,33],[5,33]]);g.P(dark,[[16,25],[23,25],[26,33],[19,33]]);g.B('#241b1a',4,32,7,3);g.B('#241b1a',19,32,8,3);g.F(h,6,30,5,1);g.F(h,20,30,5,1);
  g.P(c,[[9,15+y],[22,14+y],[24,27],[8,27]]);g.P(h,[[10,15+y],[14,15+y],[20,25+y],[17,26+y]]);g.B(dark,8,23+y,16,3);g.F(ac,14,23+y,3,3);
  g.P(c,[[9,15+y],[12,17+y],[9,25+y],[4,23+y]]);g.B(FOLK_SKIN,4,22+y,4,3);g.P(c,[[22,15+y],[20,18+y],[25,24+y],[28,21+y]]);g.B(FOLK_SKIN,25,21+y,4,3);
  folkFace(g,8+y,FOLK_SKIN,black?'#f0b0a0':'#241712');
  if(hill){g.B(ac,11,5+y,11,4);g.P(ac,[[11,6+y],[5,5+y],[7,10+y]]);g.P(ac,[[11,7+y],[4,10+y],[8,12+y]]);g.F('#3a261c',13,13+y,7,2);g.P(FOLK_IRON,[[26,22+y],[30,20+y],[32,6+y],[28,8+y]]);g.F('#f6f7ee',30,8+y,1,11);g.F('#c9a35c',25,21+y,5,1)}
  else{
   g.P(c,[[9,9+y],[12,3+y],[18,2+y],[23,6+y],[24,14+y],[21,12+y],[20,8+y],[12,8+y],[11,13+y],[8,14+y]]);g.B(water?ac:mixHex(ac,'#5a2530',.35),11,12+y,11,4);g.P(water?ac:mixHex(ac,'#5a2530',.35),[[11,12+y],[3,13+y],[1,19+y],[6,17+y]]);
   if(black){folkBlade(g,27,22+y,31,8+y,2);folkBlade(g,5,23+y,1,31,2);g.F(ac,25,21+y,5,1)}
   else if(water){g.L(FOLK_WOOD,27,31,27,9+y,2);g.P(FOLK_IRON,[[26,10+y],[29,6+y],[32,9+y],[31,14+y],[29,10+y]]);g.L('#b7cf9a',13,14+y,9,4+y,1);g.F('#9ad0c8',6,30,1,2);g.F('#9ad0c8',23,29,1,2)}
   else{folkBlade(g,28,22+y,31,13+y,2);g.F('#c9a35c',26,21+y,5,1);g.E('#9b7a4b',7,20+y,4,4.5);g.F('#5e452a',5,16+y,4,1)}
  }
 },
 archer(g,{c,h,ac},b,name){
  const y=b,cross=name.includes('쇠뇌수'),dark=mixHex(c,'#140e14',.3);
  // quiver over the shoulder
  g.P(FOLK_WOOD,[[5,10+y],[9,8+y],[12,22+y],[8,24+y]]);for(const x of[4,6,8])g.F(x===6?'#f0e6c8':ac,x,6+y,1,4);
  folkLegs(g,dark,'#2c211d');g.P(c,[[10,15+y],[22,15+y],[24,29],[8,29]]);g.P(h,[[10,15+y],[14,15+y],[13,28],[9,28]]);g.L(FOLK_WOOD,20,15+y,11,24+y,2);g.B('#33261e',9,23+y,14,2);g.F(ac,15,23+y,3,2);
  folkFace(g,8+y);
  if(name==='수목 궁수'){g.P(c,[[8,9+y],[11,4+y],[17,1+y],[22,5+y],[24,9+y]]);g.F(h,12,5+y,6,1);g.P('#a9c97a',[[20,3+y],[26,0+y],[24,6+y]])}
  else if(name.startsWith('흑산채')){g.P(dark,[[9,9+y],[12,3+y],[20,3+y],[23,9+y]]);g.B(ac,11,12+y,11,3)}
  else if(name.startsWith('산채')){g.B(ac,11,5+y,11,3);g.P(ac,[[11,6+y],[5,5+y],[7,10+y]]);g.P('#2b1d17',[[12,5+y],[13,2+y],[20,2+y],[21,5+y]])}
  else{g.P(h,[[4,9+y],[16,2+y],[28,9+y],[22,10+y],[10,10+y]]);g.F(dark,10,8+y,13,1)}
  g.P(c,[[9,16+y],[12,17+y],[13,22+y],[8,22+y]]);
  if(cross){g.B(FOLK_WOOD,10,20+y,18,3);g.F('#a07a4c',10,20+y,17,1);g.L(FOLK_IRON,24,12+y,27,20+y,2);g.L(FOLK_IRON,27,22+y,24,30+y,2);g.F('#e8e0c8',18,19+y,13,1);g.F(ac,30,18+y,1,3);g.B(FOLK_SKIN,12,21+y,4,3);g.B(FOLK_SKIN,20,22+y,4,3)}
  else{
   for(const[x,yy]of[[24,5],[26,6],[27,8],[28,10],[29,13],[29,16],[29,19],[28,22],[27,25],[26,27],[24,29]])g.F(FOLK_WOOD,x,yy+y,2,3);for(const[x,yy]of[[27,8],[29,13],[29,17],[28,22]])g.F('#b98650',x,yy+y,1,3);
   g.L('#e9dfc4',24,6+y,19,18+y,1);g.L('#e9dfc4',19,18+y,24,31+y,1);g.F('#e9dfc4',18,18+y,13,1);g.F(ac,30,17+y,2,3);g.B(FOLK_SKIN,16,17+y,4,3);g.P(c,[[22,16+y],[27,17+y],[27,20+y],[21,21+y]]);g.B(FOLK_SKIN,26,17+y,3,3)}
 },
 // 갑옷과 장방패, 창
 guard(g,{c,h,ac},b){
  const y=b;folkSpear(g,26,1,FOLK_WOOD,FOLK_IRON);folkLegs(g,mixHex(c,'#20181a',.3),'#2a2321',1);
  g.P(c,[[8,15+y],[24,15+y],[25,29],[7,29]]);for(let r=0;r<4;r++)for(let x=9;x<24;x+=3)g.F(r%2?h:mixHex(h,'#fff0cc',.2),x+(r&1),17+r*3+y,2,2);
  g.E(h,8,16+y,4,3);g.E(h,24,16+y,4,3);g.B(FOLK_SKIN,24,21+y,4,3);folkFace(g,9+y);
  g.P('#5a5f62',[[10,9+y],[11,5+y],[16,2+y],[21,5+y],[22,9+y]]);g.B('#454a4d',8,8+y,17,2);g.F('#c9d0d0',13,5+y,3,1);g.B('#b2402f',16,0+y,1,3);g.P('#454a4d',[[9,10+y],[12,10+y],[12,16+y],[9,15+y]]);g.P('#454a4d',[[21,10+y],[24,10+y],[24,15+y],[21,16+y]]);
  g.P(FOLK_WOOD,[[2,15],[13,15],[14,29],[8,34],[1,29]]);g.F(ac,3,17,9,1);g.F(ac,3,27,9,1);g.E(ac,8,22.5,3,3);g.F('#7d3a2c',7,21,2,3);
 },
 drunk(g,{c,h,ac},b){
  const y=b;g.P('#4b4238',[[9,26],[16,26],[13,33],[7,33]]);g.P('#4b4238',[[15,26],[22,26],[25,33],[18,33]]);g.B('#2c211d',5,32,7,3);g.B('#2c211d',19,32,7,3);
  g.P(c,[[7,16+y],[21,14+y],[25,27],[8,29]]);g.P(FOLK_SKIN,[[12,15+y],[17,15+y],[18,26+y],[13,27+y]]);g.F('#a8694a',14,20+y,3,1);g.B(ac,9,25+y,15,2);
  g.P(c,[[8,16+y],[11,18+y],[7,26+y],[3,24+y]]);g.B(FOLK_SKIN,3,24+y,4,3);
  g.B(FOLK_SKIN,10,7+y,9,8);g.F('#241712',11,10+y,2,1);g.F('#241712',16,10+y,2,1);g.F('#e0705a',10,12+y,2,1);g.F('#e0705a',17,12+y,2,1);g.F('#d8584a',14,11+y,1,2);g.F('#5a2018',13,13+y,3,1);
  g.P('#2b1d17',[[9,9+y],[9,5+y],[14,3+y],[20,5+y],[19,8+y],[13,7+y]]);g.B('#2b1d17',13,1+y,3,3);g.F(ac,13,3+y,3,1);g.F('#2b1d17',19,9+y,1,4);
  // raised gourd, spilling
  g.P(c,[[20,14+y],[22,17+y],[27,13+y],[25,10+y]]);g.B(FOLK_SKIN,25,9+y,4,3);g.E('#b9803f',27,5+y,3,3);g.E('#c8904a',28,1.8+y,2,2);g.F('#f0c987',26,4+y,1,2);g.F('#cfe4ec',23,5+y,1,2);g.F('#cfe4ec',21,8+y,1,2);
 },
 servant(g,{c,h,ac},b){
  const y=b;g.B('#2c211d',10,32,6,3);g.B('#2c211d',17,32,6,3);g.P('#d9cba8',[[10,15+y],[22,15+y],[25,33],[8,33]]);g.P(c,[[10,15+y],[13,15+y],[14,31],[8,31]]);g.P(c,[[22,15+y],[19,15+y],[19,31],[25,31]]);g.B(ac,10,21+y,13,2);g.P(ac,[[15,23+y],[17,23+y],[18,29],[15,30]]);
  folkFace(g,7+y,'#dcb189');g.P('#2b1d17',[[11,8+y],[11,4+y],[15,2+y],[20,3+y],[22,8+y],[19,6+y],[13,6+y]]);g.E('#2b1d17',16.5,2+y,2.5,2);g.F(h,14,3+y,5,1);
  g.P(c,[[10,16+y],[12,18+y],[9,23+y],[5,21+y]]);g.P(c,[[22,16+y],[20,18+y],[24,23+y],[28,21+y]]);g.B('#dcb189',5,20+y,3,3);g.B('#dcb189',25,20+y,3,3);
  g.B(FOLK_WOOD,3,19+y,26,2);g.F('#b98650',3,19+y,25,1);g.B('#e8e4d4',7,15+y,4,4);g.F('#7fa0a8',7,16+y,4,1);g.E('#c9704a',23,16+y,3.4,3);g.F('#f2e6cc',22,11+y,1,2);g.F('#f2e6cc',24,10+y,1,2);
 },
 ghoul(g,{c,h,ac},b,name){
  const y=b,skin=mixHex(h,'#8d9a86',.35);
  g.P(c,[[10,26],[16,26],[12,33],[7,33]]);g.P(c,[[16,26],[22,26],[25,33],[19,33]]);g.B(skin,5,32,7,3);g.B(skin,20,32,7,3);g.F('#e6dcc0',4,34,2,1);g.F('#e6dcc0',26,34,2,1);
  // hunched back, ribs, sagging belly
  g.P(skin,[[7,14+y],[15,10+y],[24,14+y],[24,27],[9,28]]);for(let i=0;i<3;i++){g.F(mixHex(skin,'#1a1018',.45),11,17+i*2+y,4,1);g.F(mixHex(skin,'#1a1018',.45),18,17+i*2+y,4,1)}g.P(c,[[8,23+y],[24,23+y],[25,28],[20,31],[16,28],[11,31],[7,28]]);
  g.P(skin,[[7,14+y],[11,17+y],[7,28],[2,28]]);g.P(skin,[[24,14+y],[21,17+y],[26,28],[30,27]]);for(const x of[1,3,5,26,28,30])g.F('#efe6cb',x,29,1,3);
  g.P(skin,[[10,8+y],[13,4+y],[20,4+y],[23,8+y],[21,16+y],[12,16+y]]);g.F('#1a0f0e',12,8+y,3,3);g.F('#1a0f0e',18,8+y,3,3);g.F(ac,13,9+y,1,1);g.F(ac,19,9+y,1,1);g.F('#2a0f0f',12,12+y,9,3);for(const x of[12,14,16,18,20]){g.F('#efe6cb',x,12+y,1,1);g.F('#efe6cb',x-(x>12?1:0),14+y,1,1)}g.L('#3a302a',12,4+y,9,8+y);g.L('#3a302a',20,4+y,24,9+y);
  if(name==='곡물 식귀'){g.P('#c9a55e',[[4,17+y],[10,15+y],[12,24+y],[5,26+y]]);g.F('#7d5433',5,16+y,5,1);for(const[x,yy]of[[4,30],[8,33],[13,32],[22,31]])g.F('#e6c878',x,yy,1,1)}
 },
 jiangshi(g,{c,h,ac},b){
  const y=b,skin='#93a89a';g.B('#1f2326',10,31,6,4);g.B('#1f2326',17,31,6,4);g.F('#d9d4c0',10,33,6,1);g.F('#d9d4c0',17,33,6,1);
  g.P(c,[[9,15+y],[23,15+y],[25,32],[8,32]]);g.P(h,[[14,15+y],[19,15+y],[19,32],[14,32]]);g.F(ac,16,17+y,1,14);g.E(ac,16.5,21+y,3,3);g.F('#8d3a2e',16,20+y,1,2);g.F(ac,8,30,17,1);
  // both arms held straight out
  g.P(c,[[9,15+y],[12,20+y],[4,22+y],[3,17+y]]);g.P(c,[[23,15+y],[20,20+y],[28,22+y],[29,17+y]]);g.B(ac,2,17+y,2,5);g.B(ac,28,17+y,2,5);g.B(skin,0,18+y,3,3);g.B(skin,29,18+y,3,3);g.F('#efe6cb',0,21+y,1,2);g.F('#efe6cb',2,21+y,1,2);g.F('#efe6cb',29,21+y,1,2);g.F('#efe6cb',31,21+y,1,2);
  g.B(skin,12,7+y,9,8);g.F('#1a0f0e',13,10+y,2,2);g.F('#1a0f0e',18,10+y,2,2);g.F('#5a2a2a',14,13+y,5,1);g.F('#efe6cb',14,13+y,1,2);g.F('#efe6cb',18,13+y,1,2);
  g.P('#22282b',[[8,7+y],[11,5+y],[22,5+y],[25,7+y],[22,8+y],[11,8+y]]);g.P('#22282b',[[12,5+y],[13,1+y],[20,1+y],[21,5+y]]);g.E('#b2402f',16.5,1+y,2,1.4);
  g.B('#e8cf6e',15,5+y,4,8);g.F('#b2402f',16,6+y,2,1);g.F('#b2402f',16,8+y,1,3);g.F('#b2402f',17,9+y,1,1);
 },
 reaper(g,{c,h,ac},b){
  const y=b;g.L(FOLK_WOOD,27,33,25,6,2);g.P(FOLK_IRON,[[27,7],[23,2],[14,2],[9,7],[16,5],[23,6]]);g.F('#f3f6f0',14,2,8,1);
  g.P(c,[[10,14+y],[21,14+y],[26,26],[24,33],[21,30],[18,34],[15,30],[12,34],[9,30],[6,32],[7,24]]);g.P(h,[[10,15+y],[13,15+y],[11,29],[8,29]]);g.L(ac,16,17+y,13,28);g.F(ac,12,22+y,2,1);g.F(ac,15,25+y,2,1);g.F(ac,17,20+y,2,1);
  g.P(c,[[20,15+y],[26,17+y],[27,21+y],[21,22+y]]);g.B('#b9c4a8',24,17+y,4,3);
  g.B('#1a211c',12,8+y,8,7);g.F(ac,13,10+y,2,2);g.F(ac,17,10+y,2,2);g.P('#a78b58',[[3,9+y],[11,3+y],[16,1+y],[21,3+y],[28,9+y],[22,10+y],[9,10+y]]);g.F('#7d6640',7,8+y,18,1);g.F('#d9c08a',12,4+y,5,1);g.E('#cf7f8e',21,6+y,1.6,1.6);
 },
 widow(g,{c,h,ac},b){
  const y=b;g.P(c,[[11,15+y],[21,15+y],[24,24],[28,34],[21,32],[16,35],[11,32],[4,34],[8,24]]);g.P(h,[[13,17+y],[16,18+y],[14,32],[9,32]]);g.B(ac,11,20+y,11,2);
  for(const s of[-1,1]){const x=v=>16+s*v;g.P(c,[[x(5),15+y],[x(12),20+y],[x(14),30+y],[x(9),27+y],[x(4),21+y]]);g.F(ac,Math.min(x(14),x(12)),28+y,2,1);g.B('#e8cfd0',s<0?3:26,27+y,3,3);for(let i=0;i<3;i++)g.F('#d9a0b8',(s<0?2:26)+i*2-(s<0?0:1),30+y,1,3)}
  g.B('#ead6d2',12,7+y,9,8);g.F('#5a1f38',13,10+y,2,1);g.F('#5a1f38',18,10+y,2,1);g.F('#c8385a',13,11+y,1,3);g.F('#c8385a',19,11+y,1,3);g.F('#a02848',16,13+y,2,1);
  g.P('#1f1420',[[10,17+y],[10,6+y],[13,2+y],[20,2+y],[23,6+y],[23,17+y],[21,14+y],[21,7+y],[17,6+y],[12,8+y],[12,15+y]]);g.L(ac,20,4+y,26,1+y);g.F('#f2d9a0',25,1+y,2,2);g.F('#f2d9a0',26,4+y,1,2);
 },
 silk(g,{c,h,ac},b){
  const y=b;for(const s of[-1,1]){const x=v=>16+s*v;g.P(ac,[[x(5),15+y],[x(12),9+y],[x(15),14+y],[x(13),20+y],[x(15),29+y],[x(11),24+y],[x(10),16+y],[x(5),19+y]])}
  g.P(c,[[11,15+y],[21,15+y],[23,24],[26,33],[20,32],[16,35],[12,32],[6,33],[9,24]]);g.P(h,[[14,15+y],[18,15+y],[19,32],[13,32]]);g.B(ac,10,20+y,12,3);g.P(ac,[[14,23+y],[18,23+y],[17,31],[15,31]]);
  g.B('#efd6c6',12,7+y,8,8);g.F('#efe3ee',11,9+y,10,3);g.F('#c9a3bb',11,11+y,10,1);g.P('#efe3ee',[[21,9+y],[27,7+y],[25,12+y]]);g.F('#c04462',15,13+y,2,1);
  g.P('#3a2230',[[11,9+y],[11,5+y],[14,3+y],[19,3+y],[21,5+y],[21,9+y],[18,6+y],[14,6+y]]);g.E('#3a2230',12,3+y,2.6,2.6);g.E('#3a2230',20,3+y,2.6,2.6);g.F(ac,12,4+y,1,1);g.F(ac,20,4+y,1,1);
 },
 priest(g,{c,h,ac},b){
  const y=b;g.B(ac,27,8,2,26);g.E(ac,28,5,3.6,3.6);g.F('#2a1c30',27,4,2,2);g.F('#fff3c0',26,2,2,1);
  g.P(c,[[10,14+y],[22,14+y],[25,25],[27,33],[22,31],[19,34],[16,31],[13,34],[10,31],[5,33],[7,25]]);g.P(h,[[10,14+y],[13,14+y],[13,30],[8,31]]);g.P('#e7dcb8',[[14,14+y],[19,14+y],[19,29],[16,32],[14,29]]);g.F(ac,16,17+y,1,11);g.F(ac,15,19+y,3,1);
  g.P(c,[[22,15+y],[28,18+y],[28,24+y],[21,22+y]]);g.F(ac,26,22+y,3,1);g.B('#b7a9c0',26,18+y,4,3);g.P(c,[[10,15+y],[4,20+y],[4,26+y],[10,23+y]]);g.F(ac,3,25+y,4,1);
  g.B('#1a1220',12,7+y,9,8);g.F(ac,13,10+y,2,2);g.F(ac,18,10+y,2,2);g.P(h,[[10,14+y],[10,7+y],[13,3+y],[20,3+y],[23,7+y],[23,14+y],[21,13+y],[21,8+y],[12,8+y],[12,13+y]]);g.P(ac,[[12,5+y],[13,0+y],[16,3+y],[17,-1+y],[18,3+y],[20,0+y],[21,5+y]]);g.F('#c0404a',16,3+y,1,1);
 },
 statue(g,{c,h,ac},b){
  // a temple guardian in gilt stone: broad, unmoving, both hands on a blade
  const stone=mixHex(c,h,.45);g.P(mixHex(c,'#1a1410',.25),[[6,30],[26,30],[29,35],[3,35]]);g.F(ac,6,31,20,1);g.B(stone,8,24,7,7);g.B(stone,17,24,7,7);
  g.P(stone,[[6,13+b],[26,13+b],[25,26],[7,26]]);for(let r=0;r<3;r++)for(let x=9;x<23;x+=4)g.F(r&1?h:ac,x+(r&1)*2,16+r*3+b,2,2);g.E(h,6,14+b,4.4,4);g.E(h,26,14+b,4.4,4);g.F(ac,4,12+b,4,1);g.F(ac,24,12+b,4,1);
  g.B(stone,10,5+b,12,9);g.F('#241a10',12,8+b,3,2);g.F('#241a10',17,8+b,3,2);g.F('#ffdf7a',13,8+b,1,1);g.F('#ffdf7a',18,8+b,1,1);g.F('#241a10',13,12+b,6,1);g.F('#efe6cb',13,11+b,1,2);g.F('#efe6cb',18,11+b,1,2);g.P(ac,[[9,6+b],[8,1+b],[12,3+b],[16,0+b],[20,3+b],[24,1+b],[23,6+b]]);g.F('#c0504a',15,3+b,2,2);
  g.P(FOLK_IRON,[[14,19],[18,19],[18,30],[16,33],[14,30]]);g.F('#f3f6f0',15,20,1,10);g.B(ac,11,17+b,10,2);g.B(h,12,14+b,8,4);g.L(mixHex(c,'#1a1410',.5),21,20,24,25);
 },
 sentinel(g,{c,h,ac},b){
  const y=b;g.B(FOLK_WOOD,27,8,2,26);g.P(FOLK_IRON,[[26,10],[28,0],[31,5],[31,12],[29,14]]);g.F('#f3f6f0',29,3,1,8);g.F(ac,26,12,4,1);
  folkLegs(g,mixHex(c,'#1a1410',.35),'#33261a',1);g.P(c,[[7,14+y],[25,14+y],[26,29],[6,29]]);for(let r=0;r<4;r++)for(let x=8;x<24;x+=3)g.F(r%2?ac:h,x+(r&1),16+r*3+y,2,2);g.B('#6e2f28',7,25+y,18,2);g.E(ac,16,26+y,3,2.4);
  g.E(h,7,15+y,5,3.6);g.E(h,25,15+y,5,3.6);g.F(ac,4,17+y,6,1);g.F(ac,22,17+y,6,1);g.B('#d2a37c',25,20+y,4,3);
  g.B('#1d1512',11,7+y,11,8);g.F('#ffe08a',13,10+y,2,2);g.F('#ffe08a',18,10+y,2,2);g.P(h,[[9,8+y],[11,3+y],[16,1+y],[21,3+y],[24,8+y]]);g.B(ac,8,7+y,17,2);g.E('#eef6ff',16.5,4+y,2,2);g.P('#a8362c',[[15,1+y],[16,-1+y],[19,0+y],[18,2+y]]);g.P(h,[[9,9+y],[12,9+y],[13,15+y],[9,14+y]]);g.P(h,[[24,9+y],[21,9+y],[20,15+y],[24,14+y]]);
 },
 // 갓등을 단 광부, 돌 주머니와 무릿매
 mine_slinger(g,{c,h,ac},b){
  const y=b;folkLegs(g,'#4a4038','#2c241f');g.P(c,[[9,15+y],[22,15+y],[24,28],[8,28]]);g.P(h,[[9,15+y],[13,15+y],[12,28],[8,28]]);g.L('#c0ab84',11,15+y,20,24+y,2);g.B('#3a3028',9,24+y,14,2);
  g.P('#7a6444',[[17,22+y],[24,22+y],[25,29+y],[17,30+y]]);g.F('#a9aca2',18,21+y,2,2);g.F('#8b8f87',21,20+y,2,2);
  folkFace(g,8+y);g.F('#3b332c',13,13+y,3,1);g.F('#3b332c',18,14+y,2,1);
  g.P('#5b5349',[[10,9+y],[11,4+y],[16,2+y],[21,4+y],[23,9+y]]);g.B('#7c7264',8,8+y,17,2);g.E('#8d7a4e',17,5.5+y,2.6,2.6);g.F('#ffe9a6',16,4+y,2,2);
  g.P(c,[[9,16+y],[12,18+y],[8,25+y],[4,23+y]]);g.B(FOLK_SKIN,4,22+y,4,3);g.P(c,[[21,15+y],[23,19+y],[28,14+y],[26,11+y]]);g.B(FOLK_SKIN,26,10+y,4,3);
  g.L('#c9b48c',27,10+y,22,2+y);g.L('#c9b48c',29,10+y,26,1+y);g.E('#a2a59c',24.5,1.8+y,2.6,2.2);
 },
 puppet(g,{c,h,ac},b){
  const y=b,wood=mixHex(h,'#9a6b3c',.45);
  for(const s of[0,1]){const x=s?18:10;g.B(wood,x,25,4,4);g.E(ac,x+2,29.5,2,1.6);g.B(wood,x,30,4,3);g.B(c,x-1,32,6,3)}
  g.P(wood,[[9,14+y],[23,14+y],[21,25],[11,25]]);g.P(c,[[9,14+y],[14,14+y],[18,24+y],[11,24+y]]);g.F(ac,16,15+y,1,9);g.F('#3b2a1e',18,18+y,3,1);g.F('#3b2a1e',18,21+y,3,1);
  g.E(ac,7.5,15.5+y,2.6,2.6);g.E(ac,24.5,15.5+y,2.6,2.6);g.B(wood,6,18+y,3,4);g.E(ac,7.5,23+y,1.7,1.6);g.B(wood,5,24+y,3,4);g.B(wood,24,18+y,3,3);g.E(ac,25.5,21.5+y,1.7,1.6);folkBlade(g,26,22+y,30,7+y,2);g.F(ac,24,22+y,5,1);
  g.E(wood,16.5,8.5+y,5.6,5.6);g.F('#1d1512',13,8+y,2,3);g.F('#1d1512',18,8+y,2,3);g.F('#ff9a4a',13,9+y,1,1);g.F('#ff9a4a',18,9+y,1,1);g.F('#3b2a1e',14,12+y,5,1);g.F('#3b2a1e',14,13+y,1,2);g.F('#3b2a1e',18,13+y,1,2);g.P(c,[[9,6+y],[13,2+y],[20,2+y],[24,6+y]]);g.F(ac,10,5+y,13,1);g.L('#e9dfc4',16,2+y,16,0);
 }
};
function drawFolk(q,kind,m,spec,frame){const g=folkPainter();FOLK_ART[kind](g,spec,frame?1:0,monsterSpeciesName(m)||m.name||'');g.paint(q)}
