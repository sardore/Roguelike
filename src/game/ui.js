function exclusiveGameplayInput(){return storyInputOpen()||actionTargetOpen56()}
function syncWorldTargetInput(){const input=document.getElementById('runtimeInput81');if(input)input.style.pointerEvents=actionTargetOpen56()?'none':'auto'}
function ensureWorldTarget(){
  let h=document.getElementById('worldTarget57');if(h)return h;
  h=document.createElement('div');h.id='worldTarget57';h.innerHTML='<div><b id="worldTargetTitle57">목표 지정</b><span id="worldTargetText57">이동할 곳을 골라라.</span></div><button id="worldTargetCancel57">취소</button>';document.body.appendChild(h);
  h.querySelector('#worldTargetCancel57').onclick=e=>{e.preventDefault();e.stopPropagation();InputRouter.dispatch({type:'TARGET_CANCEL',source:'target-hud'})};return h;
}
function beginWorldTarget(cfg={}){
  if(!state||runState57()!=='playing'||WORLD_TARGET||!Array.isArray(cfg.cells)||!cfg.cells.length)return false;
  cancelAutoWalk();clearHeldInput53();const h=ensureWorldTarget(),cells=cfg.cells.map(v=>({...v})),byKey=new Map(cells.map(v=>[k(v.x,v.y),v]));
  WORLD_TARGET={kind:cfg.kind||'world',title:cfg.title||'목표 지정',text:cfg.text||'목표 칸을 골라라.',range:cfg.range||0,cells,byKey,onPick:cfg.onPick||null,onCancel:cfg.onCancel||null,meta:cfg.meta||null};
  document.getElementById('worldTargetTitle57').textContent=WORLD_TARGET.title;document.getElementById('worldTargetText57').textContent=WORLD_TARGET.text;h.classList.add('show');syncWorldTargetInput();
  if(cfg.toast)toast(cfg.toast);drawMap(true);return true;
}
function cancelWorldTarget(silent=false){
  const t=WORLD_TARGET;if(!t)return false;WORLD_TARGET=null;ensureWorldTarget().classList.remove('show');syncWorldTargetInput();endTargetInput57(260);try{t.onCancel?.()}catch(e){console.warn('[world-target cancel]',e)}if(!silent)toast('목표 지정을 취소했다.');drawMap(true);return true;
}
function finishWorldTarget(cell,source='pointer'){
  const t=WORLD_TARGET;if(!t||!cell)return false;const live=t.byKey.get(k(cell.x,cell.y));if(!live){toast('선택할 수 없는 칸이다.');return false}
  let ok=false;try{ok=t.onPick?.({...live},source)!==false}catch(e){console.error('[world-target pick]',e);ok=false}if(!ok)return false;
  WORLD_TARGET=null;ensureWorldTarget().classList.remove('show');syncWorldTargetInput();endTargetInput57(300);drawMap(true);return true;
}
function heldInputBlocked(){return !gameplayInputAllowed57()||document.hidden||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)}
// Holding the wait key goes on while health is missing, there is hunger left and no enemy is in sight.
function restHoldContinues(){const p=state?.player;return !!p&&!state.dead&&(p.hp<p.maxHp||p.focus<getStats().maxFocus)&&p.hunger>0&&!state.monsters.some(m=>m.hp>0&&isThreatVisibleToPlayer(m))}
function advanceHeldInput(now=performance.now()){
 if(heldInputBlocked()){clearHeldInput53();return false}
 const key=[...INPUT.held].pop(),d=MOVE_KEYS[key];
 if(key==='r'){if(now<INPUT.nextMoveAt)return false;if(!restHoldContinues()){INPUT.held.delete('r');return false}INPUT.nextMoveAt=now+CONFIG81.restEveryMs;ClientEnvironment.emit({type:'REST',source:'keyboard-hold'});return true}
 if(!d||now<INPUT.nextMoveAt)return false;
 INPUT.nextMoveAt=now+Math.max(125,movementInterval());ClientEnvironment.emit({type:'MOVE',dx:d[0],dy:d[1],source:'keyboard-hold'});return true;
}
let combatFloatSequence=0;
function floatText(x,y,text,color="#ffffff",size=13,element=null,delay=0){
  const elementColor=element&&ELEMENT_FX_COLORS105[element];
  if(elementColor)color=elementColor;
  text=displayCombatText58(text);
  const dmg=/^-\d+/.test(text),n=dmg?Math.max(14,size):size;
  // Several hits on one tile (multi-hit weapons, combos) used to stack at the same point. Each damage number still alive on that tile pushes the next one up and to alternating sides.
  const bx=x*TILE+TILE/2,by=y*TILE+8,start=performance.now()+delay;let stack=0;
  if(dmg)for(const f of FX.floats)if(f.damage57&&f.baseX===bx&&f.baseY===by&&Math.abs(f.start-start)<700)stack++;
  FX.floats.push({x:bx+(stack%2?1:-1)*Math.ceil(stack/2)*7*(stack?1:0),y:by-stack*14,baseX:bx,baseY:by,text,color,size:n,damage57:dmg,start,life:dmg?820:720,
    ...(dmg&&state?{hitFeed:{id:++combatFloatSequence,hurt:x===state.player.x&&y===state.player.y,color:elementColor||null}}:{})});
}
function renderCombatHitFeed(now){
  const feed=document.getElementById('mfHitFeed');if(!feed)return;
  const entries=(combatPresentationEffects().floats||[]).filter(e=>e.hitFeed&&now>=e.start&&now-e.start<620);
  const rows=new Map([...feed.children].map(row=>[row.dataset.hitKey,row]));
  for(const [i,e] of entries.entries()){
    const key=String(e.hitFeed.id??[e.start,e.x,e.y,e.text,i].join('|'));
    if(rows.delete(key))continue;
    const row=document.createElement('div');row.dataset.hitKey=key;
    row.className=`mfHit ${e.hitFeed.hurt?'hurt':''}`;row.textContent=`${e.hitFeed.hurt?'피격':'타격'} ${e.text}`;
    if(e.hitFeed.color)row.style.color=e.hitFeed.color;
    row.style.animationDelay=`-${Math.max(0,now-e.start)}ms`;
    feed.append(row);
  }
  for(const row of rows.values())row.remove();
}
function projectInteractionUI(){
  for(const panel of gameplayPanels57()){
    const active=interactionActive8(panel.id),element=document.getElementById(panel.id);
    if(panel.css&&element){element.classList.toggle(panel.css,active);element.style.removeProperty('display')}if(panel.body)document.body.classList.toggle(panel.body,active);
    const display={inventory:'block',martialPanel:'block',helpPanel:'block',cipherPanel:'flex'}[panel.id];if(element&&display){element.style.display=active?display:'none';if(panel.id==='inventory')element.classList.toggle('open',active)}
  }
  document.getElementById('mapGenerationNotice57')?.classList.toggle('show',RuntimeState.ui.generationPending);
  document.body.classList.toggle('manru-inspect-open',interactionActive8('mobileInspect'));
  document.body.classList.toggle('ux-modal-open',activeGameplayPanels57().length>0);syncWorldTargetInput();
}
const CLIENT_GAMEPLAY_COMMANDS=Object.freeze(new Set(['MOVE','ATTACK','REST','PICKUP','CONTEXT_ACTION','DESCEND','BLINK','CLASS_SKILL','OPEN_MARTIAL','TOGGLE_SKILL_QUICK','QUICK_MARTIAL','AUTO_EXPLORE','TARGET_MOVE','TARGET_CONFIRM','WORLD_SELECT','WORLD_INSPECT','CAMERA_PAN','CAMERA_ZOOM','CAMERA_CENTER','CLOSE_DOOR','QUICK_SLOT']));
function debuffDetailHtml(){const rows=playerDebuffRows();return rows.length?rows.map(r=>`<b style="color:${r.color}">${combatStatusIconHtml57(r)} ${r.label} ${r.turns}</b> · ${r.effect}`).join('<br>'):'현재 디버프 없음.'}
function ensureDebuffHud(){
  let hud=document.getElementById('debuffHud57');if(hud)return hud;hud=document.createElement('div');hud.id='debuffHud57';document.body.appendChild(hud);
  return hud
}
function updateDebuffHud(){const hud=ensureDebuffHud(),rows=playerDebuffRows();if(bodyPowerActive())rows.unshift({label:'괴력',turns:state.player.classState.powerTurns});hud.classList.toggle('show',rows.length>0);hud.innerHTML=rows.map(r=>`<span${r.color?` style="color:${r.color};border-color:${r.color}"`:''}>${combatStatusIconHtml57(r)}${r.label} ${r.turns}</span>`).join('');return rows.length}
function normalizeTerrainUnderlays(){
  if(!state?.map)return 0;const layers=terrainMapLayers58(state.map),cat=terrainLayerCatalog58();let recovered=0;
  for(let y=0;y<state.map.length;y++)for(let x=0;x<state.map[y].length;x++){
    const key=k(x,y),tile=state.map[y][x];if(!cat.overlays.has(tile)){delete layers.underlay[key];delete layers.attachment[key];continue}
    const entrance=(state.rumorSpaces1030||[]).find(r=>r.revealed&&!r.opened&&r.entry?.x===x&&r.entry?.y===y);
    if(entrance&&[TT.SCREEN,TT.RACK,TT.WINDOW].includes(tile)){layers.underlay[key]=TT.WALL;layers.attachment[key]='secret-wall';continue}
    if(tile===TT.WALL_BANNER){layers.underlay[key]=TT.WALL;layers.attachment[key]='wall';continue}
    let mode=layers.attachment[key],base=layers.underlay[key];
    if(!mode){mode=cat.wallOverlays.has(tile)&&base===TT.WALL?'wall':'standing';layers.attachment[key]=mode}
    const valid=mode==='wall'?cat.wallOverlays.has(tile)&&base===TT.WALL:mode==='standing'&&terrainSurface58(base);
    if(!valid){layers.attachment[key]='standing';layers.underlay[key]=inferTerrainUnderlay58(x,y,tile);recovered++}
  }
  state.terrainUnderlayVersion58=2;RuntimeState.persistence.terrainRecovery58={recovered,method:'legacy-room-or-adjacent-surface',exactOriginalRecoverable:false};return recovered;
}
function movementInterval(){return 105}
function runAutoPath(path,meta={}){return Auto81.startPath(path,meta)}
function showBossIntro(mon){
  const box=document.getElementById('bossIntro');if(!box||!mon)return;vfVibrate(HAPTIC_PATTERN57.boss);clearTimeout(bossIntroTimer);document.getElementById('bossIntroName').textContent=mon.name;document.getElementById('bossIntroFloor').textContent=`제 ${String(state.floor).padStart(2,'0')}층`;box.classList.add('show');bossIntroTimer=setTimeout(()=>box.classList.remove('show'),1900);
  globalThis.__MANRU_SFX54__?.play?.('boss');const rule=document.getElementById('bossRule54');if(rule){rule.textContent=mon.bossPattern==='master'?'최종전 · 금빛 부채꼴을 피하고 사념체를 파괴하라':'보스 규칙을 읽고 예고 칸을 피하라';rule.classList.add('show');setTimeout(()=>{if(!state?.monsters?.some(m=>m.intent54))rule.classList.remove('show')},1700)}
}
function toast(msg){
  msg=sanitize56(msg);
  const t = document.getElementById("toast");
  t.textContent = displayText53(msg);
  t.style.opacity = 1;
  clearTimeout(t._tm);
  t._tm = setTimeout(()=>t.style.opacity=0, 1300);
}
function projectRunningScreen(){document.body.classList.add('run-active');const overlay=document.getElementById('overlay');if(overlay)overlay.style.display='none'}
function closeCipher(){cipherOpen=false;const p=document.getElementById('cipherPanel');if(p)p.style.display='none';globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.()}
function renderCipherPanel(){const box=document.getElementById('cipherPanel');if(!box||!state?.cipher)return;const c=state.cipher;box.innerHTML=`<div class="cipherSheet uiFrame major"><div class="cipherHead"><div><b>성채 도개교 암호</b><small>숫자 1~5 · O=자리/숫자 일치 · P=숫자만 존재 · X=없음<br>한 번 제출할 때마다 1턴이 흐른다.</small></div><button class="uxClose" id="cipherClose" aria-label="닫기">×</button></div><div class="cipherDisplay">${Array.from({length:5},(_,i)=>`<div class="cipherDigit ${c.guess[i]?'':'empty'}">${c.guess[i]||'·'}</div>`).join('')}</div><div class="cipherKeys">${[1,2,3,4,5].map(n=>`<button data-cnum="${n}">${n}</button>`).join('')}</div><div class="cipherActions"><button id="cipherClear">지우기</button><button id="cipherSubmit">제출</button></div><div class="cipherHistory">${c.history.slice().reverse().map(h=>`<div class="cipherTry"><b>${h.guess.join('')}</b><span>${h.result.map(v=>`<b class="${v}">${v}</b>`).join(' ')}</span></div>`).join('')}</div></div>`;box.querySelector('#cipherClose').onclick=closeCipher;box.querySelectorAll('[data-cnum]').forEach(b=>b.onclick=()=>InputRouter.dispatch({type:'CIPHER_DIGIT',digit:+b.dataset.cnum,source:'cipher-key'}));box.querySelector('#cipherClear').onclick=()=>InputRouter.dispatch({type:'CIPHER_CLEAR',source:'cipher-clear'});box.querySelector('#cipherSubmit').onclick=ActionDispatcher.handleEvent}
function openCipher(){if(!gameplayUiOpen57())return false;if(!state?.cipher||state.cipher.solved){toast('도개교는 이미 열려 있다.');return}if(inventoryOpen)closeInventory();if(martialOpen)closeMartial();closeMobileDrawer();cipherOpen=true;renderCipherPanel();document.getElementById('cipherPanel').style.display='flex'}
function lockProgressText(){const q=globalThis.__MANRU_TYPED_KEYS__?.summary?.();if(q?.active&&q.rows?.length)return q.rows.map(r=>`${r.name} ×${r.have} · 잠금 ${r.closed}`).join(' / ');if(state?.floor===6&&state.f6LibraryGateR8&&state.map?.[state.f6LibraryGateR8.y]?.[state.f6LibraryGateR8.x]!==TT.LOCKED_GATE)return '봉인 고문서고 · 해제됨';if((state?.floorKeysRequired||0)>0)return `${legacyKeyLabel()} ${state.floorKeys||0}/${state.floorKeysRequired||0}`;return '잠금 상태 없음'}
function updateAttackButton(...args){const r=markAttackButtonAim(...args);if(state&&isBow967()){const b=document.getElementById('attackActionBtn'),sm=b?.querySelector('small');if(sm){const a=selectedAmmo();sm.textContent=a?`${a.name.replace(' 화살','')} ${totalAmmo()}발`:'화살 없음';b.classList.toggle('cooling',!a)}}return r}
function markAttackButtonAim(){
    paintAttackButton();const b=document.getElementById('attackActionBtn');if(!b)return;
    const valid=isAimTargetValid()&&(!!AIM_STATE.jar||bow52());b.classList.toggle('aim52',!!valid);const sm=b.querySelector('small');
    if(valid&&sm)sm.textContent='조준';
  }
