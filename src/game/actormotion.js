// How actors move on screen: steps between tiles, blows, flinches and falls.
//
// The rules stay turn based and instant. Everything here is read from the moment something happened and never writes to the
// game state, takes no random numbers, and is finished within a few hundred milliseconds, so a fast player is never held up:
// a new action simply starts the next motion from where the last one had come to.
const MOTION={step:150,follow:45,strike:300,contact:.42,reply:80,stagger:50,flinch:200,fall:460};
// The body a kind of actor has decides how it walks and strikes. Kinds that are not listed walk on two legs.
const GAIT_KINDS={
 trot:['rat','croc','pressure_croc','salamander','lava_salamander','houndboss','tiger','fox','earth_beast','crawling_hands'],
 crawl:['caterpillar','centipede','spider','brood_spider','ant','beetle','beetle_horn','strider','grub','bugbush','lurker'],
 slither:['snake','dragon','fish'],
 flap:['mosquito','wasp','moth','fairy','gargoyle','manta','drone','ominous_crow','three_legged_crow','phoenix','citadel_wing'],
 hop:['slime','slime_shell','slime_shell_exposed','slime_shell_empty','ink','inksmall','goldspirit'],
 glide:['reaper','widow','silk','shadow','masterghost','priest','devourer','dusk_shade','blood_wraith','shard_wraith','grave_priest','conduction_spirit','ash_watcher','eye_lantern','mirror_keeper','mirror_orb','flash_bomb','censer','thought_core','master','master_true','seamstress'],
 heavy:['golem','ironbrute','statue','sentinel','keeper','forge_keeper','collapse_plate','breach_plate','citadel_tomb','citadel_chain','lightning_plate','stone_boxer','asura','mantis'],
 still:['egg','mound','flower','gas_vine','gas_spore','gas_mist','sentry_cannon','silk_mirror','cicada_husk']
};
const GAIT_OF=new Map(Object.entries(GAIT_KINDS).flatMap(([gait,kinds])=>kinds.map(kind=>[kind,gait])));
// Which way the picture itself looks; everything else is drawn looking right.
const LEFT_FACING=new Set(['phoenix','ominous_crow']);
function actorFacing(m){const spec=actorSpec(m);return LEFT_FACING.has(spec.design)||LEFT_FACING.has(spec.a)?-1:1}
function actorSpec(m){return ACTOR_SPEC[m?.name]||ACTOR_SPEC[m?.spriteSpecies105]||ACTOR_SPEC[monsterSpeciesName(m)]||genericSpec(m)}
function actorGait(m){
 if(m.treeMimic105||m.hiveTree105)return'still';
 if(m.beeSwarm105)return'flap';
 if(m.palaceActor105)return m.palaceActor105==='imugi'||m.aquatic?'slither':'walk';
 const spec=actorSpec(m);return GAIT_OF.get(spec.design)||GAIT_OF.get(spec.a)||(m.flying?'flap':'walk');
}
/* ---------- steps ---------- */
// v is what the screen remembers of an actor (VIS for the player, MON_VIS for the rest): where it is drawn and the step under way.
function advanceStep(v,x,y,now,keys=['x','y'],wait=0){
 const[kx,ky]=keys,rate=automationPresentationRate70();let s=v.step;
 if(!s||s.x!==x||s.y!==y){
  const length=Math.hypot(x-v[kx],y-v[ky]);
  s=v.step={x,y,fx:v[kx],fy:v[ky],start:now+wait/rate,life:length>.02?MOTION.step*(length>1.6?1.25:1)/rate:0,foot:s?.foot?0:1,length};
  if(Math.abs(x-v[kx])>.02)v.face=Math.sign(x-v[kx]);
 }
 const u=s.life?Math.max(0,Math.min(1,(now-s.start)/s.life)):1,e=1-Math.pow(1-u,2.4);
 v[kx]=u>=1?x:s.fx+(x-s.fx)*e;v[ky]=u>=1?y:s.fy+(y-s.fy)*e;
}
function stepPhase(v,now){const s=v?.step;return s?.life&&now>=s.start&&now<s.start+s.life?(now-s.start)/s.life:null}
/* ---------- blows ---------- */
// The other side answers after the player's own blow has landed, and one after another, so a turn reads as a sequence.
const strikeOrder={at:-1e9,count:0};
// Starts an actor's blow and returns how many milliseconds pass until it lands.
function beginStrike(actor,target,{ranged=false}={}){
 const now=performance.now(),rate=automationPresentationRate70(),life=MOTION.strike/rate,left=(actor.attackUntil||0)-now;
 actor.attackTarget={x:target.x,y:target.y};{const v=MON_VIS.get(actor);if(v&&target.x!==actor.x)v.face=Math.sign(target.x-actor.x)}
 if(left>life*.98)return Math.max(0,left-life*(1-MOTION.contact)); // a combo within one turn is one swing
 if(now-strikeOrder.at>30)strikeOrder.count=0;strikeOrder.at=now;
 // Still swinging from the last turn, or loosing a shot that is already in the air: no drawing back.
 const quick=ranged||left>0,wait=quick?0:(MOTION.reply+Math.min(4,strikeOrder.count++)*MOTION.stagger)/rate;
 actor.attackUntil=now+wait+life*(quick?1-MOTION.contact*.8:1);
 return Math.max(0,actor.attackUntil-now-life*(1-MOTION.contact));
}
function strikePhase(actor,now){
 const left=(actor.attackUntil||0)-now,life=MOTION.strike/automationPresentationRate70();
 return left>0&&left<=life&&actor.attackTarget?1-left/life:null;
}
// Draw back, snap forward, ease home: -1 fully drawn back, +1 at the target.
function strikeCurve(t){
 const c=MOTION.contact,back=c*.66;
 if(t<back)return-Math.sin(t/back*Math.PI/2);
 if(t<c){const u=(t-back)/(c-back);return-1+2*u*u}
 const u=(t-c)/(1-c);return u<.18?1:1-Math.pow((u-.18)/.82,1.6);
}
function flinchPhase(until,now){const left=(until||0)-now;return left>0&&left<=MOTION.flinch?1-left/MOTION.flinch:null}
// When a flinch that begins `delay` ms from now is over, and how long after the key the player's own blow lands.
function flinchUntil(delay=0){return performance.now()+delay+MOTION.flinch}
function playerStrikeDelay(){return 260*MOTION.contact/automationPresentationRate70()}
/* ---------- falls ---------- */
// The rules drop a slain creature at once; the screen lets it go down first.
const FALLS={map:null,seen:[],list:[]};
function trackFalls(now){
 const monsters=state.monsters||[];
 if(FALLS.map!==state.map){FALLS.map=state.map;FALLS.list=[]}
 else if(FALLS.seen.some(m=>m.hp<=0)){
  const here=new Set(monsters);
  for(const m of FALLS.seen){const v=MON_VIS.get(m);if(m.hp<=0&&!here.has(m)&&v&&now-(v.drawn||-1e9)<900)FALLS.list.push({actor:m,start:Math.max(now,(m.hitUntil||0)-MOTION.flinch)})}
 }
 FALLS.seen=monsters.slice();
 if(FALLS.list.length)FALLS.list=FALLS.list.filter(f=>now<f.start+MOTION.fall/automationPresentationRate70());
}
function fallPhase(m,now){const f=FALLS.list.find(f=>f.actor===m);return f?Math.max(0,Math.min(1,(now-f.start)*automationPresentationRate70()/MOTION.fall)):null}
/* ---------- pose ---------- */
const REST_POSE={x:0,y:0,lift:0,turn:0,sx:1,sy:1,alpha:1,legs:0,wave:0,wavePhase:0,sway:0,wing:0,white:0,red:0};
// Everything about how an actor is drawn at this instant. x/y move it over the ground (effects aimed at it follow), the rest only bends the picture.
function actorPose(m,player,now){
 const p={...REST_POSE},v=player?VIS:MON_VIS.get(m),still=TERRAIN_MOTION54.matches,gait=player||m.duelLook?'walk':actorGait(m);
 const u=stepPhase(v,now),face=v?.face||1;
 if(u!==null&&!still){
  const up=Math.sin(Math.PI*u),dx=Math.sign(v.step.x-v.step.fx),foot=v.step.foot?1:-1,far=v.step.length>1.6;
  if(far){p.turn=dx*.2*up;p.sx=1+.12*up;p.lift=2*up}
  else if(gait==='walk'){p.lift=3.4*up;p.legs=foot*3*up;p.turn=dx*.09*up+foot*.035*up;p.sy=1+.05*up-(u>.82?.07:0)}
  else if(gait==='trot'){p.lift=3*up;p.turn=-face*.15*Math.sin(2*Math.PI*u);p.sx=1+.09*up;p.wave=.8;p.wavePhase=u*9}
  else if(gait==='crawl'){p.wave=1.5;p.wavePhase=u*13;p.sx=1+.05*Math.sin(2*Math.PI*u)}
  else if(gait==='slither'){p.wave=2.6*up;p.wavePhase=u*8;p.sx=1+.1*up;p.sy=1-.06*up}
  else if(gait==='flap'){p.lift=3*up;p.turn=dx*.12*up;p.wing=4*Math.sin(u*Math.PI*4)}
  else if(gait==='hop'){const j=u<.18?-u/.18:u>.84?-(1-u)/.16:Math.sin((u-.18)/.66*Math.PI);p.lift=Math.max(0,j)*9;p.sy=1+j*(j<0?.26:.16);p.sx=1-j*(j<0?.2:.1)}
  else if(gait==='glide'){p.sway=-dx*4*up;p.turn=dx*.07*up;p.lift=1.5*up}
  else if(gait==='heavy'){p.lift=2.2*up;p.turn=foot*.085*up;p.legs=foot*2*up;p.sy=u>.8?1-.09*Math.sin((u-.8)/.2*Math.PI):1}
 }else if(gait==='flap'&&!still)p.wing=1.6*Math.sin(now/140+m.x*2+m.y);
 const t=player?null:strikePhase(m,now);
 if(t!==null){
  const dx=m.attackTarget.x-m.x,dy=m.attackTarget.y-m.y,length=Math.hypot(dx,dy)||1,far=length>1.9,k=strikeCurve(t),hit=Math.max(0,k),back=Math.max(0,-k),side=Math.sign(dx)||face;
  const reach=gait==='still'?0:far?(k<0?2:-4)*Math.abs(k):back?-5*back:15*hit;
  p.x+=dx/length*reach;p.y+=dy/length*reach*.85;
  if(!still){
   if(gait==='still'){p.sy=1-.16*back+.2*hit;p.sx=1+.12*back+.04*hit}
   else if(far){p.turn=side*(-.1*back-.12*hit);p.sy=1+.05*back}
   else if(gait==='hop'){p.lift+=8*Math.sin(Math.PI*Math.min(1,t/MOTION.contact))*(t<MOTION.contact?1:0);p.sy=1-.24*back-.12*hit;p.sx=1+.18*back+.18*hit}
   else if(gait==='heavy'){p.lift+=t<MOTION.contact?7*back:0;p.turn=side*(-.14*back+.14*hit);p.sy=1+.08*back-.16*hit;p.sx=1-.05*back+.12*hit}
   else if(gait==='slither'){p.sx=1-.16*back+.24*hit;p.sy=1+.12*back-.1*hit;p.wave=1.5*back;p.wavePhase=t*14}
   else if(gait==='flap'){p.lift+=9*back;p.turn=side*(-.2*back+.3*hit);p.wing=-5*back+5*hit}
   else if(gait==='glide'){p.sway=side*(4*back-5*hit);p.turn=side*.1*hit;p.sx=1+.1*hit}
   else if(gait==='walk'){p.turn=side*(-.2*back+.26*hit);p.sx=1+.06*back+.08*hit;p.sy=1-.06*back;p.legs=side*2*hit}
   else{p.turn=side*(-.12*back+.1*hit);p.sx=1-.12*back+.18*hit;p.sy=1+.08*back-.08*hit;p.lift+=4*Math.sin(Math.PI*Math.min(1,t/.7))*(gait==='trot'?1:.3)}
  }
 }
 const h=flinchPhase(player?state.playerHitUntil:m.hitUntil,now);
 if(h!==null){
  const by=player?null:m.hitDir,kick=Math.sin(Math.PI*Math.min(1,h*1.15))*(h<.87?1:0);
  if(by){p.x+=by.x*6*kick;p.y+=by.y*5*kick}else if(player)p.y+=1.5*kick;
  if(!still&&gait!=='still')p.turn+=(by?.x||-face)*.16*kick;p.sy-=.08*kick;
  if(player)p.red=Math.max(0,.5*(1-h*1.3));else p.white=Math.max(0,.95*(1-h*2.4));
 }
 if(!player&&(m.evadeUntil||0)>now&&t===null){const e=Math.sin(Math.PI*Math.max(0,Math.min(1,(m.evadeUntil-now)/220)));p.x+=(m.hitDir?.y||-face)*7*e;p.y-=(m.hitDir?.x||0)*4*e;p.turn-=face*.14*e}
 const f=player?null:fallPhase(m,now);
 if(f!==null){
  const go=1-Math.pow(1-f,2),by=m.hitDir||{x:-face,y:0},side=by.x||-face;
  p.x=by.x*13*go;p.y=by.y*9*go;p.alpha=f<.45?1:1-(f-.45)/.55;p.white=f>0?Math.max(0,1-f*4):0;p.legs=p.wing=0;
  if(gait==='hop'||gait==='still'||gait==='crawl'){p.sy=1-.72*go;p.sx=1+.4*go}
  else if(gait==='glide'){p.lift=9*go;p.sy=1+.25*go;p.sx=1-.45*go;p.sway=6*go}
  else{p.turn=side*1.45*Math.min(1,f*1.7)**2;p.lift=6*Math.sin(Math.PI*Math.min(1,f*1.7))}
 }
 return p;
}
/* ---------- drawing a posed sprite ---------- */
const TINTED_ACTORS=new WeakMap();
function tintedActor(c,color){
 let set=TINTED_ACTORS.get(c);if(!set)TINTED_ACTORS.set(c,set={});if(set[color])return set[color];
 const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const q=t.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=color;q.fillRect(0,0,t.width,t.height);return set[color]=t;
}
// Draws the sprite with its feet at (footX,footY). `rect` is the unbent picture (actorSpriteRect); legs, waves, wings and hems are the same picture cut into strips.
function drawPosedActor(q,c,rect,footX,footY,pose,flip=false){
 const res=c.actorResolution105||1,frame=c.actorFrame105||{x:0,y:0,w:32,h:36},scale=rect.w/(c.width/res),x=rect.x-footX,y=rect.y-footY;
 const strip=(img,sx,sy,sw,sh,ox=0,oy=0)=>q.drawImage(img,sx*res,sy*res,sw*res,sh*res,x+sx*scale+ox,y+sy*scale+oy,sw*scale,sh*scale);
 const wide=c.width/res,high=c.height/res,paint=img=>{
  if(pose.legs){
   const hip=frame.y+27,mid=frame.x+16,l=Math.max(0,pose.legs),r=Math.max(0,-pose.legs);
   strip(img,0,hip,mid,high-hip,l*.35,pose.lift-l);strip(img,mid,hip,wide-mid,high-hip,-r*.35,pose.lift-r);strip(img,0,0,wide,hip+2);
  }else if(pose.wave||pose.wing){
   for(let i=0;i<wide;i+=2){const far=Math.abs(i+1-frame.x-16)/16;strip(img,i,0,2,high,0,Math.round(pose.wing?-pose.wing*far*far*1.4:Math.sin(i*.42-pose.wavePhase)*pose.wave))}
  }else if(pose.sway){
   for(let i=0;i<high;i+=2){const low=Math.max(0,(i-frame.y-8)/28);strip(img,0,i,wide,2,pose.sway*low*low,0)}
  }else q.drawImage(img,x,y,rect.w,rect.h);
 };
 q.save();q.globalAlpha*=pose.alpha;q.translate(footX,footY-pose.lift);
 // Turn about the feet for a lean, about the middle for anything bigger (a fall).
 const pivot=Math.abs(pose.turn)>.5?-12*scale:0;q.translate(0,pivot);q.rotate(pose.turn);q.translate(0,-pivot);
 q.scale(pose.sx*(flip?-1:1),pose.sy);q.imageSmoothingEnabled=false;paint(c);
 for(const [amount,color]of[[pose.white,'#fff6e2'],[pose.red,'#ff4a42']])if(amount>0){q.save();q.globalAlpha*=amount;paint(tintedActor(c,color));q.restore()}
 q.restore();
}
/* ---------- a weapon in a swinging hand ---------- */
function weaponSwing(classId,gear,dir,t,dx,dy){
 if(!gear?.weapon?.name)return null;
 return{canvas:ACTOR_ART.player(classId,gear,dir,'weapon'),dir,kind:gear.weapon.ranged||gear.weapon.kind==='bow'?'bow':gear.weapon.kind,t,dx,dy};
}
// t is 0..1 over the whole blow, dx/dy its direction. The weapon is its own picture, turned about the hand that holds it.
function drawWeaponSwing(q,weapon,rect,px,py,pose,dir,kind,t,dx,dy){
 const frame=weapon.actorFrame105,left=dir==='left',hand={x:px+(left?7:24),y:py+23},side=left?-1:1,scale=rect.w/weapon.width;
 const at=u=>{
  const k=strikeCurve(Math.max(0,Math.min(1,u)));
  if(kind==='spear')return{turn:Math.atan2(dy,dx)+Math.PI/2-side*.12,out:k<0?6*k:15*k};
  if(kind==='bow')return{turn:left?Math.atan2(-dy,-dx):Math.atan2(dy,dx),out:k<0?2*k:-4*k};
  return{turn:side*(k<0?.95*k:-.95+2.85*k),out:Math.max(0,k)*4};
 };
 const paint=(pose2,alpha)=>{
  q.save();q.globalAlpha*=alpha;q.translate(hand.x+dx*pose2.out,hand.y+dy*pose2.out-pose.lift);q.rotate(pose2.turn);q.imageSmoothingEnabled=false;
  q.drawImage(weapon,(-(left?7:24)-frame.x)*scale,(-27-frame.y)*scale,rect.w,rect.h);q.restore();
 };
 if(kind!=='bow'&&t>MOTION.contact*.7&&t<MOTION.contact*1.5){paint(at(t-.10),.18);paint(at(t-.05),.38)}
 paint(at(t),1);
}
/* ---------- the marks a blow leaves in the air ---------- */
// The path of a blade as a crescent that opens with the swing and thins out behind it.
function drawCrescent(q,x,y,angle,radius,t,color,side=1){
 const u=(t-MOTION.contact*.72)/.42;if(u<=0||u>=1)return;
 const head=-1.25+2.6*Math.min(1,u*2.2),tail=-1.25+2.6*Math.max(0,u*1.6-.6),n=10;
 q.save();q.translate(x,y);q.rotate(angle);q.scale(1,side);q.globalAlpha*=.9*Math.min(1,u*6)*(1-u*u);
 for(const [grow,tone]of[[1,color],[.4,'#ffffff']]){
  q.fillStyle=tone;q.beginPath();
  for(let i=0;i<=n;i++){const a=tail+(head-tail)*i/n;q.lineTo(Math.cos(a)*radius,Math.sin(a)*radius)}
  for(let i=n;i>=0;i--){const k=i/n,a=tail+(head-tail)*k,r=radius-6.5*grow*Math.sin(Math.PI*Math.min(1,k*.86+.02))*(1-u*.5);q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
  q.closePath();q.fill();
 }
 q.restore();
}
const CLAW_GAITS=new Set(['trot','crawl','slither','flap','hop']);
function drawStrikeMarks(now){
 for(const m of state.monsters||[]){
  const t=strikePhase(m,now);if(t===null||t<MOTION.contact*.7||!isEntityObservableToPlayer57(m))continue;
  const dx=m.attackTarget.x-m.x,dy=m.attackTarget.y-m.y;if(Math.hypot(dx,dy)>1.9)continue;
  const angle=Math.atan2(dy,dx),gait=m.duelLook?'walk':actorGait(m),x=(m.attackTarget.x+.5)*TILE,y=(m.attackTarget.y+.5)*TILE;
  if(!CLAW_GAITS.has(gait)){if(gait!=='still')drawCrescent(X,(m.x+.5)*TILE,(m.y+.5)*TILE-2,angle,TILE-4,t,'#e6b99a',dx<0?-1:1);continue}
  // teeth and claws: three short rakes across the target
  const u=(t-MOTION.contact*.9)/.4;if(u<=0||u>=1)continue;
  X.save();X.translate(x,y);X.rotate(angle+.9);X.globalAlpha=1-u*u;
  for(let i=-1;i<=1;i++){const from=-9,to=-9+18*Math.min(1,u*2.4),w=1.7*(1-u*.6);X.fillStyle=i?'#f0b9a4':'#fff4e4';X.beginPath();X.moveTo(from,i*5.5);X.quadraticCurveTo((from+to)/2,i*5.5-w*1.6,to,i*5.5);X.quadraticCurveTo((from+to)/2,i*5.5+w*1.6,from,i*5.5);X.fill()}
  X.restore();
 }
}
