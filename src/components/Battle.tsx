"use client";
import { useMemo, useRef, useState } from "react";
import { Swords, Shuffle, Heart, Sparkles, FlaskConical, Trophy, RotateCcw, Users, Star, Coins, Zap, Shield, Wind, ChevronRight, Volume2 } from "lucide-react";
import { CATALOG, BEATS, typeInfo, type CardT, type UserT, type BattleT } from "@/lib/catalog";
import { CreatureArt, Pokeball, TypePill, TypeIcon, movePower, TradingCard } from "./Creature";
import { sfx } from "@/lib/sound";

const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const rand=(a:number,b:number)=>a+Math.random()*(b-a);
type Float={id:number;side:"me"|"opp";text:string;color:string};
type Burst={id:number;side:"me"|"opp";type:string;pieces:{tx:number;ty:number;size:number;delay:number}[]};

function makeOpponent(exclude:string,difficulty:string):CardT{
  const factor=difficulty==="Easy"?.78:difficulty==="Hard"?1.22:1;
  const pool=CATALOG.filter(c=>c.name!==exclude && (difficulty==="Easy"?c.level<=26:difficulty==="Hard"?c.level>=16:true));
  const t=pool[Math.floor(Math.random()*pool.length)];
  return {id:-Math.floor(Math.random()*99999),userId:0,name:t.name,dexId:t.dexId,type:t.type,rarity:t.rarity,
    hp:Math.round(t.hp*factor),attack:Math.round(t.attack*factor),defense:Math.round(t.defense*factor),speed:t.speed,
    level:Math.max(3,Math.round(t.level*factor)),moveOne:t.moveOne,moveTwo:t.moveTwo,description:t.description,personality:t.personality,
    isCustom:false,favorite:false,bodyShape:"round",bodyColor:"#FFCB05",accentColor:"#EE1515",eyes:"sparkle",accessory:"none",secondaryType:"None",ability:"",pattern:"none",habitat:"Sunny Meadow",cardFinish:"classic",cryStyle:"classic",evolvesFrom:"",evolvesTo:"",createdAt:""};
}

export const typesOf=(c:CardT)=>[c.type,...(c.secondaryType&&c.secondaryType!=="None"&&c.secondaryType!==c.type?[c.secondaryType]:[])];
const cryOf=(c:CardT)=>sfx.cry(c.dexId ?? c.name.length*17+c.hp+c.level*3,c.isCustom?c.cryStyle:"classic");
function effectiveness(attacker:CardT,defender:CardT){
  // A dual-type Create Lab Pokemon can attack with either side of its personality.
  for(const type of typesOf(attacker)) for(const target of typesOf(defender))
    if((BEATS[type]||[]).includes(target)) return {eff:1.6,effType:type,targetType:target};
  if(typesOf(defender).some(type=>(BEATS[type]||[]).includes(attacker.type))) return {eff:.68,effType:attacker.type,targetType:defender.type};
  return {eff:1,effType:attacker.type,targetType:defender.type};
}

function HpBar({card,hp,label}:{card:CardT;hp:number;label:string}){
  const pct=Math.max(0,Math.min(100,hp/card.hp*100));
  const color=pct>50?"#3FB950":pct>22?"#F8D030":"#EE1515";
  return <div className="w-[240px] max-w-[42vw] rounded-2xl bg-[#FFFBEA] p-2.5 shadow-[0_5px_0_rgba(30,41,59,.25)] ring-2 ring-slate-800/80">
    <div className="flex items-center justify-between gap-2">
      <b className="font-display truncate text-[17px] leading-none">{card.name}</b>
      <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-black text-white">Lv. {card.level}</span>
    </div>
    <div className="mt-1.5 flex items-center gap-1.5">
      <span className="font-display text-[11px] font-extrabold italic text-amber-600">HP</span>
      <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-700 p-[2px]"><div className={`h-full rounded-full transition-all duration-700 ease-out ${pct<=22&&pct>0?"hp-low":""}`} style={{width:`${pct}%`,background:color}}/></div>
    </div>
    <div className="mt-0.5 flex justify-between text-[11px] font-black text-slate-500"><span className="truncate">{label} · {typesOf(card).join(" / ")}</span><span className="text-slate-800">{Math.max(0,hp)} / {card.hp}</span></div>
  </div>;
}