function vibrationEnabled(){return HAPTIC57.enabled}
function setVibrationEnabled(on){HAPTIC57.enabled=!!on;try{localStorage.setItem('manruHaptics57',HAPTIC57.enabled?'1':'0')}catch(error){console.warn('[manru] haptics setting not stored',error)}return HAPTIC57.enabled}
function normalizeShop(){
 const s=state.shopIntermission;if(!s){state.shopIntermission=null;state.neutralInteractables58=[];return}
 if(!s.active){state.neutralInteractables58=[];return}
 if(![5,10,15,20].includes(s.afterFloor)||s.afterFloor!==state.floor||s.nextFloor!==s.afterFloor+1||s.theme!==s.afterFloor/5-1||!Array.isArray(s.stock)||!s.merchant||!s.outer)throw new Error('invalid shop save');
 if(s.stock.some(x=>typeof x.soldOut!=='boolean'||!x.item||typeof x.item!=='object'))throw new Error('invalid shop stock');
 // what a shop may sell can change between versions: a saved row whose item is no longer sold (a 가시숲 mark, say) is sold out, never a broken save
 for(const row of s.stock)if(!row.soldOut&&!shopEligible58(row.item,s.afterFloor,s.theme))row.soldOut=true;
 if(s.version!==3){for(const row of s.stock)row.price=shopPrice58(row.item);ShopMapBuilder.build();s.version=3}
 if(s.stock.some(x=>x.price!==shopPrice58(x.item)||!Number.isInteger(x.x)||!Number.isInteger(x.y)))throw new Error('invalid shop stock placement');
 s.purchaseId=null;state.neutralInteractables58=[s.merchant];
}
function shopPublic(item){
 const consumable=globalThis.__MANRU_CONSUMABLE56_ACTIONS__,talisman=globalThis.__MANRU_TALISMAN74_ACTIONS__,gear=['weapon','armor','cloak','relic','trinket'].includes(item.type);
 const known=item.type==='talisman'?talisman?.known?.(item):item.type==='potion'?consumable?.knownPotion?.(item):!gear||item.identified===true;
 const name=item.type==='talisman'?talisman?.publicName?.(item):consumable?.publicName?.(item);
 return{name:name||item.name,description:known?(item.desc||item.ability||''):'미감정 물품 · 교환해도 자동으로 감정되지 않는다.'};
}
function openShop(stock=null){
 const panel=document.getElementById('shop58'),shop=state?.shopIntermission;if(!panel||!shop?.active)return false;
 if(stock&&(stock.soldOut||stock.x!==state.player.x||stock.y!==state.player.y))return false;
 if(!stock&&!adjacentMerchant58())return false;
 cancelAutoWalk();clearHeldInput53();shop.purchaseId=stock?.id||null;globalThis.__MANRU_UX45_ACTIONS__?.beginViewer?.();renderShop();setInteraction8('shop58',true);globalThis.__MANRU_UX45_ACTIONS__?.finishViewer?.();return true;
}
function renderShop(){
 const panel=document.getElementById('shop58'),s=state?.shopIntermission;if(!panel||!s?.active)return;
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),purchase=s.stock.find(r=>r.id===s.purchaseId&&!r.soldOut),items=purchase?[purchase.item]:state.player.inventory;
 panel.innerHTML=`<section class="shopSheet58 uiFrame major" role="dialog" aria-modal="true" aria-label="${purchase?'진열품 구매 확인':'내 행낭 · 물품 판매'}"><header><div><small>${esc(SHOP_RULES58[s.theme].room)} · ${esc(s.merchant.name)}</small><h2>${purchase?'이 물건을 살까?':'내 행낭 · 물품 판매'}</h2><p>보유 엽전 엿 <b>${shopCurrency58()}</b>개</p></div><button class="uxClose" data-shop-close aria-label="닫기">×</button></header><div class="shopStock58 ${purchase?'shopConfirm58':''}">${items.map((item,index)=>{const pub=shopPublic(item),value=ShopMapBuilder.saleValue(item),enabled=!!purchase||value>0;return`<article class="shopItem58 ${enabled?'eligible':'ineligible'}"><div class="shopArt58">${globalThis.__MANRU_ITEM_ART_R7__?.iconHtml?.(item)||''}</div><div><small style="color:${rarityColor(item.rarity)}">${esc(({common:'일반',rare:'희귀',relic:'유물',sealed:'봉인'})[item.rarity]||'특수')} · ${itemQuantity(item)}개</small><h3>${esc(pub.name)}</h3><p>${esc(pub.description)}</p></div>${purchase?`<button data-shop-buy="${esc(purchase.id)}" ${shopCurrency58()<purchase.price?'disabled':''}>엽전 엿 ${purchase.price}개 지불 · 구매</button>`:`<button data-shop-sell="${index}" ${value?'':'disabled'}>${value?`1개 판매 · 엽전 엿 ${value}개 받기`:'판매 불가'}</button>`}</article>`}).join('')||'<p>행낭이 비어 있다.</p>'}</div><footer>${purchase?'구매를 확정할 때만 엽전 엿이 차감된다.':'밝게 표시된 물건만 판매 가능 · 유물 1개 / 봉인급 2개 받기'}<button data-shop-cancel>${purchase?'두고 가기':'닫기'}</button></footer></section>`;
 panel.querySelector('[data-shop-close]').onclick=closeShop58;panel.querySelector('[data-shop-cancel]').onclick=closeShop58;
 panel.querySelectorAll('[data-shop-buy]').forEach(b=>b.onclick=()=>ActionDispatcher.dispatch({type:'SHOP_BUY',args:[b.dataset.shopBuy]}).value);
 panel.querySelectorAll('[data-shop-sell]').forEach(b=>{const item=items[+b.dataset.shopSell];b.onclick=()=>ActionDispatcher.dispatch({type:'SHOP_SELL',args:[item]}).value});
}
function renderMartialPanel(){const box=document.getElementById('martialPanel');if(!box||!state)return;const p=state.player;box.innerHTML=`<div class="martialSheet991 uiFrame major"><div class="martialHead991"><div><b>기술 강화</b><small>포인트 ${p.skillPoints} · ×로 닫기 · 기술 사용은 버튼을 짧게 눌러 실행</small></div><button class="uxClose" id="martialClose991" aria-label="닫기">×</button></div><div class="martialGrid991">${martialIds(p).filter(id=>martialUnlocked(id,p)).map(id=>{return `<article data-martial-inspect="${id}" class="${martialCardClasses(id,p)}">${martialCardContent(id,p)}<button class="upgrade991" data-up991="${id}" ${p.skillPoints<=0||p.martial[id]>=martialCap(id,p)?'disabled':''}>${p.martial[id]>=martialCap(id,p)?'최대 강화':'강화 +1'}</button></article>`}).join('')}</div></div>`;box.querySelectorAll('[data-martial-inspect]').forEach(el=>el.oncontextmenu=e=>{e.preventDefault();const id=el.dataset.martialInspect,v=martialPresentation(id,MARTIAL_INFO[id],p);showInspect(v.name,`${p.martial[id]}단 / 상한 ${martialCap(id,p)} · ${v.type==='active'?'기력 '+v.cost:'지속 효과'}<br>${v.desc}`)});box.querySelector('#martialClose991').onclick=closeMartial;box.querySelectorAll('[data-up991]').forEach(b=>b.onclick=()=>ActionDispatcher.dispatch({type:'UPGRADE_MARTIAL',args:[b.dataset.up991]}).value)}
function inventoryDetailHtml(item,idx){if(!item)return'<div class="invDetailEmpty">물품을 골라 자세히 살펴본다.</div>';const stats=[];if(item.atk)stats.push(`ATK +${displayNumber53(item.atk)}`);if(item.def)stats.push(`DEF ${item.def>0?'+':''}${displayDef42(item.def)}`);if(item.eva)stats.push(`EVA ${item.eva>0?'+':''}${item.eva}`);if(item.speed)stats.push(`속도 ${item.speed}× · ${displayNumber53(attackTurnCost(item))}턴`);if(item.range)stats.push(`사거리 ${item.range}`);if(item.hunger)stats.push(`허기 +${item.hunger}`);if(item.vision)stats.push(`VIS ${item.vision>0?'+':''}${item.vision}`);if(item.will)stats.push(`WILL ${item.will>0?'+':''}${item.will}`);for(const t of charmTraitLines(item))stats.push(t);const gear=['weapon','armor','cloak','relic','trinket'].includes(item.type),fx=hiEffectSummary(item),desc=item.desc||'설명이 없다.';return `<div class="vfDetailTop">${vfIconHtml(item,'large')}<div><h3>${item.name}${(item.count||1)>1?` ×${item.count}`:''}</h3><div class="typeLine">${item.legendaryWeapon47?'전설의 무기':itemTypeLabel(item.type)} · ${item.tier?`${item.tier} TIER · `:''}${item.legendaryWeapon47?'강화 불가':(item.rarity||'common').toUpperCase()}${item.type==='weapon'?' · TURN-BASED':''}</div></div></div><div class="invStats">${stats.map(x=>`<span class="invStatChip">${x}</span>`).join('')}</div>${item.ability&&item.ability!=='없음'?`<div class="invAbility"><b>능력 · ${item.ability}</b><br>${fx}</div>`:''}<div class="desc">${desc}</div><div class="invActions"><button class="primary" data-invuse="${idx}">${gear?'장착':'사용'}</button><button data-invdrop="${idx}">버리기</button><button class="wide" data-invinspect="${idx}">세부 정보</button></div>`}
function renderInventoryFallbackR(){const box=document.getElementById('inventory');if(!box||!state)return;const p=state.player;if(inventorySelection>=p.inventory.length)inventorySelection=p.inventory.length-1;const filtered=inventoryFiltered(),selected=inventorySelection>=0?p.inventory[inventorySelection]:null;box.innerHTML=`<div class="invFrame"><div class="invTop"><div><h2>행낭</h2><small>장비는 위, 소모품은 아래. 같은 음식은 겹친다.</small></div><div class="invTopMeta"><span><b>${p.inventory.length}</b> / ${inventoryCapacity()}</span><button class="uxClose" id="invCloseBtn" aria-label="닫기">×</button></div></div><div class="invEquipStrip">${equipData().map(([slot,label,item,g])=>`<div class="equipSlot" data-eqslot="${slot}"><div class="ek">${label}</div><div class="ev">${item?item.name:'비어 있음'}</div><div class="eg">${g}</div></div>`).join('')}</div><div class="invBody"><div class="invBagPane"><div class="invTabs"><button class="invTab ${inventoryTab==='all'?'active':''}" data-invtab="all">전체</button><button class="invTab ${inventoryTab==='gear'?'active':''}" data-invtab="gear">장비</button><button class="invTab ${inventoryTab==='food'?'active':''}" data-invtab="food">음식</button><button class="invTab ${inventoryTab==='treasure'?'active':''}" data-invtab="treasure">유물</button></div><div class="invGrid">${filtered.length?filtered.map(({item,idx})=>`<button class="invSlot ${idx===inventorySelection?'selected':''}" data-invslot="${idx}" data-rarity="${item.rarity||'common'}"><span class="invTier">${item.tier?`T${item.tier}`:''}</span><span class="invGlyph">${itemGlyph(item)}</span><span class="invSlotName">${item.name}</span>${(item.count||1)>1?`<span class="invCount">×${item.count}</span>`:''}</button>`).join(''):'<div class="invDetailEmpty" style="grid-column:1/-1">이 분류에는 물품이 없다.</div>'}</div></div><div class="invDetail" id="invDetail">${inventoryDetailHtml(selected,inventorySelection)}</div></div></div>`;box.querySelector('#invCloseBtn').onclick=closeInventory;box.querySelectorAll('[data-invtab]').forEach(b=>b.onclick=()=>{inventoryTab=b.dataset.invtab;renderInventory()});box.querySelectorAll('[data-invslot]').forEach(b=>{b.onclick=()=>{inventorySelection=+b.dataset.invslot;renderInventory()};b.ondblclick=()=>ActionDispatcher.dispatch({type:'ITEM_USE',args:[+b.dataset.invslot]}).value});box.querySelectorAll('[data-invuse]').forEach(b=>b.onclick=()=>ActionDispatcher.dispatch({type:'ITEM_USE',args:[+b.dataset.invuse]}).value);box.querySelectorAll('[data-invdrop]').forEach(b=>b.onclick=()=>ActionDispatcher.dispatch({type:'ITEM_DROP',args:[+b.dataset.invdrop]}).value);box.querySelectorAll('[data-invinspect]').forEach(b=>b.onclick=()=>{const it=p.inventory[+b.dataset.invinspect];showInspect(it.name,`${itemSummary(it)}<br><span style="color:#a79374">${it.desc||''}</span>`)});box.querySelectorAll('[data-eqslot]').forEach(el=>{el.onclick=()=>{const it=p[el.dataset.eqslot];if(it)showInspect(it.name,`${itemSummary(it)}<br><span style="color:#a79374">${it.desc||''}</span>`)};attachLongPress(el,el.onclick)})}
function openInventory(){
  if(!gameplayUiOpen57())return false;globalThis.__MANRU_UX45_ACTIONS__?.beginViewer?.();
  if(cipherOpen){globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.();return}
  if(martialOpen) closeMartial();
  if(interactionActive8('mobileDrawer'))closeMobileDrawer();
  inventoryOpen = true;if(inventorySelection<0&&state.player.inventory.length)inventorySelection=0;
  renderInventory();
  const box=document.getElementById("inventory");box.style.display="block";box.classList.add('open');
globalThis.__MANRU_UX45_ACTIONS__?.finishViewer?.();
}
function closeInventory(){
  inventoryOpen = false;if(interactionActive8('mobileDrawer'))closeMobileDrawer();
  const box=document.getElementById("inventory");box.style.display="none";box.classList.remove('open');
globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.();}
function renderHelp(){const box=document.getElementById('helpPanel');box.innerHTML=`<div class="invHeader helpHead57"><div><h2>만루 · 도움말</h2><small>ESC 또는 ?로도 닫을 수 있다.</small></div><button class="uxClose" id="helpClose57" aria-label="닫기">×</button></div><div class="helpCols"><div><h3>조작</h3><div>WASD 이동 · SPACE/J 기본 공격 · G 줍기 · F 주변 분기문 출입 · C 인접 문닫기 · E 점멸</div><div>Q 무술 메뉴 · I 인벤토리 · M 지도 · R 휴식 · Shift+M 효과음</div><div>&gt; 다음 층 · K 저장 · L 불러오기</div><br><h3>성장</h3><div>Lv.1~12: 기존 성장 유지(레벨에 따라 최대 HP +1~2, 무술 포인트 +1). Lv.13~18: 최대 HP +3, 레벨업 무술 포인트 없음.</div><div>완전 턴제다. 당신이 행동할 때만 적·허기·상태가 진행된다. 무기 속도는 공격 행동의 턴 비용을 바꾼다.</div><div>ATK/DEF/EVA는 자동으로 폭증하지 않는다. 장비와 무술 선택이 핵심.</div></div><div><h3>점멸</h3><div>5층 보스: 2칸 습득</div><div>15층 보스: 3칸</div><div>20층 보스: 4칸</div><div>21층부터 공허 간격을 넘는 핵심 이동기가 된다.</div><br><h3>허기</h3><div>1 이상: 전투 능력치 패널티 없음</div><div>0: ATK -20% + 주기적 굶주림 피해</div></div></div>`;box.querySelector('#helpClose57').onclick=closeHelp}
function openHelp(){
  if(!gameplayUiOpen57())return false;globalThis.__MANRU_UX45_ACTIONS__?.beginViewer?.();
  helpOpen = true;
  renderHelp();
  document.getElementById("helpPanel").style.display = "block";
globalThis.__MANRU_UX45_ACTIONS__?.finishViewer?.();
}
function closeHelp(){
  helpOpen = false;
  document.getElementById("helpPanel").style.display = "none";
globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.();}
function endScreen(){document.body.classList.add('end-screen95');for(const id of ['coach70','toast','autoMoveChip','vfAutoState']){const n=document.getElementById(id);if(n){n.classList.remove('show');n.style.display='none'}}}
function presentDeath(by){if(state?.duel){Duel.endCard();return}Spectate.observe(performance.now());document.getElementById('overlay').style.display='flex';const pct=Math.min(100,Math.round(state.floor/25*100));document.getElementById('card').innerHTML=`<div class="death94 uiFrame major"><div class="deathSeal94">亡</div><div class="brand">만루 · 탐사 기록 종료</div><h1>등불이 꺼졌다</h1><div class="deathCause94">${by}</div><div class="deathStats94"><span><b>${state.floor}</b><small>도달 층</small></span><span><b>${state.player.level}</b><small>레벨</small></span><span><b>${state.player.kills}</b><small>처치</small></span><span><b>${state.turn}</b><small>턴</small></span></div><div class="deathDepth94"><i style="width:${pct}%"></i></div><p>객주의 복도 어딘가에서 감찰 기록이 끊겼다.<br>남은 등불들은 아무 일도 없었다는 듯 다시 흔들린다.</p>${Spectate.replayable()?'<button class="deathReplay94" type="button">마지막 장면 보기</button>':''}<button class="deathRetry94" onclick="location.reload()">다시 침투</button></div>`;const replay=document.querySelector('.deathReplay94');if(replay)replay.onclick=()=>Spectate.replayLast()}
function presentVictory(){document.getElementById('overlay').style.display='flex';document.getElementById('card').innerHTML=`<div class="death94 victory94 uiFrame major"><div class="deathSeal94">만</div><div class="brand">만루 · 천 개의 방이 잠들다</div><h1>천 개의 방이 멎었다</h1><div class="deathCause94">만루보주 격파</div><div class="deathStats94"><span><b>25</b><small>최심부</small></span><span><b>${state.player.level}</b><small>레벨</small></span><span><b>${state.player.kills}</b><small>처치</small></span><span><b>${state.turn}</b><small>턴</small></span></div><div class="deathDepth94"><i style="width:100%"></i></div><p>좌우와 위아래로 뒤틀리던 객실이 처음으로 제자리에서 멎는다.<br>만루의 마지막 등불이 조용히 꺼졌다.</p><button class="deathRetry94" onclick="location.reload()">새 기록 시작</button></div>`}
function runPanelHooks(){for(const h of PANEL_HOOKS)h.run()}
function setMobileTab(tab){
  mobileTab = tab;
  document.querySelectorAll(".mTab").forEach(b=>b.classList.toggle("active", b.dataset.tab===tab));
  renderMobileDrawer();
}
function renderMobileDrawer(){if(!interactionActive8('mobileDrawer'))return;const box=document.getElementById('mobileDrawerBody');if(!box||!state)return;const p=state.player,st=getStats(),region=regionFor(state.floor),near=state.monsters.filter(isThreatVisibleToPlayer).sort((a,b)=>entityDistance57(a,p)-entityDistance57(b,p))[0];if(mobileTab==='status'){box.innerHTML=`<div class="mDrawerGrid"><div class="mCard"><h4>층 / 구역</h4><div><b>${state.artifactDungeon46?(state.artifactDungeon46.name||state.layoutName||''):`${String(state.floor).padStart(2,'0')} / 25`}</b> <span class="turnPip">T${state.turn}</span><br>${state.artifactDungeon46?'':region[2]}${state.artifactDungeon46?'':`<br><span style="color:#a38d6c">${state.layoutName||''}</span>`}</div></div><div class="mCard"><h4>성장</h4><div>LV ${p.level} · 무술 ${p.skillPoints}<br>점멸 ${p.blinkLevel?p.blinkLevel+'칸':'미습득'}</div></div><div class="mCard"><h4>생명</h4><div>HP ${displayHealth(p.hp)}/${displayHealth(p.maxHp)}<br>기력 ${displayNumber53(p.focus)}/${st.maxFocus}<br>허기 ${Math.round(p.hunger)}/125</div></div><div class="mCard"><h4>능력</h4><div>ATK ${st.atk} · DEF ${displayDef42(st.def)}<br>EVA ${st.eva} · WILL ${st.will}</div></div><div class="mCard mWide"><h4>디버프</h4><div>${debuffDetailHtml()}</div></div><div class="mCard mWide"><h4>주변</h4><div>${near?`<b style="color:${near.color}">${near.name}</b> · HP ${displayHealth(near.hp)}/${displayHealth(near.maxHp)}`:'주변 적 없음'}</div></div><div class="mCard mWide"><h4>지형</h4><div>${state.floor===16&&!state.cipher?.solved?'성채 암호를 풀어 용암 해자의 도개교를 내려야 한다.':state.floor===18?`철판창고 · ${lockProgressText()}.`:state.floor===21?'공허 위 5×5 섬을 점멸로 잇는다. 발판에서 기력이 회복된다.':state.specialFloor?'이 층은 구조 자체가 특수 기믹이다.':'등불 뒤의 샛길과 특수 방을 살펴라.'}</div><button class="mInvBtn" id="saveFromDrawer">기록 저장</button></div></div>`;document.getElementById('saveFromDrawer').onclick=()=>ClientEnvironment.emit({type:'SAVE',source:'mobile-drawer'})}else if(mobileTab==='equip'){box.innerHTML=`<div class="mDrawerGrid"><div class="mCard mWide"><h4>장비</h4><div>무기 ${p.weapon?p.weapon.name:'맨손'}<br>갑옷 ${p.armor?p.armor.name:'경량복'}<br>망토 ${p.cloak?p.cloak.name:'없음'}<br>유물 ${p.relic?p.relic.name:'없음'}<br>장신구 ${p.trinket?p.trinket.name:'없음'}</div><button class="mInvBtn" id="openInvFromDrawer">인벤토리</button><button class="mInvBtn" id="openMartialFromDrawer">무술</button></div></div>`;document.getElementById('openInvFromDrawer').onclick=()=>openInventory();document.getElementById('openMartialFromDrawer').onclick=()=>openMartial()}else if(mobileTab==='log'){box.innerHTML=`<div class="mCard"><h4>최근 기록</h4><div class="mLogList">${state.log.slice(0,20).map(v=>`<div class="mLogItem">${v}</div>`).join('')}</div></div>`}else{box.innerHTML=`<div class="mDrawerGrid"><div class="mCard mWide"><h4>조작</h4><div>스와이프/방향키 이동 · 탭 자동 이동 · 상단 이동 자동 탐사 · 살/. 살피기·대기 · 공격 공격 · 점멸 점멸 · 무술 · 줍 줍기</div></div><div class="mCard"><h4>성장</h4><div>Lv.1~12는 최대 HP +1~2 · 무술 포인트 +1. Lv.13~18은 영구 기본 HP +3. Lv13·15·17·18 무술 포인트 +1. 보스는 비급 지급.</div></div><div class="mCard"><h4>허기</h4><div>1+ 정상 · 0에서 ATK -20% + 굶주림 피해.</div></div><div class="mCard mWide"><h4>특수 지형</h4><div>거대 회관·병풍 / 수중 정자·대나무 미로 / 향수강 뗏목·가짜 문 / 16층 성채 암호·도개교 / 철판창고 열쇠 / 공허 점멸섬·숨은 신전·복숭아 정원</div></div></div>`}}
function closeInspect(ev){
    const wrap=inspectWrap();if(!interactionActive8('mobileInspect'))return false;
    if(ev){ev.preventDefault?.();ev.stopPropagation?.();ev.stopImmediatePropagation?.()}
    cancelLongPresses();
    setInteraction8('mobileInspect',false);wrap?.setAttribute('aria-hidden','true');
    document.body.classList.remove('manru-inspect-open');
    touchStart=null;if(typeof VIS==='object')VIS.tapTrack=null;
    // Android synthetic click can arrive hundreds of ms after touchend.
    block(520);return true;
  }
function bindEquipInspect(){
    if(!state)return;const p=state.player,map={weaponTxt:p.weapon,armorTxt:p.armor,cloakTxt:p.cloak,relicTxt:p.relic,trinketTxt:p.trinket};
    Object.entries(map).forEach(([id,item])=>{const el=document.getElementById(id);attachLongPress(el,()=>showInspect(item?.name||id.replace('Txt','').toUpperCase(),itemInspectHtml(item)))});
  }
function openMapModal(){
  if(!gameplayUiOpen57())return false;globalThis.__MANRU_UX45_ACTIONS__?.beginViewer?.();
  drawMinimap(true);syncLargeMinimap();
  setInteraction8('mobileMapModal',true);
globalThis.__MANRU_UX45_ACTIONS__?.finishViewer?.();
}
function closeMapModal(){
  const wrap = document.getElementById("mobileMapModal");
  setInteraction8('mobileMapModal',false);
globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.();}
function bindMobileTopButtons(){
  const p = document.getElementById("mobilePanelBtn");
  const d = document.getElementById("mobileDrawerClose");
  const c = document.getElementById("mobileClosePanel");
  const h = document.getElementById("mobileHelpBtn");
  const m = document.getElementById("mobileMapBtn");
  const ic = document.getElementById("inspectClose");
  const mc = document.getElementById("mapClose");
  if(p) p.onclick = ()=>ClientEnvironment.emit({type:'OPEN_MOBILE_DRAWER',tab:'status',source:'mobile-hud'});
  if(d) d.onclick = ()=>ClientEnvironment.emit({type:'MODAL_CANCEL',source:'mobile-hud'});
  if(c) c.onclick = ()=>ClientEnvironment.emit({type:'MODAL_CANCEL',source:'mobile-hud'});
  if(h) h.onclick = ()=>ClientEnvironment.emit({type:'OPEN_MOBILE_DRAWER',tab:'help',source:'mobile-hud'});
  if(m) m.onclick = ()=>ClientEnvironment.emit({type:'OPEN_MAP',source:'mobile-hud'});
  if(ic) ic.onclick = ()=>ClientEnvironment.emit({type:'MODAL_CANCEL',source:'mobile-hud'});
  if(mc) mc.onclick = ()=>ClientEnvironment.emit({type:'MODAL_CANCEL',source:'mobile-hud'});
  document.querySelectorAll(".mTab").forEach(btn=>btn.onclick = ()=>setMobileTab(btn.dataset.tab));
}
function v10AutoChip(text=null){if(text&&/(석주|등롱 기둥|벽걸이 깃발|목상자|긴 의자|화단|정원석|석상|진열 선반|낮은 목책|창호 창문) 앞으로 이동/.test(text))text=null;const c=document.getElementById('autoMoveChip'),t=document.getElementById('autoMoveChipText');if(!c)return;if(text){if(t)t.textContent=text;c.classList.add('show')}else c.classList.remove('show')}
  function hiCreature(m,frame=0,dir='down',player=false){
    const gear=player?state.player:null,key=player?`p:${gear.classId}:${dir}:${frame}:${gear.weapon?.name||''}:${gear.armor?.tier||1}:${gear.cloak?.name||''}`:`m:${m.name}:${m.color}:${m.shape}:${m.kind}:${frame}`;
    if(HI_CACHE.creature.has(key))return HI_CACHE.creature.get(key);const c=hc(),q=ctx2(c),h=hiHash(key);
    if(player)drawPlayer(q,gear.classId||'wanderer',dir,frame,gear);else if(m.kind==='beast'||m.shape==='beast'||m.shape==='angel'&&!m.name.includes('망령'))drawBeast(q,m,frame,h);else if(m.kind==='spirit'||m.kind==='undead'||m.kind==='construct'||m.shape==='void'||m.shape==='zero'||m.shape==='mage')drawSpirit(q,m,frame,h);else drawHumanoid(q,m,frame,h);
    HI_CACHE.creature.set(key,c);return c;
  }
  /* ----------------------- inventory consistency / no duplicate copy ----------------------- */
  function hiEffectSummary(item){const a=[];if(item.atk)a.push(`ATK +${displayNumber53(item.atk)}`);if(item.def)a.push(`DEF ${item.def>0?'+':''}${displayDef42(item.def)}`);if(item.eva)a.push(`EVA ${item.eva>0?'+':''}${item.eva}`);if(item.will)a.push(`WILL ${item.will>0?'+':''}${item.will}`);if(item.vision)a.push(`VIS ${item.vision>0?'+':''}${item.vision}`);if(item.focus)a.push(`기력 +${displayNumber53(item.focus)}`);if(item.speed)a.push(`공속 ${item.speed}× · 비용 ${displayNumber53(attackTurnCost(item))}턴`);if(item.range)a.push(`사거리 ${item.range}`);if(item.heal)a.push(`HP +${item.heal}`);if(item.focusGain)a.push(`기력 +${item.focusGain}`);if(item.hunger)a.push(`허기 +${item.hunger}`);if(item.ability&&item.ability!=='없음')a.push(`[${item.ability}]`);if(item.curse)a.push(`저주: ${item.curse}`);return a.join(' · ')}
  const itemInspectHtml=(it)=>{
    if(!it)return'장착된 아이템 없음.';
    const icon=typeof vfIconHtml==='function'?vfIconHtml(it,'inspectIcon'):'';
    const fx=itemEffects(it),desc=it.desc||'설명이 없다.';
    return `<div class="inspectItemHero">${icon}<div><b>${it.name}</b><small>${itemTypeLabel(it.type)}${it.tier?` · T${it.tier}`:''} · ${(it.rarity||'common').toUpperCase()}</small></div></div>${fx?`<div class="inspectFx">${fx}</div>`:''}<div class="inspectDesc">${desc}</div>`;
  };
  function showInspectSheet(title,html){
    if(blocked())return;
    cancelLongPresses();
    const wrap=inspectWrap(),titleEl=document.getElementById('inspectTitle'),bodyEl=document.getElementById('inspectBody');
    if(titleEl)titleEl.textContent=title;
    if(bodyEl)bodyEl.innerHTML=html;
    setInteraction8('mobileInspect',true);wrap?.setAttribute('aria-hidden','false');
    document.body.classList.add('manru-inspect-open');
    U.inspectOpenedAt=inputNow();
    // swallow release/click belonging to the long-press/tap that opened this sheet
    block(180);
  }
  function tileName(x,y){const t=state?.map?.[y]?.[x];if(t==null)return'알 수 없음';try{return t===TT.PALACE_ROCK?palaceInspect(t,x,y).name:terrainName(t)}catch(_){return'바닥'}}
  function updateCH(){if(!state)return;const vis=state.monsters.filter(isThreatVisibleToPlayer),adj=vis.filter(m=>entityDistance57(m,state.player)<=1),items=state.items.filter(i=>i.x===state.player.x&&i.y===state.player.y),stairs=state.player.x===state.stairs?.x&&state.player.y===state.stairs?.y,boss=vis.find(m=>m.boss);const sb=document.getElementById('mfState'),tb=document.getElementById('mfThreat'),gb=document.getElementById('mfGround'),ab=document.getElementById('mfAction');if(sb){const engaged=vis.length>0;sb.classList.toggle('warn',engaged);sb.classList.toggle('good',!engaged);sb.querySelector('.v').textContent=engaged?(adj.length?'교전':'경계'):'탐색';sb.querySelector('.s').textContent=engaged?(adj.length?'즉시 공격 거리':'시야 내 위협'):`${regionFor(state.floor)[2]} · ${state.layoutName||''}`}if(tb){tb.classList.toggle('warn',vis.length>0);tb.querySelector('.v').textContent=boss?`보스 ${boss.name}`:`적 ${vis.length}`;tb.querySelector('.s').textContent=`인접 ${adj.length} · HP ${displayHealth(state.player.hp)}/${displayHealth(state.player.maxHp)}`}if(gb){gb.querySelector('.v').textContent=items[0]?.name||(stairs?'계단':'빈 바닥');gb.querySelector('.s').textContent=items.length?`습득 ${items.length}개`:(stairs?'다음 층으로 이동 가능':tileName(state.player.x,state.player.y))}if(ab){ab.querySelector('.v').textContent=adj.length?'공격':items.length?'줍기':stairs?'하강':'이동';ab.querySelector('.s').textContent=`공격 ${displayNumber53(attackTurnCost())}턴 · 점멸 ${(state.player.blinkLevel||0)>0?'가능':'없음'}`}}
  function beginTarget(item){potionTarget={item,range:item.throwRange||4};closeInventory();ph.classList.add('show');syncWorldTargetInput();document.getElementById('potionTargetName').textContent=(item.type==='potion'&&item.throwable&&!globalThis.__MANRU_CONSUMABLE56_ACTIONS__?.knownPotion?.(item)?(globalThis.__MANRU_CONSUMABLE56_ACTIONS__?.publicName?.(item)||item.name):item.name)+' 투척';document.getElementById('potionTargetDesc').textContent='사거리 '+potionTarget.range+'칸 · '+(item.throwElement105==='ice'?'5×5 냉기 · 투척자도 피격':'목표 칸을 터치/클릭');cancelAutoWalk();toast(`${item.name}: 목표 지점을 지정하라.`)}
function cancelTarget(silent=false){potionTarget=null;ph.classList.remove('show');syncWorldTargetInput();endTargetInput57(320);if(!silent)toast('투척을 취소했다.')}
/* ===== MANRU v3.2 UI + TITLE GRAND ORNAMENT PASS ===== */
function decorateTitle(){
    const card=document.getElementById('card');
    if(!card||card.dataset.mfDecorated==='1') return;
    card.dataset.mfDecorated='1';
    const frame=document.createElement('div');
    frame.className='mf-title-frame';
    frame.innerHTML=`
      <div class="mf-title-corner tl"></div><div class="mf-title-corner tr"></div>
      <div class="mf-title-corner bl"></div><div class="mf-title-corner br"></div>
      <div class="mf-header-rail"><i></i><i></i><b>만 루</b><i></i><i></i></div>
      <div class="mf-footer-rail"><i></i><i></i><b>ROGUELIKE</b><i></i><i></i></div>
      <div class="mf-side-banner left"><div class="sig">루</div><div class="sub">바람</div></div>
      <div class="mf-side-banner right"><div class="sig">밤</div><div class="sub">그림자</div></div>`;
    card.prepend(frame);

    const sub=card.querySelector('.sub');
    if(sub&&!card.querySelector('.mf-title-emblems')){
      const emblems=document.createElement('div');
      emblems.className='mf-title-emblems';
      emblems.innerHTML=`<div class="seal">객</div><div class="knot"><i></i></div><div class="seal">전투</div><div class="knot"><i></i></div><div class="seal">루</div>`;
      sub.insertAdjacentElement('afterend', emblems);
      const plate=document.createElement('div');
      plate.className='mf-subplate';
      plate.innerHTML=`<i></i><span>객 객주 · 요 괴 · 비 밀 · 전 술</span><i></i>`;
      emblems.insertAdjacentElement('afterend', plate);
    }
    const hint=card.querySelector('.startHint');
    if(hint&&!card.querySelector('.pixelBadge')){
      const badge=document.createElement('div');
      badge.className='pixelBadge';
      badge.textContent='턴제 · 자동탐사 · HD 픽셀';
      hint.insertAdjacentElement('beforebegin',badge);
    }
  }
  function decorateButtonGroups(root=document){
    root.querySelectorAll('#startGate button,.invActions button,.invTab,.classBtn,#zoomHud button,#mobileHud .mButtons button,#mobileControls button,.cipherKeys button,.cipherActions button,.martialCard button').forEach(btn=>{
      if(btn.dataset.mfGlyphDone==='1') return;
      btn.dataset.mfGlyphDone='1';
      if(btn.matches('#startGate .enterBtn')&&!btn.querySelector('.mfBtnMark')) btn.insertAdjacentHTML('beforeend','<span class="mfBtnMark" style="position:absolute;right:9px;top:8px;font:900 calc(14px * var(--ui-font-scale, 1)) Georgia,serif;color:#7f5a38;pointer-events:none">문</span>');
      else if(btn.matches('#startGate .continueBtn')&&!btn.querySelector('.mfBtnMark')) btn.insertAdjacentHTML('beforeend','<span class="mfBtnMark" style="position:absolute;right:9px;top:8px;font:900 calc(14px * var(--ui-font-scale, 1)) Georgia,serif;color:#7f5a38;pointer-events:none">계속</span>');
      else if(btn.classList.contains('primary')&&!btn.querySelector('.mfBtnMark')) btn.insertAdjacentHTML('beforeend','<span class="mfBtnMark" style="position:absolute;right:8px;top:6px;font:900 calc(11px * var(--ui-font-scale, 1)) Georgia,serif;color:#7b5531;pointer-events:none">◆</span>');
    });
  }
