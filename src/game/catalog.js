const SHACKLE_DOLL={name:'족쇄 인형',hp:58,atk:14,def:9,eva:1,xp:20,color:'#706b64',shape:'armor',kind:'construct',
 role61:'shell',actionLag57:{period:2,skipTurns:1},concept57:'접히는 철판과 끊어진 족쇄로 엮은 감옥의 인형이다. 사라진 자리 대신 시야 끝에서 사슬을 겨눈다.'};
const SHACKLE_COUNTER={id:'shackle-counter',skillSeal:6,styles:3,bleed:4,foldMs:210,unfoldMs:270,flightMs:300};
const MIRROR_DUELIST={name:'반영 검객',hp:38,atk:13,def:4,eva:7,xp:13,color:'#879aa8',shape:'human',kind:'spirit',fast:true,blind:true,role61:'shell',attackElement105:'holy',concept57:'칼날보다 반사된 모습이 먼저 움직이는 검객이다. 거울 같은 칼날에 맞으면 눈앞이 번쩍이며 시야를 잃는다. 칼날이 머금은 빛은 성광 속성이다.'};
const LIGHTNING_PLATE={name:'피뢰 갑병',resist:{shock:2},hp:38,atk:10,def:7,eva:1,xp:13,color:'#75818a',shape:'guard',kind:'construct',role61:'formation',lightningRod61:true,concept57:'벼락 자국이 남은 철갑 병사다. 등의 피뢰침으로 하늘의 벼락을 끌어내려 표적의 발밑에 꽂는다.'};
const BREACH_PLATE={name:'파성 갑병',hp:62,atk:16,def:9,eva:2,xp:21,color:'#9a835d',shape:'guard',kind:'construct',role61:'formation',wallSlam61:true,concept57:'성문을 허물 만큼 무거운 무장을 갖춘 병사다. 벽 너머의 기척도 가까우면 알아채고, 벽째 내리치며 길을 낸다.'};
const MONSTER_GUARD_TURNS={early:3,late:4,forbidden:4};
const MONSTERS=[
 {name:'마을 군단장',min:99,max:99,hp:58,atk:8,def:4,eva:2,xp:36,color:'#c9a24a',shape:'guard',kind:'human',reach:2,legion57:{escort:['객잔 경비병','취객','시종'],escortMax:4,callEvery:5},concept57:'종소리에 깨어난 마을의 군단장이다. 병사를 불러 모으며 골목을 돌고, 어디에 있든 이따금 위치가 드러난다.'},
 {name:'갱도 투석꾼',min:99,max:99,nativeBranch105:{id:'mine',level:1},hp:17,atk:6,def:1,eva:3,xp:9,color:'#89908b',shape:'human',kind:'human',ranged:true,range:5,concept57:'무너진 갱도에 남아 돌을 움켜쥔 광부.'},
 {name:'흑산 설귀',resist:{ice:1,fire:-2},min:99,max:99,nativeBranch105:{id:'black',level:2},hp:140,atk:14,def:4,eva:2,xp:150,color:'#b9dce5',shape:'ghost',kind:'spirit',boss:true,bossPattern:'blackFrost105',branchBoss105:true,fixedStats57:true,balanceRevision105:4,concept57:'흑산채 정상성을 지키는 얼어붙은 영물이다.'},
 {name:'고목 목매',min:99,max:99,nativeBranch105:{id:'stockade',level:1},hp:34,atk:6,def:3,eva:0,xp:10,color:'#95886f',shape:'tree',kind:'plant',fixed:true,treeMimic105:true,concept57:'메마른 고목인 척 숨어 있는 정괴다.'},
 {name:'벌집나무',min:99,max:99,nativeBranch105:{id:'stockade',level:1},hp:22,atk:7,def:1,eva:0,xp:9,color:'#ab8853',shape:'tree',kind:'plant',fixed:true,reach:3,hiveTree105:true,concept57:'벌집을 품은 오래된 나무.'},
 {name:'벌떼',min:1,max:25,hp:5,atk:3,def:0,eva:10,xp:0,color:'#d6b45f',shape:'swarm',kind:'beast',fast:true,flying:true,summonOnly57:true,beeSwarm105:true,concept57:'벌집나무가 피해를 받을 때 불러낸 벌 무리.'},
  // 1구역 청풍루 · PDF 앞쪽 초안 순서
  {min:1,max:5,name:'객잔 쥐',hp:7,atk:3,def:0,eva:7,xp:3,color:'#807261',shape:'beast',kind:'beast',fast:true,concept57:'작은 몸으로 빠르게 달려들어 발목을 무는 객잔 쥐다.'},
  {min:1,max:5,name:'취객',hp:14,atk:5,def:1,eva:2,xp:5,color:'#8b6451',shape:'human',kind:'human',drunk57:true,concept57:'몽둥이나 빈 술병을 휘두르는 취객이다.'},
  {min:1,max:5,name:'시종',hp:8,atk:4,def:0,eva:5,xp:5,color:'#a58b70',shape:'human',kind:'human',ranged:true,range:5,dishThrow57:true,concept57:'쟁반과 그릇을 던지며 멀리서 방해하는 시종이다.'},
  {min:2,max:5,name:'객잔 경비병',guardPost57:true,hp:23,atk:5,def:4,eva:1,xp:9,color:'#8c704f',shape:'guard',kind:'human',reach:2,guardChance57:.26,concept57:'갑옷과 창으로 길목을 지키는 경비병이다.'},
  {min:2,max:5,name:'떠돌이 도둑',hp:12,atk:6,def:1,eva:9,xp:8,color:'#514940',shape:'human',kind:'human',ambush:true,thiefRetreat57:true,concept57:'어둠에 숨어 있다가 기습하고 곧바로 거리를 벌리는 도둑이다.'},
  {min:3,max:5,name:'거대 거미',resist:{fire:-1},hp:22,atk:5,def:3,eva:2,xp:9,color:'#77636a',shape:'beast',kind:'beast',footprint:'x3',web:true,concept57:'객잔 천장에 숨어 살던 거미다.'},

  // 2구역 수묵원 · PDF 앞쪽 초안 순서
  {min:6,max:10,name:'정원사 망령',hp:20,atk:6,def:2,eva:3,xp:8,color:'#72816f',shape:'human',kind:'undead',ambush:true,grassHide57:true,reach:2,concept57:'낫과 전지가위를 움켜쥔 망령이다.'},
  {min:99,max:99,name:'검은소금쟁이',nativeBranch105:{id:'thorn',level:1},hp:16,atk:5,def:0,eva:8,xp:5,color:'#2b3340',shape:'beast',kind:'beast',aquatic:true,waterOnly57:true,fast:true,attackElement105:'water',concept57:'물 위를 미끄러지며 물기운 섞인 침으로 찌르는 검은 소금쟁이다.'},
  {min:99,max:99,name:'가루나방',nativeBranch105:{id:'thorn',level:2},sealingWard:{species:'가루나방',radius:1,duration:6,cooldown:10,range:7},alarmSkill61:true,flying:true,hp:28,atk:9,def:2,eva:7,xp:8,color:'#b8b2a0',shape:'angel',kind:'beast',concept57:'날개의 가루로 3×3 봉인진을 깔아 진 안의 상대가 경계를 벗어나지 못하게 하고, 날갯짓으로 경종을 울리는 나방이다.'},
  {min:99,max:99,name:'벌레덤불',nativeBranch105:{id:'thorn',level:1},hp:30,atk:5,def:2,eva:0,xp:7,color:'#4a5a3a',shape:'tree',kind:'plant',fixed:true,bugBush105:{cooldown:12,max:3},concept57:'벌레가 들끓는 덤불이다. 죽일 수는 있지만 맞을 때마다 벌레가 쏟아져 나오고, 가만히 두면 주기적으로 벌레를 채워 넣는다.'},
  {min:99,max:99,name:'쐐기벌레',nativeBranch105:{id:'thorn',level:1},hp:20,atk:5,def:1,eva:2,xp:5,color:'#7fa24c',shape:'beast',kind:'beast',thornBurst105:{damage:3,bleed:3},concept57:'가시 돋친 털로 뒤덮인 애벌레다. 맞으면 곧바로 주변 3×3에 가시를 뿜어 상처를 입힌다.'},
  {min:99,max:99,name:'모기',nativeBranch105:{id:'thorn',level:1},hp:10,atk:4,def:0,eva:9,xp:4,color:'#7a5f66',shape:'swarm',kind:'beast',flying:true,fast:true,bloodDrain105:1,callPack105:{name:'모기',count:2,cooldown:14,max:6},concept57:'피를 빨아 제 몸을 채우는 모기다. 물린 만큼 회복하고, 위협을 느끼면 무리를 불러 모은다.'},
  {min:99,max:99,name:'알벌레',nativeBranch105:{id:'thorn',level:2},hp:34,atk:8,def:3,eva:0,xp:6,color:'#d8cf9a',shape:'beast',kind:'beast',slow:true,deathEggs105:{count:3,hatch:'쐐기벌레'},concept57:'배가 알로 부푼 굼뜬 벌레다. 죽으면 알을 흩뿌리고, 알은 곧 터지며 새끼 벌레가 깨어난다.'},
  {min:99,max:99,name:'벌레 알',nativeBranch105:{id:'thorn',level:2},hp:4,atk:0,def:0,eva:0,xp:0,color:'#d8d0a0',shape:'orb',kind:'construct',fixed:true,statusImmune:true,displacementImmune57:true,summonOnly57:true,combatFixture54:'mantisEgg',concept57:'벌레가 낳은 알이다. 시간이 지나면 터지며 새끼가 깨어나고, 때리면 그 자리에서 먼저 터진다.'},
  {min:99,max:99,name:'독가스 덩굴',nativeBranch105:{id:'thorn',level:1},hp:18,atk:4,def:1,eva:0,xp:6,color:'#6f9a4e',shape:'mage',kind:'plant',fixed:true,role61:'gas',gasStatus57:'poison',dropItem105:{name:'맹독 물약',chance:.2},concept57:'독기를 머금은 덩굴이다. 한 턴 예고 뒤 주변에 독가스를 남긴다.'},
  {min:99,max:99,name:'환각 포자초',nativeBranch105:{id:'thorn',level:2},hp:26,atk:7,def:2,eva:0,xp:7,color:'#a86fb0',shape:'mage',kind:'plant',fixed:true,role61:'gas',gasStatus57:'drunk',dropItem105:{name:'맹독 물약',chance:.2},concept57:'달큰한 포자를 날리는 버섯 같은 풀이다. 한 턴 예고 뒤 환각 가스를 남긴다.'},
  {min:99,max:99,name:'실명 안개초',nativeBranch105:{id:'thorn',level:2},hp:26,atk:7,def:2,eva:0,xp:7,color:'#58606e',shape:'mage',kind:'plant',fixed:true,role61:'gas',gasStatus57:'blind',dropItem105:{name:'맹독 물약',chance:.2},concept57:'먹빛 안개를 피워 올리는 풀이다. 한 턴 예고 뒤 실명 가스를 남긴다.'},
  {min:99,max:99,name:'철갑충',nativeBranch105:{id:'thorn',level:2},hp:50,atk:12,def:8,eva:0,xp:10,color:'#3d4a44',shape:'beast',kind:'beast',role61:'shell',selfPower105:{turns:4,cooldown:14},concept57:'두꺼운 껍질로 몸을 감싼 벌레다. 방어 자세로 버티고, 스스로 괴력을 끌어올려 들이받는다.'},
  {min:99,max:99,name:'병갑충',nativeBranch105:{id:'thorn',level:2},hp:38,atk:13,def:5,eva:2,xp:10,color:'#4c3a2e',shape:'brute',kind:'beast',charge:true,concept57:'병장기처럼 뿔을 세운 갑충이다. 뿔을 낮추고 일직선으로 들이받는다.'},
  {min:99,max:99,name:'개미굴',nativeBranch105:{id:'thorn',level:2},hp:44,atk:8,def:4,eva:0,xp:9,color:'#8a6a48',shape:'orb',kind:'construct',fixed:true,antMound105:{ant:'개미',count:3,wait:3,every:24,again:1},concept57:'흙더미로 위장한 개미굴이다. 적을 알아본 뒤 몇 턴이 지나면 형체를 드러내며 개미떼를 쏟아낸다.'},
  {min:99,max:99,name:'불개미굴',nativeBranch105:{id:'thorn',level:2},hp:44,atk:8,def:4,eva:0,xp:10,color:'#a0583a',shape:'orb',kind:'construct',fixed:true,antMound105:{ant:'불개미',count:3,wait:3,every:24,again:1},concept57:'붉은 흙으로 위장한 불개미굴이다. 형체를 드러내며 불개미떼를 쏟아낸다.'},
  {min:99,max:99,name:'독개미굴',nativeBranch105:{id:'thorn',level:2},hp:44,atk:8,def:4,eva:0,xp:10,color:'#5a6a3c',shape:'orb',kind:'construct',fixed:true,antMound105:{ant:'독개미',count:3,wait:3,every:24,again:1},concept57:'이끼 낀 흙으로 위장한 독개미굴이다. 형체를 드러내며 독개미떼를 쏟아낸다.'},
  {min:99,max:99,name:'개미',nativeBranch105:{id:'thorn',level:2},hp:14,atk:6,def:1,eva:5,xp:2,color:'#3a2f2a',shape:'swarm',kind:'beast',fast:true,summonOnly57:true,concept57:'굴에서 쏟아져 나온 일개미다.'},
  {min:99,max:99,name:'불개미',nativeBranch105:{id:'thorn',level:2},hp:15,atk:7,def:1,eva:5,xp:2,color:'#b4432e',shape:'swarm',kind:'beast',fast:true,attackElement105:'fire',summonOnly57:true,concept57:'불씨 같은 독침을 가진 붉은 개미다.'},
  {min:99,max:99,name:'독개미',nativeBranch105:{id:'thorn',level:2},hp:15,atk:6,def:1,eva:5,xp:2,color:'#5d7a35',shape:'swarm',kind:'beast',fast:true,poison:true,summonOnly57:true,concept57:'독을 뿜는 푸른 개미다.'},
  {min:99,max:99,name:'매미 허물',nativeBranch105:{id:'thorn',level:2},shackleDoll105:true,shackleStatus105:{skillSeal:3,bleed:2},hp:40,atk:12,def:6,eva:1,xp:14,color:'#a8a58a',shape:'armor',kind:'construct',role61:'shell',actionLag57:{period:2,skipTurns:1},concept57:'가시 숲 나무에 매달린 매미의 허물이다. 속은 비었지만 등 갈라진 틈에서 실을 뽑아, 시야 끝에서 되돌아보는 이를 겨눈다.'},
  {min:99,max:99,name:'푸른가시뱀',nativeBranch105:{id:'thorn',level:2},hp:32,atk:10,def:3,eva:6,xp:9,color:'#3d6fa0',shape:'beast',kind:'beast',attackElement105:'water',fast:true,concept57:'푸른 가시가 돋은 뱀이다. 물기운 서린 독니로 문다.'},
  {min:99,max:99,name:'말벌나무',nativeBranch105:{id:'thorn',level:2},hp:46,atk:11,def:3,eva:0,xp:14,color:'#8a7a4a',shape:'tree',kind:'plant',fixed:true,reach:1,hiveTree105:true,hiveSpecies105:'전기말벌',hiveCap105:3,periodicSummon105:{name:'말벌',count:2,cooldown:45,max:4},concept57:'말벌집을 품은 나무다. 아주 긴 주기로 말벌을 풀고, 맞으면 전기말벌이 튀어나온다. 사거리가 1이라 다가가지 않으면 맞지 않는다.'},
  {min:99,max:99,name:'말벌',nativeBranch105:{id:'thorn',level:2},hp:14,atk:8,def:0,eva:9,xp:3,color:'#d6b24a',shape:'swarm',kind:'beast',flying:true,fast:true,summonOnly57:true,concept57:'말벌집에서 나온 말벌이다.'},
  {min:99,max:99,name:'전기말벌',nativeBranch105:{id:'thorn',level:2},hp:18,atk:13,def:0,eva:9,xp:6,color:'#7fc8e8',shape:'swarm',kind:'beast',flying:true,fast:true,actionSpeed:2,attackElement105:'shock',summonOnly57:true,concept57:'전기를 두른 말벌이다. 몹시 아프고 행동이 몹시 빠르다.'},
  {min:99,max:99,name:'큰사마귀',nativeBranch105:{id:'thorn',level:3},miniBoss:true,hp:160,atk:15,def:5,eva:4,xp:60,color:'#4f8a3a',shape:'brute',kind:'beast',spriteScale:1.7,role61:'ambush',roleDesc61:'직선으로 꿰뚫는 돌진과 대각선 섬광을 한 턴 예고하고, 폭발하는 알을 낳는 가시숲의 포식자',phoenixDash105:{range:9,cooldown:8,fullCooldown:6,burstRadius:1,element:'earth',sourceName:'사마귀 돌진'},mantisFlash105:{range:7,cooldown:12,reach:6,points:3,waves:3,damage:24},eggLayer105:{count:3,cooldown:11,fuse:4,max:6,hatch:'독거미',blast:7},concept57:'가시숲 깊은 곳에 도사린 거대한 사마귀다. 낫을 들어 직선으로 달려들고, 대각선 섬광을 터뜨리고, 알을 낳아 사방을 터뜨린다.'},
  {min:99,max:99,name:'사마귀 알',nativeBranch105:{id:'thorn',level:3},hp:5,atk:0,def:0,eva:0,xp:0,color:'#d8d0a0',shape:'orb',kind:'construct',fixed:true,statusImmune:true,displacementImmune57:true,summonOnly57:true,combatFixture54:'mantisEgg',concept57:'큰사마귀가 낳은 알이다. 시간이 지나면 터지며 독거미가 깨어나고, 때리면 그 자리에서 먼저 터진다.'},
  {min:6,max:10,name:'독꽃',hp:14,atk:5,def:1,eva:0,xp:7,color:'#7c8f58',shape:'mage',kind:'plant',fixed:true,ranged:true,range:3,poison:true,concept57:'수묵원의 그늘에서 자라는 독을 품은 꽃이다.'},
  {min:6,max:10,name:'검은 뱀',hp:15,atk:6,def:1,eva:7,xp:8,color:'#3f4b43',shape:'beast',kind:'beast',fast:true,poison:true,concept57:'빠르게 달라붙어 독니를 박는 검은 뱀이다.'},
  {min:6,max:10,name:'먹물 정령',resist:{water:-1},hp:17,atk:5,def:2,eva:4,xp:8,color:'#46515a',shape:'void',kind:'spirit',split:true,concept57:'살아 움직이는 먹이 사람의 윤곽을 이룬 정령이다.'},
  {min:7,max:10,name:'수목 궁수',hp:16,atk:7,def:1,eva:4,xp:9,color:'#6f805e',shape:'human',kind:'spirit',ranged:true,range:7,attackElement105:'grass',concept57:'트인 정원에서 나무 화살로 먼 곳의 침입자를 노린다. 화살에는 목령이 깃들어 초목 속성이다.'},
  {min:7,max:10,name:'정원 바위괴물',hp:42,atk:8,def:9,eva:0,xp:13,color:'#74796d',shape:'brute',kind:'construct',heavyHit57:true,knockback:true,concept57:'느리지만 단단한 바위괴물이다.'},
  {min:6,max:10,name:'식인 물고기',hp:13,atk:10,def:0,eva:5,xp:7,color:'#688b91',shape:'beast',kind:'beast',aquatic:true,fixed:false,waterOnly57:true,fishDrop:true,concept57:'물을 벗어나지 못하는 식인 물고기다.'},
  {min:99,max:99,name:'이무기',pictureKills:6,nativeBranch105:{id:'palace',level:2},hp:64,atk:7,def:3,eva:5,xp:28,balanceVersion57:1,color:'#738cb8',shape:'serpent',kind:'beast',aquatic:true,amphibious57:true,reach:2,actionSpeed:2,summoner:true,summonName57:'식인 물고기',summonRadius:4,summonCap:3,summonWarmup:6,summonCooldown:8,sealingWard:{species:'이무기',radius:2,duration:9,cooldown:12,range:8},palaceActor105:'imugi',spriteScale:1.08,concept57:'내궁의 물길을 지키는 거대한 이무기. 한 턴에 두 번 행동하며 식인 물고기와 봉인진으로 퇴로를 조인다.'},

  {min:9,max:9,name:'어미거미',resist:{fire:-1},hp:40,atk:3,attackRevision:2,def:3,eva:1,xp:14,color:'#639447',shape:'beast',kind:'beast',footprint:'x3',spriteScale:2.1,ranged:true,range:6,spawnWeight:3,poisonImmune57:true,sting:{drunk:4},deathBrood:{species:'독거미',count:8,gasTurns:6,gasRadius:2},concept57:'독을 품은 거대한 녹색 거미. 낮은 위력의 독침으로 취함을 일으키며, 죽으면 독가스 속에서 새끼들이 쏟아진다.'},
  {min:9,max:9,name:'독거미',hp:12,atk:5,def:1,eva:6,xp:0,color:'#82ac4c',shape:'beast',kind:'beast',summonOnly57:true,spriteScale:.85,poison:true,poisonImmune57:true,leap:{range:3,cooldown:4},concept57:'어미거미에게서 쏟아진 작은 녹색 독거미. 한 칸을 차지하며 낮은 장애물을 뛰어넘는다.'},

  // 3구역 유혹의 내실: 비단/거울/환각 중심.
  {min:11,max:15,name:'윈도',resist:{holy:-1},concept57:"문틈과 거울 뒤에 사람의 윤곽만 남기는 환영이다.",hp:19,atk:9,def:1,eva:5,xp:7,color:'#6f5e72',shape:'human',kind:'spirit',ambush:true},
  {min:11,max:15,name:'비단 술래',resist:{fire:-1},sealingWard:{species:'비단 술래',radius:2,duration:4,cooldown:9,range:6},concept57:"늘어진 비단을 끌며 내실을 떠도는 술래다.",silkTrapCount57:1,hp:20,atk:7,def:2,eva:4,xp:8,color:'#b17892',shape:'human',kind:'spirit',ranged:true,range:5,web:true},
  {min:11,max:15,name:'환각의 향로',resist:{fire:1},concept57:"불씨가 꺼지지 않는 향로 안에서 달큰한 연기가 샌다.",hp:23,atk:6,def:3,eva:0,xp:8,color:'#786377',shape:'mage',kind:'construct',fixed:true,gasStatus57:'drunk'},
  {min:12,max:15,name:'향기요정',sealSkill:true,alarmSkill61:true,hp:18,atk:6,def:1,eva:7,xp:8,color:'#a989b5',shape:'angel',kind:'spirit',waterTrail:true,roleDesc61:'지나간 바닥을 잠시 물길로 바꿔 퇴로와 동선을 꼬이게 만든다.',concept57:'향기를 흩뿌리며 떠다니는 작은 요정이다.'},
  {min:12,max:15,name:'분홍거미',resist:{fire:-1},concept57:"비단빛 배를 끌고 좁은 내실을 비집는 거대한 거미다.",silkTrapCount57:2,hp:40,atk:8,def:6,eva:2,xp:12,color:'#a26784',shape:'beast',kind:'beast',footprint:'x3',web:true,wallBreak:true},
  {...MIRROR_DUELIST,min:13,max:15},
  {min:13,max:15,name:'구미호',resist:{fire:1},hp:32,atk:9,def:3,eva:7,xp:14,color:'#d2a0a0',shape:'vampire',kind:'spirit',ranged:true,range:6,gaze:true,summoner:true,summonName57:'윈도',gumihoSkirm57:true,roleDesc61:'6칸 안에서 직선 시야를 계속 허용하면 시선이 점점 강해져 다섯 번째에 폭발하며 2턴 기절을 건다.',concept57:'시선을 붙들어 몸을 굳히는 요호다.'},
  {min:14,max:15,name:'어둑시니',resist:{holy:-1},hp:46,atk:11,def:2,eva:17,xp:24,color:'#5a3d78',shape:'ghost',kind:'spirit',flying:true,terrainIgnore61:true,fast:true,blind:true,stomachHit:true,summoner:true,summonName57:'꿰맨 입 망자',summonPool:['꿰맨 입 망자','기어 다니는 손','눈알 등롱'],summonRadius:3,summonCap:6,summonWarmup:3,summonCooldown:4,summonsVanish:true,roleDesc61:'지형을 무시하고 어둠처럼 번지며, 잔뜩 불러낸 언데드 시종으로 에워싼다. 스치기만 해도 눈이 멀거나 배가 뒤틀린다. 어둑시니가 쓰러지면 시종도 함께 사라진다.',concept57:'어둠 속에서 쳐다볼수록 몸집이 불어나는 그림자 요괴. 어둑시니가 일어서면 죽은 것들이 어둠에서 따라 일어난다.'},
  {min:14,max:15,name:'꿰맨 입 망자',summonOnly57:true,hp:20,atk:8,def:2,eva:2,xp:0,color:'#6e6b5c',shape:'undead',kind:'undead',heavyHit57:true,concept57:'입을 검은 실로 꿰맨 채 수의 차림으로 끌려 나온 망자. 말 대신 둔한 일격으로 힘을 앗는다.'},
  {min:14,max:15,name:'기어 다니는 손',summonOnly57:true,hp:11,atk:6,def:0,eva:8,xp:0,color:'#a89a8d',shape:'beast',kind:'undead',fast:true,bleed:true,concept57:'잘려 나온 손들이 엉겨 손가락 끝으로 바닥을 긁으며 달려든다. 할퀸 자리마다 피가 번진다.'},
  {min:14,max:15,name:'눈알 등롱',summonOnly57:true,hp:13,atk:7,def:1,eva:6,xp:0,color:'#b35a52',shape:'spirit',kind:'undead',flying:true,ranged:true,range:5,blind:true,concept57:'핏발 선 눈알을 갓 삼아 허공에 매달린 등롱. 그 시선이 닿으면 눈앞이 어두워진다.'},
  {min:24,max:24,name:'구미묘',resist:{fire:1},hp:72,atk:16,def:6,eva:9,xp:48,color:'#f2c75a',shape:'vampire',kind:'spirit',summonOnly57:true,miniBoss:true,reach:2,exitPressureSpeed57:{min:.5,max:1.5},gumiBehaviorVersion57:4,corpseRelocateSpan57:21,corpseRelocateMinRadius57:6,floor24Chaser57:true,persistentChase57:true,dormant57:true,revivalLives57:9,reviveWeakTurns57:2,reviveWeakAtkMul57:.65,reviveWeakDefMul57:.75,reviveWeakEvaDelta57:-2,reviveFullAtkMul57:1.35,reviveFullDefMul57:1.20,reviveFullEvaDelta57:2,deathCountsAsLosBreak57:true,gumiScaleVersion57:3,warningAura57:20,exitPressureSense57:{start:.38,exact:.76,maxError:6,interval:2},losLostSummon57:{names:['금령','보주의 파수꾼'],normalCooldown:7,fullCooldown:4},roleDesc61:'현관이 열릴 때는 평소의 절반 속도로 움직이지만 출구에 가까워질수록 빨라져 마침내 1.5배 속도로 덮친다. 쓰러지면 시체가 먼 곳으로 옮겨져 아홉 번까지 다시 일어난다. 응시하던 대상이 시야에서 벗어나거나 자신이 쓰러지면 원혼을 불러들인다.',concept57:'황금빛 구미호의 형상을 한 괴물이다.'},

  {min:12,max:20,name:'대포',hp:42,atk:22,attackRevision:2,def:12,eva:0,xp:16,color:'#79766b',shape:'armor',kind:'construct',fixed:true,immobile105:true,ranged:true,range:9,artillery:true,crossfire:{range:9,bonus:8,cooldown:4},deathBlast:{radius:1,bonus:8},spawnWeightByFloor:{16:4,20:4},spawnCountByFloor:{16:2,20:2},concept57:'두꺼운 철갑과 화약통으로 무장한 고정 포대다. 십자로 드리운 사선에 침입자가 닿으면 곡사포를 쏘고, 파괴되면 남은 화약이 폭발한다.'},

  // 4구역 지하 장고 + 16층 성채.
  {min:14,max:20,name:'흉조 까마귀',hp:56,atk:13,def:5,eva:4,xp:30,color:'#1f1e2a',shape:'angel',kind:'beast',flying:true,fast:true,diseaseBreath61:true,spawnWeight:.35,spriteScale:1.3,roleDesc61:'빠른 이동 속도로 날아들어 거리를 좁힌다. 공격이 적중하면 병든 깃털 가루를 흩뿌려 중병 가스를 남긴다.',concept57:'울음소리가 들리면 누군가 죽는다는 흉조. 윤기 없는 검은 깃에서 병든 기운이 피어오른다.'},
  {...LIGHTNING_PLATE,min:14,max:20},
  {...BREACH_PLATE,min:19,max:25},
  {min:16,max:20,name:'지네',concept57:"장고의 틈새를 채운 마디들이 일제히 꿈틀거린다.",hp:26,atk:8,def:2,eva:5,xp:8,color:'#785b45',shape:'beast',kind:'beast',poison:true,ambush:true},
  {min:16,max:20,name:'강시',concept57:"굳은 관절을 억지로 움직이는 시체다.",hp:38,atk:10,def:5,eva:2,xp:12,color:'#6d7770',shape:'undead',kind:'undead',hook:true},
  {min:16,max:20,name:'식귀',sealSkill:true,concept57:"먹어도 채워지지 않는 배를 움켜쥔 망자다.",hp:34,atk:9,def:3,eva:4,xp:10,color:'#89695c',shape:'human',kind:'undead',hungerDrain:8},
  {min:17,max:20,name:'껍질슬라임',concept57:'층층이 자란 갑각에 몸을 숨기는 슬라임. 밖으로 나오면 등에서 자란 결정 침을 쏜다.',hp:64,atk:9,def:3,eva:2,xp:19,color:'#6f82a0',shape:'void',kind:'slime',shellSlime:true},
  {min:17,max:20,name:'산성 슬라임',concept57:"탁한 산액이 덩어리져 장고 바닥을 기어간다.",split:'acid',blind:true,hp:32,atk:9,def:2,eva:1,xp:10,color:'#7f9d60',shape:'void',kind:'slime',armorPierce:true},
  {min:16,max:20,name:'굶주린 창고 쥐',concept57:"말라붙은 곡식 자루 사이에서 사람 냄새를 익힌 쥐다.",infectionHitsRequired57:2,hp:22,atk:7,def:1,eva:7,xp:7,color:'#705c51',shape:'beast',kind:'beast',fast:true},
  {...SHACKLE_DOLL,min:18,max:19,spawnCountByFloor:{18:1,19:1}},
  {min:18,max:20,name:'악어',concept57:"물속에 긴 몸을 감추고 턱만 내미는 포식자다.",hp:48,atk:11,def:5,eva:1,xp:13,color:'#596f55',shape:'beast',kind:'beast',footprint:'vertical3',aquatic:true,poison:true,heavyHit57:true},
  {min:20,max:20,name:'수비병',passageSeal:{species:'수비병',radius:6,range:8,duration:4,cooldown:10},concept57:"장고 안쪽의 사선을 지키는 무장 수비대다.",guardPost57:true,hp:42,atk:10,def:7,eva:2,xp:12,color:'#8c704f',shape:'guard',kind:'human',ranged:true,range:6},
  {min:20,max:20,name:'강철이',concept57:"두꺼운 철갑으로 길목을 틀어막는 거구다.",guardPost57:true,hp:52,atk:12,def:6,eva:2,xp:15,color:'#64666a',shape:'brute',kind:'construct',charge:true},
  {min:20,max:20,name:'살라맨더',concept57:"용암의 열기를 두른 불도마뱀이다.",guardPost57:true,hp:38,atk:12,def:4,eva:4,xp:14,color:'#c16f4f',shape:'beast',kind:'beast',ranged:true,range:5,lava:true},
  {min:16,max:16,name:'화염 가고일',concept57:"성채에 붙박인 석상이 화구처럼 입을 벌린다.",hp:33,atk:9,def:5,eva:0,xp:10,color:'#8f6754',shape:'armor',kind:'construct',fixed:true,ranged:true,range:7,fireTrail:true},
  {min:16,max:16,name:'녹아내린 슬라임',concept57:"껍질을 잃은 용광로처럼 끓어오르는 점액 덩어리다.",hp:31,atk:10,def:2,eva:1,xp:10,color:'#ad5e39',shape:'void',kind:'slime',lava:true,gasStatus57:'poison',lavaTrail57:true},
  {min:16,max:16,name:'경비 인형 - 보병',concept57:"명령을 잊지 않은 인형이 긴 창을 들고 선다.",guardPost57:true,hp:38,atk:9,def:6,eva:1,xp:11,color:'#7e776a',shape:'guard',kind:'construct',reach:2},
  {min:16,max:16,name:'해자 잠복꾼',concept57:"뜨거운 해자 곁에 몸을 낮춘 갈고리 사냥꾼이다.",guardPost57:true,hp:36,atk:10,def:3,eva:2,xp:12,color:'#8f4e36',shape:'beast',kind:'beast',lava:true,hook:true},
  {min:16,max:16,name:'경비 인형 - 포병',concept57:"무거운 포신을 돌리며 성채의 통로를 겨누는 인형이다.",guardPost57:true,hp:32,atk:10,def:5,eva:0,xp:12,color:'#706a61',shape:'armor',kind:'construct',ranged:true,range:8,artillery:true},
  {min:16,max:16,name:'성채 비행 감시자',concept57:"성벽 위를 맴도는 가벼운 감시 인형이다.",hp:22,atk:6,def:1,eva:8,xp:8,color:'#9b7958',shape:'angel',kind:'construct',support:true,flying:true,targetMark61:{turns:6,cooldown:14}},

  // 5구역 만루의 심장: 기획안의 비현실적 영물/신전 수호자 중심.
  {min:21,max:25,name:'공허 가오리',concept57:"바닥 없는 공간을 물처럼 가르는 영물이다.",hp:40,atk:13,def:3,eva:8,xp:14,color:'#695d79',shape:'angel',kind:'spirit',flying:true,fast:true,knockback:true},
  {min:21,max:25,name:'만루의 수호상',passageSeal:{species:'만루의 수호상',radius:6,range:8,duration:4,cooldown:10},concept57:"수없이 드나든 발자국을 내려다보던 돌 수호상이다. 눈길이 닿는 문과 계단을 돌로 잠근다.",guardPost57:true,hp:70,atk:14,def:10,eva:0,xp:18,color:'#aa9569',shape:'brute',kind:'construct',armorPierce:false,heavyHit57:true},
  {min:21,max:25,name:'천수 아수라',concept57:"겹겹의 팔이 서로 다른 박자로 움직이는 전투의 영체다.",hp:58,atk:14,def:6,eva:5,xp:18,color:'#8f7ab0',shape:'angel',kind:'spirit',multiAttack:true,asura47:true,asuraRadius47:3,asuraDuration47:5,asuraCooldown47:6,asuraRange47:9,enrage:true},
  {min:22,max:25,name:'신전 사제 망령',sealingWard:{species:'신전 사제 망령',radius:2,duration:9,cooldown:12,range:8},concept57:"주인을 잃은 신전에서도 의식을 멈추지 않는 사제다.",hp:40,atk:12,def:4,eva:5,xp:16,color:'#8c7895',shape:'mage',kind:'undead',ranged:true,range:8,sealSkill:true},
  {min:22,max:25,name:'차원 포식자',concept57:"공간의 어두운 틈에서 몸을 드러내는 포식자다.",hp:50,atk:16,def:5,eva:6,xp:18,color:'#6a445f',shape:'void',kind:'spirit',ambush:true,focusDrain:3},
  {min:23,max:25,name:'보주의 파수꾼',concept57:"황금빛 무장을 두른 만루보주의 최후 전열이다. 보주의 빛이 스며 피해의 4분의 3은 성광이다.",attackElement105:'holy',attackElementShare105:.75,guardPost57:true,hp:76,atk:16,def:8,eva:3,xp:22,color:'#b19055',shape:'knight',kind:'spirit',knockback:true,enrage:true},
  {min:21,max:25,name:'금령',hp:32,atk:10,def:4,eva:3,xp:12,color:'#c6a85f',shape:'spirit',kind:'spirit',ranged:true,range:4,artillery:true,artilleryRange61:4,hungerDrain:8,flying:true,summonOnly57:true,concept57:'황금 제단의 기운이 뭉친 영체다. 제단의 빛이 스며 피해의 4분의 3은 성광이다.',attackElement105:'holy',attackElementShare105:.75,roleDesc61:'4칸 안에서 3×3 폭발탄을 예고한다. 폭발이나 직접 공격에 맞으면 허기가 8 감소한다.'},
  {min:23,max:24,name:'여의 수룡',concept57:"수은호 아래 거대한 몸을 감춘 수룡이다.",hp:96,atk:17,def:7,eva:3,xp:32,color:'#8e9fa0',shape:'void',kind:'beast',footprint:'dragon',aquatic:true,mercuryAdapted57:true,reach:3,summoner:true,summonName57:'금령',miniBoss:true},
  {min:23,max:23,name:'수은 물고기',hp:22,atk:9,def:1,eva:6,xp:9,color:'#8fa09f',shape:'beast',kind:'beast',aquatic:true,mercuryAdapted57:true,fixed:true,concept57:'수은 연못에서 살아남은 식인 물고기다.'}
];
const SPECIAL_MONSTER_CONCEPTS57=Object.freeze({
  "작은 먹물": "찢어진 먹물 정령에게서 떨어져 나온 작은 얼룩이다.",
  "소형 산성 슬라임": "큰 산성 덩어리가 터지며 남긴 잔해다.",
  "종이 호랑이": "화공의 붓끝에서 뛰쳐나온 종이 맹수다.",
  "흑색 재봉 천면경": "침모의 검은 천면경이다.",
  "재봉 천면경": "침모가 실을 걸어 둔 얇은 거울이다.",
  "실종된 선행 조사관": "먼저 만루에 들어갔던 조사관이 낡은 제복 차림으로 길을 막는다.",
  "만루보주 · 본모습": "빌려 쓴 얼굴 아래에서 만루의 주인이 모습을 드러냈다."
});
const WEAPONS=[
  // 1티어 · 청풍루
  {type:'weapon',name:'조잡한 단검',tier:1,rarity:'common',atk:0,speed:1.38,range:1,kind:'blade',ability:'절개',desc:'이가 다 빠진 낡은 단도입니다. 커튼과 풀숲을 베는 데 힘이 들지 않습니다.'},
  {type:'weapon',name:'나무 몽둥이',tier:1,rarity:'common',atk:1,speed:1,range:2,kind:'blunt',armorPierce:true,ability:'방어무시',desc:'거칠게 깎은 단단한 참나무 몽둥이입니다.'},
  {type:'weapon',name:'무딘 소검',tier:1,rarity:'common',atk:1,speed:1.13,range:2,kind:'blade',ability:'없음',desc:'가장 평범한 형태의 호신용 칼입니다.'},
  {type:'weapon',name:'대나무창',balance52:true,spearPeriodBalance:true,tier:1,rarity:'common',atk:1,speed:0.74,range:3,kind:'spear',knockback:1,ability:'밀치기',desc:'끝을 뾰족하게 깎은 긴 대나무입니다.'},
  {type:'weapon',name:'사냥용 목궁',balance52:true,tier:1,rarity:'common',atk:0,speed:0.8,range:6,kind:'bow',ranged:true,ability:'원거리',desc:'산짐승을 잡을 때 쓰던 낡은 활입니다.',ammoFamily:'arrow'},
  {type:'weapon',name:'낡은 장도리',tier:1,rarity:'common',atk:2,speed:0.8,range:1,kind:'blunt',armorPierce:true,breakPower:2,ability:'방어무시 · 파괴',desc:'가구·항아리 같은 장애물을 부수고 구조체 적에게 추가 피해를 줍니다. 문·벽·대나무·생울타리는 파괴할 수 없습니다.'},
  // 2티어 · 수묵원
  {type:'weapon',name:'수련용 환도',tier:2,rarity:'rare',atk:2,speed:1.26,range:2,kind:'blade',focusChain:true,ability:'집중 연계',desc:'연속으로 공격을 2회 적중시키면 기력 1을 되찾습니다. 빗나가면 연계가 끊깁니다.'},
  {type:'weapon',name:'강철 보검',tier:2,rarity:'rare',atk:4,speed:1.03,range:2,kind:'blade',ability:'없음',desc:'잘 연마되어 푸른 빛이 도는 강철 검입니다.'},
  {type:'weapon',name:'철두창',balance52:true,spearPeriodBalance:true,tier:2,rarity:'rare',atk:3,speed:0.72,range:4,kind:'spear',knockback:1,ability:'밀치기',desc:'창날이 무거워 찌르는 힘이 강력한 창입니다.'},
  {type:'weapon',name:'낫',tier:2,rarity:'rare',atk:3,speed:1.1,range:2,kind:'blade',wide:true,ability:'광역타격',desc:'수풀을 베기 위해 고안된 날카로운 곡선형 칼입니다.'},
  {type:'weapon',name:'손도끼',tier:2,rarity:'rare',atk:5,speed:0.85,range:1,kind:'blunt',armorPierce:true,breakPower:2,ability:'방어무시 · 파괴',desc:'가구·항아리 같은 장애물을 부수고 구조체 적에게 추가 피해를 줍니다. 문·벽·대나무·생울타리는 파괴할 수 없습니다.'},
  {type:'weapon',name:'병사용 반궁',balance52:true,tier:2,rarity:'rare',atk:2,speed:0.82,range:7,kind:'bow',ranged:true,ability:'원거리',desc:'군에서 정식으로 보급하는 표준형 활입니다.',ammoFamily:'arrow'},
  // 3티어 · 유혹의 내실
  {type:'weapon',name:'쌍날 단도',tier:3,rarity:'relic',atk:4,speed:1.47,range:1,kind:'blade',chain:.12,ability:'연격',desc:'양손에 쥐고 춤추듯 휘두를 수 있는 짧은 칼쌍입니다.'},
  {type:'weapon',name:'암살용 비수',tier:3,rarity:'relic',atk:5,speed:1.13,range:2,kind:'blade',crit:.10,ability:'치명 +10%',desc:'그림자 속에서 급소를 노리기 위해 제작된 비수입니다.'},
  {type:'weapon',name:'편곤',tier:3,rarity:'relic',atk:4,speed:0.93,range:2,kind:'blunt',armorPierce:true,cornerHit:true,ability:'방어무시 · 곡격',desc:'장애물 뒤에 숨은 적의 머리를 타격할 수 있는 기묘한 무기입니다. 곡격: 보는 방향이 아니어도 사거리 안의 적을 원거리 무기처럼 골라 친다.'},
  {type:'weapon',name:'삼각창',balance52:true,spearPeriodBalance:true,tier:3,rarity:'relic',atk:5,speed:0.74,range:4,kind:'spear',bleed:.25,ability:'파고들기',desc:'세 갈래 날이 살점을 파고들어 떼어내기 힘들게 만듭니다. 맞은 적이 일정 확률로 출혈에 빠져 몇 턴 동안 피를 흘립니다.'},
  {type:'weapon',name:'강화 각궁',balance52:true,tier:3,rarity:'relic',atk:4,speed:0.76,range:8,kind:'bow',ranged:true,knockback:1,ability:'밀치기',desc:'짐승의 힘줄을 겹겹이 발라 탄성이 극대화된 각궁입니다.',ammoFamily:'arrow'},
  {type:'weapon',name:'무쇠 메',tier:3,rarity:'relic',heavyStrikeBalance105:3,atk:15,speed:0.7,range:2,kind:'blunt',armorPierce:true,stun:.16,ability:'방어무시 · 균열',desc:'무거운 쇳덩이를 자루 끝에 매단 투박한 파괴 병기입니다.'},
  // 4티어 · 지하 장고
  {type:'weapon',name:'연철 권갑',tier:4,rarity:'sealed',atk:3,speed:1.38,range:1,kind:'brawl',brawlWeapon:true,lowUpgrade42:true,ability:'연타 · 격투 연계',desc:'손등과 팔뚝을 연철 판으로 감싼 권갑이다. 맨손 격투의 이점을 그대로 얻고, 주먹이 쉴 틈 없이 나간다. 강화부적 세 장마다 공격력이 1 오른다.'},
  {type:'weapon',name:'육각 철봉',tier:4,rarity:'sealed',atk:7,speed:1.07,range:2,kind:'blunt',armorPierce:true,stun:.12,ability:'방어무시 · 진동',desc:'속이 꽉 찬 육각 쇳덩이 봉으로, 뼈를 부수기에 알맞습니다.'},
  {type:'weapon',name:'장갑 도끼',tier:4,rarity:'sealed',atk:8,speed:0.96,range:2,kind:'blunt',armorPierce:true,shred:true,ability:'방어무시 · 파갑',desc:'방패나 두꺼운 갑옷을 찢어버리기 위해 설계된 전투 도끼입니다.'},
  {type:'weapon',name:'협도',tier:4,rarity:'sealed',atk:7,speed:0.93,range:3,kind:'blade',wide:true,ability:'휩쓸기',desc:'긴 자루와 넓은 칼날로 다수의 적을 한 번에 베어 넘깁니다.'},
  {type:'weapon',name:'철참도',tier:4,rarity:'sealed',atk:10,speed:0.96,range:2,kind:'blade',ability:'없음',desc:'말에 탄 적도 단칼에 베어버릴 만큼 무겁고 예리한 대도입니다.'},
  {type:'weapon',name:'정량궁',balance52:true,tier:4,rarity:'sealed',atk:6,speed:0.71,range:9,kind:'bow',ranged:true,knockback:1,ability:'밀치기 · 충격',desc:'시위를 당기는 것조차 고역인 공성용에 가까운 대형 활입니다.',ammoFamily:'arrow'},
  {type:'weapon',name:'대형 오해머',tier:4,rarity:'sealed',heavyStrikeBalance105:3,atk:19,speed:0.64,range:2,kind:'blunt',armorPierce:true,knockback:2,stun:.2,ability:'방어무시 · 압쇄',desc:'성문을 부술 때 사용하는 거대한 쇳덩이 망치입니다.'},
  // 5티어 · 만루의 심장
  {type:'weapon',name:'별운검',tier:5,rarity:'sealed',atk:9,speed:1.26,range:2,kind:'blade',crit:.14,ability:'치명 +14%',desc:'구름 문양이 새겨진 왕실의 검으로, 바람보다 빠르게 적을 벱니다.'},
  {type:'weapon',name:'태도',tier:5,rarity:'sealed',atk:12,speed:0.96,range:3,kind:'blade',edgeBonus:true,ability:'밀치기 · 일섬',desc:'긴 날로 거리를 지배합니다. 체력이 75% 이상 남은 적에게 첫 일격 보너스 피해를 주고 한 칸 밀어냅니다.',knockback:1},
  {type:'weapon',name:'당파',balance52:true,spearPeriodBalance:true,tier:5,rarity:'sealed',atk:9,speed:0.71,range:5,kind:'spear',knockback:1,parry:.12,ability:'방어 · 얽기',desc:'근접 공격을 12% 확률로 흘려내고 공격자를 잠깐 경직시킵니다.'},
  {type:'weapon',name:'금강령 퇴',tier:5,rarity:'sealed',atk:11,speed:0.93,range:2,kind:'blunt',armorPierce:true,stun:.22,holy:2,ability:'방어무시 · 성광 추가피해 +2',desc:'법구의 형상을 한 둔기로, 타격할 때마다 성광이 번져 사악한 기운을 쫓아냅니다.'},
  {type:'weapon',name:'단단한 철궁',balance52:true,tier:5,rarity:'sealed',atk:7,speed:0.76,range:10,kind:'bow',ranged:true,tracking:true,ability:'추적',desc:'조준 보정으로 원거리 공격 시 대상 EVA를 크게 무시합니다.',ammoFamily:'arrow'},
  {type:'weapon',name:'대장간 망치',tier:5,rarity:'sealed',heavyStrikeBalance105:2,atk:21,speed:0.64,range:2,kind:'blunt',armorPierce:true,knockback:2,execute:.20,ability:'방어무시 · 종결',desc:'만루를 지은 장인의 혼이 깃든, 세상의 모든 것을 부술 수 있는 망치입니다.'}
];
const ARMORS=[
  {type:'armor',name:'경량복',tier:1,rarity:'common',def:1,eva:1,desc:'정부 요원들이 평시 활동을 위해 입는 가볍고 활동성 좋은 제식 복장.'},
  {type:'armor',name:'강화 가죽 갑옷',tier:2,rarity:'rare',def:3,eva:0,desc:'경량복 위에 질긴 가죽판을 덧대어 실전 대응력을 높였습니다.'},
  {type:'armor',name:'철제 흉갑',tier:3,rarity:'relic',def:5,eva:-1,desc:'주요 장기를 보호하기 위해 정교하게 제련된 철판을 부착했습니다.'},
  {type:'armor',name:'관원용 두정갑',tier:4,rarity:'sealed',def:9,eva:-2,resist:{earth:1},desc:'정부 고위직에게 지급되는 제식 갑옷이다. 옷 안에 촘촘한 철갑을 숨겼으며, 방어력이 높아 강화부적을 쓰면 더 단단해진다.'},
  {type:'armor',name:'총사령관 황금갑',tier:5,rarity:'sealed',def:12,eva:-2,will:1,resist:{holy:1,fire:1},desc:'정부 최고위 무관에게만 하사되는 황금 비늘 갑옷이다. 본래 방어력이 가장 높아 강화부적의 효과도 크다.'}
];
const CLOAKS=[
  {type:'cloak',name:'질긴 가죽망토',tier:1,rarity:'common',staggerResist:.30,desc:'피격 시 30% 확률로 밀치기·속박·둔화를 버텨 자세가 흐트러지지 않습니다.'},
  {type:'cloak',name:'바람막이망토',tier:1,rarity:'common',focusRegen:1.35,desc:'기본 기력 자연회복에 약 35%의 추가 회복을 누적합니다.'},
  {type:'cloak',name:'여행자망토',tier:1,rarity:'common',eatSpeed:1.35,desc:'음식 사용 행동비용을 약 26% 줄여 전투 중 보급이 훨씬 안전해집니다.'},
  {type:'cloak',name:'두꺼운 면망토',tier:1,rarity:'common',resist:{fire:1},desc:'철침·독침 같은 일반 함정을 35% 확률로 완전히 받아내 무효화합니다. 물·용암·공허의 치명 판정은 막지 못합니다.',trapGuard:.35},
  {type:'cloak',name:'암영망토',tier:3,rarity:'relic',senseReduce:1,desc:'어둠 속에서 몸을 숨기기 좋게 제작되어 적의 인식 거리를 줄입니다.'},
  {type:'cloak',name:'축지망토',tier:3,rarity:'relic',moveSpeed:1.15,desc:'깃털처럼 가벼워 발걸음을 빠르게 만듭니다.'},
  {type:'cloak',name:'자력망토',tier:3,rarity:'relic',magnet:2,desc:'주변의 전리품을 몸 쪽으로 끌어당기는 기묘한 외투입니다.'},
  {type:'cloak',name:'무술망토',tier:4,rarity:'sealed',focusRegen:2,desc:'무술의 흐름을 돕는 문양이 새겨져 기 회복 주기가 크게 빨라집니다.'},
  {type:'cloak',name:'보호망토',tier:4,rarity:'sealed',def:3,resist:{earth:1},desc:'겉감 사이에 얇은 사슬이 박혀 있어 방어력이 크게 오릅니다.'},
  {type:'cloak',name:'반사망토',tier:4,rarity:'sealed',reflect:.25,resist:{shock:1},desc:'거울처럼 매끄러운 비단이 원거리 공격을 일정 확률로 되돌립니다.'},
  {type:'cloak',name:'용암망토',tier:5,rarity:'sealed',lavaWalk:true,resist:{fire:2},desc:'화신석 실로 짠 도포. 용암을 밟고 지나갈 수 있습니다.'},
  {type:'cloak',name:'면역망토',tier:5,rarity:'sealed',statusImmune:true,resist:{water:1,grass:1},desc:'신성한 비단이 독·출혈·혼란과 같은 상태이상을 막아냅니다.'}
];
const RELICS=[
  {type:'relic',name:'장독 속 무언가',rarity:'relic',def:1,vision:-1,jarOnly57:true,jarOnMartial57:true,desc:'장독 바닥에서 건져 올린 오래된 반지. DEF +1, VIS -1. 무술을 사용할 때마다 주변의 안전하고 넓은 빈 바닥에 장독 하나를 설치한다. 놓을 자리가 없으면 설치하지 않는다.'},
  {type:'relic',name:'핏빛 가시 표식',rarity:'relic',vaultOnly:true,art:{grade:'grand',shape:'fx_bloodthorn',mat:'ruby',gem:'ruby',cord:'crimson',glyph:'血',premium:true},thornTheme105:'blood',atk:1,vision:1,desc:'가시숲이 내어 준 표식. ATK +1, VIS +1. 끼고 있는 동안 가시숲 2층에 핏빛 숲이 더 자주 나타난다. 진액을 바르면 다른 표식으로 바뀐다.'},
  {type:'relic',name:'균사 가시 표식',rarity:'relic',vaultOnly:true,art:{grade:'grand',shape:'fx_myceliumthorn',mat:'jade',gem:'emerald',cord:'forest',glyph:'菌',premium:true},thornTheme105:'fungus',will:2,vision:1,desc:'균사가 감긴 표식. WILL +2, VIS +1. 끼고 있는 동안 가시숲 2층에 균사 숲이 더 자주 나타난다. 진액을 바르면 다른 표식으로 바뀐다.'},
  {type:'relic',name:'거미 가시 표식',rarity:'relic',vaultOnly:true,art:{grade:'grand',shape:'fx_webthorn',mat:'silver',gem:'amethyst',cord:'indigo',glyph:'絲',premium:true},thornTheme105:'web',eva:3,vision:1,desc:'거미줄로 엮은 표식. EVA +3, VIS +1. 끼고 있는 동안 가시숲 2층에 거미줄 숲이 더 자주 나타난다. 진액을 바르면 다른 표식으로 바뀐다.'},
  {type:'relic',name:'붉은 등롱 심지',rarity:'relic',vision:1,focus:2,desc:'시야 +1, 기력 +2'},
  {type:'relic',name:'먹빛 벼루 조각',rarity:'relic',will:2,focus:2,desc:'WILL +2, 기력 +2. 적의 상태이상에 더 잘 저항합니다.'},
  {type:'relic',name:'깨진 천면경',rarity:'relic',eva:3,desc:'EVA +3'},
  {type:'relic',name:'장고의 쇠갈고리',rarity:'relic',atk:2,desc:'ATK +2'},
  {type:'relic',name:'용의 여의주 파편',rarity:'sealed',atk:2,def:2,focus:3,desc:'ATK/DEF +2, 기력 +3'},
  {type:'relic',name:'부싯돌 가락지',rarity:'relic',minFloor:4,art:{grade:'fine',shape:'fx_flint',mat:'ruby',gem:'fire',glyph:'火'},atk:1,resist:{fire:2,water:-1},desc:'불씨를 품은 붉은 가락지. 화염 저항 Ⅱ, 대신 물에 젖으면 불씨가 꺼져 수류에 취약하다.'},
  {type:'relic',name:'푸른 물결 염주',rarity:'relic',minFloor:5,art:{grade:'fine',shape:'fx_wavebeads',mat:'azure',gem:'water',glyph:'水'},will:1,resist:{water:1},regenEvery:10,desc:'굴릴수록 숨이 고르다. 수류 저항 Ⅰ.'},
  {type:'relic',name:'서릿발 옥패',rarity:'relic',minFloor:6,art:{grade:'fine',shape:'fx_frosttablet',mat:'silver',gem:'ice',glyph:'氷'},def:1,resist:{ice:2,fire:-1},desc:'손끝이 시리다. 빙결 저항 Ⅱ, 대신 열에 녹아 화염에 취약하다.'},
  {type:'relic',name:'뇌문 구리 거울',rarity:'relic',minFloor:7,art:{grade:'fine',shape:'fx_thundermirror',mat:'bronze',gem:'shock',glyph:'雷'},eva:2,resist:{shock:2,earth:-1},desc:'번개의 결을 비추는 거울. 전격 저항 Ⅱ, 대신 흙먼지에 금이 가 대지에 취약하다.'},
  {type:'relic',name:'호박 암맥 인장',rarity:'relic',minFloor:8,art:{grade:'fine',shape:'fx_amberseal',mat:'amber',gem:'earth',glyph:'土'},def:1,resist:{earth:1},thorns:1,bagSlots:1,desc:'단단한 인장. 대지 저항 Ⅰ.'},
  {type:'relic',name:'푸른 잎 팔찌',rarity:'relic',minFloor:6,art:{grade:'fine',shape:'fx_leafbracelet',mat:'jade',gem:'grass',glyph:'木'},resist:{grass:2,fire:-1},regenEvery:8,desc:'살아 있는 가지를 엮은 팔찌. 초목 저항 Ⅱ, 대신 마른 가지라 화염에 취약하다.'},
  {type:'relic',name:'백은 성광 염주',rarity:'relic',minFloor:9,art:{grade:'fine',shape:'fx_holybeads',mat:'silver',gem:'holy',glyph:'聖'},resist:{holy:1},killHeal:1,desc:'성광이 스민 은 염주. 성광 저항 Ⅰ.'},
  {type:'relic',name:'사계 오행환',rarity:'sealed',minFloor:16,art:{grade:'grand',shape:'fx_fiveRing',mat:'gold',gem:'holy',glyph:'聖'},focus:1,resist:{fire:1,water:1,ice:1,shock:1,earth:1,grass:1},bagSlots:3,desc:'여섯 원소를 한 고리에 가둔 반지. 모든 원소 저항 Ⅰ.'},
  {type:'relic',name:'불사조 깃 비녀',rarity:'sealed',minFloor:12,art:{grade:'grand',shape:'fx_phoenixfeather',mat:'ruby',gem:'fire',glyph:'火'},resist:{fire:2,water:-1},regenEvery:6,desc:'재 속에서 다시 일어나는 깃. 물에 약하다.'},
  {type:'relic',name:'서리 여왕의 가락지',rarity:'sealed',minFloor:12,art:{grade:'grand',shape:'fx_icequeenring',mat:'silver',gem:'ice',glyph:'氷'},def:2,resist:{ice:2,shock:-1},desc:'번개가 닿으면 금이 간다.'},
  {type:'relic',name:'뇌공의 인장',rarity:'sealed',minFloor:13,art:{grade:'grand',shape:'fx_thunderseal',mat:'gold',gem:'shock',glyph:'雷'},atk:2,eva:-1,resist:{shock:2},strike:{element:'shock',dmg:3},desc:'휘두를 때 불꽃이 튄다. 전격 저항 Ⅱ.'},
  {type:'relic',name:'역린 비늘 패',rarity:'sealed',minFloor:14,art:{grade:'grand',shape:'fx_dragonscale',mat:'jade',gem:'water',glyph:'水'},atk:2,resist:{water:1,fire:-1},killFocus:1,desc:'건드리면 화를 입는 비늘.'},
  {type:'relic',name:'천면 거울 보주',rarity:'sealed',tier:5,minFloor:1,vaultOnly:true,premium:true,art:{grade:'grand',shape:'fx_mirrororb',mat:'silver',gem:'sapphire',cord:'indigo',glyph:'氷',premium:true},eva:3,will:2,resist:{shock:1,ice:1,holy:1},quirk:'frostWard',desc:'천 개의 거울이 모여 하나의 구슬이 되었다.'},
  {type:'relic',name:'공허 비취 보주',rarity:'sealed',tier:5,minFloor:1,vaultOnly:true,premium:true,art:{grade:'grand',shape:'fx_voidorb',mat:'jade',gem:'emerald',cord:'forest',glyph:'土',premium:true},atk:3,resist:{fire:1,earth:1,shock:1},killHeal:2,quirk:'chainBurst',bagSlots:3,desc:'공허 위에 떠 있던 잎사귀의 결을 품은 구슬.'}
];
const TRINKETS=[
  {type:'trinket',name:'방 번호패',rarity:'common',vision:1,desc:'길을 기억하기 쉬워진다. VIS +1'},
  {type:'trinket',name:'비단 매듭',rarity:'rare',eva:2,desc:'EVA +2'},
  {type:'trinket',name:'금박 부적',rarity:'relic',will:2,desc:'WILL +2. 적의 상태이상에 더 잘 저항합니다.'},
  {type:'trinket',name:'붉은 매듭 노리개',rarity:'common',minFloor:2,art:{grade:'simple',shape:'fx_redknot',mat:'ruby',gem:'fire',glyph:'火'},resist:{fire:1},desc:'액을 막는 붉은 매듭. 화염 저항 Ⅰ.'},
  {type:'trinket',name:'푸른 방울',rarity:'rare',minFloor:3,art:{grade:'simple',shape:'fx_bluebell',mat:'azure',gem:'water',glyph:'水'},resist:{water:1},statusGuard:.15,desc:'울릴 때마다 탁기가 가신다. 수류 저항 Ⅰ.'},
  {type:'trinket',name:'서리 호리병',rarity:'rare',minFloor:5,art:{grade:'fine',shape:'fx_frostgourd',mat:'silver',gem:'ice',glyph:'氷'},resist:{ice:1},desc:'마개 틈으로 찬 김이 샌다. 빙결 저항 Ⅰ.'},
  {type:'trinket',name:'번개 살부채',rarity:'rare',minFloor:6,art:{grade:'fine',shape:'fx_thunderfan',mat:'gold',gem:'shock',glyph:'雷'},resist:{shock:1},moveMul:.97,desc:'펼치면 머리카락이 곤두선다. 전격 저항 Ⅰ.'},
  {type:'trinket',name:'흙 인형 노리개',rarity:'common',minFloor:4,art:{grade:'simple',shape:'fx_clay',mat:'amber',gem:'earth',glyph:'土'},def:1,resist:{earth:1},desc:'투박한 흙 인형. 대지 저항 Ⅰ.'},
  {type:'trinket',name:'약초 엽전 꿰미',rarity:'rare',minFloor:3,art:{grade:'simple',shape:'fx_herbcoins',mat:'jade',gem:'grass',glyph:'木'},resist:{grass:1},killFocus:1,desc:'약초 냄새가 밴 엽전. 초목 저항 Ⅰ.'},
  {type:'trinket',name:'은 성광 비녀',rarity:'rare',minFloor:7,art:{grade:'fine',shape:'fx_holypin',mat:'silver',gem:'holy',glyph:'聖'},will:1,resist:{holy:1},desc:'가는 은빛 비녀. 성광 저항 Ⅰ.'},
  {type:'trinket',name:'도깨비 방울',rarity:'relic',minFloor:8,art:{grade:'fine',shape:'fx_oni',mat:'ebony',gem:'',glyph:''},critAdd:.05,moveMul:.96,desc:'소리 없이 흔들리는 방울.'},
  {type:'trinket',name:'행운 엽전 꿰미',rarity:'rare',minFloor:2,art:{grade:'simple',shape:'fx_luckycoin',mat:'gold',gem:'',glyph:''},vision:1,eva:1,bagSlots:1,desc:'세어 볼수록 하나가 더 있다.'},
  {type:'trinket',name:'호신 호리병',rarity:'relic',minFloor:9,art:{grade:'fine',shape:'fx_charmgourd',mat:'amber',gem:'',glyph:''},statusGuard:.25,def:1,bagSlots:2,desc:'독과 저주를 한 모금에 삼킨다.'},
  {type:'trinket',name:'가시 노리개',rarity:'rare',minFloor:5,art:{grade:'simple',shape:'fx_thornball',mat:'ebony',gem:'',glyph:''},def:1,thorns:2,desc:'만지면 손이 찔린다.'},
  {type:'trinket',name:'피빛 방울',rarity:'relic',minFloor:10,art:{grade:'fine',shape:'fx_bloodbell',mat:'ruby',gem:'',glyph:''},killHeal:2,lowHpAtk:2,desc:'피 냄새를 맡으면 운다.'},
  {type:'trinket',name:'수정 얼음 부채',rarity:'relic',minFloor:11,art:{grade:'grand',shape:'fx_crystalfan',mat:'azure',gem:'ice',glyph:'氷'},resist:{ice:1,water:1},atkCostMul:.9,desc:'서늘한 바람이 인다.'},
  {type:'trinket',name:'화약 호리병',rarity:'relic',minFloor:11,art:{grade:'fine',shape:'fx_powdergourd',mat:'bronze',gem:'fire',glyph:'火'},resist:{fire:1,earth:1},strike:{element:'fire',dmg:2},desc:'마개를 열면 불티가 튄다.'},
  {type:'trinket',name:'백면 연화 노리개',rarity:'sealed',tier:5,minFloor:1,vaultOnly:true,premium:true,art:{grade:'grand',shape:'fx_whitelotus',mat:'pearl',gem:'pearl',cord:'ivory',glyph:'聖',premium:true},will:2,def:1,resist:{water:1,grass:1,holy:1},regenEvery:6,quirk:'luckyMend',desc:'꽃잎이 닫힐 때마다 상처가 아문다.'},
  {type:'trinket',name:'옥루 연화 비녀',rarity:'sealed',tier:5,minFloor:1,vaultOnly:true,premium:true,art:{grade:'grand',shape:'fx_dewpin',mat:'azure',gem:'topaz',cord:'saffron',glyph:'',premium:true},vision:2,focus:2,critAdd:.06,statusGuard:.25,quirk:'lastStand',desc:'가장 높은 누각의 이슬을 머금은 비녀.'}
];
const ICE_ESSENCE_THROW=Object.freeze({radius:2,damage:1,stun:2});
const CONSUMABLES=[
  // PDF 기본 음식 8종
  {name:'주먹밥',type:'food',foodKind:'riceball',rarity:'common',hunger:22,eatCost57:.5,stackMax:4,minFloor:1,desc:'찬밥을 뭉쳐 소금으로 간을 한 간단한 요기 거리입니다. 전투 중에도 빠르게 먹을 수 있습니다.'},
  {name:'말린 육포',type:'food',foodKind:'jerky',rarity:'common',hunger:34,eatCost57:1,stackMax:6,minFloor:1,desc:'질긴 고기를 얇게 썰어 말렸습니다. 부피가 작아 여러 개를 겹쳐 들 수 있습니다.'},
  {name:'신선한 생선 살',type:'food',foodKind:'raw_fish',rarity:'common',hunger:20,eatCost57:.75,raw:true,naturalOnly57:true,stackMax:3,minFloor:6,desc:'수묵원의 식인 물고기에게서 얻은 싱싱한 살점입니다. 날로 먹으면 낮은 확률로 배탈이 납니다.'},
  {name:'엽전 엿',type:'food',foodKind:'coin_candy',rarity:'rare',hunger:7,eatCost57:.5,focusPercent57:.60,stackMax:99,minFloor:1,desc:'달콤한 조청을 굳혀 만든 간식입니다. 허기는 거의 채우지 못하지만 최대 기력의 60%를 빠르게 회복합니다. 상점 교환과 조리에도 쓰입니다.'},
  {name:'신선로',type:'food',foodKind:'royal_hotpot',rarity:'relic',hungerFull57:true,eatCost57:1,regenTurns:12,stackMax:1,minFloor:16,desc:'각종 귀한 재료를 넣고 끓인 화려한 요리입니다. 허기를 완전히 채우고 12턴 동안 체력이 재생됩니다.'},
  {name:'식어버린 국밥',type:'food',foodKind:'cold_soup',rarity:'common',hunger:55,eatCost57:2,slowEat:true,stackMax:2,minFloor:1,desc:'기름이 둥둥 뜬 차가운 국밥이다. 허기를 많이 채워주지만 먹는 데 2턴이 걸린다.'},
  {name:'독버섯 꼬치',type:'food',foodKind:'poison_skewer',rarity:'rare',hunger:28,eatCost57:1,poisonSelf:true,throwableFood57:true,throwRange57:4,throwFeeding57:true,throwStatus57:{key:'poison',turns:5},throwWeakenTurns57:3,stackMax:2,minFloor:6,desc:'색깔이 화려한 버섯을 구워 만들었습니다. 먹으면 중독되지만 요괴에게 던져 독을 먹일 수 있습니다.'},
  {name:'신선도',type:'food',foodKind:'peach',rarity:'relic',hunger:42,eatCost57:.75,cleanse:true,stackMax:2,minFloor:21,desc:'만루의 심장에서 자란 영험한 복숭아입니다. 허기를 채우고 모든 해로운 상태를 정화합니다.'},

  // 현장 조리 및 PDF 비방 레시피 결과물
  {name:'구운 생선 살',type:'food',foodKind:'grilled_fish',rarity:'rare',hunger:30,eatCost57:.75,craftedOnly57:true,stackMax:3,desc:'불에 알맞게 익혀 잡내를 없앴습니다. 날생선보다 허기 회복량이 1.5배 높고 배탈 위험이 없습니다.'},
  {name:'전력 주먹밥',type:'food',foodKind:'power_riceball',rarity:'rare',hunger:42,eatCost57:.75,craftedOnly57:true,foodHasteTurns57:6,stackMax:3,desc:'엿을 섞어 뭉친 주먹밥이다. 6턴 동안 공격에 드는 시간이 10% 줄어든다.'},
  {name:'매콤한 육포',type:'food',foodKind:'spicy_jerky',rarity:'rare',hunger:40,eatCost57:1,craftedOnly57:true,warmTurns57:12,fireCoatTurns57:12,stackMax:3,desc:'화염 기름에 살짝 구운 육포입니다. 12턴 동안 추위에 면역이며 공격 시 낮은 확률로 불을 붙입니다.'},
  {name:'숯불고기',type:'food',foodKind:'charcoal_meat',rarity:'rare',hunger:40,eatCost57:1,craftedOnly57:true,fireResistTurns57:12,stackMax:3,ability:'허기 +40 · 화염 저항 Ⅱ 12턴',desc:'검게 탄 숯과 말린 육포를 함께 구운 고기. 허기를 40 채우고 12턴 동안 화염 저항 Ⅱ를 얻는다.'},
  {name:'맹독 물약',type:'food',foodKind:'venom_flask',rarity:'rare',hunger:0,eatCost57:1,craftedOnly57:true,throwableFood57:true,throwRange57:4,throwPuddle57:{ttl:10},throwColor57:'#7fae5a',bottle105:{color:'#7fae5a',glass:'#c4dfa0'},stackMax:3,ability:'4칸 투척 · 3×3 독웅덩이 10턴',desc:'떫은 산열매의 독기를 소회복 비약에 녹인 병. 던진 자리 3×3에 10턴 동안 독웅덩이가 고여 밟은 자를 중독시키고, 그 위의 화살은 독화살이 된다.'},
  {name:'중병탄',type:'food',foodKind:'illness_bomb',rarity:'rare',hunger:0,eatCost57:1,craftedOnly57:true,throwableFood57:true,throwRange57:4,throwDamage57:3,throwStatus57:{key:'illness',turns:27},throwColor57:'#b96bc9',stackMax:3,ability:'4칸 투척 · 피해 3 · 중병 27턴',desc:'해초와 검게 탄 숯, 흑산채의 떫은 산열매를 뭉친 투척 음식. 적에게 던져 작은 피해 3과 중병 27턴을 준다. 중병은 유예가 끝나면 44 피해를 주며 재감염마다 남은 유예가 6턴 줄어든다.'},
  {name:'한방 생선찜',type:'food',foodKind:'medicinal_fish',rarity:'relic',hunger:46,eatCost57:1,craftedOnly57:true,poisonResistTurns57:12,stackMax:2,desc:'독버섯의 독기를 약재로 중화해 쪄낸 생선입니다. 중독을 해제하고 12턴 동안 새 중독을 막습니다.'},
  {name:'원력 숭늉',type:'food',foodKind:'talisman_sungnyung',rarity:'rare',hunger:18,eatCost57:.75,craftedOnly57:true,focusPercent57:.30,stackMax:3,desc:'식은 국밥에 깨끗한 물을 부어 끓였습니다. 허기를 조금 채우고 최대 기력의 30%를 회복합니다.'},
  {name:'보신 전골',type:'food',foodKind:'vital_hotpot',rarity:'relic',hungerFull57:true,eatCost57:1.25,craftedOnly57:true,vitalityTurns57:100,stackMax:2,desc:'육지와 바다의 재료를 푹 고았습니다. 허기를 완전히 채우고 100턴 동안 최대 HP가 10 증가합니다.'},
  {name:'얼음 복숭아',type:'food',foodKind:'ice_peach',rarity:'sealed',hunger:42,eatCost57:.75,craftedOnly57:true,freeStaminaTurns57:6,stackMax:2,desc:'차가운 기운이 속까지 밴 복숭아다. 6턴 동안 이동과 공격에 드는 시간이 절반으로 줄어든다.'},
  {name:'창해말이',type:'food',foodKind:'palace_roll',rarity:'rare',hunger:20,eatCost57:.5,regenTurns:4,craftedOnly57:true,recipeResult57:true,cookingOnly57:true,branchExclusive105:true,stackMax:99,ability:'허기 +20 · 재생 4턴',desc:'약초실의 해초에 밥과 구운 생선, 매콤한 육포를 말아 한입 크기로 썬 용궁 요리. 솥·화로에서 한 번에 10개 만든다. 하나마다 허기 20을 채우고 4턴 동안 체력이 재생된다. 먹는 데 0.5턴이 든다. 최대 99개까지 겹쳐 담는다.'},
  {name:'검게 탄 숯',type:'food',foodKind:'charcoal',rarity:'common',hunger:0,eatCost57:.75,craftedOnly57:true,charcoalDamage57:5,stackMax:4,desc:'목재·식물이 타거나 조리에 실패해 남은 숯. 주변 불길로는 점화되지 않는다. 직접 불속성이 닿으면 2턴간 불씨를 옮기다 소모된다. 물로 끄거나 주워 보관할 수 있다. 먹으면 몸만 상한다.'},

  // PDF 레시피에서 요구하지만 획득법이 비어 있어 지형 맥락에 맞춰 배치한 재료
  {name:'깨끗한 물',type:'ingredient',foodKind:'clean_water',rarity:'common',ingredientOnly57:true,stackMax:4,throwable:true,throwRange:4,throwElement105:'water',color:'#75bad9',useCost:1,ability:'4칸 투척 · 3×3 물기운 · 조리 재료',desc:'숭늉과 전골을 끓이는 맑은 물입니다. 4칸 안에 던지면 주변 3×3의 불길과 불씨를 끄고 기름을 씻어냅니다. 종이다리는 젖어 무너집니다. 직접 피해는 없습니다.'},
  {name:'해초',type:'ingredient',foodKind:'seaweed',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:99,ability:'용궁 약초실 전용 조리 재료',desc:'용궁의 해초 약초 조제실에서만 채취하는 깨끗한 해초. 솥에서 소회복 비약과 섞으면 중회복 비약이 된다. 솥·화로에서 주먹밥, 구운 생선 살, 매콤한 육포와 함께 창해말이 10개를 만든다.'},
  {name:'모기 날개',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'blood',remainOf105:'모기',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'피와 가시 향이 밴 얇은 날개. 말라도 비릿하다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'사마귀 낫조각',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'blood',remainOf105:'큰사마귀',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'큰사마귀의 낫에서 떨어진 날카로운 조각. 핏기가 가시지 않았다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'포자 줄기',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'fungus',remainOf105:'포자초',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'포자를 뿜던 풀의 마른 줄기. 만지면 가루가 묻어난다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'푸른 비늘',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'fungus',remainOf105:'푸른가시뱀',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'푸른가시뱀에게서 떨어진 비늘. 곰팡이처럼 청록빛이 돈다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'나방 가루',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'web',remainOf105:'가루나방',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'가루나방의 날개에서 떨어진 고운 가루. 거미줄 같은 결이 보인다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'고치 실뭉치',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'web',remainOf105:'알벌레',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'알벌레가 두른 질긴 실 뭉치. 끈적하게 엉겨 있다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'쐐기 허물',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'thorn',remainOf105:'쐐기벌레',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'쐐기벌레가 벗어 둔 가시 돋은 허물. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'덤불 마디',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'thorn',remainOf105:'벌레덤불',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'벌레덤불의 마른 마디. 가시가 아직 날카롭다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'썩은 껍질',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'rot',remainOf105:'병갑충',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'병든 갑충의 물렁하게 썩은 껍질. 냄새가 지독하다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'개미 턱',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'rot',remainOf105:'개미',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'개미의 단단한 턱. 산(酸)에 삭은 흔적이 있다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'말벌 침',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'honey',remainOf105:'말벌',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'말벌의 침. 끝에 호박빛 꿀 같은 독이 맺혀 있다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'허물 조각',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'shell',remainOf105:'매미 허물',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'매미 허물에서 떨어진 속이 빈 껍질 조각. 얇고 투명하다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'철갑 껍데기',type:'ingredient',foodKind:'thorn_remain',thornRemain105:'shell',remainOf105:'철갑충',rarity:'rare',ingredientOnly57:true,naturalOnly57:true,branchExclusive105:true,stackMax:12,ability:'가시숲 솥에서 진액을 우려내는 재료',desc:'철갑충의 단단한 껍데기 파편. 두드리면 쇳소리가 난다. 가시숲의 솥에 여럿 넣어 끓이면 진액이 우러난다.'},
  {name:'빙결액',type:'ingredient',foodKind:'ice_essence',rarity:'rare',ingredientOnly57:true,minFloor:6,stackMax:3,throwable:true,throwRange:4,throwElement105:'ice',color:'#b0e8ef',useCost:1,ability:'4칸 투척 · 5×5 냉기 피해 1 · 기절 2턴 · 물 동결 5턴',desc:'4칸 안에 던지면 주변 5×5에 냉기가 퍼집니다. 범위 안의 투척자와 아군도 냉기 피해 1과 기절 2턴을 받습니다. 물은 5턴 동안 얼고 몸에 붙은 불은 꺼집니다. 얼음 복숭아의 조리 재료입니다.'}
];
const STATUS_META57={
 illness:{harmful:true,glyph57:["0110110","1111111","1110111","1101011","0110110","0011100","0001000"],color57:'#b96bc9',monsterField57:'illness105',monsterDamage57:44,cleanseable:true,lethal:true,label:'중병',screen:{color:'#95265f',accent:'#ee63d6',highlight:'#ffae75',priority:90,strength:.39,motif:'veins'}},
 poison:{harmful:true,glyph57:["0111110","1111111","1101011","1101011","0111110","0010100","0111110"],color57:'#80b75b',monsterField57:'poisoned57',legacyMonsterFields57:['poisoned55','poison74'],cleanseable:true,label:'중독',screen:{color:'#426b37',accent:'#a2dc69',highlight:'#dce88b',priority:40,strength:.23,motif:'mist'}},bleed:{harmful:true,glyph57:["0001000","0011100","0011100","0111110","1111111","1111011","0111110"],color57:'#bf4354',monsterField57:'bleeding55',cleanseable:true,label:'출혈',screen:{color:'#7a162b',accent:'#ed5863',highlight:'#ff9680',priority:60,strength:.29,motif:'drips'}},blind:{harmful:true,glyph57:["1000000","0111110","1010101","1001001","1010101","0111110","0000001"],color57:'#aaa0c5',monsterField57:'blinded55',legacyMonsterField57:'blinded74',visionScale57:.30,visionFloor57:1,missPenalty57:.24,cleanseable:true,label:'실명',screen:{color:'#0c091e',accent:'#615ba4',highlight:'#b4b5ef',priority:80,strength:.58,motif:'eclipse'}},weaken:{harmful:true,glyph57:["0011100","0011100","0011100","1111111","0111110","0011100","0001000"],color57:'#a58a69',monsterField57:'weakened',cleanseable:true,label:'쇠약',screen:{color:'#675546',accent:'#b29b81',highlight:'#ddd0ad',priority:20,strength:.18,motif:'dust'}},stun:{harmful:true,glyph57:["0001001","0001000","0011100","1111111","0011100","0001000","1001000"],color57:'#f0ca78',monsterField57:'stunned',cleanseable:true,control:true,label:'기절',screen:{color:'#8d492b',accent:'#ffc15e',highlight:'#fff0a9',priority:100,strength:.40,motif:'rays'}},upset:{harmful:true,glyph57:["0011000","0011000","0011110","0110011","1100011","1000110","0111100"],color57:'#d4a065',monsterField57:'upset',cleanseable:true,label:'배탈',screen:{color:'#7f4b23',accent:'#dc9d52',highlight:'#ffd786',priority:25,strength:.21,motif:'ripples'}},drunk:{harmful:true,glyph57:["0011100","0001000","0011100","0100010","0111110","1111111","0111110"],color57:'#b487d6',monsterField57:'drunk',cleanseable:true,label:'취함',screen:{color:'#603a85',accent:'#d592e9',highlight:'#7fcdd2',priority:30,strength:.25,motif:'rings'}},skillSeal:{harmful:true,glyph57:["0111110","1100011","1010101","1001001","1010101","1100011","0111110"],color57:'#86bad1',monsterField57:'skillSeal105',cleanseable:true,control:true,label:'기봉인',screen:{color:'#254777',accent:'#65d5e1',highlight:'#ccb5ff',priority:70,strength:.37,motif:'seal'}},
 haste:{buff:true},evade:{buff:true},ward:{buff:true},stealth:{buff:true},regen:{buff:true},swift:{buff:true},fortify:{buff:true},willBoost:{buff:true}
};