export default function Battle({cards,user,onFinish,onGoCards,preferredId}:{cards:CardT[];user:UserT;onFinish:(d:{battle:BattleT;user:UserT;card:CardT|null})=>void;onGoCards:()=>void;preferredId?:number|null}){
  const [myId,setMyId]=useState<number|null>(preferredId ?? cards.find(c=>c.favorite)?.id ?? cards[0]?.id ?? null);
  const [difficulty,setDifficulty]=useState("Medium");
  const [choices,setChoices]=useState<CardT[]>(()=>{const a:CardT[]=[];while(a.length<3){const o=makeOpponent("","Medium");if(!a.find(x=>x.name===o.name))a.push(o)}return a});
  const [oppIdx,setOppIdx]=useState(0);
  const [phase,setPhase]=useState<"setup"|"throw"|"fight"|"done">("setup");
  const [me,setMe]=useState<CardT|null>(null); const [opp,setOpp]=useState<CardT|null>(null);
  const [myHp,setMyHp]=useState(0); const [oppHp,setOppHp]=useState(0);
  const [animMe,setAnimMe]=useState("anim-idle"); const [animOpp,setAnimOpp]=useState("anim-idle");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const [floats,setFloats]=useState<Float[]>([]); const [bursts,setBursts]=useState<Burst[]>([]);
  const [potions,setPotions]=useState(2); const [cheered,setCheered]=useState(false);
  const [turns,setTurns]=useState(0); const [result,setResult]=useState<"win"|"loss"|null>(null);
  const [rewards,setRewards]=useState<{xp:number;coins:number}|null>(null);
  const saved=useRef(false); const oppPotions=useRef(1);
  const selected=cards.find(c=>c.id===myId)||cards[0];
  const confetti=useMemo(()=>Array.from({length:70},(_,i)=>({left:(i*37)%100,delay:(i%14)*.14,dur:2.6+(i%5)*.35,color:["#EE1515","#FFCB05","#2A75BB","#78C850","#F85888"][i%5],size:7+(i%4)*3,round:i%3===0})),[]);

  function shuffle(diff=difficulty){
    sfx.flip(); const a:CardT[]=[];
    while(a.length<3){const o=makeOpponent(selected?.name||"",diff); if(!a.find(x=>x.name===o.name))a.push(o)}
    setChoices(a); setOppIdx(0);
  }
  async function start(rematch=false){
    if(!selected) return;
    const o=rematch?makeOpponent(selected.name,difficulty):choices[oppIdx];
    setMe(selected); setOpp(o); setMyHp(selected.hp); setOppHp(o.hp);
    setPotions(2); setCheered(false); setTurns(0); setResult(null); setRewards(null);
    setAnimMe("anim-idle"); setAnimOpp("anim-idle"); setFloats([]); setBursts([]);
    saved.current=false; oppPotions.current=1;
    setPhase("throw"); setBusy(true); setMessage(`A wild ${o.name} appeared!`);
    sfx.throwBall(); await sleep(1250);
    setPhase("fight"); sfx.cry(o.dexId);
    setMessage(`Go, ${selected.name}! Pick a move below.`);
    await sleep(350); cryOf(selected); setBusy(false);
  }
  function addFloat(side:"me"|"opp",text:string,color="#EE1515"){
    const id=Date.now()+Math.random(); setFloats(f=>[...f,{id,side,text,color}]);
    setTimeout(()=>setFloats(f=>f.filter(x=>x.id!==id)),1300);
  }
  function addBurst(side:"me"|"opp",type:string){
    const id=Date.now()+Math.random();
    setBursts(b=>[...b,{id,side,type,pieces:Array.from({length:16},()=>({tx:rand(-110,110),ty:rand(-110,70),size:rand(7,17),delay:rand(0,.1)}))}]);
    setTimeout(()=>setBursts(b=>b.filter(x=>x.id!==id)),800);
  }
  function strike(attacker:CardT,defender:CardT,strong:boolean,boost=false){
    const {eff,effType,targetType}=effectiveness(attacker,defender);
    const crit=Math.random()<.13;
    const miss=strong&&Math.random()<.13;
    const dmg=miss?0:Math.max(4,Math.round(movePower(attacker.attack,strong)*eff*(crit?1.5:1)*(boost?1.45:1)*rand(.86,1.14)*(1-defender.defense/380)));
    return {dmg,eff,effType,targetType,crit,miss};
  }
  async function finish(won:boolean,turnCount:number){
    if(!me||!opp||saved.current) return; saved.current=true;
    setResult(won?"win":"loss"); setPhase("done"); setBusy(false);
    const xp=won?(difficulty==="Hard"?95:difficulty==="Easy"?45:65)+Math.max(0,18-turnCount*2):20;
    const coins=won?(difficulty==="Hard"?80:difficulty==="Easy"?35:50):10;
    setRewards({xp,coins});
    if(won){ sfx.win(); setTimeout(()=>sfx.coin(),900); } else sfx.lose();
    setMessage(won?`${opp.name} fainted. ${me.name} wins!`:`${me.name} is all tuckered out. Good try!`);
    try{
      const r=await fetch("/api/battles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({myCardName:me.name,myDexId:me.dexId,myType:me.type,opponentName:opp.name,opponentDexId:opp.dexId,opponentType:opp.type,result:won?"win":"loss",xpEarned:xp,coinsEarned:coins,turns:turnCount,cardId:me.id})});
      const d=await r.json(); if(d.battle) onFinish(d);
    }catch{ /* rewards shown anyway */ }
  }
  async function opponentTurn(currentMyHp:number,currentOppHp:number,turnCount:number){
    if(!me||!opp) return;
    await sleep(650);
    // opponent heals once when things look bad — teaches kids that healing is smart
    if(currentOppHp<opp.hp*.28 && oppPotions.current>0 && Math.random()<.75){
      oppPotions.current--; setMessage(`${opp.name} used a Potion!`);
      sfx.heal(); setAnimOpp("anim-heal"); const healed=Math.min(opp.hp,currentOppHp+42);
      setOppHp(healed); addFloat("opp","+42","#16A34A"); await sleep(950); setAnimOpp("anim-idle");
      setMessage(`What will ${me.name} do?`); setBusy(false); return;
    }
    const strong=Math.random()<.45;
    const move=strong?opp.moveTwo:opp.moveOne;
    setMessage(`${opp.name} used ${move}!`);
    setAnimOpp("anim-lunge-l"); sfx.attack(opp.type);
    await sleep(380);
    const {dmg,eff,effType,targetType,crit,miss}=strike(opp,me,strong);
    if(miss){ addFloat("me","MISS!","#64748B"); setMessage(`But ${me.name} dodged it! Phew.`); }
    else{
      setAnimMe("anim-hit"); addBurst("me",opp.type); addFloat("me",`-${dmg}`,"#EE1515");
      if(eff>1) sfx.superEffective();
      const next=currentMyHp-dmg; setMyHp(Math.max(0,next));
      if(crit) setMessage("A critical hit! That one really landed.");
      else if(eff>1) setMessage(`It's super effective! ${effType} beats ${targetType}.`);
      else if(eff<1) setMessage(`Not very effective… ${me.name} shrugged it off.`);
      await sleep(700); setAnimOpp("anim-idle");
      if(next<=0){ setAnimMe("anim-faint"); sfx.faint(); await sleep(950); await finish(false,turnCount); return; }
    }
    await sleep(620); setAnimMe("anim-idle"); setAnimOpp("anim-idle");
    setMessage(`What will ${me.name} do?`); setBusy(false);
  }
  async function useMove(strong:boolean){
    if(busy||!me||!opp||phase!=="fight") return;
    setBusy(true); const turnCount=turns+1; setTurns(turnCount);
    const move=strong?me.moveTwo:me.moveOne;
    setMessage(`${me.name} used ${move}!${cheered?" (Cheer power!)":""}`);
    setAnimMe("anim-lunge-r"); sfx.attack(me.type);
    await sleep(380);
    const {dmg,eff,effType,targetType,crit,miss}=strike(me,opp,strong,cheered); setCheered(false);
    if(miss){ addFloat("opp","MISS!","#64748B"); setMessage(`Oh no — ${opp.name} dodged it!`); await sleep(650); setAnimMe("anim-idle"); }
    else{
      setAnimOpp("anim-hit"); addBurst("opp",effType); addFloat("opp",`-${dmg}`,eff>1?"#D97706":"#EE1515");
      if(eff>1) sfx.superEffective();
      const next=oppHp-dmg; setOppHp(Math.max(0,next));
      if(crit){ setMessage("A critical hit! Amazing!"); sfx.sparkle(); }
      else if(eff>1) setMessage(`It's super effective! ${effType} beats ${targetType}${typesOf(me).length>1&&effType!==me.type?" — that's the second type doing the work":""}.`);
      else if(eff<1) setMessage(`Not very effective… ${opp.type} is tough against ${me.type}.`);
      await sleep(740); setAnimMe("anim-idle");
      if(next<=0){ setAnimOpp("anim-faint"); sfx.faint(); await sleep(1000); await finish(true,turnCount); return; }
      setAnimOpp("anim-idle");
      await opponentTurn(myHp,next,turnCount); return;
    }
    await opponentTurn(myHp,oppHp,turnCount);
  }
  async function usePotion(){
    if(busy||!me||potions<=0||myHp>=me.hp) return;
    setBusy(true); const turnCount=turns+1; setTurns(turnCount); setPotions(p=>p-1);
    setMessage(`You sprayed a Potion on ${me.name}!`); sfx.heal(); setAnimMe("anim-heal");
    const healed=Math.min(me.hp,myHp+48); setMyHp(healed); addFloat("me",`+${healed-myHp}`,"#16A34A");
    await sleep(1000); setAnimMe("anim-idle"); await opponentTurn(healed,oppHp,turnCount);
  }
  async function useCheer(){
    if(busy||!me||cheered) return;
    setBusy(true); const turnCount=turns+1; setTurns(turnCount); setCheered(true);
    setMessage(`You cheered for ${me.name}! Its next move will be way stronger.`);
    sfx.cheer(); setAnimMe("anim-heal"); addFloat("me","POWER UP!","#D97706");
    await sleep(900); setAnimMe("anim-idle"); await opponentTurn(myHp,oppHp,turnCount);
  }

  if(!cards.length) return <div className="anim-rise rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200">
    <Pokeball size={64} className="anim-ball mx-auto"/><h2 className="font-display mt-4 text-2xl font-extrabold">You need a Pokémon first!</h2>
    <p className="mx-auto mt-1 max-w-sm font-semibold text-slate-500">Your card box is empty. Invent a Pokémon in the Create Lab, then come back and battle.</p>
    <button onClick={onGoCards} className="mt-5 rounded-full bg-[#EE1515] px-6 py-3 font-black text-white shadow-[0_4px_0_#991B1B] transition hover:brightness-110 active:translate-y-1 active:shadow-none">Go to the Create Lab</button>
  </div>;

  /* ---------- SETUP ---------- */
  if(phase==="setup") return (
    <div className="anim-rise space-y-5">
      <section className="overflow-hidden rounded-[28px] bg-[#1E3A5F] text-white shadow-lg">
        <div className="dots-light relative flex flex-wrap items-center gap-5 px-6 py-6 sm:px-8">
          <div className="min-w-[240px] flex-1">
            <p className="text-xs font-black uppercase tracking-[.2em] text-[#FFCB05]">Battle Arena</p>
            <h2 className="font-display mt-1 text-3xl font-extrabold leading-none sm:text-4xl">Ready when you are, {user.name.split(" ")[0]}!</h2>
            <p className="mt-2 max-w-lg font-semibold text-blue-100">Pick a buddy, choose who to challenge, and watch the types. Water beats Fire, Fire beats Grass, and Grass beats Water.</p>
          </div>
          <div className="flex items-end gap-2">
            {selected && <CreatureArt card={selected} className="anim-bob h-28 w-28"/>}
            <span className="font-display mb-8 grid h-12 w-12 rotate-[-8deg] place-items-center rounded-full bg-[#EE1515] text-lg font-extrabold ring-4 ring-white/90">VS</span>
            <CreatureArt card={choices[oppIdx]} className="anim-bob h-28 w-28 -scale-x-100"/>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
          <div className="flex items-center gap-2.5"><span className="font-display grid h-8 w-8 place-items-center rounded-full bg-[#FFCB05] font-extrabold">1</span><h3 className="font-display text-xl font-extrabold">Choose your buddy</h3><span className="ml-auto hidden items-center gap-1 text-xs font-black text-slate-400 sm:flex"><Volume2 size={14}/> Tip: they make a sound when you pick them</span></div>
          <div className="mt-4 grid max-h-[430px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 2xl:grid-cols-4">
            {cards.map(c=>{const active=c.id===selected?.id; return (
              <button key={c.id} onClick={()=>{setMyId(c.id);cryOf(c)}} className={`group rounded-3xl p-3 text-left transition ${active?"bg-[#FFF3B0] ring-[3px] ring-slate-900 shadow-[0_5px_0_#1E293B]":"bg-slate-50 ring-1 ring-slate-200 hover:-translate-y-1 hover:bg-white hover:shadow-md"}`}>
                <div className="relative mx-auto h-24 w-24"><div className="absolute inset-x-2 bottom-0 h-3 rounded-[50%] bg-slate-900/10"/><CreatureArt card={c} className={`relative h-24 w-24 ${active?"anim-bob":"group-hover:anim-bob"}`}/></div>
                <p className="font-display mt-1 truncate text-center font-extrabold leading-tight">{c.name}</p>
                <p className="text-center text-[11px] font-black text-slate-400">Lv. {c.level} · HP {c.hp}</p>
                <div className="mt-1.5 flex flex-wrap justify-center gap-1">{typesOf(c).map(t=><TypePill key={t} type={t} small/>)}</div>
              </button>)})}
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
            <div className="flex items-center gap-2.5"><span className="font-display grid h-8 w-8 place-items-center rounded-full bg-[#FFCB05] font-extrabold">2</span><h3 className="font-display text-xl font-extrabold">Pick a challenger</h3>
              <button onClick={()=>shuffle()} className="ml-auto flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black hover:bg-slate-200"><Shuffle size={13}/> New ones</button></div>
            <div className="mt-3 flex rounded-full bg-slate-100 p-1">
              {[["Easy","Cozy"],["Medium","Just right"],["Hard","Gym Leader"]].map(([d,l])=>(
                <button key={d} onClick={()=>{setDifficulty(d);shuffle(d)}} className={`flex-1 rounded-full py-2 text-[13px] font-black transition ${difficulty===d?"bg-slate-900 text-white shadow":"text-slate-500 hover:text-slate-800"}`}>{l}</button>))}
            </div>
            <div className="mt-3 space-y-2.5">
              {choices.map((o,i)=>{const eff=!!selected&&effectiveness(selected,o).eff>1, weak=!!selected&&effectiveness(o,selected).eff>1; return (
                <button key={o.id} onClick={()=>{setOppIdx(i);sfx.cry(o.dexId)}} className={`flex w-full items-center gap-3 rounded-3xl p-2.5 text-left transition ${i===oppIdx?"bg-red-50 ring-[3px] ring-[#EE1515]":"bg-slate-50 ring-1 ring-slate-200 hover:bg-white"}`}>
                  <CreatureArt card={o} className="h-16 w-16 shrink-0"/>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><b className="font-display truncate text-lg leading-none">{o.name}</b><TypePill type={o.type} small/></span>
                    <span className="mt-1 block text-xs font-black text-slate-400">Lv. {o.level} · HP {o.hp} · {o.rarity}</span>
                    {eff?<span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-black text-green-700"><Sparkles size={11}/> Your type wins this one!</span>
                     :weak?<span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-700"><Shield size={11}/> Tricky — their type beats yours</span>
                     :<span className="mt-1 block text-[11px] font-bold text-slate-400">An even match. May the best buddy win!</span>}
                  </span>
                  <ChevronRight className={i===oppIdx?"text-[#EE1515]":"text-slate-300"}/>
                </button>)})}
            </div>
            <button onClick={()=>start()} className="font-display mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#EE1515] py-4 text-2xl font-extrabold tracking-wide text-white shadow-[0_6px_0_#991B1B] transition hover:brightness-110 active:translate-y-1.5 active:shadow-none">
              <Swords size={24}/> BATTLE!
            </button>
            <p className="mt-2.5 text-center text-xs font-bold text-slate-400">Win to earn coins, XP, and a level-up for your buddy.</p>
          </div>
          {selected && <div className="hidden justify-center xl:flex"><TradingCard card={selected}/></div>}
        </section>
      </div>
    </div>
  );

  /* ---------- ARENA ---------- */
  if(!me||!opp) return null;
  const side=(card:CardT,which:"me"|"opp",anim:string,flip:boolean)=>(
    <div className="relative flex flex-col items-center">
      <div className="relative h-[152px] w-[152px] sm:h-[230px] sm:w-[230px]">
        {bursts.filter(b=>b.side===which).map(b=>(
          <div key={b.id} className="pointer-events-none absolute left-1/2 top-1/2 z-20">
            {b.pieces.map((p,i)=><span key={i} className="absolute grid place-items-center rounded-full text-white" style={{width:p.size+8,height:p.size+8,background:typeInfo(b.type).color,["--tx" as string]:`${p.tx}px`,["--ty" as string]:`${p.ty}px`,animation:`burst .7s cubic-bezier(.1,.8,.3,1) ${p.delay}s both`}}><TypeIcon type={b.type} size={Math.max(9,p.size-2)}/></span>)}
          </div>
        ))}
        {floats.filter(f=>f.side===which).map(f=>(
          <span key={f.id} className="font-display pointer-events-none absolute inset-x-0 top-2 z-30 whitespace-nowrap text-center text-4xl font-extrabold" style={{color:f.color,WebkitTextStroke:"2px white",textShadow:"0 3px 0 rgba(30,41,59,.35)",animation:"damage-float 1.25s ease-out both"}}>{f.text}</span>
        ))}
        <div className={`h-full w-full ${anim}`}>
          <CreatureArt card={card} className={`h-full w-full ${flip?"-scale-x-100":""}`}/>
        </div>
      </div>
      <div className="-mt-3 h-6 w-44 rounded-[50%] bg-[#2F6B1E]/45 blur-[2px] sm:w-56"/>
    </div>
  );

  return (
    <div className="anim-rise relative">
      {phase==="done"&&result==="win" && <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">{confetti.map((c,i)=><span key={i} className="absolute top-0" style={{left:`${c.left}%`,width:c.size,height:c.round?c.size:c.size*1.7,background:c.color,borderRadius:c.round?"50%":2,animation:`confetti-fall ${c.dur}s linear ${c.delay}s both`}}/>)}</div>}
      <section className="relative overflow-hidden rounded-[28px] bg-[#BFE3FF] shadow-lg ring-1 ring-slate-900/10">
        {/* crowd */}
        <div className="relative bg-[#1E3A5F] px-4 pb-2 pt-3">
          <div className="flex flex-wrap justify-center gap-[5px] opacity-90">
            {Array.from({length:90}).map((_,i)=><span key={i} className="h-2.5 w-2.5 rounded-full" style={{background:["#FFCB05","#EE1515","#fff","#78C850","#F85888","#6890F0"][i%6],animation:`bob ${1.4+(i%5)*.22}s ease-in-out ${(i%7)*.12}s infinite`}}/>)}
          </div>
          <p className="font-display relative -mt-4 text-center text-sm font-extrabold uppercase tracking-[.3em] text-white drop-shadow">PokePals Stadium</p>
        </div>
        {/* sky */}
        <div className="relative">
          {[[6,18,1],[72,10,.8],[44,6,.6]].map(([x,y,s],i)=>(
            <div key={i} className="anim-floaty absolute" style={{left:`${x}%`,top:y,transform:`scale(${s})`,animationDelay:`${i*.7}s`}}>
              <div className="relative h-9 w-28 rounded-full bg-white/95"><span className="absolute -top-4 left-5 h-10 w-12 rounded-full bg-white/95"/><span className="absolute -top-2 right-4 h-8 w-10 rounded-full bg-white/95"/></div>
            </div>
          ))}
          <div className="absolute right-6 top-4 h-14 w-14 rounded-full bg-[#FFD23F] ring-8 ring-[#FFD23F]/30"/>
          <div className="relative flex items-start justify-between gap-2 px-3 pt-4 sm:px-8">
            <HpBar card={me} hp={myHp} label="Your buddy"/>
            <span className="font-display mt-2 hidden rotate-[-6deg] rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white sm:block">TURN {Math.max(1,turns)}</span>
            <HpBar card={opp} hp={oppHp} label="Challenger"/>
          </div>
          {/* field */}
          <div className="relative mt-2">
            <div className="absolute inset-x-0 bottom-0 top-16 bg-[#5DA843]"/>
            <div className="absolute inset-x-0 bottom-0 top-16 flex overflow-hidden">{Array.from({length:14}).map((_,i)=><span key={i} className={`h-full flex-1 ${i%2?"bg-white/10":""}`}/>)}</div>
            <div className="absolute bottom-1 left-1/2 h-20 w-[78%] -translate-x-1/2 rounded-[50%] border-4 border-white/70"/>
            <div className="absolute bottom-[34px] left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full border-4 border-white/70"><Pokeball size={30} className="opacity-80"/></div>
            <div className="relative flex items-end justify-between px-1 pb-5 sm:px-14">
              {phase==="throw"
                ? <><div className="flex w-[230px] flex-col items-center"><Pokeball size={74} className="anim-ball my-14"/><div className="h-6 w-32 rounded-[50%] bg-[#2F6B1E]/45"/></div>{side(opp,"opp","anim-pop",true)}</>
                : <>{side(me,"me",animMe,false)}{side(opp,"opp",animOpp,true)}</>}
            </div>
          </div>
        </div>
        {/* message box */}
        <div className="relative bg-white p-3 sm:p-4">
          <div key={message} className="anim-pop flex min-h-[58px] items-center gap-3 rounded-2xl bg-[#FFFBEA] px-4 py-2.5 ring-[3px] ring-slate-800">
            <Pokeball size={30} className="shrink-0"/>
            <p className="font-display text-lg font-bold leading-tight text-slate-800 sm:text-xl">{message}</p>
            {cheered&&phase==="fight"&&<span className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-700"><Zap size={13}/> Cheer ready</span>}
          </div>
        </div>
      </section>

      {phase==="done" ? (
        <section className="anim-pop mt-5 overflow-hidden rounded-[28px] bg-white ring-1 ring-slate-200">
          <div className={`flex flex-wrap items-center gap-5 p-6 sm:p-8 ${result==="win"?"bg-[#FFF3B0]":"bg-slate-50"}`}>
            {result==="win"?<span className="anim-wiggle grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[#FFCB05] ring-4 ring-white"><Trophy size={38} className="text-amber-700"/></span>
              :<CreatureArt card={me} className="h-20 w-20 shrink-0"/>}
            <div className="min-w-[220px] flex-1">
              <h3 className="font-display text-3xl font-extrabold leading-none">{result==="win"?`You did it! ${me.name} wins!`:"So close! Great battling."}</h3>
              <p className="mt-1.5 font-semibold text-slate-500">{result==="win"?`${me.name} grew to level ${me.level+1} and got a little tougher. The crowd is going wild.`:`${opp.name} won this time. Try a buddy whose type beats ${opp.type} — that makes a huge difference.`}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-black ring-1 ring-slate-200"><Coins size={16} className="text-amber-500"/> +{rewards?.coins} coins</span>
                <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-black ring-1 ring-slate-200"><Star size={16} className="fill-[#2A75BB] text-[#2A75BB]"/> +{rewards?.xp} XP</span>
                <span className="rounded-full bg-white px-3.5 py-1.5 font-black ring-1 ring-slate-200">{turns} turns</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={()=>start(true)} className="font-display flex items-center justify-center gap-2 rounded-full bg-[#EE1515] px-7 py-3.5 text-xl font-extrabold text-white shadow-[0_5px_0_#991B1B] transition hover:brightness-110 active:translate-y-1 active:shadow-none"><RotateCcw size={19}/> Battle again!</button>
              <button onClick={()=>{sfx.click();setPhase("setup");shuffle()}} className="flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3 font-black ring-2 ring-slate-200 hover:bg-slate-50"><Users size={17}/> Change buddy</button>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {[[me.moveOne,false,"A quick, sure hit. Never misses."],[me.moveTwo,true,"The big one! Super strong, but it can miss."]].map(([m,strong,hint])=>(
              <button key={String(m)} disabled={busy||phase!=="fight"} onClick={()=>useMove(!!strong)}
                className="group relative overflow-hidden rounded-[22px] p-4 text-left text-white shadow-[0_5px_0_rgba(30,41,59,.45)] transition enabled:hover:-translate-y-0.5 enabled:active:translate-y-1 enabled:active:shadow-none disabled:opacity-55"
                style={{background:typeInfo(me.type).color,color:me.type==="Electric"?"#3B2E00":"#fff"}}>
                <span className="dots-light absolute inset-0"/>
                <span className="relative flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/25 ring-2 ring-white/60"><TypeIcon type={me.type} size={24}/></span>
                  <span className="min-w-0 flex-1">
                    <b className="font-display block truncate text-[22px] font-extrabold leading-none">{m}</b>
                    <span className="text-[13px] font-bold opacity-85">{hint}</span>
                  </span>
                  <span className="text-right"><b className="font-display block text-3xl font-extrabold leading-none">{movePower(me.attack,!!strong)}</b><span className="text-[10px] font-black uppercase tracking-wider opacity-80">power</span></span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button disabled={busy||phase!=="fight"||potions<=0||myHp>=me.hp} onClick={usePotion} className="flex items-center gap-3 rounded-[22px] bg-white p-3.5 text-left ring-2 ring-slate-200 transition enabled:hover:-translate-y-0.5 enabled:hover:ring-green-400 disabled:opacity-50">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-green-100 text-green-600"><FlaskConical size={22}/></span>
              <span><b className="font-display block text-lg leading-none">Potion <span className="text-sm text-slate-400">× {potions}</span></b><span className="text-xs font-bold text-slate-400">Heal {me.name} by 48 HP</span></span>
              <Heart className="ml-auto text-green-500" size={18}/>
            </button>
            <button disabled={busy||phase!=="fight"||cheered} onClick={useCheer} className="flex items-center gap-3 rounded-[22px] bg-white p-3.5 text-left ring-2 ring-slate-200 transition enabled:hover:-translate-y-0.5 enabled:hover:ring-amber-400 disabled:opacity-50">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-100 text-amber-600"><Sparkles size={22}/></span>
              <span><b className="font-display block text-lg leading-none">Cheer!</b><span className="text-xs font-bold text-slate-400">Next move hits much harder</span></span>
              <Wind className="ml-auto text-amber-500" size={18}/>
            </button>
          </div>
          <button onClick={()=>{sfx.click();setPhase("setup")}} disabled={busy} className="mx-auto mt-3 block text-sm font-black text-slate-400 underline-offset-4 hover:text-slate-600 hover:underline disabled:opacity-40">Run away (no shame in it)</button>
        </section>
      )}
    </div>
  );
}