/* ===== MANRU v3.4 UI SYSTEM PASS (high-readability roguelike inspired) ===== */
function labelSections(){
    const mapping={
      '생명 / 기':'VITAL',
      '능력':'STATS',
      '장비':'GEAR',
      '무술':'STYLE',
      '허기':'HUNGER',
      '주변':'AWARE',
    };
    document.querySelectorAll('#side .section h3').forEach(h=>{
      const t=h.textContent.trim();
      h.setAttribute('data-kor', mapping[t]||'LOG');
    });
  }
  const isDrawerOpen=()=>interactionActive8('mobileDrawer');
  const isInspectOpen=()=>interactionActive8('mobileInspect');
  const isMapOpen=()=>interactionActive8('mobileMapModal');
  function safeToResume(){
    if(!state||!UX.paused||viewerOpen()||cipherOpen)return false;
    if(UX.modalDirty||state.turn!==UX.paused.turn||state.player.x!==UX.paused.x||state.player.y!==UX.paused.y)return false;
    if(state.monsters.some(m=>isThreatVisibleToPlayer(m)&&entityDistance57(m,state.player)<=1))return false;
    return UX.paused.path?.length>0;
  }
  function resumeAutoMaybe(){
    document.body.classList.toggle('ux-modal-open',uiBlocking());
    if(UX.modalOpening)return;
    if(!safeToResume()){if(!viewerOpen()&&UX.modalDirty)UX.paused=null;return}
    const saved=UX.paused,generation14=RunLifecycle.generation();UX.paused=null;
    setTimeout(()=>{if(RunLifecycle.isCurrent(generation14)&&!uiBlocking()&&state&&!state.dead&&!state.victory)runAutoPath(saved.path,{...saved.meta,resumed:true})},90);
  }
  function finishModalOpening(){UX.modalOpening=false;document.body.classList.toggle('ux-modal-open',activeGameplayPanels57().length>0)}
  function finishViewerClose(){UX.modalOpening=false;UX.invEquipSlot=null;blockTap(170);document.body.classList.toggle('ux-modal-open',uiBlocking());resumeAutoMaybe()}
  function rememberInventoryScroll(tab=inventoryTab){
    const grid=document.querySelector('#inventory #uxGrid');
    if(grid)UX.invScrollByTab[tab]=Math.max(0,grid.scrollTop||0);
  }
  function countRole(x){return state.player.inventory.filter(i=>x==='all'||role47(i)===x).length}
  function selectedGear(){const slot=RuntimeState.ui.inventory?.invEquipSlot;if(slot){const it=state.player[slot];if(it&&['weapon','armor','cloak'].includes(it.type))return it}const it=state.player.inventory[inventorySelection];return it&&['weapon','armor','cloak'].includes(it.type)?it:null}
  function decorateInventory(){
    if(!inventoryOpen)return;const box=document.getElementById('inventory');if(!box)return;const defs=INVENTORY_CATEGORIES,tabs=[...box.querySelectorAll('.uxTabs [data-invtab]')];tabs.forEach((b,i)=>{const d=defs[i];if(!d)return;b.dataset.invtab=d[0];if(b.firstChild)b.firstChild.nodeValue=d[1];const s=b.querySelector('span');if(s)s.textContent=countRole(d[0]);b.classList.toggle('active',inventoryTab===d[0])});
    box.querySelectorAll('[data-invslot]').forEach(el=>{const it=state.player.inventory[+el.dataset.invslot];if(!it)return;if(!el.querySelector('.uxRole47'))el.insertAdjacentHTML('beforeend',`<span class="uxRole47">${({gear:'장비',recovery:'회복',strategy:'전술',relic:'유물'})[role47(it)]||'기타'}</span>`);if(it.upgrade>0&&!el.querySelector('.uxPlus47'))el.insertAdjacentHTML('beforeend',`<span class="uxPlus47">+${it.upgrade}</span>`)});
    box.querySelectorAll('[data-uxeq]').forEach(el=>{const it=state.player[el.dataset.uxeq];if(it?.upgrade>0&&!el.querySelector('.uxPlus47'))el.insertAdjacentHTML('beforeend',`<span class="uxPlus47">+${it.upgrade}</span>`)});
    const it=selectedGear(),actions=box.querySelector('.uxActions');if(it&&actions&&!it.artifactWeapon46&&(state.player.upgradeMarks||0)>0&&(it.upgrade||0)<3&&!actions.querySelector('.uxUpgradeAction47')){const b=document.createElement('button');b.className='uxUpgradeAction47';b.textContent=`개량 인장×${state.player.upgradeMarks}`;b.onclick=e=>{e.preventDefault();e.stopPropagation();return ActionDispatcher.dispatch({type:'UPGRADE_GEAR',args:[it],source:'inventory'}).value};actions.prepend(b)}
  }
  /* ---------- v4.8 inventory: stable five-role taxonomy, no category drift ---------- */
  const roleName={gear:'장비',recovery:'회복',strategy:'전술',relic:'유물',other:'기타'};
  function cleanInventory(){
    if(!inventoryOpen)return;const box=document.getElementById('inventory');if(!box)return;
    const tabs=[...box.querySelectorAll('.uxTabs [data-invtab]')],defs=INVENTORY_CATEGORIES;
    tabs.forEach((b,i)=>{const d=defs[i];if(!d)return;b.dataset.invtab=d[0];b.childNodes[0].nodeValue=d[1];const n=b.querySelector('span');if(n)n.textContent=countRole(d[0])});
    box.querySelectorAll('[data-invslot]').forEach(el=>{const it=state.player.inventory[+el.dataset.invslot];if(!it)return;el.setAttribute('aria-label',`${it.name} · ${roleName[role47(it)]||'기타'}`)});
    const sub=box.querySelector('.uxInvHead small');if(sub)sub.textContent='장비 · 회복 · 전술 · 유물만 나눠서 관리 / 같은 소모품은 자동 중첩';
  }
  function titleCloudArt(seed){
    const c=document.createElement('canvas');c.width=480;c.height=108;const q=c.getContext('2d');
    for(let i=0;i<11;i++){const x=32+i*40,y=48+Math.sin(i*1.7+seed)*13,rx=46+(i%3)*17,ry=10+(i*7+seed)%14;q.save();q.translate(x,y);q.scale(rx,ry);const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#9ba9a43a');g.addColorStop(.5,'#7c92942b');g.addColorStop(1,'#7c929400');q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore();}
    return c;
  }
  function showClassPick(){requestGameFullscreen65();
    startGate.style.display='none';pickWrap.classList.add('show');document.body.classList.add('title-class-mode');
    renderClassGrid();
  }
  function showStartGate(){pickWrap.classList.remove('show');startGate.style.display='grid';document.body.classList.remove('title-class-mode')}
  function setText(id,v){v=displayText53(v);const e=document.getElementById(id);if(e&&e.textContent!==String(v))e.textContent=String(v)}
  function setHTML(id,v){const e=document.getElementById(id);if(e&&e.innerHTML!==v)e.innerHTML=v}
  function setWidth(id,v){const e=document.getElementById(id);if(e&&e.style.width!==v)e.style.width=v}
  function beginTalismanTarget(item){cancelAutoWalk();clearHeldInput53();closeInventory();V56.target={item,kind:item.talismanKind,range:item.targetRange||5,wasUnknown:!knownTalisman56(item)};targetHud.classList.add('show');syncWorldTargetInput();document.getElementById('talismanTargetTitle').textContent=`${publicTalismanName56(item)} · ${publicTalismanSeal56(item)}`;document.getElementById('talismanTargetText').textContent=knownTalisman56(item)?(item.talismanKind==='blink'?`본 안전 칸 · 사거리 ${V56.target.range}`:`목표 중심 3×3 · 사거리 ${V56.target.range}`):'성질 미확인 · 본 칸 하나를 지정';drawMap(true)}
  function cancelTalismanTarget(silent=false){V56.target=null;targetHud.classList.remove('show');syncWorldTargetInput();endTargetInput57(320);if(!silent)toast('부적 사용을 취소했다.');drawMap(true)}
function renderCooking(){document.getElementById('cookStation57').textContent=V57.cookSource==='brazier'?'화로 · 날것을 굽거나 비방을 조리한다':`솥 · 최대 ${COOKING_INGREDIENT_LIMIT57}종 재료를 실험한다`;const a=eligibleCooking(),sel=selectedCooking(),rec=matchRecipe(sel),allKnown=sel.every(v=>isPotionKindVisible(v.item));document.getElementById('cookPreview57').innerHTML=!sel.length?`재료를 최대 ${COOKING_INGREDIENT_LIMIT57}종 고르시오.`:rec?(state.cookbook57[rec.id]&&allKnown?`예상 결과 · <b>${rec.name}</b> ${(rec.yield||1)}개`:'재료가 반응한다. 조리하면 정체를 알 수 있다.'):'맞는 비방이 보이지 않는다. 그대로 조리하면 <b>검게 탄 숯</b>이 된다.';const inv=document.getElementById('cookInv57');inv.innerHTML=a.length?a.map(({item,idx})=>`<button class="cookItem57 ${V57.selected.has(idx)?'sel':''}" data-cook57="${idx}">${typeof vfIconHtml==='function'?vfIconHtml(item,'small'):''}<b>${cookingName(item)}</b><span>${item.count||1}개</span></button>`).join(''):'<div style="grid-column:1/-1;padding:24px;text-align:center;color:#7e674e">조리할 재료가 없다.</div>';inv.querySelectorAll('[data-cook57]').forEach(b=>b.onclick=()=>{const idx=+b.dataset.cook57;if(V57.selected.has(idx))V57.selected.delete(idx);else if(V57.selected.size<COOKING_INGREDIENT_LIMIT57)V57.selected.add(idx);else toast(`재료는 최대 ${COOKING_INGREDIENT_LIMIT57}종까지 넣을 수 있다.`);renderCooking()});const book=document.getElementById('cookBookList57');book.innerHTML=FOOD_RECIPES.map(r=>state.cookbook57[r.id]?`<div><b style="color:#d7b77d">${r.name}</b> ${(r.yield||1)}개${r.stations?.length===1?` · ${r.stations[0]==='pot'?'솥 전용':'화로 전용'}`:''} · ${r.ingredients.map(key=>[key,...(r.alternatives?.[key]||[])].join(' 또는 ')).join(' + ')}</div>`:`<div>??? · ${r.hint}</div>`).join('')}
  function mapModalOpen(){return !!interactionActive8('mobileMapModal')}
function updateAll(flushFrame=false){if(state?.debugBattle57)return;summonUpdateButtons();
    if(!state)return;
    // Gameplay, FOV and saves remain synchronous. Paint only the final state
    // once in the existing animation frame, including rapid keyboard input.
    if(!flushFrame){renderUpdatePending=true;return}
    renderUpdatePending=false;R61.dirty=true;
    updatePanels();
    if(inventoryDirty&&inventoryOpen)renderInventory();
    drawMap(true);R61.last=performance.now();R61.dirty=false;
    if(drawMinimap(mapModalOpen())&&mapModalOpen())syncLargeMinimap();
    const sk=document.getElementById('skillTxt');if(sk)sk.onclick=()=>InputRouter.dispatch({type:'CLASS_SKILL',source:'gameplay-hud'});
}
  function updateFeelingUI(){const f=feeling62();if(!f){feelEl.classList.remove('show');return}feelEl.innerHTML=`<b>${f.glyph}</b><span>${f.name}</span>`;feelEl.classList.add('show')}
  function beltItemGlyph(i){if(i.type==='talisman')return window.__MANRU_TALISMAN_PUBLIC__?.seal?.(i)||'부';if(i.type==='potion')return i.throwable?'병':'약';if(i.type==='food')return'식';return'물'}
  function renderBelt(){
    if(!state||state.dead||state.victory){belt.classList.remove('show');return}
    const a=beltItems(),pub=v=>globalThis.__MANRU_CONSUMABLE56_ACTIONS__?.publicName?.(v.item)||v.item.name;
    const sig=JSON.stringify(a.map(v=>[v.key,v.idx,pub(v),v.item.count||1]));
    if(sig===V62.beltSig&&belt.childElementCount===a.length){belt.classList.toggle('show',a.length>0);return}V62.beltSig=sig;
    const scroll=belt.scrollLeft;
    belt.innerHTML=a.map((v,n)=>`<button class="beltSlot62" data-belt62="${n}" aria-label="${escBelt(pub(v))}"><i>${n+1}</i><b>${escBelt(beltItemGlyph(v.item))}</b><small>${escBelt(pub(v))}</small>${(v.item.count||1)>1?`<em>×${v.item.count}</em>`:''}</button>`).join('');belt.classList.toggle('show',a.length>0);belt.scrollLeft=scroll;
    belt.querySelectorAll('[data-belt62]').forEach(b=>{const key=a[+b.dataset.belt62].key;b.onclick=e=>{e.preventDefault();e.stopPropagation();const v=beltItems().find(v=>v.key===key);if(v)ActionDispatcher.dispatch({type:'ITEM_USE',args:[v.idx]}).value}});
  }
  function applyTextScale(value,persist=false){
    const scale=[1,1.15,1.3,1.45].includes(Number(value))?Number(value):1;
    RC.textScale=scale;document.documentElement.style.setProperty('--ui-font-scale',String(scale));
    document.documentElement.toggleAttribute('data-ui-text-large',scale>1);
    if(persist)lsSet('manruUiTextScale70',String(scale));
  }
  function restoreState(st){
    st=GameState.migrate(st);validateSaveState(st);
    // Current saves already own their finalized visual-decor state. Rebuilding vfBuildDecor here
    // discards saved architecture/theme props after the geometry has already been finalized.
    // Only legacy saves that genuinely lack a decor array need the reconstruction fallback.
    const hasSavedDecor70=Array.isArray(st.decor);
    state=GameState.initialize(structuredClone(st));globalThis.__MANRU_CONSUMABLE56_ACTIONS__.initializeKnowledge();state._manualRangedTargetR8=null;state.playerAgencyTurns57=Number.isFinite(state.playerAgencyTurns57)?state.playerAgencyTurns57:0;normalizeClassState58(state.player,state.playerAgencyTurns57);normalizeHealthState58(state);
    ROWS=state.map?.length||ROWS;COLS=state.map?.[0]?.length||COLS;for(const wall of state.tempTerrain74||[])if(wall.rootWall105)delete wall.riseStarted105;
    state.seen=state.seen instanceof Set?state.seen:new Set(state.seen||[]);state.visible=new Set();state.grassTufts1020=state.grassTufts1020 instanceof Set?state.grassTufts1020:new Set(Array.isArray(state.grassTufts1020)?state.grassTufts1020:[]);
    if(state.branchWorld105?.canalFollowers105){summonPlaceFollowers105(state.branchWorld105.canalFollowers105);delete state.branchWorld105.canalFollowers105;}
    if(!state.branchContext105&&!state.artifactDungeon46&&!state.shopIntermission?.active&&[2,3,7,9,11,12,16].includes(state.floor)&&!state.branchPortals105.length)branchEntrance({required:false});
    if(state.branchContext105?.id==='palace')palaceApplyTide();
 if(state.branchContext105?.id==='mine'){mineEnsureEntrance();migrateMineAppearance105();}
    BRANCH_TILE_CACHE.clear();
    state.decals=state.decals||[];if(state.decals.length>24)state.decals.splice(0,state.decals.length-24);state.decor=state.decor||[];state.vaults=state.vaults||[];state.switches=state.switches||[];state.rafts=state.rafts||[];state.routeTags=state.routeTags||[];
    state.floorKeys=state.floorKeys||0;state.floorKeysRequired=state.floorKeysRequired||0;state.visionPenalty=state.visionPenalty||0;state.cipher=state.cipher||null;state.enemyEnergy=state.enemyEnergy||0;
    state.player=state.player||{};state.player.hunger=state.player.hunger??100;state.player.skillPoints=state.player.skillPoints??0;state.player.blinkLevel=state.player.blinkLevel??0;normalizePlayerProgression57(state.player);
    state.player.martial=Object.assign({strong:0,roar:0,ghost:0,brawl:0,constitution:0},state.player.martial||{});state.player.nextAttackAt=0;state.player.busyUntil=0;
    state.status=Object.assign({haste:0,weaken:0,evade:0,markCrit:0,poison:0,bleed:0,ward:0,stun:0,stealth:0,regen:0,upset:0,drunk:0,blind:0,skillSeal:0,swift:0,fortify:0,willBoost:0},state.status||{});if(!Number.isFinite(state.makgeolliRecoveryTurns57))state.makgeolliRecoveryTurns57=state.status.drunk||0;state.makgeolliHealHundredths57=Math.max(0,Math.min(99,Math.floor(Number(state.makgeolliHealHundredths57)||0)));if(state.status.drunk>0&&!Number.isFinite(state.drunkBornTurn57))state.drunkBornTurn57=state.turn;
    normalizeTerrainUnderlays();
    for(const mon of state.monsters||[]){normalizeBoss(mon,{loading:true});configureMonsterTraits(mon);}
    document.body.classList.add('run-active');const ov=document.getElementById('overlay');if(ov)ov.style.display='none';
    normalizeShop();normalizeRunState57();migrateRetiredItems(state);normalizeItemContainers57();VisibilityService.compute();resetVisualState();resetTurnState();if(!hasSavedDecor70)vfBuildDecor();updateAll();return true;
  }
  function openReleasePanel(){if(!gameplayUiOpen57())return false;
    if(RC.panelOpen)return;cancelAutoWalk();RC.panelOpen=true;panel.classList.add('open');document.body.classList.add('rc70-open');window.__MANRU_PAUSE_RENDER61=true;refreshSlots();refreshSfx();uiTone70(520,.035);
  }
  function closeReleasePanel(){
    if(!RC.panelOpen)return;RC.panelOpen=false;panel.classList.remove('open');document.body.classList.remove('rc70-open');window.__MANRU_PAUSE_RENDER61=false;RC.lastActionAt=performance.now();if(state)updateAll();
  }
  function markTip(id){const ledger=tipLedger66();ledger.seen[id]=true;lsSet('manruTutorialAccount66',JSON.stringify(ledger));if(state)(state.tutorialSeen59||(state.tutorialSeen59={}))[id]=true}
  function closeCurrentTip(silent=false){
    if(!RC.tutorialShowing){if(silent){RC.tutorialQueue=[];clearTimeout(coachTimer)}return}if(!silent&&!coachCurrent.repeatable)markTip(coachCurrent.id);setInteraction8('coach70',false);coach.classList.remove('show');RC.tutorialShowing=false;coachCurrent=null;clearHeldInput53();endTargetInput57(180);if(coachFocus?.isConnected)coachFocus.focus({preventScroll:true});coachFocus=null;if(silent){RC.tutorialQueue=[];clearTimeout(coachTimer)}else coachTimer=setTimeout(pumpTip,200);
  }
  function pumpTip(){
    clearTimeout(coachTimer);if(RC.tutorialShowing||!RC.tutorialQueue.length)return;
    RC.tutorialQueue=RC.tutorialQueue.filter(t=>t.run===state?.runId984);if(!RC.tutorialQueue.length)return;
    if(!state||state.dead||state.victory)return;
    if(state.story992?.dispatchPending60||RC.panelOpen||activeGameplayPanels57().length||actionPresentationBusy58()||state._turnPipelineActive57||document.body.dataset.manruScreen!=='game'){coachTimer=setTimeout(pumpTip,180);return}
    const t=RC.tutorialQueue.shift();if(!t.repeatable&&seenTip70(t.id)&&!t.resume66){coachTimer=setTimeout(pumpTip,0);return}coachCurrent=t;RC.tutorialShowing=true;coachFocus=document.activeElement;cancelAutoWalk();clearHeldInput53();
    const titles={floor5:'첫 수문장 앞에서',floor6:'달라진 만루, 수묵원',floor11:'영악한 괴물, 강해진 회복력',start:'한 걸음이 한 수다',bag:'준비한 물건이 살린다',potion:'색만으로 믿지 마라',talisman:'위기를 뒤집는 한 장',food:'허기를 먼저 살펴라',bow:'사선을 읽고 쏴라',door:'문 너머를 준비하라',throw:'전장을 바꾸는 약병',resume:'다시, 만루 안으로',martial:'무술을 다듬는 법',combat:'첫 교전, 거리를 읽어라',recovery:'상처를 돌보는 시간',level:'한 단계 강해졌다',stairs:'내려가기 전에',hunger:'허기를 놓치지 마라',chest:'끝의 상자',entry_exit:'전실을 나서기 전에'};
    coach.innerHTML='<section class="coachSheet58 uiFrame minor"><button id="coachClose58" aria-label="안내 닫기">×</button><div class="coachEyebrow58">만루 · 조사관의 수첩</div><h2 id="coachTitle58"></h2><p id="coachText58"></p><small id="coachSub58"></small><footer class="coachFoot58"><small>닫기 × / Esc</small><button id="coachContinue58">확인 · 계속</button></footer></section>';
    coach.querySelector('#coachTitle58').textContent=t.title||titles[t.id]||'알아두면 살아남는다';coach.querySelector('#coachText58').textContent=t.text;coach.querySelector('#coachSub58').textContent=t.sub;
    coach.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();closeCurrentTip()});setInteraction8('coach70',true);coach.style.removeProperty('display');coach.classList.add('show');if(!t.repeatable)markTip(t.id);coach.querySelector('#coachContinue58').focus({preventScroll:true});uiTone70(620,.05);
  }
  function suspendTips(){
    if(RC.tutorialShowing){const t=coachCurrent;setInteraction8('coach70',false);coach.classList.remove('show');RC.tutorialShowing=false;coachCurrent=null;coachFocus=null;RC.tutorialQueue.unshift({...t,resume66:true})}
    clearTimeout(coachTimer);coachTimer=setTimeout(pumpTip,180);
  }
  /* ---------- settings buttons ---------- */
  function sfxOn(){try{return lsGet('manruSfx54')!=='0'}catch(_){return true}}
  function refreshSfx(){const b=document.getElementById('rcSfx70');if(b)b.textContent=`게임 효과음 ${sfxOn()?'ON':'OFF'}`;const h=document.getElementById('rcHaptic70');if(h){const on=vibrationEnabled();h.textContent=`진동 ${on?'ON':'OFF'}`;h.setAttribute('aria-pressed',on?'true':'false')}const r=document.getElementById('rcUiVol70');if(r)r.value=String(RC.uiVolume)}
  function refreshStorageStatus(){
    const st=document.getElementById('rcStorage70');if(st)st.textContent=RC.storagePersistent?'· 영구 저장 가능':'· 브라우저 영구 저장 제한: 내보내기 사용';
  }
  function renderGear(){const s=V74.gearScroll,host=document.getElementById('gear74body');if(!s){host.innerHTML='';return}document.getElementById('gear74title').textContent=['upgrade','reinforce105'].includes(s.talismanKind)?`${s.name} · 장비 선택`:`${s.name} · 각인 대상`;document.getElementById('gear74sub').textContent=s.talismanKind==='upgrade'?'강화 횟수 제한 없음 · 방어구는 초반 약 +1.8~2.0 DEF에서 시작해 강화할수록 회당 상승량이 점차 감소 · 내부 계산은 소수, 표시는 정수 반올림 · 권갑은 3강마다 실질 ATK +1 · 소환술서는 소모 HP·기운 회복 시간 감소(강화할수록 감소 폭이 작아짐) · 이전 강화는 반환되지 않음.':'장비 각인은 무기 1개 / 방어구 1개만 유지되며 새 각인이 기존 각인을 교체한다. 성광 각인은 무기 성광 추가피해 +3, 방어구 망자 직접피해 15% 감소.';const entries=gearEntries().filter(v=>(s.talismanKind!=='upgrade'||playerClassRules58().upgradeTalismanMode!=='bodyBoost'||v.item.summonItem105==='book')&&(s.talismanKind!=='reinforce105'||(!v.item.artifactWeapon46&&(v.item.tier||1)<=2)));if(s.talismanKind==='reinforce105')document.getElementById('gear74sub').textContent='T2 이하 무기·방어구만 +1 강화 · 일반 강화와 같은 효과 · 천하장사도 장비에 사용';host.innerHTML=`<div class="f74gear">${entries.map((v,n)=>{const e=E74[v.item.elementBrand74||v.item.elementGuard74];return`<button data-g74="${n}"><b>${esc74(v.item.name)} ${v.item.upgrade?`+${v.item.upgrade}`:''}</b><small>${v.label} · ${v.item.summonItem105==='book'?'소환술서':v.item.type==='weapon'?'무기':'방어구'}</small>${e?`<div class="f74brand">현재 ${e.name} 각인</div>`:''}</button>`}).join('')}</div>`;if(!entries.length)host.innerHTML='<div class="f74none">사용 가능한 T2 이하 무기·방어구가 없다. 부적은 소비되지 않았다.</div>';host.querySelectorAll('[data-g74]').forEach(b=>b.onclick=()=>ActionDispatcher.dispatch({type:'GEAR_APPLY',args:[entries[+b.dataset.g74]]}).value);if(s.talismanKind==='upgrade'&&playerClassRules58().upgradeTalismanMode==='bodyBoost'){const power=document.createElement('button');power.textContent='육체에 괴력 부여';power.onclick=()=>{closeGear();useBodyPower74(s);};host.append(power);}}
  function cancelTalismanTargeting(silent=false){V74.target=null;targetHud74()?.classList.remove('show');syncWorldTargetInput();endTargetInput57(320);if(!silent)toast('부적 사용을 취소했다.');drawMap(true)}
  const isGameplayInputBlocked=()=>!gameplayInputAllowed57();
  /* ---------------- mobile controls: one owner, no duplicate touch/click stack ---------------- */
  function stopHeldInput(){
    clearTimeout(Runtime81.repeatDelay);clearInterval(Runtime81.repeatTick);Runtime81.repeatDelay=Runtime81.repeatTick=0;
    if(Runtime81.held?.btn)Runtime81.held.btn.classList.remove('rt81-pressed');Runtime81.held=null;
  }
  /* ---------------- mobile map input: tap destination, drag camera, hold inspect, pinch zoom ---------------- */
  function placeInput(){
    const input=Runtime81.input;if(!input)return;
    if(!state||state.debugBattle57||state.spectator||runState57()!=='playing'){input.style.display='none';input.style.pointerEvents='none';return;}
    const r=C.getBoundingClientRect();
    input.style.display='block';input.style.left=r.left+'px';input.style.top=r.top+'px';input.style.width=r.width+'px';input.style.height=r.height+'px';input.style.pointerEvents=targeting81()?'none':'auto';
  }
  /* ---------------- compact viewport controls, no feature banner ---------------- */
  function cleanViewportUI(){
    const hud=document.getElementById('zoomHud');if(hud){
      const rebindZoom=(id,key,title)=>{const old=document.getElementById(id);if(!old)return;const b=old.cloneNode(true);old.replaceWith(b);b.title=title;b.onclick=e=>{e.preventDefault();e.stopPropagation();ClientEnvironment.emit({type:'CAMERA_ZOOM',delta:key==='+'?1:-1,source:'zoom-hud'})}};
      rebindZoom('zoomOutBtn','-','축소');rebindZoom('zoomInBtn','+','확대');
      let center=document.getElementById('cameraCenterBtn');if(!center){center=document.createElement('button');center.id='cameraCenterBtn';center.textContent='◎';hud.appendChild(center)}
      const fresh=center.cloneNode(true);center.replaceWith(fresh);fresh.title='플레이어에게 시점 복귀';fresh.onclick=e=>{e.preventDefault();e.stopPropagation();ClientEnvironment.emit({type:'CAMERA_CENTER',source:'zoom-hud'})};
      hud.setAttribute('aria-label','시점과 확대');
    }
    const autoTop=document.getElementById('mobileAutoBtn');if(autoTop){const b=autoTop.cloneNode(true);autoTop.replaceWith(b);b.onclick=e=>{e.preventDefault();ClientEnvironment.emit({type:'AUTO_EXPLORE',source:'mobile-hud'})}}
  }
  // Polished title motion: lantern glows and mist breathe asynchronously without redrawing the atlas each frame.
  function titlePolish(){const w=document.querySelector('.titleWorld');if(!w||w.querySelector('.titleGlow94'))return;const layer=document.createElement('div');layer.className='titleGlow94';layer.innerHTML='<i style="--x:23%;--y:33%;--d:0s"></i><i style="--x:78%;--y:39%;--d:-.8s"></i><i style="--x:31%;--y:58%;--d:-1.7s"></i><i style="--x:70%;--y:70%;--d:-2.4s"></i><i class="hero" style="--x:50%;--y:83%;--d:-1.1s"></i><b></b>';w.appendChild(layer)}
  /* v9.6.2 DESKTOP INTEL PANEL */
  function buildDesktopSide(){
    const side=document.getElementById('side');if(!side||side.dataset.v962==='1')return;side.dataset.v962='1';
    side.innerHTML=`<button class="uxClose" id="mobileClosePanel" type="button" aria-label="닫기" style="display:none">×</button>
      <div class="d962Head"><div><span>만루 탐사 기록</span><b id="regionTxt">---</b></div><strong id="floorTxt">제 -- 층</strong></div>
      <div class="d962Sub"><span id="depthLore">---</span><span id="turnTxt">TURN --</span></div>
      <div class="d962Vitals">
        <div><label>생명 <span id="hpTxt">--/--</span></label><i><em id="hpFill"></em></i></div>
        <div><label>기력 <span id="manaTxt">--/--</span></label><i><em id="manaFill"></em></i></div>
        <div><label>경험 <span id="xpTxt">--</span></label><i><em id="xpFill"></em></i></div>
        <div><label>허기 <span id="alertTxt">--</span></label><i><em id="alertFill"></em></i></div>
      </div>
      <section class="d962Radar"><header><b>능력치</b><span>현재 장비 포함</span></header><svg id="desktopRadar962" viewBox="0 0 220 190" aria-label="능력치 육각형"></svg></section>
      <section class="d962Keys"><header><b>열쇠 / 봉쇄</b><span id="desktopKeyCount962">---</span></header><div id="desktopKeyStatus962"></div></section>
      <section class="d962Equip"><header><b>장비</b></header><div class="d962Eq"><span>무기</span><b id="weaponTxt">---</b><span>갑옷</span><b id="armorTxt">---</b><span>망토</span><b id="cloakTxt">---</b><span>유물</span><b id="relicTxt">---</b><span>장신구</span><b id="trinketTxt">---</b></div></section>
      <section class="d962Around"><header><b>주변 / 상태</b></header><div id="monsterInfo">주변 생체 반응 없음.</div><div id="statusLine">---</div></section>
      <section class="d962Martial"><header><b>무술</b></header><div id="skillTxt">---</div></section>
      <div class="d962Hint">WASD 이동 · C 문닫기 · 클릭 자동이동 · 드래그 시점 · ◎ 복귀</div>`;
  }
  function radarPoint(cx,cy,r,i,n=6){const a=-Math.PI/2+i*Math.PI*2/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
  function updateRadar(){
    const svg=document.getElementById('desktopRadar962');if(!svg||!state)return;const st=getStats(),values=[st.atk,st.def,st.eva,st.will,st.vision,st.maxFocus],steps=[20,12,12,10,12,18],scales=steps.map((step,i)=>step*Math.max(1,Math.ceil(values[i]/step))),vals=values.map((v,i)=>clamp(v/scales[i],0,1));
    const labs=['공격','방어','회피','의지','시야','기력'],cx=110,cy=94,R=64;
    const poly=r=>Array.from({length:6},(_,i)=>radarPoint(cx,cy,R*r,i).map(v=>v.toFixed(1)).join(',')).join(' ');
    const val=vals.map((v,i)=>radarPoint(cx,cy,R*v,i).map(q=>q.toFixed(1)).join(',')).join(' ');
    let axes='';for(let i=0;i<6;i++){const [x,y]=radarPoint(cx,cy,R,i);const [lx,ly]=radarPoint(cx,cy,R+18,i);axes+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><text x="${lx}" y="${ly-1}" text-anchor="middle"><title>${labs[i]} ${displayNumber53(values[i])} · 눈금 최대 ${scales[i]}</title><tspan x="${lx}">${labs[i]}</tspan><tspan x="${lx}" dy="11">${displayNumber53(values[i])}</tspan></text>`}
    svg.setAttribute('aria-label',labs.map((label,i)=>label+' '+displayNumber53(values[i])).join(' · '));svg.innerHTML=`<g class="grid"><polygon points="${poly(1)}"/><polygon points="${poly(.66)}"/><polygon points="${poly(.33)}"/>${axes}</g><polygon class="value" points="${val}"/><circle cx="${cx}" cy="${cy}" r="2"/>`;
  }
  function updateKeys(){
    const box=document.getElementById('desktopKeyStatus962'),count=document.getElementById('desktopKeyCount962');if(!box||!count||!state)return;
    const plan=state.keyPlan96;if(plan?.groups?.length){const ids=[...new Set(plan.groups.map(g=>g.keyId))];let total=0,closed=0;box.innerHTML=ids.map(id=>{const meta=globalThis.__MANRU_TYPED_KEYS__?.meta?.(id)||keyMeta96(id),have=plan.ring?.[id]||0,doors=plan.groups.filter(g=>g.keyId===id).flatMap(g=>g.doors||[]),left=doors.filter(d=>!d.open&&state.map[d.y]?.[d.x]===TT.LOCKED_GATE).length;total+=have;closed+=left;return`<div class="d962Key"><i style="--kc:${meta.color}"></i><span><b>${meta.name}</b><small>${left?`잠긴 문 ${left}`:'해제됨'}</small></span><strong>×${have}</strong></div>`}).join('');count.textContent=`보유 ${total} · 잠금 ${closed}`;return}
    if((state.floorKeysRequired||0)>0){const nm=legacyKeyLabel(),released=state.floor===6&&state.f6LibraryGateR8&&state.map?.[state.f6LibraryGateR8.y]?.[state.f6LibraryGateR8.x]!==TT.LOCKED_GATE,sub=released?'봉인 고문서고 · 해제됨':state.floor===6?'봉인 고문서고':'구역 봉쇄';box.innerHTML=`<div class="d962Key"><i style="--kc:#c1aa7b"></i><span><b>${nm}</b><small>${sub}</small></span><strong>${released?'해제':`${state.floorKeys||0}/${state.floorKeysRequired}`}</strong></div>`;count.textContent=sub;return}
    box.innerHTML='<div class="d962None">현재 층에 확인된 잠금 없음</div>';count.textContent='자유 통행';
  }
  function refreshDoorContext(){
    if(!state)return;const p=state.player,onStairs=isMainStair(p.x,p.y),hasItem=(state.items||[]).some(i=>i.x===p.x&&i.y===p.y),closable=openDoorCandidates964().some(d=>!doorCloseBlock964(d.x,d.y));
    const supply=state.branchTerrain105?.palace105?.starterChest,chest=supply&&entityDistance57(supply,p)<=1;
    const stock=ShopMapBuilder.groundAt(p.x,p.y),bed=dojoAdjacentBed(),anvil=citadelAdjacentAnvil(),pushable=adjacentPushable105(),silk=adjacentSilkTrap57(),merchant=adjacentMerchant58(),gate=palaceGateNearby(),branch=adjacentBranchPortal105(),label=document.getElementById('contextActionLabel'),btn=document.getElementById('contextActionBtn'),actionable=!!chest||!!stock||!!bed||!!merchant||!!silk||!!gate||!!branch||onStairs||hasItem||!!anvil||!!pushable||closable;if(label)label.textContent=chest?'상자 열기':stock?'구매':dojoSleeping()?'잠듦':bed?'취침':merchant?'교환':silk?'함정해제':gate?'수문':branch?'출입':onStairs?'내려감':hasItem?'줍기':anvil?'장비 합성':pushable?'밀기':closable?'문닫기':'상호작용';
    if(btn){btn.classList.toggle('available',actionable);btn.disabled=!actionable;btn.title=chest?'탐사 보급 상자 열기':stock?'발밑 진열품 구매 확인':bed?'침상에서 잠들어 회복 (최대 50턴)':merchant?'행낭 물품 판매':silk?'인접 비단 함정 해제 (1턴)':gate?`${gate.label} · 이 방 배수 6턴 / 재사용 16턴`:branch?`${branch.label} · F 또는 상호작용 버튼으로 출입` :onStairs?'다음 층':hasItem?'줍기':anvil?'모루에서 같은 장비 두 개 합성':pushable?'밀기':closable?'인접 열린 문 닫기':'현재 상호작용 대상 없음';const b=btn.querySelector('b');if(b)b.textContent=chest?'箱':stock?'買':bed?'眠':merchant?'교환':silk?'解':gate?'閥':branch?'入':onStairs?'降':hasItem?'拾':anvil?'合':pushable?'推':closable?'閉':'·'}
  }
  function textOnly(html){const d=document.createElement('div');d.innerHTML=String(html??'');return(d.textContent||d.innerText||'').replace(/\s+/g,' ').trim()}
  function directOpenInspect(title,html,target=null,previewItem=null){
    const canonicalTitle=title;title=displayText53(title);html=displayText53(html);
    const wrap=document.getElementById('mobileInspect'),titleEl=document.getElementById('inspectTitle'),bodyEl=document.getElementById('inspectBody');
    if(titleEl)titleEl.textContent=title;if(bodyEl)bodyEl.innerHTML=html;wrap?.classList.toggle('martialInspect105',!!bodyEl?.querySelector('.inspectMartials105'));
    pendingInspect984=target?{...target,at:performance.now()}:null;
    setInteraction8('mobileInspect',true);wrap?.setAttribute('aria-hidden','false');document.body.classList.add('manru-inspect-open');
    requestAnimationFrame(()=>{renderPreview(canonicalTitle,target,previewItem)});
  }
  function ensurePreview(){
    const card=document.querySelector('#mobileInspect .inspectCard');if(!card)return null;let box=document.getElementById('inspectPreview984');if(!box){box=document.createElement('div');box.id='inspectPreview984';const body=document.getElementById('inspectBody');card.insertBefore(box,body)}const body=document.getElementById('inspectBody');if(document.getElementById('mobileInspect')?.classList.contains('martialInspect105')){if(box.parentElement!==body)body.prepend(box);}else if(box.parentElement!==card)card.insertBefore(box,body);return box;
  }
  function renderPreview(title,target,itemOverride=null){
    const box=ensurePreview();if(!box)return;box.innerHTML='';delete box.dataset.redacted;
    if(target&&state){
      const ground=itemOverride||(state.items||[]).find(v=>v.x===target.x&&v.y===target.y);
      if(ground&&unidentifiedItem(ground)){
        if((ground.type==='potion'||ground.bottle105||ground.type==='talisman')&&typeof vfIconHtml==='function'){box.innerHTML=vfIconHtml(ground,'inspect984Icon');box.dataset.redacted='physical-only';return}
        const r=document.createElement('span');r.className='inspect984Rune';r.textContent='?';box.appendChild(r);box.dataset.redacted='unidentified';return;
      }
      const cv=document.createElement('canvas');cv.width=cv.height=96;box.appendChild(cv);const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
      const mon=state.monsters.find(m=>m.martialActor105&&m.x===target.x&&m.y===target.y&&isEntityObservableToPlayer57(m));if(mon){const sprite=globalThis.__MANRU_ACTOR_ART__?.monster(mon,0);if(sprite){cx.drawImage(sprite,16,12,64,72);return;}}
      try{const cam=globalThis.__MANRU_CAMERA_PROJECTION12__.current(),z=cam.zoom,dpr=VIEW.dpr||1,pad=.42,src=TILE*z*dpr*(1+pad*2),point=globalThis.__MANRU_CAMERA_PROJECTION12__.worldToViewport((target.x-pad)*TILE,(target.y-pad)*TILE,cam),sx=point.x*dpr,sy=point.y*dpr;cx.drawImage(C,sx,sy,src,src,0,0,96,96)}catch(_){cx.fillStyle='#130c08';cx.fillRect(0,0,96,96)}
      return;
    }
    const item=itemOverride||itemFromTitle986(title);if(item&&unidentifiedItem(item)&&item.type!=='potion'&&item.type!=='talisman'){const r=document.createElement('span');r.className='inspect984Rune';r.textContent='?';box.appendChild(r);box.dataset.redacted='unidentified';return}
    if(item&&typeof vfIconHtml==='function'){box.innerHTML=vfIconHtml(item,'inspect984Icon');if(unidentifiedItem(item))box.dataset.redacted='physical-only';return}
    const r=document.createElement('span');r.className='inspect984Rune';r.textContent=String(title||'?').trim().slice(0,1);box.appendChild(r);
  }
  function openChoice(title,sub,entries,command,{multiple=false}={}){
    if(!gameplayUiOpen57())return false;
    cancelAutoWalk();
    if(inventoryOpen)closeInventory();
    modal.classList.remove('martialManual1005');
    modal.classList.toggle('choiceBatch',multiple);
    const list=modal.querySelector('#choice991List'),footer=modal.querySelector('.choiceBatchFooter');
    const confirm=footer.querySelector('button'),note=footer.querySelector('output'),selected=new Set();
    modal.querySelector('#choice991Title').textContent=title;
    modal.querySelector('#choice991Sub').textContent=sub||'';
    list.replaceChildren();
    list.scrollTop=0;
    footer.hidden=!multiple;
    confirm.disabled=true;
    note.textContent='';
    confirm.onclick=multiple?()=>{
      const result=ActionDispatcher.dispatch({...command,args:[[...selected],...command.args],source:'item-choice'}).value;
      if(result?.reason==='capacity')note.textContent='행낭 공간이 부족하다. 선택을 줄여 주세요.';
    }:null;
    for(const [index,entry] of entries.entries()){
      const it=entry.item||entry,button=document.createElement('button');
      button.className='choice991Row';
      let icon='';
      try{icon=typeof vfIconHtml==='function'?vfIconHtml(it,'choice991Visual'):''}catch(error){ignoreError('item icon renderer unavailable',error)}
      const kind=isGearItem(it)?publicGearType(it.type):it.type==='potion'?'약병':it.type==='talisman'?'부적':'물품';
      button.innerHTML=`<span class="choice991Icon">${icon||`<span class="choice991Fallback">${itemGlyph(it)}</span>`}</span><span><b class="choice991ItemName"></b><small></small></span><i>선택</i>`;
      const upgrade=multiple&&isGearItem(it)&&!unidentifiedItem(it)&&it.upgrade>0?` +${it.upgrade}`:'';
      button.querySelector('.choice991ItemName').textContent=(multiple?itemPublicName(it):displayName991(it))+upgrade;
      button.querySelector('small').textContent=(entry.equipped?'장착 중 · ':'')+kind+(multiple&&itemQuantity(it)>1?` · ${itemQuantity(it)}개`:'');
      if(multiple)button.setAttribute('aria-pressed','false');
      button.onclick=()=>{
        if(!multiple)return ActionDispatcher.dispatch({...command,args:[entry,...command.args],source:'item-choice'}).value;
        if(selected.has(index))selected.delete(index);
        else selected.add(index);
        const checked=selected.has(index);
        button.setAttribute('aria-pressed',String(checked));
        button.querySelector('i').textContent=checked?'선택됨':'선택';
        note.textContent='';
        confirm.disabled=!selected.size;
        confirm.textContent=selected.size?`선택한 ${selected.size}묶음 받기`:'선택한 물품 받기';
      };
      list.appendChild(button);
    }
    confirm.textContent='선택한 물품 받기';
    if(!entries.length)list.innerHTML='<div class="choice991Empty">선택할 물건이 없다.</div>';
    setInteraction8('choice991',true);
    return true;
  }
  function openMartialManualChoice(pending){
    if(!gameplayUiOpen57())return false;cancelAutoWalk();if(inventoryOpen)closeInventory();
    modal.querySelector('#choice991Title').textContent='후천무술 선택';modal.querySelector('#choice991Sub').textContent='펼쳐진 가르침 중 하나를 고른다. 선택하면 비급을 소비한다. 잠시 덮어도 가르침은 바뀌지 않는다.';
    modal.classList.remove('choiceBatch');modal.querySelector('.choiceBatchFooter').hidden=true;
    modal.classList.add('martialManual1005');const list=modal.querySelector('#choice991List');list.innerHTML='';pending.choices.forEach((c,index)=>{
      const p=structuredClone(state.player);if(c.form==='breakthrough')p.martialBreakthrough[c.id]=true;else if(c.form==='learn')p.martial[c.id]=1;else p.martialForm[c.id]=c.form;
      const current=p.martial[c.id];if(c.form==='breakthrough')p.martial[c.id]=5;
      const v=martialPresentation(c.id,MARTIAL_INFO[c.id],p),b=document.createElement('button');b.className=martialCardClasses(c.id,p)+' martialChoice1005';b.dataset.manualSkill=c.id;b.dataset.manualForm=c.form;
      const note=c.form==='breakthrough'?`현재 ${current}단. 5단까지 수련할 길을 연다. 아래는 5단의 경지이며, 단계는 무술 포인트로 올린다.`:c.form==='learn'?'연사 1단을 새로 익힌다.':`쌓아 온 ${current}단의 수련을 이어, 이 무술로 바꾼다.`;
      b.innerHTML=martialCardContent(c.id,p,v.name+(c.form==='breakthrough'?' · 5단 돌파':''),note)+'<span class="upgrade991 manualSelect1005">선택</span>';
      b.onclick=()=>ActionDispatcher.dispatch({type:'MARTIAL_MANUAL_CHOICE',args:[index],source:'martial-manual'}).value;list.appendChild(b);
    });setInteraction8('choice991',true);return true;
  }
  function closeSkillQuickPanel(){quickOpen991=false;skillQuick.classList.remove('open');skillQuick.innerHTML=''}
  function renderSkillQuick(){const a=availableSkills991(),p=state.player;skillQuick.innerHTML=`<div class="skillQuickHead991"><b>사용 가능한 기술</b><small>짧게 다시 누르면 닫기 · <strong>길게 누르면 강화</strong></small></div><div class="skillQuickGrid991">${a.length?a.map(([id,v],index)=>`<button class="quickSkill991 skill-${v.visual||id} ${p.martial[id]===5?'martialTranscend1005':''} form-${martialFormOf(id,p)||'base'}" title="${v.desc}" data-skill991="${id}"><kbd>[${MARTIAL_RULES.keys[index].toUpperCase()}]</kbd><b>${v.name}</b><small>${p.martial[id]}단계 · 기 ${v.cost}</small></button>`).join(''):'<div class="skillQuickEmpty991">지금 바로 사용할 수 있는 기술이 없다.</div>'}</div>`;skillQuick.querySelectorAll('[data-skill991]').forEach(b=>b.oncontextmenu=e=>{e.preventDefault();const id=b.dataset.skill991,v=martialPresentation(id,MARTIAL_INFO[id],p);showInspect(v.name,v.desc)});skillQuick.querySelectorAll('[data-skill991]').forEach(b=>b.onclick=()=>{const id=b.dataset.skill991;closeSkillQuickPanel();ActionDispatcher.dispatch({type:'MARTIAL',args:[id]}).value})}
  function toggleSkillQuick(){if(!state||exclusiveGameplayInput())return;if(quickOpen991){closeSkillQuickPanel();return}if(martialOpen)closeMartial();quickOpen991=true;renderSkillQuick();skillQuick.classList.add('open');if(!state.skillHoldHint991){state.skillHoldHint991=true;toast('기술: 짧게=사용/닫기 · 길게=강화. 강화창은 ×로 닫는다.')}}
    function classArtSpanHtml(id){
    const canonical=globalThis.__MANRU_ACTOR_ART__;
    return canonical?.classPreviewData?canonical.classPreviewData(id):EMPTY_ACTOR1001;
  }
  function classPortraitHtml(id,role){
    const source=globalThis.__MANRU_ACTOR_ART__?.classPreview(id),frame=source?.actorFrame105||{x:0,y:0,w:32,h:36},resolution=source?.actorResolution105||1;
    const width=(source?.width||32)/resolution/frame.w*100,height=(source?.height||36)/resolution/frame.h*100;
    return `<span class="${role} pickClassArt1001" style="--class-art-left:${-frame.x/frame.w*100}%;--class-art-top:${-frame.y/frame.h*100}%;--class-art-width:${width}%;--class-art-height:${height}%"><img alt="" src="${classArtSpanHtml(id)}"></span>`;
  }
  function classLoadout(cls){
    const out=[{name:'경량복'}];
    if(cls.startWeapon)out.push({name:cls.startWeapon});
    for(const [name,count] of (cls.startItems||[]))out.push({name,count:count||1});
    return out;
  }
  function classItemHtml(it){const nm=(it.count||1)>1?`${it.name}×${it.count}`:it.name;return `<span class="classItem1001" data-item-name="${encodeURIComponent(it.name)}">${vfIconHtml(itemPrototype(it.name),'classStartIcon1001')}<span>${nm}</span></span>`}
  function classStatIcon(key){return `<svg class="pickStatIcon1001" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${CLASS1001_STAT_PATHS[key]}"></path></svg>`}
  // Static, deterministic timber backdrop; generated only on selection/size changes.
  function classWoodPanel(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),count=Math.ceil(w/54),board=w/count;
    const noise=(i,j)=>{let n=Math.imul(i+19,374761393)^Math.imul(j+7,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
    q.fillStyle='#160c07';q.fillRect(0,0,w,h);
    for(let i=0;i<count;i++){
      const x=Math.round(i*board),right=Math.round((i+1)*board),width=right-x,variation=Math.round(noise(i,0)*8),base=q.createLinearGradient(x,0,right,0);
      base.addColorStop(0,`rgb(${30+variation},${18+variation*.5},11)`);base.addColorStop(.20,`rgb(${48+variation},${29+variation*.5},17)`);base.addColorStop(.72,`rgb(${43+variation},${26+variation*.5},16)`);base.addColorStop(1,'#1b100a');q.fillStyle=base;q.fillRect(x,0,width,h);
      q.save();q.beginPath();q.rect(x+2,0,width-4,h);q.clip();
      const knotX=x+width*(.28+noise(i,2)*.42),knotY=h*(.22+noise(i,3)*.55),hasKnot=i%3===1;
      for(let line=0;line<19;line++){
        const gx=x+3+(width-6)*(line+.5)/19,phase=noise(i,line+20)*6.28;
        q.beginPath();for(let y=-12;y<h+14;y+=12){const bulge=hasKnot?Math.exp(-Math.pow((y-knotY)/23,2))*(gx<knotX?-1:1)*3.5:0,xx=gx+Math.sin(y*.028+phase)*(.6+noise(i,line+40)) +Math.sin(y*.073+phase)*.35+bulge;y===-12?q.moveTo(xx,y):q.lineTo(xx,y);}
        q.strokeStyle=line%3?'rgba(13,7,3,.28)':'rgba(174,109,59,.16)';q.lineWidth=line%4?.65:1;q.stroke();
      }
      if(hasKnot){for(let ring=4;ring>=1;ring--){q.beginPath();q.ellipse(knotX,knotY,ring*1.8,ring*4.3,.08,0,Math.PI*2);q.strokeStyle=ring%2?'#13090466':'#7d492a38';q.lineWidth=.8;q.stroke();}q.fillStyle='#170b06aa';q.beginPath();q.ellipse(knotX,knotY,1.4,3.1,.08,0,Math.PI*2);q.fill();}
      const joint=Math.round(h*(.28+noise(i,5)*.46));q.fillStyle='#0d070580';q.fillRect(x+2,joint,width-4,1);q.fillStyle='#9e63322a';q.fillRect(x+3,joint+1,width-6,1);
      for(const nx of [x+7,right-7]){q.fillStyle='#0c0806b0';q.fillRect(nx,joint+5,2,2);q.fillStyle='#ad885140';q.fillRect(nx,joint+5,1,1);}
      q.restore();q.fillStyle='#090503c0';q.fillRect(x,0,2,h);q.fillStyle='#b0794435';q.fillRect(x+2,0,1,h);
    }
    const shade=q.createRadialGradient(w*.5,h*.4,Math.min(w,h)*.14,w*.5,h*.43,Math.max(w,h)*.8);shade.addColorStop(0,'#06030100');shade.addColorStop(1,'#07040280');q.fillStyle=shade;q.fillRect(0,0,w,h);
    return c.toDataURL('image/png');
  }
  function prepareClassLighting(id){
    const stage=classDetail1001.querySelector('.pickStage1001'),source=globalThis.__MANRU_ACTOR_ART__?.classPreview(id);
    classLight1001={stage,source,last:-Infinity,reduced:null};if(!source)return;
    const w=source.width,h=source.height,mask=document.createElement('canvas'),rim=document.createElement('canvas');mask.width=rim.width=w;mask.height=rim.height=h;
    const m=mask.getContext('2d');m.drawImage(source,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#130906';m.fillRect(0,0,w,h);
    const pixels=source.getContext('2d').getImageData(0,0,w,h),edge=rim.getContext('2d').createImageData(w,h);let foot=0,minX=w,maxX=0;
    const alpha=(x,y)=>x<0||x>=w||y<0||y>=h?0:pixels.data[(y*w+x)*4+3];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!alpha(x,y))continue;foot=Math.max(foot,y+1);minX=Math.min(minX,x);maxX=Math.max(maxX,x+1);const i=(y*w+x)*4;edge.data[i]=255;edge.data[i+1]=180;edge.data[i+2]=75;edge.data[i+3]=(!alpha(x-1,y)||!alpha(x+1,y))?alpha(x,y):0;}
    rim.getContext('2d').putImageData(edge,0,0);const tint=document.createElement('canvas');tint.width=w;tint.height=h;Object.assign(classLight1001,{mask,rim,tint,foot,minX,maxX});
  }
  function selectClass(id){
    const cls=CLASSES.find(c=>c.id===id);if(!cls)return;
    selectedClass1001=cls.id;const meta=CLASS1001_META[cls.id];
    pickWrap.style.setProperty('--class-accent',cls.color);
    for(const b of classGrid.children){const selected=b.dataset.classId===id;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.tabIndex=selected?0:-1;}
    classDetail1001.dataset.classId=id;
    classDetail1001.innerHTML=`<div class="pickStage1001" aria-hidden="true"><div class="pickBackdrop1001"></div><canvas class="pickLightField1001"></canvas><canvas class="pickActorLight1001"></canvas><span class="pickStageLabel1001">萬樓 · ${String(CLASSES.indexOf(cls)+1).padStart(2,'0')} / 07</span><span class="pickStageSeal1001">${meta.seal}</span><span class="pickStageGlyph1001">${meta.seal}</span><i class="pickLantern1001 left"></i><i class="pickLantern1001 right"></i>${classPortraitHtml(id,'pickStageSprite1001')}<span class="pickStageCaption1001">등불 너머, 새로운 여정</span></div><div class="pickInfo1001"><p class="pickRole1001">${meta.role}</p><h2 class="pickName1001" id="classDetailName1001">${cls.name}</h2><p class="pickDesc1001">${cls.desc}</p><section class="pickSection1001" aria-label="시작 능력치"><h3 class="pickSectionTitle1001">시작 능력치</h3><dl class="pickStats1001">${CLASS1001_STATS.map(([key,label])=>`<div class="pickStat1001" data-stat="${key}"><dt>${classStatIcon(key)}<span>${label}</span></dt><dd>${cls[key]}</dd></div>`).join('')}</dl></section><section class="pickSection1001" aria-label="시작 장비"><h3 class="pickSectionTitle1001">시작 장비</h3><div class="classLoadoutItems1001">${classLoadout(cls).map(classItemHtml).join('')}</div></section></div>`;
    classDetail1001.scrollTop=0;
    prepareClassLighting(id);paintClassLighting(performance.now(),true);
    classStart1001.setAttribute('aria-label',`${cls.name} 신분으로 입장`);
  }
  function renderClassGrid(){
    classGrid.classList.add('classRoster1001');classGrid.setAttribute('role','group');classGrid.setAttribute('aria-label','직업 선택');
    classGrid.innerHTML='';
    for(const cls of CLASSES){const b=document.createElement('button');b.type='button';b.className='classBtn';b.id=`class-choice-${cls.id}`;b.dataset.classId=cls.id;b.innerHTML=`${classPortraitHtml(cls.id,'pickRosterSprite1001')}<span class="pickRosterName1001">${cls.name}</span>`;b.onclick=()=>selectClass(cls.id);classGrid.appendChild(b);}
    selectClass(selectedClass1001);
  }
  function setScreen(mode){
    SCREEN1002.mode=mode;
    document.body.dataset.manruScreen=mode;
    if(mode==='game'){
      // Retire title-selection state itself. It no longer survives invisibly behind gameplay.
      pickWrap?.classList.remove('show');document.body.classList.remove('title-class-mode','end-screen95');
      if(startGate)startGate.style.display='grid';
    }else if(mode==='title'){
      document.body.classList.remove('run-active','end-screen95');
    }
    OrientationGate.project();
    return mode;
  }
    /* ---------- visible real quit button ---------- */
    function ensureQuit(){
      // Permadeath has one rolling autosave only: remove legacy rollback/import surfaces entirely.
      document.querySelectorAll('[data-rcsave],[data-rcload]').forEach(b=>{b.disabled=true;const sec=b.closest('.rc70Section');if(sec)sec.style.setProperty('display','none','important')});
      const head=document.querySelector('#releasePanel70 .rc70Head'),close=document.getElementById('rcClose70');if(head&&close&&!document.getElementById('quitHead1003')){const b=document.createElement('button');b.id='quitHead1003';b.type='button';b.textContent='게임 종료';head.insertBefore(b,close)}
      const body=document.querySelector('#releasePanel70 .rc70Body');if(body&&!document.getElementById('quitSection1003')){const sec=document.createElement('section');sec.id='quitSection1003';sec.className='rc70Section';sec.innerHTML='<h3>게임 종료</h3><div class="quitRow1003"><div class="quitCopy1003"><b>현재 탐사를 자동 저장한 뒤 게임을 종료한다.</b><small>자동 저장한 뒤 탐사를 마친다.</small></div><button id="quitGame1003" type="button">게임 종료</button></div>';body.appendChild(sec)}
      for(const id of ['quitHead1003','quitGame1003']){const b=document.getElementById(id);if(b&&!b.dataset.bound1003){b.dataset.bound1003='1';b.onclick=quitGame}}
    }
    function quitGame(){
      if(!confirm('게임을 종료할까? 현재 진행은 자동 저장된다.'))return;
      if(state&&!state.dead&&!state.victory){const result=globalThis.__MANRU_SAVE_SERVICE__.commit('quit');if(!result.ok){toast('기록 저장에 실패해 종료하지 않았다.');return}}
      try{sessionStorage.setItem('manru1003_explicit_quit','1')}catch(error){ignoreError('explicit-quit flag could not be stored',error)};
      try{window.close()}catch(error){ignoreError('window.close refused by the browser',error)};
      setTimeout(()=>{try{location.replace('about:blank')}catch(_){document.body.innerHTML='<main style="background:#050302;color:#b99b77;position:fixed;inset:0;display:grid;place-items:center;font:700 calc(14px * var(--ui-font-scale, 1)) system-ui">만루 종료됨</main>'}},80);
    }
function updateWardHud(){if(!hud||!state){hud.style.display='none';return}const d=remain('drown'),v=remain('void'),a=hud.querySelector('[data-w=drown]'),b=hud.querySelector('[data-w=void]');hud.style.display=d||v?'flex':'none';a.className=d?'hzWard1005 hzDrown1005':'';b.className=v?'hzWard1005 hzVoid1005':'';a.innerHTML=d?`<b>水</b> 익사 면역 ${d}턴`:'';b.innerHTML=v?`<b>空</b> 공허 면역 ${v}턴`:''}
function rumorNotice(r){if(!r)return false;let box=document.getElementById('rumorNotice1030');if(!box){box=document.createElement('div');box.id='rumorNotice1030';box.innerHTML='<small>숨은 공간 단서 확보</small><b></b><span></span>';document.body.appendChild(box)}const dir=rumorDirection(r),band=rumorDistanceBand(r),clue=rumorEntranceClue(r.entry.style);box.querySelector('b').textContent=r.type.name;box.querySelector('span').textContent=`현재 위치 기준 ${dir} · ${band} · ${withJosa57(clue,'을/를')} 조사하라`;box.classList.remove('show');void box.offsetWidth;box.classList.add('show');clearTimeout(box._tm1030);box._tm1030=setTimeout(()=>box.classList.remove('show'),2600);return true}
function summonPictureAsset(it){
 const key=KEY(it);if(PICTURE_ASSETS.has(key))return PICTURE_ASSETS.get(key);
 const c=document.createElement('canvas');c.width=96;c.height=112;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
 const level=summonPictureGrade(it.pictureCopies105||1)+1,bronze='#8e693c',gold='#d8b76d',hi='#f5dfa0',dark='#2a201b',jade='#82bca5',amethyst='#be99d3';
 const accent=level===1?bronze:level===2?'#b7c6bc':level===3?jade:level===4?amethyst:gold;
 const r=(x,y,w,h,color)=>{q.fillStyle=color;q.fillRect(x,y,w,h)},stroke=(pts,color,width=1)=>{q.strokeStyle=color;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()},diamond=(x,y,n,color)=>poly(q,color,[[x,y-n],[x+n,y],[x,y+n],[x-n,y]]);
 // Carved timber, inset brass bevels and two parchment layers leave the creature uncluttered.
 r(16,17,64,83,'#120e0b');r(18,18,60,80,'#503b29');r(19,19,58,77,'#9b7748');r(21,21,54,73,'#32251b');r(23,23,50,69,'#c6ad7d');
 const paper=q.createLinearGradient(25,26,69,87);paper.addColorStop(0,'#f3e4bd');paper.addColorStop(.48,'#ead4a7');paper.addColorStop(1,'#cdb27d');q.fillStyle=paper;q.fillRect(25,26,46,62);
 r(25,26,46,1,'#fff0cb');r(25,27,1,60,'#f6e6bf');r(70,28,1,60,'#b89b6b');r(27,87,43,1,'#a98e61');
 for(let i=0;i<19;i++){const x=27+(i*17)%41,y=30+(i*23)%54;r(x,y,1,i%3+1,i%2?'#b3955720':'#fff1ce50');}
 stroke([[27,81],[38,78],[43,80],[55,76],[68,79]],'#b39d6a42');stroke([[28,37],[37,33],[43,35]],'#fff4d32d');
 const mon=it.summonPortrait105||summonDefinitions().find(def=>def.name===it.summonSpecies105),art=mon?globalThis.__MANRU_ACTOR_ART__.monster(mon,0):null;
 if(art){const scale=Math.min(42/art.width,46/art.height),w=Math.round(art.width*scale),h=Math.round(art.height*scale);q.drawImage(art,Math.round(48-w/2),Math.round(57-h/2),w,h);}
 r(59,75,9,9,'#8b4132');r(60,76,7,7,'#b96148');r(61,77,1,4,'#efd4a1');r(63,77,3,1,'#efd4a1');r(64,79,1,3,'#efd4a1');r(62,81,4,1,'#efd4a1');
 // Six grades combine the former small-step variants into visibly different carved, tasselled, jade, amethyst and crowned frames.
 for(const [x,y,dx,dy]of [[19,20,1,1],[76,20,-1,1],[19,94,1,-1],[76,94,-1,-1]]){
  stroke([[x,y+9*dy],[x,y],[x+9*dx,y]],bronze,3);stroke([[x+dx,y+8*dy],[x+dx,y+dy],[x+8*dx,y+dy]],hi);
  {r(x+2*dx-1,y+2*dy-1,3,3,dark);diamond(x+2*dx,y+2*dy,1.5,accent);}
  stroke([[x+4*dx,y+8*dy],[x+4*dx,y+4*dy],[x+8*dx,y+4*dy]],accent);
  if(level>=2)diamond(x+5*dx,y+5*dy,2,gold);
 }
 {r(28,18,40,2,bronze);r(29,19,38,1,'#d0b580');r(28,95,40,2,bronze);}
 {for(const x of [20,76]){r(x,33,1,48,accent);for(const y of [37,53,69])r(x-1,y,3,1,hi);}}
 if(level>=2){for(const x of [15,81]){stroke([[x,30],[x-3,34],[x,38],[x+3,42],[x,46]],dark,3);stroke([[x,30],[x-3,34],[x,38],[x+3,42],[x,46]],accent,1.3);diamond(x,50,3,accent);diamond(x,50,1,hi);}}
 if(level>=2){for(const x of [16,80]){stroke([[x,80],[x,98],[x-2,101],[x+2,104]],'#603e2e',2);r(x-3,103,6,6,'#8c3f35');r(x-2,103,4,1,gold);for(const dx of [-2,0,2])r(x+dx,106,1,5,'#c6744e');}stroke([[29,16],[39,13],[48,16],[57,13],[67,16]],bronze,2);}
 if(level>=3){for(const x of [12,84]){stroke([[x,58],[x-4,62],[x,67],[x+3,62],[x,58]],gold,1.5);diamond(x,62,2,jade);r(x,61,1,1,hi);}stroke([[30,99],[40,102],[48,99],[56,102],[66,99]],bronze,2);}
 if(level>=3){for(const sign of [-1,1]){q.save();q.translate(48,14);q.scale(sign,1);q.strokeStyle=gold;q.lineWidth=1.5;q.beginPath();q.moveTo(0,0);q.bezierCurveTo(7,-8,21,-10,26,-2);q.bezierCurveTo(32,7,17,10,19,3);q.stroke();q.strokeStyle=accent;q.lineWidth=1;q.beginPath();q.moveTo(0,-1);q.bezierCurveTo(9,-5,15,-5,22,-1);q.stroke();q.restore();}diamond(48,12,4,jade);diamond(48,11,1.5,hi);}
 if(level>=4){for(const sign of [-1,1]){q.save();q.translate(48,95);q.scale(sign,1);stroke([[5,4],[17,7],[25,4],[30,-5]],gold,1.5);poly(q,amethyst,[[19,4],[23,0],[26,4],[23,7]]);r(22,2,1,2,hi);q.restore();}stroke([[10,28],[7,39],[10,53],[7,74],[11,84]],accent,1);stroke([[86,28],[89,39],[86,53],[89,74],[85,84]],accent,1);}
 if(level>=5){for(const sign of [-1,1]){q.save();q.translate(48,13);q.scale(sign,1);poly(q,gold,[[5,-2],[13,-9],[23,-8],[30,-3],[23,-5],[18,-3],[26,1],[16,-1],[9,2]]);stroke([[12,-5],[22,-6],[28,-3]],hi);q.restore();}for(const x of [9,87])diamond(x,54,3,hi);}
 if(level>=6){q.strokeStyle=gold;q.lineWidth=1;q.beginPath();q.arc(48,11,9,Math.PI,Math.PI*2);q.stroke();for(const [x,y]of [[48,0],[39,3],[57,3]])diamond(x,y+2,2,hi);diamond(48,10,6,gold);diamond(48,10,3,'#a45e38');r(47,8,2,2,hi);stroke([[37,105],[43,107],[48,104],[53,107],[59,105]],gold,2);diamond(48,105,2,hi);}
 PICTURE_ASSETS.set(key,c);return c;
}
function palaceGaugeText(){const t=palaceTide(),w=palaceWorld(),room=state.branchTerrain105.palace105.roomCells[k(state.player.x,state.player.y)],h=palaceGateNearby(),g=w.gates[`${state.branchContext105.level}:${h?.room||room}`];const pending=state.monsters.find(mon=>mon.hp>0&&mon.intent54?.type==='palaceRoyal105'),warning=pending?` · 왕의 밀물 예고 ${Math.max(0,pending.intent54.data.resolveTurn105-state.turn)}턴 뒤` : '';return `수위 ${t.level} /  ${t.rising?'밀물 ↑':'썰물 ↓'} · 다음 ${t.next}${t.royal?' + 왕의 밀물':''} · ${t.remaining.toFixed(1)}턴`+warning+(t.royal?` · 왕의 밀물 ${t.royalRemaining.toFixed(1)}턴`:'')+(g?.until>w.time?` · 이 방 배수 ${Math.ceil(g.until-w.time)}턴`:g?.ready>w.time?` · 수문 재사용 ${Math.ceil(g.ready-w.time)}턴`:'');}
function palaceInspect(t,x,y){const root=t===TT.PALACE_ROCK?state?.tempTerrain74?.find(r=>r.x===x&&r.y===y&&r.tile===t&&r.rootWall105)?.rootWall105:null;if(root?.element==='coffin')return{name:'흑관',desc:'장의사가 불러낸 관. 솟은 칸의 적을 1턴 기절시키고, 붕괴할 때 주변 3×3에 냉기 피해를 주며 약해진 강시를 깨운다.',hint:`이동·시야·투사체·점멸 차단. 폭발 피해 ${root.damage}. 장의사가 쓰러지면 시체는 깨어나지 않는다.`};if(root?.element==='fire')return{name:'화염벽',desc:'용암 살라맨더가 솟구치게 한 불길. 솟은 칸의 적을 2턴 기절시키고, 붕괴할 때 주변 3×3에 화염 피해를 준다.',hint:`이동·시야·투사체·점멸 차단. 벽별 화염 피해 ${root.damage}.`};if(root?.element==='grass')return{name:'목령벽',desc:'노랑·연두·초록빛 목령의 뿌리벽. 솟은 칸의 적을 1턴 기절시키고, 다음 행동 뒤 각 벽이 주변 3×3에 목속성 폭발과 독·취함을 남긴다.',hint:`이동·시야·투사체·점멸 차단. 벽별 피해 ${root.damage} · 독 ${root.poison}턴 · 취함 ${root.drunk}턴. 폭발 피해는 중첩되며 자신과 아군은 해치지 않는다.`};if(t===TT.PALACE_ROCK)return{name:'바위벽',desc:'땅이 밀어 올린 갈색 바위벽. 실제로 솟은 칸에 겹친 대상을 1턴 기절시키고, 다음 행동 뒤 무너져 주변 3×3에 대지 피해를 준다.',hint:`이동·시야·투사체·점멸을 막는다. ${root?.damage!=null?'벽 하나의 붕괴 피해 '+root.damage+'.':'벽 하나의 붕괴 피해는 만든 이의 공격력에 따른다.'} 여러 벽에 겹쳐 맞으면 피해가 중첩된다.`};const warning=palaceWarningInfo(x,y);if(warning)return warning;if(state?.branchContext105?.id!=='palace')return null;const restBed=state.branchTerrain105.palace105.beds105?.find(b=>b.x===x&&b.y===y&&!b.uses&&t===TT.BED);if(restBed)return{name:'용궁 회복 침상',desc:'도장 침상처럼 잠든 동안 상처가 아문다. 한 번 몸을 눕히면 낡은 틀이 부서져 다시 사용할 수 없다.',hint:`곁에서 상호작용. 매턴 최대 HP의 ${DOJO_BED_RULES.healFraction*100}% 회복(올림), ${DOJO_BED_RULES.wakeChance*100}% 확률로 기상. 최대 ${DOJO_BED_RULES.maxTurns}턴. 적과 허기는 계속 진행된다.`};const control=mineButton(x,y)||mineState()?.walls.some(w=>w.cells.some(c=>c.x===x&&c.y===y));if(control)return mineInspect(t,x,y);if(t===TT.PAPER_BRIDGE)return{name:'진주 종이다리',desc:'물길 위로 겹친 방수 종이 발판. 밟은 뒤 다음 실제 행동권 사용 후 붕괴하며 10턴 뒤 복구된다.',hint:'불·물 접촉과 붕괴·익사 판정은 기존 종이다리 규칙을 따른다.'};const d=state.branchTerrain105.palace105,key=k(x,y),w=d.windows[key],p=d.props[key],handle=d.handles.find(h=>h.x===x&&h.y===y);if(t===TT.PALACE_WALL_LAMP)return{name:'벽 부착 진주 등롱',desc:'청동 용두 받침으로 석벽에 걸린 진주 유리 등롱. 벽의 깊은 감실에서 따뜻한 빛이 난다.',hint:'석벽에 붙은 장식: 이동·시야·투사체를 막으며 통로를 차지하지 않는다.'};if(w&&t===TT.WALL)return{name:w.name,desc:'청동 격자와 석재 창턱 뒤로 흐린 산호와 푸른 수중 빛이 비친다. 벽에 파인 장식창이다.',hint:'석벽과 같은 이동·시야 차단. 창문을 관통할 수 없다.'};if(d.arches?.[key]&&!tileBlocks(t))return{name:d.arches[key].grand?'창해 정문 · 열린 홍예':'청동 문틀의 열린 통로',desc:'석재 기둥과 청동 인방 사이로 열린 궁전 통로. 문루의 처마 아래로 걸어갈 수 있다.',hint:palaceGaugeText()+' · 열린 통로는 이동과 투사체를 막지 않는다. 양옆 석벽과 기둥은 실제 장애물이다.'};if(d.facades?.[key]&&t===TT.WALL)return{name:d.facades[key].style.startsWith('gate')?'창해 문루의 석재 기둥·외벽':'궁전의 석재 외벽',desc:'윗면과 벽면, 기단이 연결된 두꺼운 석조 구조. 청동 장식과 옥색 기와가 남아 있다.',hint:'이동·시야·투사체를 막는다. 열린 홍예와 문을 이용한다.'};if(handle){const g=palaceWorld().gates[`${state.branchContext105.level}:${handle.room}`];return{name:handle.label,desc:'환류 수문을 조작해 표시된 방만 수위 한 단계 낮춘다.',hint:`조작 1턴 · 지속 6턴 · 재사용 16턴${g?.ready>palaceWorld().time?' · 재사용까지 '+Math.ceil(g.ready-palaceWorld().time)+'턴':''}`};}if(p&&p.tile===t)return{name:p.name,desc:p.desc||'용궁의 오래된 시설. 통로 주변에 배치되어 있다.',hint:tileBlocks(t)?'이동을 막는다. 보이는 물체와 충돌 판정이 같다.':'바닥 위의 작은 장식이다. 이동을 막지 않는다.'};if(d.permanentWater?.[key]&&t===TT.WATER)return{name:'깊은 물',desc:'조수와 무관하게 깊은 바닷물이 남는 야외 수역. 작은 수목원 섬과 목교가 실내 궁전으로 이어진다.',hint:'깊은 물: 인접한 뭍이 없으면 익사한다. 끊긴 외원은 양끝 선착장에서 뗏목을 기다려 건넌다. 다른 수역에는 높은 돌길과 목교가 있다.'};if(d.floors[key]!=null&&(isWaterTile105(t)||t>=TT.PALACE_LOW&&t<=TT.PALACE_HIGH||t===d.materials?.[key])){
 const height=d.floors[key],room=d.rooms.find(r=>r.id===d.roomCells[key]),floorName=(state.branchContext105.level===2?['청보라 물결 바닥','푸른 보라 조개 바닥','진주빛 청보라 비늘 바닥','상아색 금테 석단']:['남청색 물결 바닥','청록색 조개 바닥','밝은 옥색 비늘 바닥','상아색 금테 석단'])[height],water=isWaterTile105(t),native=!water&&t===d.materials?.[key];
 return{name:water?(t===TT.WATER?'깊은 물':'얕은 물'):native?terrainName(t):floorName,
  desc:water?`${floorName} 위로 바닷물이 차올랐다.`:native?(TERRAIN986.get(t)?.desc||'용궁 안에 놓인 바닥이다.'):height===3?'상아색 돌에 금빛 테두리를 두른 높은 석단이다.':'물결과 조개, 비늘 무늬를 새긴 용궁의 석재 바닥이다.',
  hint:`${room?.name||'용궁 회랑'} · 높이 ${height} · ${palaceGaugeText()} · `+(t===TT.SHALLOW_WATER?'얕은 물: 이동 시간 ×1.5':t===TT.WATER?'깊은 물: 인접한 뭍이 없으면 익사':height===3?'항상 물 위로 드러나 있다.':'수위가 바닥보다 높아지면 물에 잠긴다.')};
 }return null;}
let dojoSleepNextFrame=0;
function dojoSleepFrame(now){if(!dojoSleeping()||state.dead||runState57()!=='playing'||!gameplayInputAllowed57()||now<dojoSleepNextFrame)return;dojoSleepNextFrame=now+DOJO_BED_RULES.intervalMs;globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,playerAgency:true,reason:'dojo-sleep'});}
function citadelReward(){
 const world=citadelWorld(),d=state.branchTerrain105?.citadel105,t=citadelTrialState();
 const ready=()=>!world.rewardClaimed&&state.branchContext105?.id==='citadel'&&state.branchContext105.level===1&&d?.trial105&&t.status==='active'&&state.turn<t.deadline&&t.seals.length===3&&entityDistance57(state.player,d.reward)<=1&&state.visible.has(k(d.reward.x,d.reward.y))&&!state.monsters.some(m=>m.citadelTrialGuard105!=null&&m.hp>0);
 if(world.rewardClaimed){toast('이 성채의 전승은 이미 받았다.');return false;}if(!d?.trial105){toast('이전에 생성된 중앙층에는 미궁이 없다. 새로 생성된 성채에서 도전할 수 있다.');return false;}
 if(state.branchContext105?.id!=='citadel'||state.branchContext105.level!==1||entityDistance57(state.player,d.reward)>1||!state.visible.has(k(d.reward.x,d.reward.y)))return false;
 if(t.status!=='active'||state.turn>=t.deadline||t.seals.length!==3){toast('180턴 안에 세 걸쇠를 풀고 전승 제단에 도달해야 한다.');return false;}if(!ready()){toast('시험실의 일곱 수호자를 모두 쓰러뜨려야 한다.');return false;}
  const upgrade=(window.MANRU_TALISMANS||[]).find(i=>i.talismanKind==='upgrade');if(!upgrade)throw Error('Missing citadel reward definition');
  const panel=summonPanel('흑성채의 전승',`시험 보상은 강화부적 1장이다. 남은 ${t.deadline-state.turn}턴.`),button=document.createElement('button');button.textContent=upgrade.name+' × 1';button.onclick=()=>{if(!ready())return;world.rewardClaimed=true;world.rewardChoice105='upgrade';t.status='completed';addInventoryItem({...clone(upgrade),count:1});addLog('흑성 미궁을 통과해 강화부적 1장을 받았다.');closeSummonPanel();globalThis.__MANRU_SAVE_SERVICE__?.request?.();};panel.append(button);return true;
}
function closeAnvil(){ANVIL_SESSION105=null;document.getElementById('anvilPanel105')?.remove();setInteraction8('anvilPanel105',false);}
function anvilOpen(q=citadelAdjacentAnvil()){
 if(!q||!gameplayUiOpen57()||!citadelAnvilAt(q.x,q.y)||!anvilNearby(q))return false;
 closeInventory();cancelAutoWalk();clearHeldInput53();ANVIL_SESSION105={map:state.map,x:q.x,y:q.y};
 const panel=document.createElement('section');panel.id='anvilPanel105';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.style.cssText='position:fixed;z-index:300;top:50%;left:50%;transform:translate(-50%,-50%);width:min(740px,calc(100vw - 24px));max-height:90vh;box-sizing:border-box;overflow:auto;padding:16px;background:#171d23;border:2px solid #a8956b;border-radius:12px;color:#eee0bc;box-shadow:0 15px 90px #000c;display:flex;flex-direction:column;gap:10px;';
 const title=document.createElement('h2');title.textContent='모루 · 장비 합성';const desc=document.createElement('p');desc.textContent='같은 종류·같은 강화치의 미저주 무기 또는 방어구 2개 → 강화 +1 장비 하나. 재료 1개를 소모하며, 남길 장비의 각인과 특성은 유지한다. 전설 무기는 합성할 수 없다. 합성 1턴.';const close=document.createElement('button');close.textContent='닫기';close.onclick=closeAnvil;panel.append(title,desc,close);
 const p=state.player,entries=[p.weapon,p.armor,...p.inventory].filter(anvilGear),pairs=[];
 const detail=it=>`${it.name} +${it.upgrade||0}${p.weapon===it||p.armor===it?' · 장착 중':''}${it.elementBrand74||it.elementGuard74?' · 각인 '+({fire:'화염',water:'수류',wind:'풍압',earth:'대지',wood:'목령',grass:'목령',shock:'뇌전',holy:'성광',ice:'빙결',thunder:'뇌전'}[it.elementBrand74||it.elementGuard74]||'원소'):''}`;
 for(const base of entries)for(const donor of p.inventory){if(!anvilPair(base,donor))continue;pairs.push([base,donor]);const button=document.createElement('button');button.style.cssText='text-align:left;white-space:pre-line;padding:12px;';button.textContent=`남김: ${detail(base)} → +${(base.upgrade||0)+1}\n소모: ${detail(donor)}`;button.onclick=()=>ActionDispatcher.dispatch({type:'ANVIL_FUSE105',args:[base,donor]}).value;panel.append(button);}
 if(!pairs.length){const empty=document.createElement('p');empty.textContent='합성할 장비 쌍이 없다. 같은 종류와 강화치의 미저주 무기·방어구를 모아 오자.';panel.append(empty);}
 document.body.append(panel);setInteraction8('anvilPanel105',true);return true;
}
function closeSummonPanel(){document.getElementById('summonPanel105')?.remove();SUMMON_PANEL_SESSION105=null;setInteraction8('summonPanel105',false);}
function summonPanel(title,description){closeSummonPanel();closeInventory();cancelAutoWalk();clearHeldInput53();const panel=document.createElement('section');panel.id='summonPanel105';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','summonTitle105');panel.innerHTML=`<div class="summonSheet105 uiFrame major"><header class="summonHead105"><div class="summonBook105" aria-hidden="true"><span>靈</span></div><div><span class="summonEyebrow105">萬靈 · 소환술서</span><h2 id="summonTitle105"></h2></div><button class="summonClose105" aria-label="닫기" title="닫기">×</button></header><div class="summonBody105"></div></div>`;panel.querySelector('h2').textContent=title;panel.querySelector('.summonClose105').onclick=closeSummonPanel;panel.onclick=event=>{if(event.target===panel)closeSummonPanel();};document.body.append(panel);setInteraction8('summonPanel105',true);return panel;}
function summonChoice(body,title,hint,item,onClick,disabled=false){
 const button=document.createElement('button');button.className='summonPicture105';button.disabled=disabled;
 if(item){const art=document.createElement('img');art.alt='';art.src=item.summonItem105==='picture'?globalThis.__MANRU_ITEM_ART_R7__.pictureAsset(item).toDataURL('image/png'):globalThis.__MANRU_ITEM_ART_R7__.dataItem(item);if(item.summonItem105==='picture')art.className='summonPainting105';button.append(art);}
 const copy=document.createElement('span'),name=document.createElement('b'),description=document.createElement('small');name.textContent=title;description.textContent=hint;copy.append(name,description);button.append(copy);button.onclick=onClick;body.append(button);return button;
}
function summonUpdateButtons(){
 const slot=document.getElementById('summonButton105');if(!slot)return;const books=summonShortcutBooks();slot.hidden=!books.length||runState57()!=='playing'||!!state?.debugBattle57;slot.classList.toggle('summonSplit105',books.length>1);
 for(const [n,button]of [...slot.querySelectorAll('button')].entries()){const book=books[n],ready=!!SUMMON_RACES[book?.summonElement105];button.hidden=!book;button.disabled=!ready;button.classList.toggle('available',ready);button.dataset.bookId=book?.summonBookId105||'';button.title=book?`${book.name} +${book.upgrade} · ${SUMMON_RACES[book.summonElement105]?.name||'속성부적 없음'}`:'';button.setAttribute('aria-label',button.title);}
}
  const blockTap=(ms=180)=>UX.closeBlockUntil=Math.max(UX.closeBlockUntil,now()+ms);
  function equipData(){const p=state.player;return[['weapon','무기',p.weapon,'검'],['armor','갑옷',p.armor,'갑'],['cloak','망토',p.cloak,'망'],['relic','유물',p.relic,'유'],['trinket','장신구',p.trinket,'장']]}
  const bow52=()=>state?.player?.weapon?.kind==='bow';
  function openDoorCandidates964(){
    if(!state?.player)return[];const p=state.player,fdx=p.facing?.x||0,fdy=p.facing?.y||0;
    const dirs=[[fdx,fdy],[1,0],[-1,0],[0,1],[0,-1]],seen=new Set(),out=[];
    for(const [dx,dy] of dirs){if(!dx&&!dy)continue;const x=p.x+dx,y=p.y+dy,key=`${x},${y}`;if(seen.has(key))continue;seen.add(key);if(x<=0||y<=0||x>=COLS-1||y>=ROWS-1||state.map[y][x]!==TT.OPEN_DOOR)continue;out.push({x,y,dirMatch:dx===fdx&&dy===fdy})}
    return out.sort((a,b)=>(b.dirMatch?1:0)-(a.dirMatch?1:0));
  }
  /* ---------- Shattered-style inspect: one description source, top window, complete terrain codex ---------- */
  let pendingInspect984=null;
  const inputNow=()=>performance.now();
let inventoryOpen = false;
let helpOpen = false;
let cipherOpen = false;
let mobileTab = "status";
let inventoryTab = 'all';
let inventorySelection = -1;
function clearHeldInput53(){globalThis.__MANRU_CAMERA_STATE12__?.cancelInertia?.();if(typeof RuntimeState!=='undefined'&&RuntimeState.input?.qHold61){clearTimeout(RuntimeState.input.qHold61.timer);RuntimeState.input.qHold61=null;}INPUT.held.clear();INPUT.nextMoveAt=0;globalThis.__MANRU_RUNTIME81__?.stopHeld?.()}
function actionTargetOpen56(){return interactionActive8('potionTargetHud')||interactionActive8('talismanTarget56')||interactionActive8('foodTarget57')||worldTargetActive57()}
function endTargetInput57(ms=320){targetFollowupSuppressUntil=Math.max(targetFollowupSuppressUntil,performance.now()+Math.max(0,ms));clearHeldInput53();touchStart=null;return targetFollowupSuppressUntil}
function displayText53(value){return String(value).replace(/-?\d+\.\d{3,}(?:e[+-]?\d+)?/gi,n=>displayNumber53(n))}
function gameplayPanels57(){return[
  {id:'coach70',css:'show',close:()=>globalThis.__MANRU_RELEASE__?.closeTip?.()},
  {id:'shop58',css:'open',close:closeShop58},
  {id:'inventory',active:inventoryOpen,close:closeInventory},
  {id:'martialPanel',active:martialOpen,close:closeMartial},
  {id:'helpPanel',active:helpOpen,close:closeHelp},
  {id:'cipherPanel',active:cipherOpen,close:closeCipher},
  {id:'mobileDrawer',body:'mobile-drawer-open',close:closeMobileDrawer},
  {id:'mobileMapModal',css:'open',close:closeMapModal},
  {id:'mobileInspect',css:'open',close:closeInspect},
  {id:'cook57',css:'show',close:closeCooking},
  {id:'thornPot105',css:'show',close:closeThornPot},
  {id:'fusion74',css:'open',close:globalThis.__MANRU_TALISMAN74_ACTIONS__?.closePanels},
  {id:'gear74',css:'open',close:globalThis.__MANRU_TALISMAN74_ACTIONS__?.closePanels},
  {id:'choice991',css:'open',close:globalThis.__MANRU_ITEM_IDENTITY991__?.closeChoice},
  {id:'storyModal992',css:'open',close:globalThis.__MANRU_STORY992__?.close},
  {id:'storyScene992',css:'open',close:globalThis.__MANRU_STORY992__?.closeScene},
  {id:'rc70',body:'rc70-open',close:globalThis.__MANRU_RELEASE__?.closePanel},
  {id:'potionTargetHud',css:'show',kind:'targeting',close:globalThis.__MANRU_POTION41_ACTIONS__?.cancelTarget},
  {id:'talismanTarget56',css:'show',kind:'targeting',close:clearTalismanInput57},
  {id:'foodTarget57',css:'show',kind:'targeting',close:cancelFoodTarget},
  {id:'anvilPanel105',kind:'modal',close:closeAnvil},
  {id:'summonPanel105',kind:'modal',close:closeSummonPanel},
  {id:'worldTarget57',css:'show',kind:'targeting',close:cancelWorldTarget}
]}
function interactionActive8(id){
  if(id==='inventory')return inventoryOpen;if(id==='martialPanel')return martialOpen;if(id==='helpPanel')return helpOpen;if(id==='cipherPanel')return cipherOpen;
  if(id==='cook57')return !!RuntimeState.ui.food?.cookOpen;
  if(id==='thornPot105')return !!THORN_POT.open;
  if(id==='worldTarget57')return worldTargetActive57();
  if(id==='potionTargetHud')return !!globalThis.__MANRU_POTION41_ACTIONS__?.target?.();
  if(id==='talismanTarget56')return !!(globalThis.__MANRU_CONSUMABLE56_ACTIONS__?.target?.()||globalThis.__MANRU_TALISMAN74_ACTIONS__?.target?.());
  if(id==='foodTarget57')return !!RuntimeState.ui.food?.foodTarget;
  if(id==='rc70')return !!RuntimeState.ui.release?.panelOpen;
  return RuntimeState.ui.sessions.has(id);
}
function setInteraction8(id,active){if(active)RuntimeState.ui.sessions.add(id);else RuntimeState.ui.sessions.delete(id);projectInteractionUI()}
function setGenerationPresentation8(active){RuntimeState.ui.generationPending=active;projectInteractionUI()}
function gameplayUiOpen57(){return !state?.debugBattle57&&runState57()==='playing'}
const OrientationGate=Object.freeze({
  active(){return false},
  blocks(command){return this.active()&&runState57()==='playing'&&CLIENT_GAMEPLAY_COMMANDS.has(command?.type)},
  project(){
    const active=this.active()&&runState57()==='playing',overlay=document.getElementById('orientationGate9');
    document.body.classList.toggle('orientation-gate9',active);if(overlay){overlay.hidden=!active;overlay.setAttribute('aria-hidden',String(!active))}return active;
  },
  snapshot(){return{owner:'OrientationGate',active:this.active(),blocking:this.active()&&runState57()==='playing',orientation:RuntimeState.client.orientation,client:RuntimeState.client.type}}
});
function combatStatusIconHtml57(row){
 if(!row.glyph)return '';let path='';for(let y=0;y<row.glyph.length;y++)for(let x=0;x<row.glyph[y].length;x++)if(row.glyph[y][x]==='1')path+=`M${x} ${y}h1v1h-1z`;
 return `<svg class="combatStatusIcon57" data-status-icon="${row.key}" aria-hidden="true" viewBox="0 0 7 7" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`;
}
function editCipherGuess8(digit){if(runState57()!=='playing'||!cipherOpen||!state?.cipher)return false;const c=state.cipher;if(digit===null)c.guess=[];else{if(!Number.isInteger(digit)||digit<1||digit>5||c.guess.length>=5)return false;c.guess.push(digit)}renderCipherPanel();return true}
function submitCipher(){const act=playerAction57('cipher',{allowCipher:true,stunMessage:'몸이 굳어 암호 장치를 조작하지 못했다.'});if(!act.ok)return !!act.consumed;const c=state.cipher;if(!c||c.guess.length!==5){toast('다섯 자리를 모두 입력해야 한다.');return false}const result=cipherResult(c.secret,c.guess);c.history.push({guess:[...c.guess],result});const solved=result.every(v=>v==='O');c.guess=[];if(solved){c.solved=true;const sw=state.switches.find(v=>v.kind==='cipher');if(sw){sw.used=true;for(const t of sw.targets)if(state.map[t.y][t.x]===TT.DRAWBRIDGE_UP)setTerrainTile58(state.map,t.x,t.y,TT.DRAWBRIDGE_DOWN)}addLog('O O O O O — 자물쇠가 풀렸다. 도개교가 내려온다.');impact(sw?.x??15,sw?.y??Math.floor(ROWS/2),'#e0b266',5);closeCipher()}else{addLog(`암호 실패: ${result.join(' ')}. 성채가 침입자를 감지했다.`);if(globalThis.__MANRU_RANDOM57__()<.40)spawnNamed(globalThis.__MANRU_RANDOM57__()<.5?'경비 인형 - 보병':'성채 비행 감시자',null,{provenance:'repeatable-reinforcement'});renderCipherPanel()}commitPlayerAction57(act,1);return true}
function legacyKeyLabel(){return state?.floor===6?'봉인 고문서고 열쇠':state?.floor===18?'철판창고 열쇠':'구역 열쇠'}
function forcedMovementResisted57(entity,opts={}){if(!state||!entity)return false;if(entity.boss&&opts.mode!=='pull'){floatText(entity.x,entity.y,'밀치기 면역','#d7b77f',9);return true}if(opts.hostile===false)return false;if(entity.armor?.elementGuard74==='earth'){floatText(entity.x,entity.y,'버팀','#d7b77f',9);return true}const cloak=entity===state.player?playerCloak():(entity.cloak||{}),r=clamp(Number(cloak.staggerResist)||0,0,.95);if(r>0&&globalThis.__MANRU_RANDOM57__()<r){floatText(entity.x,entity.y,'경직 저항','#b9d7cd',9);addLog(`${cloak.name||entity.name}: 강제이동을 버텼다.`);return true}return false}
const HAPTIC57={enabled:true};
function pickupBaseR25(){
  const item=state.items.find(it=>it.x===state.player.x&&it.y===state.player.y);if(!item){toast('발밑에 아이템이 없다.');return false}
  if(item.type==='progress_key23'){state.items.splice(state.items.indexOf(item),1);if(state.floor23)state.floor23.keyAcquired=true;addLog('수은 심부 열쇠를 획득했다. 이제 계단의 봉인이 풀린다.');burst(state.player.x,state.player.y,'#d8f2ef',15,.8);updateAll();return true}
  if(item.type==='story_note'){state.items.splice(state.items.indexOf(item),1);globalThis.storyCollectNote992?.(item.storyId);return true}
  const group=item.choiceGroup,result=transferItemQuantity(item,state.items,state.player.inventory,itemQuantity(item),{capacity:inventoryCapacity()});
  if(result.moved&&group){for(const other of [...state.items])if(other.choiceGroup===group){state.items.splice(state.items.indexOf(other),1);burst(other.x,other.y,rarityColor(other.rarity),18,1);floatText(other.x,other.y,'흩어짐','#d8c08a',10)}for(const held of state.player.inventory)if(held.choiceGroup===group)delete held.choiceGroup;addLog('남은 보물이 빛 속으로 흩어졌다. 하나만 가질 수 있었다.')}
  if(result.moved){Duel.sendItem('take',item,state.player.x,state.player.y);if(item.ammoKind&&!state.player.loadedAmmoKind)state.player.loadedAmmoKind=item.ammoKind;addLog(`${item.name} ×${result.moved} 획득.`);burst(state.player.x,state.player.y,rarityColor(item.rarity),10,.75)}else toast('인벤토리가 가득 찼다.');renderInventory();updateAll();return result.moved>0
}
function sellShop58(item){
 const shop=state?.shopIntermission,inv=state?.player?.inventory,index=inv?.indexOf(item),value=ShopMapBuilder.saleValue(item);
 if(!shop?.active||!adjacentMerchant58()||shop.purchaseId||gameplayInputOwner57().panels.some(p=>p.id!=='shop58'))return{ok:false,reason:'inactive'};
 if(index<0||!value)return{ok:false,reason:'ineligible'};
 const staged=structuredClone(inv);if(!consumeItemQuantity(staged[index],1,staged))return{ok:false,reason:'quantity'};
 const candy={...CONSUMABLES.find(i=>i.foodKind==='coin_candy'),count:value},transfer=transferItemQuantity(candy,null,staged,value,{capacity:inventoryCapacity()});
 if(transfer.remaining){toast('엽전 엿을 받을 공간이 없다.');return{ok:false,reason:'capacity'}}
 state.player.inventory=staged;
 if(!globalThis.__MANRU_SAVE1004__?.write?.().ok){state.player.inventory=inv;toast('저장하지 못해 판매를 취소했다.');return{ok:false,reason:'save'}}
 renderShop();updateAll();return{ok:true,value};
}
function shopPrice58(item){return({common:1,rare:2,relic:3,sealed:5})[item.rarity]||1}
function adjacentMerchant58(){return(state?.neutralInteractables58||[]).find(n=>n.kind==='merchant'&&entityDistance57(n,state.player)<=1)||null}
function shopCurrency58(inventory=state?.player?.inventory||[]){return inventory.filter(i=>i.foodKind==='coin_candy').reduce((n,i)=>n+itemQuantity(i),0)}
function purchaseShop58(id){
 const shop=state?.shopIntermission;if(!shop?.active||gameplayInputOwner57().panels.some(p=>p.id!=='shop58'))return{ok:false,reason:'inactive'};
 const stock=shop.stock.find(s=>s.id===id);if(!stock)return{ok:false,reason:'missing'};if(stock.soldOut)return{ok:false,reason:'soldOut'};
 if(state.player.x!==stock.x||state.player.y!==stock.y||shop.purchaseId!==id)return{ok:false,reason:'position'};
 const price=shopPrice58(stock.item);if(stock.price!==price)return{ok:false,reason:'price'};
 const inv=state.player.inventory;if(shopCurrency58(inv)<price){toast('엽전 엿이 부족하다.');return{ok:false,reason:'funds'}}
 // Preflight uses the canonical transfer contract on a detached candidate inventory.
 // Currency slots are not assumed to disappear: a full bag fails without any debit.
 const staged=structuredClone(inv),item=structuredClone(stock.item),r=transferItemQuantity(item,null,staged,itemQuantity(item),{capacity:inventoryCapacity()});
 if(r.remaining){toast('행낭에 상품을 넣을 공간이 없다.');return{ok:false,reason:'capacity'}}
 let left=price;for(const candy of [...staged]){if(candy.foodKind!=='coin_candy')continue;const n=Math.min(left,itemQuantity(candy));if(n&&!consumeItemQuantity(candy,n,staged))throw new Error('shop quantity contract');left-=n;if(!left)break}if(left)throw new Error('shop debit contract');
 // Publish inventory and stock together; no turn, drop, or gameplay callback occurs between them.
 state.player.inventory=staged;stock.soldOut=true;
 if(!globalThis.__MANRU_SAVE1004__?.write?.().ok){state.player.inventory=inv;stock.soldOut=false;toast('저장하지 못해 교환을 취소했다.');return{ok:false,reason:'save'}}
 closeShop58();updateAll();return{ok:true,price};
}
function closeShop58(){setInteraction8('shop58',false);if(state?.shopIntermission)state.shopIntermission.purchaseId=null;clearHeldInput53();globalThis.__MANRU_UX45_ACTIONS__?.finishClose?.()}
function toggleInventory(){
  if(!state) return;
  if(inventoryOpen) closeInventory(); else openInventory();
}
function toggleHelp(){
  if(!state) return;
  if(helpOpen) closeHelp(); else openHelp();
}
function openMobileDrawer(tab=null){
  if(!gameplayUiOpen57())return false;globalThis.__MANRU_UX45_ACTIONS__?.beginViewer?.();
  if(tab) mobileTab = tab;
  if(inventoryOpen)closeInventory();if(martialOpen)closeMartial();
  setInteraction8('mobileDrawer',true);
  setMobileTab(mobileTab);
globalThis.__MANRU_UX45_ACTIONS__?.finishViewer?.();
}
const classGrid = document.getElementById("classGrid");
const startGate=document.getElementById('startGate'),pickWrap=document.getElementById('classPickWrap'),enterBtn=document.getElementById('enterBtn'),continueBtn=document.getElementById('continueBtn'),classBackBtn=document.getElementById('classBackBtn');
  const inspectWrap=()=>document.getElementById('mobileInspect');
  const block=(ms=360)=>{U.blockUntil=Math.max(U.blockUntil,inputNow()+ms);touchStart=null;if(typeof VIS==='object')VIS.tapTrack=null};
  const blocked=()=>inputNow()<U.blockUntil;
  const cancelLongPresses=()=>{for(const c of [...U.longPresses]){try{c()}catch(error){ignoreError('a long-press cancel callback threw',error)}}U.longPresses.clear()};
  const ph=document.createElement('div');
let potionTarget=null;
/* ===== MANRU v4.5 MOBILE UX / INPUT / PERFORMANCE OVERHAUL ===== */
const UX={
    paused:null,autoMeta:null,modalOpening:false,modalDirty:false,
    closeBlockUntil:0,invEquipSlot:null,lastMiniAt:0,lastMiniTurn:-1,
    invScrollByTab:Object.create(null)
  };
  const uiBlocking=()=>activeGameplayPanels57().length>0;
  const viewerOpen=()=>!!(inventoryOpen||helpOpen||martialOpen||isDrawerOpen()||isInspectOpen()||isMapOpen());
  /* ---------- item ecology + long-term upgrade choice ---------- */
  const role47=i=>{if(!i)return'other';if(['weapon','armor','cloak'].includes(i.type))return'gear';if(['relic','trinket'].includes(i.type))return'relic';if(i.type==='upgrade'||i.type==='martial_manual')return'strategy';if(i.type==='food')return'recovery';if(i.type==='potion')return ['heal_small','heal_medium','makgeolli','focus','cleanse'].includes(i.potionKind)?'recovery':'strategy';return'other'};
  const targetHud=document.createElement('div');
const COOKING_INGREDIENT_LIMIT57=Math.max(...FOOD_RECIPES.map(r=>r.ingredients.length));
/* r53: camera984 owns camera snapshots; removed the dead camera61 cache/reset wrapper. */
/* v6.1 final render coordinator: one camera snapshot and one world renderer per update */
  const R61={last:0,lastHud:0,dirty:true};
/* ===== MANRU v7.0 RELEASE CANDIDATE CORE ===== */
const RC={
    build:'r57 INPUT LOCK / HONEST CHAIN / SAVE VALIDATION',
    panelOpen:false,
    lastActionAt:0,
    lastDraw:0,
    lastHud:0,
    lastViewport:0,
    vw:0,vh:0,
    saveBusy:false,
    autosaveTimer:0,
    lastAutosaveAt:0,
    tutorialQueue:[],
    tutorialShowing:false,
    uiAudio:null,
    uiGain:null,
    uiVolume:.35,
    textScale:1,
    perf:{frames:0,lastCost:0,ema:0}
  };
  /* ---------- tiny UI sound ---------- */
  function uiTone70(freq=360,dur=.028){
    if(RC.uiVolume<=0)return;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      if(!RC.uiAudio)RC.uiAudio=new AC();
      if(RC.uiAudio.state==='suspended')RC.uiAudio.resume();
      const o=RC.uiAudio.createOscillator(),g=RC.uiAudio.createGain();o.type='square';o.frequency.value=freq;g.gain.value=.018*RC.uiVolume;
      g.gain.exponentialRampToValueAtTime(.0001,RC.uiAudio.currentTime+dur);o.connect(g).connect(RC.uiAudio.destination);o.start();o.stop(RC.uiAudio.currentTime+dur+.01);
    }catch(error){ignoreError('ui sound could not play',error)}
  }
  function updateDesktopSide962(){if(innerWidth<=1080||!state)return;buildDesktopSide();updateRadar();updateKeys()}
  let quickOpen991=false;
  let classLight1001=null;
/* R7 refactor: library scroll visuals are part of canonical exact-item art. */
function consumeLibraryScroll1022(index,item){if(!item?.libraryScroll1022)return false;const kind=item.libraryKind1022;if(kind==='mapping'){let secret=0;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){VisibilityService.rememberKey(K1020(x,y));if(state.map[y][x]===TT.SECRET_DOOR)secret++}VisibilityService.compute();addLog(`도서관 지도첩: 전체 지도와 숨은 문 ${secret}개를 확인했다.`);toast('층 전체 구조가 드러났다.')}else if(kind==='identify'){const count=identifyInventory(item.name,{limit:3,exclude:item});addLog(`도서관 감식록: 미감정 물품 ${count}개 감정.`);toast(`감정 ${count}개`)}else{cleanseStatuses();state.status.ward=Math.max(state.status.ward||0,11);addLog('도서관 수호장: 해로운 상태 정화 · 수호막 10턴.');toast('수호막 10턴')}consumeItemQuantity(item);renderInventory?.();updateAll();globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:1,reason:"consumeLibraryScroll1022"}).value;return true}
let ANVIL_SESSION105=null;
const INVENTORY_BASE=27,SATCHEL_SLOTS=4;
function inventoryCapacity(){return INVENTORY_BASE+(state?.player?.trinket?.branchEffect105==='capacity'?SATCHEL_SLOTS:0)+martialPassiveSlots()+charmSum('bagSlots')}
function clearTalismanInput57(){globalThis.__MANRU_CONSUMABLE56_ACTIONS__?.cancelTarget?.();globalThis.__MANRU_TALISMAN74_ACTIONS__?.cancelTarget?.()}
function cipherResult(secret,guess){return guess.map((v,i)=>v===secret[i]?'O':secret.includes(v)?'P':'X')}
  /* ===== v10.0.1: class selection / player sprite / desktop right-click inspect ===== */
  const CLASS1001_META={
    wanderer:{seal:'感',role:'특임 감찰관 · 균형형',tag:'감찰'},
    escort:{seal:'護',role:'금위 표사 · 생존형',tag:'호위'},
    swordsman:{seal:'劍',role:'척후 검객 · 기동형',tag:'척후'},
    archer:{seal:'弓',role:'척후 궁사 · 정밀 사격',tag:'궁사'},
    infiltrator:{seal:'霧',role:'잠행객 · 연막 잠입',tag:'잠행'},
    strongman:{seal:'力',role:'천하장사 · 초심자 생존형',tag:'장사'},
    summoner:{seal:'巫',role:'소환형',tag:'소환'}
  };
  const EMPTY_ACTOR1001='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const CLASS1001_STATS=[['hp','생명'],['focus','기력'],['atk','공격'],['def','방어'],['eva','회피'],['will','의지'],['vision','시야']];
  const CLASS1001_STAT_PATHS=Object.freeze({
    hp:'M12 20 3.5 11.5C-1 6 6 1 12 7c6-6 13-1 8.5 4.5Z',
    focus:'M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-5 4-7v6c3-2 3-6 2-11Z',
    atk:'M9 12 18 3h3v3l-9 9ZM6 10l8 8M10 14l-5 5M3.5 17.5l3 3M12 12l6-6',
    def:'M12 2 21 6v6c0 5-5 9-9 10-4-1-9-5-9-10V6ZM12 6v11M7 10h10',
    eva:'M8 3c2 0 3 2 3 4v7l7 3c2 1 2 4 0 4H6l-1-6 1-8c0-2 0-4 2-4ZM2 8h2M1 12h3M2 16h2',
    will:'M7 3h10v18H7ZM10 7h4M12 5v6M10 14l2-2 2 2-2 4Z',
    vision:'M2 12c5-9 15-9 20 0-5 9-15 9-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
  });
