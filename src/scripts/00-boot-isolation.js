
/* Shared by every script: a failure that is expected and harmless (storage blocked, audio locked, an optional
   browser API missing) is passed here instead of an empty catch. The first occurrence of each reason is logged
   so it stays visible in the console; docs/CATCH_AUDIT.md lists every call site. */
const ignoredErrorReasons=new Set();
function ignoreError(reason,error){
  if(ignoredErrorReasons.has(reason))return;
  ignoredErrorReasons.add(reason);
  console.debug('[manru] ignored error:',reason,error);
}

/* The one place that names this release. The document title in index.html must equal title (tools/build.mjs checks it),
   the corner stamp shows stamp, and the QA bridge reports build. */
const RELEASE_INFO=Object.freeze({build:'10.0.6',title:'만루',stamp:'10.0.6 · 창해 용궁 · 잠긴 조정'});

/* Saved runs are compressed (LZ, 15 bits per UTF-16 unit, the lz-string UTF16 format) so a deep run takes a fraction of the
   browser's ~5MB storage. A packed text starts with SAVE_CODEC1004.mark; plain JSON (older saves) is read as it is. */
const SAVE_CODEC1004=Object.freeze((()=>{
  const mark='LZ1:';
  function compress(input){
    const dict=new Map(),fresh=new Set(),out=[];let w='',enlarge=2,size=3,bits=2,val=0,pos=0;
    const put=(v,n)=>{for(let i=0;i<n;i++){val=(val<<1)|(v&1);v>>=1;if(pos===14){pos=0;out.push(String.fromCharCode(val+32));val=0}else pos++}};
    const grow=()=>{if(--enlarge===0){enlarge=1<<bits;bits++}};
    const emit=s=>{if(fresh.has(s)){const c=s.charCodeAt(0);if(c<256){put(0,bits);put(c,8)}else{put(1,bits);put(c,16)}grow();fresh.delete(s)}else put(dict.get(s),bits);grow()};
    for(let i=0;i<input.length;i++){
      const c=input.charAt(i);if(!dict.has(c)){dict.set(c,size++);fresh.add(c)}
      const wc=w+c;if(dict.has(wc)){w=wc;continue}
      emit(w);dict.set(wc,size++);w=c;
    }
    if(w!=='')emit(w);
    put(2,bits);
    for(;;){val<<=1;if(pos===14){out.push(String.fromCharCode(val+32));break}pos++}
    return out.join('')+' ';
  }
  function decompress(text){
    const len=text.length,next=i=>text.charCodeAt(i)-32,dict=[0,1,2];let enlarge=4,size=4,bits=3,val=next(0),pos=16384,index=1;
    const read=n=>{let r=0;for(let p=1,max=1<<n;p!==max;p<<=1){const b=val&pos;pos>>=1;if(pos===0){pos=16384;val=next(index++)}if(b>0)r|=p}return r};
    const head=read(2);if(head===2)return '';
    let w=String.fromCharCode(read(head===0?8:16));dict[3]=w;const out=[w];
    for(;;){
      if(index>len)return null;
      let c=read(bits);
      if(c===0||c===1){dict[size++]=String.fromCharCode(read(c===0?8:16));c=size-1;enlarge--}
      else if(c===2)return out.join('');
      if(enlarge===0){enlarge=1<<bits;bits++}
      let entry;if(dict[c]!==undefined&&c<size)entry=dict[c];else if(c===size)entry=w+w.charAt(0);else return null;
      out.push(entry);dict[size++]=w+entry.charAt(0);enlarge--;w=entry;
      if(enlarge===0){enlarge=1<<bits;bits++}
    }
  }
  return{mark,pack:raw=>mark+compress(String(raw)),unpack:text=>typeof text==='string'&&text.startsWith(mark)?decompress(text.slice(mark.length)):text};
})());
globalThis.__MANRU_SAVE_CODEC__=SAVE_CODEC1004;

/* v10.0.4 boot recovery: if the canonical save is missing/corrupt, preserve the newest surviving same-build legacy candidate before later code can prune anything. */
(()=>{
  'use strict';
  const V='v10.0.4',PRIMARY='manru1004_active_run',RECOVERY='manru1004_boot_recovery_raw';
  const unpack=packed=>{const raw=SAVE_CODEC1004.unpack(packed);if(!raw)return null;try{const q=JSON.parse(raw),st=q?.format==='MANRU_SAVE'&&q.state?q.state:q;if(!st?.player||!Array.isArray(st?.map)||st.saveVersion1004!==V||st.dead||st.victory)return null;return{raw,st,savedAt:Date.parse(q?.savedAt||'')||0}}catch(_){return null}};
  try{
    sessionStorage.removeItem(RECOVERY);
    const primary=unpack(localStorage.getItem(PRIMARY));
    if(primary)return;
    const keys=['manru984_active_run','manruV08Save','manruRC70_autosave','manruRC70_backup_0','manruRC70_backup_1','manruRC70_slot_1','manruRC70_slot_2','manruRC70_slot_3'];
    let best=null;
    for(const key of keys){
      const c=unpack(localStorage.getItem(key));if(!c)continue;
      const written=Number(c.st.saveWrittenAt1004)||c.savedAt||0,seq=Number(c.st.saveSeq1004)||0,turn=Number(c.st.turn)||0;
      const rank=[written,seq,turn];
      if(!best||rank[0]>best.rank[0]||(rank[0]===best.rank[0]&&(rank[1]>best.rank[1]||(rank[1]===best.rank[1]&&rank[2]>best.rank[2]))))best={...c,key,rank};
    }
    if(best){sessionStorage.setItem(RECOVERY,best.raw);sessionStorage.setItem('manru1004_boot_recovery_source',best.key)}
  }catch(error){ignoreError('boot recovery: storage unavailable, keep the primary save',error)}
})();