const CLASSES=[
  {id:'wanderer',name:'감찰관',color:'#d4c2a2',desc:'정부 특임 감찰관. 시작 무기는 없지만 감정부적이 하나 더 있어 미감정 장비 대응이 빠르다.',hp:34,focus:9,atk:5,def:1,eva:4,will:4,vision:7,skillName:'무술',skillDesc:'장비와 무술을 조합해 자유롭게 성장한다.',skillCost:0,startWeapon:'',startItems:[['감정부적',2],['주먹밥',1]],startLabel:'경량복 · 감정부적×2 · 주먹밥'},
  {id:'escort',name:'금위 표사',color:'#b78c65',desc:'정부 호위 임무 출신. 체급이 높고 초반 장비가 나빠도 버틴다.',hp:40,focus:7,atk:5,def:2,eva:2,will:4,vision:7,skillName:'무술',skillDesc:'튼튼한 체격으로 버티며 적의 빈틈을 노린다.',skillCost:0,startWeapon:'나무 몽둥이',startItems:[['말린 육포',2]],startLabel:'경량복 · 나무 몽둥이 · 말린 육포×2'},
  {id:'swordsman',name:'척후 검객',color:'#96a9b0',desc:'정부 척후대 출신. 공격·회피가 높고 무기 효율이 좋다.',hp:31,focus:10,atk:6,def:1,eva:5,will:3,vision:8,skillName:'무술',skillDesc:'빠른 발과 날카로운 검으로 전장을 누빈다.',skillCost:0,startWeapon:'무딘 소검',startItems:[['엽전 엿',1],['주먹밥',1]],startLabel:'경량복 · 무딘 소검 · 엽전 엿 · 주먹밥'},
  {id:'archer',name:'척후 궁사',color:'#a6b18b',rules:{roar:'aim',rapidFire:true},desc:'정부 척후대의 궁사. 사격을 준비해 갑옷과 회피의 빈틈을 꿰뚫는다.',hp:30,focus:10,atk:6,def:1,eva:5,will:3,vision:8,skillName:'명중',skillDesc:'제자리에 서 있으면 조준이 쌓인다. 이동하거나 공격하면 한 단계 줄고, 피해를 받거나 해로운 상태에 걸리면 풀린다.',skillCost:3,startWeapon:'사냥용 목궁',startItems:[['목제 화살',36],['감정부적',1],['주먹밥',1]],startLabel:'경량복 · 사냥용 목궁 · 목제 화살×36 · 감정부적 · 주먹밥'},
  {id:'infiltrator',name:'잠행객',color:'#8fa1b5',rules:{roar:'smoke'},desc:'연막으로 시선을 가리고 좁은 틈으로 잠입하는 조사원.',hp:30,focus:11,atk:5,def:1,eva:7,will:4,vision:8,skillName:'연막',skillDesc:'기력 4 · 목표 지점에 피해를 주고 5턴 동안 연막을 펼친다. 사선이 연막이나 증기 두 칸을 지나면 차단된다.',skillCost:4,startWeapon:'조잡한 단검',startItems:[['연막병',1],['경신약',1],['주먹밥',1]],startLabel:'경량복 · 조잡한 단검 · 연막병 · 경신약 · 주먹밥'},
  {id:'strongman',name:'천하장사',color:'#c49a58',rules:{talismanFusion:false,upgradeTalismanMode:'bodyBoost'},desc:'정면에서 버티며 싸우는 장사다. 부적 합성 불가. 강화부적으로 괴력·재생을 얻고, 끝나면 같은 시간 탈진한다.',hp:45,focus:8,atk:7,def:3,eva:1,will:5,vision:7,skillName:'무술',skillDesc:'괴력 20~45턴 · 매턴 HP 2% 회복',skillCost:0,startWeapon:'나무 몽둥이',startItems:[['강화부적',1],['말린 육포',2]],startLabel:'경량복 · 나무 몽둥이 · 강화부적×1 · 말린 육포×2'},
  {id:'summoner',name:'무당',gender:'female',color:'#c48da4',rules:{brawl:'oddity'},desc:'그림에 담긴 영을 부르는 무당. 무술에는 재능이 없지만 스스로의 체력을 바쳐 원하는 영을 부를 수 있다.',hp:28,focus:4,atk:5,def:1,eva:4,will:4,vision:7,skillName:'무술',skillDesc:'그림과 속성부적으로 영을 부른다. 술서 강화는 소모 HP와 기운 회복 시간을 줄인다.',skillCost:0,startWeapon:'조잡한 단검',startItems:[['만령 소환술서',1],['주먹밥',1]],startLabel:'경량복 · 조잡한 단검 · 만령 소환술서 · 주먹밥'}
];
function cancelAutoWalk(){return Auto81.stop('manual',true)}
function withJosa57(value,pair='이/가'){
  const word=String(value??''),parts=String(pair).split('/'),withBatchim=parts[0]||'',withoutBatchim=parts[1]??withBatchim,last=word.at(-1)||'',code=last.charCodeAt(0);
  if(code>=0xAC00&&code<=0xD7A3)return word+(((code-0xAC00)%28)?withBatchim:withoutBatchim);
  return word+withoutBatchim;
}
function showInspect(title,html){
    const titleKey=String(title??''),item=itemFromTitle986(titleKey);if(item){openItemInspect986(item,null);return}
    const hiddenActual=[...(state?.player?.inventory||[]),...(state?.items||[])].find(i=>i&&i.name===titleKey&&unidentifiedItem(i));if(hiddenActual){openItemInspect986(hiddenActual,null);return}
    const mon=state?.monsters?.find(v=>v.name===title&&v.hp>0);if(mon){if(!isEntityObservableToPlayer57(mon)){directOpenInspect('확인 불가',simpleHtml986({desc:'현재 시야에 없는 존재의 실시간 정보는 확인할 수 없다.',hint:''}),null);return}const info=monsterInfo986(mon);directOpenInspect(info.name,simpleHtml986(info),null);return}
    const txt=dedupeProse986(textOnly(html).replace(/만루 기록/g,'').replace(/거리\s*\d+칸/g,'').replace(/좌표\s*\d+\s*,\s*\d+/g,'').replace(/\s+/g,' ').trim());
    directOpenInspect(title,simpleHtml986({desc:txt||'확인할 수 있는 정보가 없다.',hint:''}),null);
  }
function markActionTime(){RC.lastActionAt=performance.now()}
function markDeathSeal(kind){if(kind==='death'){const seal=document.querySelector('.deathSeal94');if(seal)seal.textContent='亡'}}
function showEndingScreen(){return setScreen('ending')}
function updateFeelingPanel(){updateFeelingUI();renderBelt();const d=document.getElementById('depthLore'),f=feeling62();if(d&&f&&!d.textContent.includes(`· ${f.name}`))d.textContent+=` · ${f.name}`}
const PANEL_HOOKS=[{id:'combat-hud36',run:updateCH},{id:'roles61',run:updateRolePanel},{id:'feeling62',run:updateFeelingPanel},{id:'desktop962',run:updateDesktopSide962},{id:'door964',run:refreshDoorContext}];
function renderInventoryCore(){
    if(!inventoryOpen||!state)return;
    const box=document.getElementById('inventory'),p=state.player;if(!box)return;
    let filtered=inventoryFiltered();
    if(!UX.invEquipSlot && filtered.length && !filtered.some(v=>v.idx===inventorySelection)){inventorySelection=filtered[0].idx}
    if(!filtered.length && !UX.invEquipSlot)inventorySelection=-1;
    const selected=UX.invEquipSlot?p[UX.invEquipSlot]:(inventorySelection>=0?p.inventory[inventorySelection]:null);
    const tabs=[['all','전체'],['gear','장비'],['food','음식'],['treasure','유물'],['potion','비약']];
    const equips=equipData().map(([slot,label,item,rune])=>`<button class="uxEq ${item?'':'empty'} ${UX.invEquipSlot===slot?'selected':''}" data-uxeq="${slot}">${item?uxIcon(item,'uxEqIcon'):''}<span class="ek">${label}</span><span class="en">${item?item.name:'비어 있음'}</span><span class="er">${rune}</span></button>`).join('');
    const cells=filtered.length?filtered.map(({item,idx})=>`<button class="uxSlot ${!UX.invEquipSlot&&idx===inventorySelection?'selected':''}" data-invslot="${idx}" data-rarity="${item.rarity||'common'}"><span class="tier">${item.tier?`T${item.tier}`:''}</span><span class="rar"></span>${uxIcon(item,'uxSlotIcon')}<span class="nm">${item.name}</span>${(item.count||1)>1?`<span class="count">×${item.count}</span>`:''}</button>`).join(''):`<div class="uxEmpty"><b>${p.inventory.length?'이 분류는 비어 있음':'행낭이 비어 있음'}</b><p>${p.inventory.length?'다른 분류를 보거나 전체 목록으로 돌아가면 된다.':'바닥의 물품은 줍 버튼이나 아이템 칸 터치로 바로 주울 수 있다.'}</p>${p.inventory.length&&inventoryTab!=='all'?'<button id="uxShowAll">전체 보기</button>':''}</div>`;
    box.innerHTML=`<div class="uxInv uiFrame minor"><div class="uxInvHead"><div class="uxTitle"><h2>행낭</h2><small>한 번 눌러 선택 · 아래 큰 버튼으로 사용/장착</small></div><div class="uxInvMeta"><span><b>${p.inventory.length}</b> / ${inventoryCapacity()}</span><span class="turn">TURN ${state.turn}</span></div><button class="uxClose" id="invCloseBtn" aria-label="닫기">×</button></div><div class="uxEquipRail">${equips}</div><div class="uxTabs">${tabs.map(([id,lab])=>`<button class="${inventoryTab===id?'active':''}" data-invtab="${id}">${lab}<span>${tabCount(id)}</span></button>`).join('')}</div><div class="uxInvMain"><div class="uxGrid" id="uxGrid">${cells}</div>${selected?detailHTML(selected,inventorySelection,UX.invEquipSlot):''}</div></div>`;
    restoreInventoryScroll45(box.querySelector('#uxGrid'));
    const closeBtn=box.querySelector('#invCloseBtn');if(closeBtn){const finishClose=e=>{e?.preventDefault?.();e?.stopPropagation?.();e?.stopImmediatePropagation?.();blockTap(260);if(inventoryOpen)closeInventory()};closeBtn.ontouchend=finishClose;closeBtn.onpointerup=finishClose;closeBtn.onclick=finishClose;}
    box.querySelector('#uxShowAll')?.addEventListener('click',()=>{rememberInventoryScroll();inventoryTab='all';UX.invEquipSlot=null;const a=inventoryFiltered();inventorySelection=a.length?a[0].idx:-1;renderInventory()});
    box.querySelectorAll('[data-invtab]').forEach(b=>b.addEventListener('click',()=>{rememberInventoryScroll();inventoryTab=b.dataset.invtab;UX.invEquipSlot=null;const f=inventoryFiltered();inventorySelection=f.length?f[0].idx:-1;renderInventory()}));
    box.querySelectorAll('[data-invslot]').forEach(b=>b.addEventListener('click',()=>{rememberInventoryScroll();UX.invEquipSlot=null;inventorySelection=+b.dataset.invslot;renderInventory()}));
    box.querySelectorAll('[data-uxeq]').forEach(b=>b.addEventListener('click',()=>{const slot=b.dataset.uxeq;if(!p[slot])return;rememberInventoryScroll();UX.invEquipSlot=slot;inventorySelection=-1;renderInventory()}));
    box.querySelectorAll('[data-bookmaterial105]').forEach(b=>b.addEventListener('click',()=>{summonState();const book=p.inventory[+b.dataset.bookindex105];if(book?.summonItem105==='book')summonOpenMaterials(book.summonBookId105,b.dataset.bookmaterial105);}));
    box.querySelectorAll('[data-invuse]').forEach(b=>b.addEventListener('click',()=>ActionDispatcher.dispatch({type:'ITEM_USE',args:[+b.dataset.invuse]}).value));
    box.querySelectorAll('[data-invdrop]').forEach(b=>b.addEventListener('click',()=>ActionDispatcher.dispatch({type:'ITEM_DROP',args:[+b.dataset.invdrop]}).value));
    box.querySelectorAll('[data-invinspect]').forEach(b=>b.addEventListener('click',()=>{const it=p.inventory[+b.dataset.invinspect];if(it)showInspect(it.name,`${itemSummary(it)}<br><span style="color:#a79374">${it.desc||''}</span>`)}));
    box.querySelectorAll('[data-uxinspectequip]').forEach(b=>b.addEventListener('click',()=>{const it=p[b.dataset.uxinspectequip];if(it)showInspect(it.name,`${itemSummary(it)}<br><span style="color:#a79374">${it.desc||''}</span>`)}));
    box.querySelectorAll('[data-uxunequip]').forEach(b=>b.addEventListener('click',()=>{return ActionDispatcher.dispatch({type:'UNEQUIP',args:[p,b.dataset.uxunequip],source:'inventory'}).value}));
    box.querySelectorAll('[data-uxdrop-equip]').forEach(b=>b.addEventListener('click',()=>{return ActionDispatcher.dispatch({type:'DROP_EQUIPPED',args:[p,b.dataset.uxdropEquip],source:'inventory'}).value}));
  }
function normalizeInventoryTab(){if(inventoryTab==='food')inventoryTab='recovery';if(inventoryTab==='potion')inventoryTab='strategy';if(inventoryTab==='treasure')inventoryTab='relic'}
function decorateInventoryStage(){return decorateInventory()}
function cleanInventoryTaxonomy(){return cleanInventory()}
function bindInspectButtons(){
    const box=document.getElementById('inventory');if(!box||!state)return;
    box.querySelectorAll('[data-invinspect]').forEach(b=>{const n=b.cloneNode(true);b.replaceWith(n);n.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const it=state.player.inventory[+n.dataset.invinspect];if(it)showInspect(it.name,itemHtml(it))})});
    box.querySelectorAll('[data-uxinspectequip]').forEach(b=>{const n=b.cloneNode(true);b.replaceWith(n);n.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const it=state.player[n.dataset.uxinspectequip];if(it)showInspect(it.name,itemHtml(it))})});
  }
function foodInventoryActions(){const selected=inventorySelection>=0?state.player.inventory[inventorySelection]:null,btn=document.querySelector('#inventory [data-invuse]');if(btn&&(selected?.mineItem105==='stone'||selected?.throwable)){btn.textContent='투척';btn.disabled=false}else if(btn&&selected?.type==='ingredient'){btn.textContent='조리 전용';btn.disabled=true}else if(btn&&selected?.throwableFood57)btn.textContent='투척'}
function ammoInventory(){const box=document.getElementById('inventory');if(box&&state){box.querySelectorAll('[data-invuse]').forEach(b=>{const it=state.player.inventory[+b.dataset.invuse];if(it?.type==='ammo')b.textContent=it.ammoKind===state.player.loadedAmmoKind?'장전됨':'장전'});box.querySelectorAll('[data-invslot]').forEach(b=>{const it=state.player.inventory[+b.dataset.invslot];if(it?.type==='ammo'){if(it.ammoKind===state.player.loadedAmmoKind)b.classList.add('ammo967-loaded');const role=b.querySelector('.uxRole47');if(role)role.textContent='탄약'}})}}
function clearClosedBagPanel(){if(!inventoryOpen){const box=document.getElementById('inventory');if(box)box.innerHTML=''}}
function pickupFeedbackBefore(ctx){ctx.invBefore54=state?.player?.inventory?.length||0}
function pickupFeedbackAfter(ctx){const after=state?.player?.inventory?.length||0;if(after>(ctx.invBefore54||0)){sfx54('pickup');try{if(!localStorage.getItem('manruHoldHint54')){localStorage.setItem('manruHoldHint54','1');toast('팁 · 맵의 칸을 길게 누르면 적·아이템·지형을 조사한다.')}}catch(error){ignoreError('hold-hint flag unreadable',error)}}}
function blockWhileZooming(){return !window.__manruZoomActive}
function blockWhileModalOpen(){return !(uiBlocking()&&!UX.modalOpening)}
  function tabCount(kind){
    const inv=state.player.inventory;if(kind==='all')return inv.length;if(kind==='gear')return inv.filter(i=>['weapon','armor','cloak'].includes(i.type)).length;if(kind==='food')return inv.filter(i=>i.type==='food').length;if(kind==='treasure')return inv.filter(i=>['relic','trinket'].includes(i.type)).length;if(kind==='potion')return inv.filter(i=>i.type==='potion').length;return 0;
  }
  function restoreInventoryScroll45(grid,tab=inventoryTab){
    if(!grid)return;
    const top=Math.max(0,UX.invScrollByTab[tab]||0);
    grid.scrollTop=top;
    grid.addEventListener('scroll',()=>{UX.invScrollByTab[tab]=Math.max(0,grid.scrollTop||0)},{passive:true});
  }
  const targeting81=()=>actionTargetOpen56();
  let selectedClass1001=CLASSES[0].id;
globalThis.__MANRU_POTION41_ACTIONS__=Object.freeze({drink,beginTarget,cancelTarget,throwAt,target:()=>potionTarget?{item:potionTarget.item,range:potionTarget.range}:null});
globalThis.__MANRU_UX45_ACTIONS__=Object.freeze({beginViewer:beginViewer45,finishViewer:finishModalOpening,finishClose:finishViewerClose,markDirty:()=>{UX.modalDirty=true;UX.paused=null;return true},openInventory:()=>{openInventory();return true},closeInventory:()=>{closeInventory();return true}});
globalThis.__MANRU_SFX54__=Object.freeze({play:sfx54,toggle(){V54.sfx=!V54.sfx;try{localStorage.setItem('manruSfx54',V54.sfx?'1':'0')}catch(error){console.warn('[manru] sound setting not stored',error)}toast(`효과음 ${V54.sfx?'켜짐':'꺼짐'}`);return V54.sfx},enabled(){return V54.sfx}});
globalThis.__MANRU_AMMO_ATTACK__={consume:consumeAmmo,prepare(){if(!isBow967())return{ok:true,active:false};const a=selectedAmmo();if(!a){toast('화살이 없다. 탄약을 찾아야 한다.');addLog('활시위를 당겼지만 장전할 화살이 없다.');return{ok:false,active:true}}return{ok:true,active:true,ammo:a,before:state.turn,stunned:(state.status.stun||0)>0}},finish(ctx){if(ctx?.active&&!ctx.consumed&&ctx.ammo&&state.turn>ctx.before&&!ctx.stunned)consumeAmmo(ctx.ammo)}};
window.__MANRU_INSPECT984__=function(q){
    if(!q||!state)return;const x=q.x,y=q.y;if(x<0||y<0||x>=COLS||y>=ROWS)return;
    const target={x,y};
    if(!state.seen.has(k(x,y))){directOpenInspect('미탐사 구역',simpleHtml986({desc:'등불과 시야가 닿지 않은 공간. 직접 확인하기 전에는 안쪽의 구조나 존재를 알 수 없다.',hint:''}),target);return}
    const tile=state.map[y][x];if(tile===TT.DOOR||tile===TT.OPEN_DOOR||TERRAIN986.get(tile)?.inspectPriority57==='terrain'){const info=terrainInfo986(tile,x,y);directOpenInspect(info.name,simpleHtml986(info),target);return}
    const palaceWarning=palaceWarningInfo(x,y);if(palaceWarning){directOpenInspect(palaceWarning.name,simpleHtml986(palaceWarning),target);return}
    const martialInfo=state.visible.has(k(x,y))?martialWorldInfo(x,y):null;if(martialInfo){directOpenInspect(martialInfo.name,simpleHtml986(martialInfo),target);return}
    const mon=findMonsterAt(x,y),it=(state.items||[]).find(v=>v.x===x&&v.y===y),t=state.map[y][x];
    if(mon?.antMound105&&mon.moundDormant105!==false){const info=antMoundInfo();directOpenInspect(info.name,simpleHtml986(info),target);return}
    if(mon?.treeMimic105&&mon.mimicDormant105!==false){const info=mountainDeadTreeInfo();directOpenInspect(info.name,simpleHtml986(info),target);return}
    if(isEntityObservableToPlayer57(mon)){const info=monsterInfo986(mon);directOpenInspect(info.name,simpleHtml986(info),target);return}
    const stock=ShopMapBuilder.groundAt(x,y);if(stock){const info=itemInfo(stock.item);info.meta=[...(info.meta||[]),`진열품 · 엽전 엿 ${stock.price}개`];info.hint=[info.hint,'이 칸으로 이동하면 구매창이 열린다. 창을 닫았다면 이 칸에서 상호작용을 누른다. 구매 확정 전에는 차감되지 않는다.'].filter(Boolean).join(' ');directOpenInspect(info.name,simpleHtml986(info),target,stock.item);return}
    const merchant=neutralInteractableAt58(x,y);if(merchant){directOpenInspect(merchant.name,simpleHtml986({desc:'엽전 엿으로 물품을 교환하는 상인.',hint:'인접해서 상호작용하면 행낭의 물건을 팔 수 있다. 구매는 바닥의 진열품 칸으로 이동한다.'}),target);return}
    if(it){openItemInspect986(it,target);return}
    const decor=decorAt986(x,y);if(decor){const info=decorInfo986(decor);directOpenInspect(info.name,simpleHtml986(info),target);return}
    const decal=decalInfo986(x,y);if(decal){directOpenInspect(decal.name,simpleHtml986(decal),target);return}
    const info=terrainInfo986(t,x,y);directOpenInspect(info.name,simpleHtml986(info),target);
  };
globalThis.__MANRU_SKILL991_INPUT__=Object.freeze({toggle:toggleSkillQuick,isOpen:()=>quickOpen991,activateIndex(i){if(!quickOpen991)return false;const row=availableSkills991()[i];if(!row)return false;closeSkillQuickPanel();return ActionDispatcher.dispatch({type:'MARTIAL',args:[row[0]]}).value}});
globalThis.__MANRU_LIBRARY1022_ACTIONS__=Object.freeze({consume:consumeLibraryScroll1022});
  function throwAt(tx,ty){const act=playerAction57('target',{uiOwner:'potionTargetHud'});if(!act.ok)return false;if(!potionTarget||!state)return false;const item=potionTarget.item,r=potionTarget.range||4,p=state.player;if(!state.player.inventory.includes(item)){cancelTarget(true);return false}if(tx<0||ty<0||tx>=COLS||ty>=ROWS||entityDistance57({x:tx,y:ty},p)>r){toast(`사거리 ${r}칸 밖이다.`);return false}if(!state.seen.has(k(tx,ty))){toast('보지 못한 곳이다.');return false}if(item.thornPotion105&&tx===p.x&&ty===p.y){if(!THORN_SELF_SPLASH[item.thornPotion105]){toast('이 진액은 자기 자리에 뿌릴 수 없다. 던질 곳을 고르시오.');return false}}else if(!lineClear(p.x,p.y,tx,ty)){toast('던질 경로가 막혔다.');return false}if(state.floor>=11)alertNearby(tx,ty,item.throwElement105?4:item.potionKind==='smoke'?6:8,item.throwElement105||item.potionKind==='smoke'?'projectile':'explosion');projectileFX(p.x,p.y,tx,ty,pcolor(item));burst(tx,ty,pcolor(item),18,1);const ice=item.throwElement105==='ice';if(item.throwElement105==='water'){emitElementContact105('water',elementCells105(tx,ty,1),effectSource57(p));addLog('깨끗한 물: 주변 3×3에 물기운이 퍼졌다.')}else if(item.thornPotion105){thornPotionThrow(item,tx,ty)}else if(item.potionKind==='smoke'){addField('smoke',tx,ty,6);identifyItem(item,'사용 효과 관찰');addLog(`${item.name}: 3×3 연막 5턴.`)}else if(!ice){const m=findMonsterAt(tx,ty),observed=isEntityObservableToPlayer57(m),direct=isThreatVisibleToPlayer(m)?m:null;if(observed&&m&&!isHostileTarget57(m)){toast('아군에게 공격용 약병을 던질 수 없다.');return false}if(direct){markCombatActivity57('potion-throw');if(globalThis.__MANRU_ASURA61__?.blocksDirect?.(direct,p)){floatText(tx,ty,'영역 밖 무효','#d7b16e',10);addLog(`${direct.name}의 아수라장이 투척 직격을 지웠다.`)}else{const dealt=damageEntity(direct,6,state.player,'fire');if(dealt>0){dojoRememberHit(direct,'area');floatText(tx,ty,'-'+dealt,'#ff9d5c',14,'fire');}if(direct.hp<=0)killMonster(direct)}}addField('fire',tx,ty,5,null,{terrainAttack105:true});identifyItem(item,'사용 효과 관찰');addLog(`${item.name}: 3×3 화염 4턴.`)}consumeRef(item);cancelTarget(true);if(ice)throwIceEssence(tx,ty,p);globalThis.__MANRU_TURN_ENGINE__.advance({handled:true,committed:true,timeCost:item.useCost||1,reason:"throwAt"}).value;return true}
  function beginViewer45(){UX.modalOpening=true;pauseAutoForUI();UX.invEquipSlot=null}
/* ===== MANRU v5.6 TALISMANS + CONTEXTUAL UNKNOWN POTIONS ===== */
const V56={target:null,lastRoomKey:'',baseCleanItem:window.__MANRU_CLEAN_INSPECT53?.item||null};
  function decorInfo986(d){const info=DECOR986.get(String(d?.kind||''))||{name:'이름 없는 장식',desc:'만루의 방을 채우는 작은 장식물. 기능보다 그 공간을 사용했던 사람들의 취향과 습관을 남긴다.'};return{name:info.name,desc:info.desc,hint:info.hint||''}}
  function decalInfo986(x,y){const d=[...(state?.decals||[])].reverse().find(v=>v.x===x&&v.y===y);if(!d)return null;const info=DECAL986.get(d.type)||null;return info?{name:info.name,desc:info.desc,hint:''}:null}
  const DECAL986=new Map([
    ['bones',{name:'남은 뼈',desc:'전투가 끝난 뒤 남은 뼈와 파편. 오래 머물면 다른 먼지와 뒤섞여 만루의 일부처럼 보이기 시작한다.'}],
    ['corpse',{name:'쓰러진 흔적',desc:'조금 전까지 움직이던 존재가 남긴 흔적. 만루에서는 이런 흔적조차 오래 보존되지 않는다.'}]
  ]);
let feelEl;
function createFeelingElement(){
  feelEl=document.createElement('div');
  feelEl.id='floorFeeling62';
  document.getElementById('canvasWrap')?.appendChild(feelEl);
}
let panel;
function createReleasePanel(){
  panel=document.createElement('div');
  panel.id='releasePanel70';
  panel.innerHTML=`
    <div class="rc70Sheet uiFrame minor">
      <div class="rc70Head"><div><b>만루 · 출시 후보 관리</b><small>${RC.build} · 세이브 / 조작 / 진단 <span id="rcStorage70"></span></small></div><button class="uxClose" id="rcClose70" aria-label="닫기">×</button></div>
      <div class="rc70Body">
        <section class="rc70Section"><h3>세이브 슬롯</h3><div id="rcSlots70" class="rc70Grid"></div></section>
        ${SAVE_STRING_PANEL?`<section class="rc70Section" id="rcString70"><h3>세이브 문자열</h3><div class="rc70Row"><button id="rcStrMake70">현재 진행 문자열 만들기</button><button id="rcStrCopy70" disabled>복사</button><button id="rcStrApply70">이 문자열로 이어하기</button></div><textarea id="rcStrText70" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="다른 기기에서 만든 문자열을 여기에 붙여 넣고 ‘이 문자열로 이어하기’를 누른다."></textarea><div id="rcStrStat70" class="rc70Diag">현재 진행과 계정 진행(튜토리얼·설정·사망 기록)이 모두 들어간다. 가져오면 지금 진행은 문자열의 진행으로 바뀐다.</div></section>`:''}
        <section class="rc70Section"><h3>조작 · 사운드</h3><div class="rc70Row"><button id="rcSfx70">게임 효과음</button><button id="rcHaptic70" aria-pressed="true">진동 ON</button><label>UI 효과음 <input id="rcUiVol70" type="range" min="0" max="1" step=".05"></label><button id="rcTutorial70">튜토리얼 다시 보기</button><label for="rcTextScale70">글씨 크기</label><select id="rcTextScale70" aria-label="글씨 크기"><option value="1">기본 — 100%</option><option value="1.15">크게 — 115%</option><option value="1.3">더 크게 — 130%</option><option value="1.45">매우 크게 — 145%</option></select></div></section>
        <section class="rc70Section"><h3>관전</h3><div class="rc70Row"><button id="rcSpectateChat70">관전 채팅</button></div><div id="rcSpectateInfo70" class="rc70Diag"></div></section>
        <section class="rc70Section"><h3>출시 진단</h3><div class="rc70Row"><button id="rcQuickAudit70">현재 층 검사</button><button id="rcPerf70">렌더 20회 측정</button></div><div id="rcDiag70" class="rc70Diag">대기 중</div></section>
      </div>
    </div>`;
  document.body.appendChild(panel);
}
let coach;
function createCoachDialog(){
  coach=document.createElement('div');
  coach.id='coach70';
  coach.setAttribute('role','dialog');
  coach.setAttribute('aria-modal','true');
  coach.setAttribute('aria-labelledby','coachTitle58');
  coach.setAttribute('aria-describedby','coachText58');
  document.body.appendChild(coach);
  coach.addEventListener('keydown',e=>{if(e.key==='Tab'){const buttons=[...coach.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()}if(e.key==='Escape'){e.preventDefault();closeCurrentTip()}});
}
let modal;
function createChoiceModal(){
  modal=document.createElement('div');
  modal.id='choice991';
  modal.innerHTML='<div class="choice991Card uiFrame major"><div class="choice991Head"><div><b id="choice991Title"></b><small id="choice991Sub"></small></div><button class="uxClose" id="choice991Close" aria-label="닫기">×</button></div><div id="choice991List"></div><div class="choiceBatchFooter" hidden><output aria-live="polite"></output><button type="button">선택한 물품 받기</button></div></div>';
  document.body.appendChild(modal);
  modal.querySelector('#choice991Close').onclick=()=>InputRouter.dispatch({type:'MODAL_CANCEL',source:'choice-close'});
  modal.addEventListener('pointerdown',e=>{if(e.target===modal)InputRouter.dispatch({type:'MODAL_CANCEL',source:'choice-backdrop'})});
}
let skillQuick;
function createSkillQuickPanel(){
  skillQuick=document.createElement('div');
  skillQuick.id='skillQuick991';skillQuick.className='uiFrame minor';
  document.body.appendChild(skillQuick);
}
let classDetail1001,classStart1001;
function bindClassPickerElements(){
  classDetail1001=document.getElementById('classDetail1001');classStart1001=document.getElementById('classStartBtn1001');
  classStart1001.onclick=()=>{if(pickWrap.classList.contains('show')&&document.body.classList.contains('title-class-mode'))newGame(CLASSES.find(c=>c.id===selectedClass1001));};
}
let hud;
function createWardHud(){
  hud=document.createElement('div');
  hud.id='hazardWard1005';
  hud.innerHTML='<span data-w="drown"></span><span data-w="void"></span>';
  document.body.appendChild(hud);
}
function createCombatHud(){
  /* ===== MANRU v3.6 INTERNAL POLISH: zoom fix / combat HUD / inventory / log / materials ===== */
  const combatHud=document.createElement('div');
  combatHud.id='mfCombatHud';
  combatHud.innerHTML='<div class="mfCH good" id="mfState"><span class="k">STATE</span><span class="v">탐색</span><span class="s">주변이 잠잠하다</span></div><div class="mfCH" id="mfThreat"><span class="k">THREAT</span><span class="v">적 0</span><span class="s">인접 0</span></div><div class="mfCH" id="mfGround"><span class="k">GROUND</span><span class="v">빈 바닥</span><span class="s">상호작용 없음</span></div><div class="mfCH" id="mfAction"><span class="k">ACTION</span><span class="v">이동</span><span class="s">공격 1.0턴</span></div>';
  document.getElementById('canvasWrap')?.appendChild(combatHud);
}
function createHitFeed(){
  // r54: dead pre-v49 panel wrapper removed.
  
    /* ---------- combat FX ---------- */
    const feed=document.createElement('div');
  feed.id='mfHitFeed';
  document.getElementById('canvasWrap')?.appendChild(feed);
}
function createPotionTargetHud(){
  ph.id='potionTargetHud';
  ph.innerHTML='<div><b id="potionTargetName">약병 투척</b><span id="potionTargetDesc">사거리 4칸 · 목표 칸을 터치/클릭</span></div><button id="potionTargetCancel">취소</button>';
  document.body.appendChild(ph);
  ph.querySelector('#potionTargetCancel').onclick=e=>{e.preventDefault();e.stopPropagation();InputRouter.dispatch({type:'TARGET_CANCEL',source:'target-hud'})};
}
function bindTitleButtons(){
  ItemCodex.bind();
    enterBtn.onclick=showClassPick;
  classBackBtn.onclick=showStartGate;
  const legacyMap=document.getElementById('legacyMapToggle');legacyMap.checked=legacyMapPreference();legacyMap.onchange=()=>setLegacyMapPreference(legacyMap.checked);
  document.getElementById('rankBtn').onclick=()=>PlayStats.open('rank');
  document.getElementById('duelBtn').onclick=()=>Duel.openPicker();
  document.getElementById('card').onpointerdown=event=>event.button===0&&document.body.dataset.manruScreen==='title'&&event.target.closest('.titleCrown,.brand,h1,.titleRule')&&PlayStats.tapTitle(event);
  PlayStats.flush();PlayStats.bindLifecycle();PlayStats.launch();
  document.getElementById('spectateBtn').onclick=()=>Spectate.openList();
  /* The reel buttons are for making videos. This temporary video build always shows them: 영상 모드 plays itself, 직접 찍기 is played by hand. */
  const reelBtn=document.getElementById('reelBtn'),reelPlayBtn=document.getElementById('reelPlayBtn');
  reelBtn.hidden=false;reelPlayBtn.hidden=false;reelBtn.onclick=()=>Reel.start();reelPlayBtn.onclick=()=>Reel.start(true);
  document.getElementById('reelStop').onclick=()=>Reel.stop();
  document.getElementById('reelPrev').onclick=()=>Reel.go(-1);document.getElementById('reelNext').onclick=()=>Reel.go(1);
}
function createHoldHint(){
    const hold=document.createElement('div');
  hold.id='hold54';
  document.body.appendChild(hold);
}
function createBossRuleBanner(){
  rule.id='bossRule54';
  document.getElementById('canvasWrap')?.appendChild(rule);
}
function createReleaseControls(){
    const releaseStamp=document.createElement('div');
  releaseStamp.id='releaseStamp70';
  releaseStamp.textContent=RELEASE_INFO.stamp;
  document.getElementById('canvasWrap')?.appendChild(releaseStamp);
    const mb=document.querySelector('#mobileHud .mButtons');
    const releaseGearButton=document.createElement('button');
  releaseGearButton.id='releaseGear70';
  releaseGearButton.type='button';
  releaseGearButton.textContent='설정';
  releaseGearButton.setAttribute('aria-label','설정');
  mb?.appendChild(releaseGearButton);
    const dg=document.createElement('button');
  dg.id='releaseGearDesktop70';
  dg.type='button';
  dg.textContent='設';
  dg.setAttribute('aria-label','설정');
  document.body.appendChild(dg);
    panel.addEventListener('pointerup',e=>{if(e.target.closest('button'))uiTone70(410,.025)},{passive:true});
    
  
  
  
  
  
    
  
  
  
  
  
  
  
  
  
    /* ---------- release panel owner (physical routing is canonical in InputRouter) ---------- */
    RuntimeState.ui.release=RC;
    releaseGearButton.onclick=()=>InputRouter.dispatch({type:'TOGGLE_RELEASE',source:'release-hud'});
  dg.onclick=()=>InputRouter.dispatch({type:'TOGGLE_RELEASE',source:'release-hud'});
  document.getElementById('rcClose70').onclick=()=>InputRouter.dispatch({type:'MODAL_CANCEL',source:'release-panel'});
    panel.addEventListener('pointerdown',e=>{if(e.target===panel)InputRouter.dispatch({type:'MODAL_CANCEL',source:'release-backdrop'})},{passive:true});
}
function decorateGhostPadButtons(){
    /* ---------- 8-way movement parity (mobile & PC) ---------- */
    const corners=[[-1,-1,'↖'],[1,-1,'↗'],[-1,1,'↙'],[1,1,'↘']];
    const ghost=[...document.querySelectorAll('#mobileControls .pad .ghost')];
    ghost.slice(0,4).forEach((b,i)=>{
      const [dx,dy,g]=corners[i];const n=b.cloneNode(false);n.className='';n.textContent=g;n.dataset.diag70=`${dx},${dy}`;b.replaceWith(n);
    });
}
function bindReleaseDiagnosticButtons(){
    document.getElementById('rcQuickAudit70').onclick=()=>{document.getElementById('rcDiag70').textContent=JSON.stringify(audit70(),null,2)};
    document.getElementById('rcPerf70').onclick=()=>{const total=bench70(20);document.getElementById('rcDiag70').textContent=`20회 강제 렌더 ${total}ms\n평균 ${(total/20).toFixed(2)}ms\nEMA ${RC.perf.ema.toFixed(2)}ms\nDPR ${VIEW.dpr}`};
    document.getElementById('rcSfx70').onclick=()=>{ClientEnvironment.emit({type:'TOGGLE_SFX',source:'settings'});refreshSfx()};
    document.getElementById('rcSpectateChat70').onclick=()=>{closeReleasePanel();Spectate.toggleChat()};Spectate.updateHostPanel();
    document.getElementById('rcHaptic70').onclick=()=>{const on=setVibrationEnabled(!vibrationEnabled());refreshSfx();if(on)vfVibrate(HAPTIC_PATTERN57.toggle);toast(`진동 ${on?'켜짐':'꺼짐'}.`)};
    document.getElementById('rcUiVol70').closest('.rc70Row').oninput=e=>{if(e.target.id==='rcTextScale70'){e.stopPropagation();applyTextScale(e.target.value,true);return}if(e.target.id==='rcUiVol70'){RC.uiVolume=+e.target.value;try{lsSet('manruUiVolume70',String(RC.uiVolume))}catch(error){ignoreError('ui volume could not be saved',error)}}};
}
function bindReleaseSettingsControls(){
    const textScaleControl=document.getElementById('rcTextScale70');
  textScaleControl.value=String(RC.textScale);
    document.getElementById('rcTutorial70').onclick=resetTips70;
}
function startDesktopSide(){
    // Cleaner, continuous carpet: a floor material, never a red wall-like rectangle.
  
  
  
  
  
    // Camera81 delegates to CameraState12; the visual loop consumes its dirty flag once per frame.
  
    // v9.1 used a cheaper alternate wall/light renderer while inspecting. That caused the texture
    // to visibly change during a pan. Restore the same render pipeline for follow and inspect modes.
    
    
    
    
  
    
  
  
  
  
  
  
  
  
  
  
  
  
    buildDesktopSide();
    addEventListener('resize',()=>{if(innerWidth>1080){buildDesktopSide();updateDesktopSide962()}},{passive:true});
}
function resetToTitleScreen(){
      
  
  
  
  
  
  
      
      
  
      
  
      // The earlier v10.0.2 boot code may already have restored manru984_active_run before this patch runs.
      // At document boot there has been no user input yet, so discard that transient in-memory restore and show title.
      state=null;
      try{cancelAutoWalk()}catch(error){ignoreError('cancel auto-walk before the first run',error)}
      try{MON_VIS?.clear?.()}catch(error){ignoreError('monster visual cache clear',error)}
      try{FX.shakeUntil=0;FX.shakePower=0}catch(error){ignoreError('effects reset',error)}
      document.body.classList.remove('run-active','end-screen95','title-class-mode');
      setScreen('title');
      // Both historical death keys and the dead-run ledger are inspected by the canonical eligibility rule.
      RunLifecycle.refreshContinue();
}
function updateMobileHud(){
    if(!state)return;const p=state.player,st=getStats(),side=!!state.artifactDungeon46,location58=hudLocation58(),boss=state.monsters.find(m=>m.boss&&m.hp>0);setText('mFloor',location58.floor);setText('mHp',`${displayHealth(p.hp)}/${displayHealth(p.maxHp)}`);setText('mFocus',`${displayNumber53(p.focus)}/${displayNumber53(st.maxFocus)}`);setText('mHunger',Math.round(p.hunger));
    const hpBlock=document.querySelector('#mobileHud .hp');if(hpBlock)hpBlock.style.setProperty('--hp',(clamp(100*p.hp/p.maxHp,0,100)*.72)+'%');
    const tag=document.getElementById('terrainTag');if(tag){tag.textContent=location58.challenge||location58.tag;tag.style.opacity=location58.challenge||['artifact','shop'].includes(location58.kind)?'.92':'0';tag.classList.toggle('withBoss58',!!boss)}
    const stock=ShopMapBuilder.groundAt(p.x,p.y),bed=dojoAdjacentBed(),anvil=citadelAdjacentAnvil(),pushable=adjacentPushable105(),silk=adjacentSilkTrap57(),gate=palaceGateNearby(),branch=adjacentBranchPortal105(),onStairs=isMainStair(p.x,p.y),hasItem=state.items.some(it=>it.x===p.x&&it.y===p.y),onAltar=state.map[p.y]?.[p.x]===TT.ALTAR,context=document.getElementById('contextActionLabel'),contextBtn=document.getElementById('contextActionBtn');if(context)context.textContent=stock?'구매':dojoSleeping()?'잠듦':bed?'취침':silk?'함정해제':gate?'수문':branch?'출입':onStairs?'내려감':hasItem?'줍기':anvil?'장비 합성':pushable?'밀기':'상호작용';if(contextBtn){const actionable=!!stock||!!bed||!!silk||!!gate||!!branch||onStairs||hasItem||!!anvil||!!pushable||onAltar;contextBtn.classList.toggle('available',actionable);contextBtn.disabled=!actionable;const b=contextBtn.querySelector('b');if(b)b.textContent=stock?'買':bed?'眠':silk?'解':gate?'閥':branch?'入':onStairs?'↓':hasItem?'줍':anvil?'合':pushable?'推':'·'}
    document.querySelector('#mobileControls [data-act="open"]')?.classList.toggle('available',(p.blinkLevel||0)>0);document.querySelector('#mobileControls [data-act="skill"]')?.classList.toggle('available',p.skillPoints>0||Object.values(p.martial||{}).some(v=>v>0));
    const bh=document.getElementById('bossHud');if(bh){bh.classList.toggle('show',!!boss);if(boss){setText('bossName',boss.name);setWidth('bossFill',clamp(100*boss.hp/boss.maxHp,0,100)+'%')}}

    if(isMobileViewport()){const enemy=state.monsters.some(isThreatVisibleToPlayer),show=(act,on)=>document.querySelector(`#mobileControls [data-act="${act}"]`)?.classList.toggle('ux54-hidden',!on);show('attack',true);show('pickup',true);show('inv',true);show('rest',true);show('open',(p.blinkLevel||0)>0);show('skill',p.skillPoints>0||Object.values(p.martial||{}).some(v=>v>0));document.querySelector('#mobileHud .mobileFocusBlock')?.classList.toggle('ux54-show',enemy||p.focus<st.maxFocus)}
    document.querySelectorAll('#mobileControls .actions.quickbar [data-act]').forEach(b=>b.setAttribute('aria-hidden','false'));if(hpBlock){const pct=Math.max(0,Math.min(100,(p.hp/Math.max(1,p.maxHp))*100));hpBlock.style.setProperty('--hp75',pct+'%')}
  }
function inventoryFiltered(){
    const all=state.player.inventory.map((item,idx)=>({item,idx}));
    const tab=inventoryTab,role=tab==='gear'?'gear':['recovery','food'].includes(tab)?'recovery':['strategy','potion'].includes(tab)?'strategy':['relic','treasure'].includes(tab)?'relic':null;
    const rows=role?all.filter(v=>role56(v.item)===role):all;
    const order={weapon:0,armor:1,cloak:2,upgrade:3,talisman:4,potion:5,food:6,relic:7,trinket:8};
    rows.sort((a,b)=>(order[a.item.type]??9)-(order[b.item.type]??9)||((b.item.tier||0)-(a.item.tier||0))||publicName56(a.item).localeCompare(publicName56(b.item),'ko'));
    // Keep the established order: ingredients follow recovery items; ammo follows strategy items.
    if(role)for(const v of all){
      if(role56(v.item)!==role&&inventoryItemCategory(v.item)===role&&(tab!=='potion'||v.item.type!=='ammo'))rows.push(v);
    }
    if(tab==='strategy')rows.sort((a,b)=>(a.item.type==='ammo'?1:0)-(b.item.type==='ammo'?1:0)||a.item.name.localeCompare(b.item.name,'ko'));
    return rows;
  }
  function audit70(){
    if(!state)return{ok:false,error:'게임 미시작'};
    const invalidMon=(state.monsters||[]).filter(m=>m.x<0||m.y<0||m.x>=COLS||m.y>=ROWS||!PlacementService.monsterCanStand(m,m.x,m.y));
    const invalidItems=(state.items||[]).filter(i=>i.x<0||i.y<0||i.x>=COLS||i.y>=ROWS);
    const doors=state.map.flat().filter(t=>t===TT.DOOR).length;
    const result={ok:!invalidMon.length&&!invalidItems.length,floor:state.floor,turn:state.turn,size:[COLS,ROWS],layout:state.layoutName,monsters:state.monsters.length,items:state.items.length,doors,reachable:state.specialFloor?'기믹층':reachable70(),invalidMonsters:invalidMon.length,invalidItems:invalidItems.length,renderEma:+RC.perf.ema.toFixed(2),repairedMonsters:state.repairedMonsters70||0};
    return result;
  }
  function bench70(n=20){const t=performance.now();for(let i=0;i<n;i++)drawMap(true);return+(performance.now()-t).toFixed(2)}
// Canonical runtime entrypoints populated once by their owning implementation blocks.
/* updateAll is declared by the render coordinator below. */
let runtimeLoopStarted57=0;
function runtimeReady57(){return typeof updateMobileHud==='function'&&typeof visualLoop==='function'}
function startRuntimeLoop57(){if(runtimeLoopStarted57)return true;if(!runtimeReady57())throw new ReferenceError('canonical runtime entrypoints are not initialized');runtimeLoopStarted57=1;requestAnimationFrame(visualLoop);return true}
  const hk={attack:'SPC',pickup:'G',open:'E',skill:'Q',inv:'I',rest:'R',summon0:'V',summon1:'T'},rn={attack:'칼',pickup:'줍',open:'점멸',skill:'무',inv:'행',rest:'숨',summon0:'',summon1:''};
