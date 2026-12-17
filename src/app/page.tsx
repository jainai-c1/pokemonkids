"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Smartphone, Download, Home, Layers, Swords, Wand2, Package, Users, Trophy, User, LogOut, Volume2, VolumeX, Coins, Star, Heart, Search, Plus, Trash2, Pencil, X, Check, Sparkles, Shield, Wind, Flame, Crown, Medal, Target, ShoppingBag, Play, ChevronRight, Loader2, FlaskConical, Zap, BookOpen, CalendarDays } from "lucide-react";
import { TYPES, typeInfo, sprite, CATALOG, type CardT, type UserT, type TeamT, type BattleT } from "@/lib/catalog";
import { CreatureArt, Pokeball, TradingCard, TypePill, TypeIcon, movePower } from "@/components/Creature";
import Battle from "@/components/Battle";
import CreateLab, { blankDraft, type Draft } from "@/components/CreateLab";
import { sfx, setMuted, setVolume as setSfxVolume } from "@/lib/sound";
import { InstallAppButton } from "@/components/InstallApp";
import { PhoneLinkButton } from "@/components/PhoneLink";

type View="home"|"cards"|"battle"|"create"|"packs"|"teams"|"trophies"|"profile";
const NAV:{k:View;label:string;sub:string;icon:typeof Home;color:string}[]=[
  {k:"home",label:"Clubhouse",sub:"Your day at a glance",icon:Home,color:"#FFCB05"},
  {k:"cards",label:"My Cards",sub:"Your whole collection",icon:Layers,color:"#2A75BB"},
  {k:"battle",label:"Battle Arena",sub:"Pick a buddy and fight!",icon:Swords,color:"#EE1515"},
  {k:"create",label:"Create Lab",sub:"Drafts, recipes & evolutions",icon:Wand2,color:"#3FB950"},
  {k:"packs",label:"Booster Packs",sub:"Three surprise cards",icon:Package,color:"#F08030"},
  {k:"teams",label:"My Teams",sub:"Dream teams of three",icon:Users,color:"#0891B2"},
  {k:"trophies",label:"Trophies",sub:"Badges and battle history",icon:Trophy,color:"#D97706"},
  {k:"profile",label:"Trainer Card",sub:"Profile and sound",icon:User,color:"#705898"},
];
const trainerLevel=(xp:number)=>Math.floor(xp/400)+1;
const api=async(url:string,opts?:RequestInit)=>{const r=await fetch(url,{headers:{"Content-Type":"application/json"},...opts});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Something went wobbly.");return d};

export default function Page(){
  const [loading,setLoading]=useState(true);
  const [user,setUser]=useState<UserT|null>(null);
  const [cards,setCards]=useState<CardT[]>([]); const [teams,setTeams]=useState<TeamT[]>([]); const [battles,setBattles]=useState<BattleT[]>([]);
  const [view,setView]=useState<View>("home");
  const [toast,setToast]=useState(""); const [detail,setDetail]=useState<CardT|null>(null);
  const [editing,setEditing]=useState<CardT|null>(null); const [labKey,setLabKey]=useState(0);
  const [preferredId,setPreferredId]=useState<number|null>(null); const [battleKey,setBattleKey]=useState(0);
  const [soundOn,setSoundOn]=useState(true); const [volume,setVolume]=useState(.85);

  const showToast=(m:string)=>{setToast(m); setTimeout(()=>setToast(""),3200)};
  const apply=useCallback((d:{user:UserT;cards:CardT[];teams:TeamT[];battles:BattleT[]})=>{setUser(d.user);setCards(d.cards||[]);setTeams(d.teams||[]);setBattles(d.battles||[])},[]);
  useEffect(()=>{ (async()=>{
    const s=localStorage.getItem("pokepals-sound"); if(s==="off"){setSoundOn(false);setMuted(true)}
    try{ const d=await api("/api/auth"); if(d.user) apply(d); }catch{}
    setLoading(false);
  })() },[apply]);
  function go(v:View){ setView(v); window.scrollTo({top:0}); }
  function toggleSound(){ const n=!soundOn; setSoundOn(n); setMuted(!n); localStorage.setItem("pokepals-sound",n?"on":"off"); if(n) setTimeout(()=>sfx.sparkle(),30); }
  function battleWith(c?:CardT){ setPreferredId(c?.id??null); setBattleKey(k=>k+1); setDetail(null); go("battle"); sfx.throwBall(); }

  async function toggleFav(c:CardT){
    const next={...c,favorite:!c.favorite};
    setCards(cs=>cs.map(x=>x.id===c.id?next:x)); if(detail?.id===c.id) setDetail(next);
    next.favorite?sfx.sparkle():sfx.click();
    try{ await api("/api/cards",{method:"PATCH",body:JSON.stringify({id:c.id,favorite:next.favorite})}); }
    catch{ setCards(cs=>cs.map(x=>x.id===c.id?c:x)); showToast("Couldn't save that favourite just now."); }
  }
  async function deleteCard(c:CardT){
    const before=cards; setCards(cs=>cs.filter(x=>x.id!==c.id)); setDetail(null); sfx.pop();
    showToast(`${c.name} went back into the wild.`);
    try{ await api(`/api/cards?id=${c.id}`,{method:"DELETE"}); }catch{ setCards(before); }
  }
  async function saveCustom(d:Draft){
    if(editing){
      const r=await api("/api/cards",{method:"PATCH",body:JSON.stringify({id:editing.id,...d})});
      setCards(cs=>cs.map(c=>c.id===r.card.id?r.card:c));
    }else{
      const r=await api("/api/cards",{method:"POST",body:JSON.stringify(d)});
      setCards(cs=>[r.card,...cs]); setPreferredId(r.card.id); setBattleKey(k=>k+1);
      if(user&&r.xp) setUser({...user,xp:r.xp});
    }
  }
  async function logout(){ await api("/api/auth",{method:"POST",body:JSON.stringify({action:"logout"})}); setUser(null); setView("home"); }

  if(loading) return <LoadingScreen/>;
  if(!user) return <AuthScreen onAuth={(d)=>{apply(d); sfx.levelUp();}}/>;

  const wins=battles.filter(b=>b.result==="win").length;
  const active=NAV.find(n=>n.k===view)!;
  const xpPct=(user.xp%400)/400*100;

  return (
    <div className="flex min-h-screen bg-[#FFF6DE]">
      {/* ------------ SIDEBAR ------------ */}
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col bg-[#172B4D] text-white lg:flex">
        <div className="dots-light relative px-5 pb-4 pt-6">
          <div className="flex items-center gap-3">
            <Pokeball size={46} className="shrink-0 drop-shadow-lg"/>
            <div><p className="font-display text-[26px] font-extrabold leading-none">Poke<span className="text-[#FFCB05]">Pals</span></p>
            <p className="text-[10px] font-black uppercase tracking-[.28em] text-blue-300">Clubhouse</p></div>
          </div>
          <button onClick={()=>go("profile")} className="mt-5 flex w-full items-center gap-3 rounded-3xl bg-white/10 p-3 text-left ring-1 ring-white/15 transition hover:bg-white/15">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#FFCB05]"><img src={sprite(user.avatarDexId)} alt="" className="h-12 w-12 object-contain"/></span>
            <span className="min-w-0 flex-1">
              <b className="font-display block truncate leading-tight">{user.name}</b>
              <span className="text-xs font-black text-blue-200">Trainer Lv. {trainerLevel(user.xp)} · {wins} wins</span>
              <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-black/30"><span className="block h-full rounded-full bg-[#FFCB05] transition-all duration-700" style={{width:`${xpPct}%`}}/></span>
            </span>
          </button>
          <div className="mt-3 flex gap-2">
            <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-black/25 py-2 text-sm font-black"><Coins size={16} className="text-[#FFCB05]"/> {user.coins}</span>
            <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-black/25 py-2 text-sm font-black"><Star size={15} className="fill-sky-300 text-sky-300"/> {user.xp} XP</span>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV.map(n=>{const on=view===n.k; return (
            <button key={n.k} onClick={()=>{sfx.click(); if(n.k==="create"){setEditing(null);setLabKey(k=>k+1)} go(n.k)}}
              className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${on?"bg-white text-slate-900 shadow-lg":"text-blue-100 hover:bg-white/10"}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white transition group-hover:-rotate-6" style={{background:n.color,color:n.k==="home"?"#3B2E00":"#fff"}}><n.icon size={18} strokeWidth={2.6}/></span>
              <span className="min-w-0 flex-1"><b className="font-display block truncate leading-none">{n.label}</b><span className={`text-[11px] font-bold ${on?"text-slate-400":"text-blue-300/80"}`}>{n.sub}</span></span>
              {n.k==="cards"&&<span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${on?"bg-slate-100":"bg-white/15"}`}>{cards.length}</span>}
              {n.k==="battle"&&<span className="h-2 w-2 animate-pulse rounded-full bg-[#EE1515] ring-2 ring-white/40"/>}
            </button>)})}
        </nav>
        <div className="space-y-2 p-4">
          <InstallAppButton variant="sidebar"/>
          <div className="rounded-3xl bg-[#FFCB05] p-3.5 text-slate-900">
            <div className="flex items-center gap-2.5"><img src={sprite(25)} alt="Pikachu" className="anim-bob h-12 w-12 object-contain"/>
              <p className="text-[13px] font-black leading-tight">Daily tip<br/><span className="font-bold text-amber-800">Water beats Fire. Every time.</span></p></div>
          </div>
          <div className="flex gap-2">
            <button onClick={toggleSound} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-sm font-black ring-1 ring-white/15 hover:bg-white/20">{soundOn?<Volume2 size={16}/>:<VolumeX size={16}/>} {soundOn?"Sound on":"Muted"}</button>
            <PhoneLinkButton variant="icon"/>
            <button onClick={logout} className="grid h-10 w-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 hover:bg-[#EE1515]" title="Sign out"><LogOut size={16}/></button>
          </div>
        </div>
      </aside>

      {/* ------------ MAIN ------------ */}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-amber-900/10 bg-[#FFF6DE]/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-7">
            <span className="flex items-center gap-2 lg:hidden"><Pokeball size={34}/><b className="font-display text-xl font-extrabold">Poke<span className="text-[#D97706]">Pals</span></b></span>
            <div className="hidden lg:block">
              <h1 className="font-display text-[26px] font-extrabold leading-none">{active.label}</h1>
              <p className="text-[13px] font-bold text-slate-400">{active.sub}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 font-black shadow-sm ring-1 ring-slate-200"><Coins size={17} className="text-amber-500"/> {user.coins}</span>
              <button onClick={()=>battleWith()} className="font-display hidden items-center gap-2 rounded-full bg-[#EE1515] px-5 py-2.5 font-extrabold text-white shadow-[0_4px_0_#991B1B] transition hover:brightness-110 active:translate-y-1 active:shadow-none sm:flex"><Swords size={17}/> Battle!</button>
              <button onClick={toggleSound} className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-slate-200 hover:bg-slate-50" title="Sound">{soundOn?<Volume2 size={18}/>:<VolumeX size={18} className="text-slate-400"/>}</button>
              <button onClick={()=>go("profile")} className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-[#FFCB05] ring-2 ring-white"><img src={sprite(user.avatarDexId)} alt={user.name} className="h-9 w-9 object-contain"/></button>
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto px-4 pb-3 lg:hidden">
            {NAV.map(n=><button key={n.k} onClick={()=>{sfx.click();go(n.k)}} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-black ${view===n.k?"bg-slate-900 text-white":"bg-white text-slate-600 ring-1 ring-slate-200"}`}><n.icon size={15}/>{n.label}</button>)}
            <PhoneLinkButton variant="text"/>
            <InstallAppButton variant="chip"/>
          </nav>
        </header>

        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-7 sm:py-7">
          {view==="home" && <HomeView user={user} cards={cards} battles={battles} teams={teams} go={go} onCard={setDetail} battleWith={battleWith} onClaim={async(n)=>{const r=await api("/api/profile",{method:"PATCH",body:JSON.stringify({addCoins:n})});setUser(r.user);sfx.coin();showToast(`+${n} coins! Spend them on a booster pack.`)}}/>}
          {view==="cards" && <CardsView cards={cards} onCard={setDetail} toggleFav={toggleFav} go={go} addCatalog={async(name)=>{const r=await api("/api/cards",{method:"POST",body:JSON.stringify({action:"addCatalog",name})});setCards(c=>[r.card,...c]);sfx.catch();showToast(`${name} joined your card box!`)}}/>}
          {view==="battle" && <Battle key={battleKey} cards={cards} user={user} preferredId={preferredId} onGoCards={()=>go("create")}
            onFinish={(d)=>{setBattles(b=>[d.battle,...b]);setUser(d.user); if(d.card) setCards(cs=>cs.map(c=>c.id===d.card!.id?d.card!:c));}}/>}
          {view==="create" && <CreateLab key={labKey} editing={editing} onSave={saveCustom} onBattle={()=>battleWith(cards.find(c=>c.id===preferredId)||undefined)}
            initial={editing?{...editing,dexId:null,isCustom:true}:blankDraft()} onFamilySaved={(family,xp)=>{setCards(cs=>[...family,...cs]);setPreferredId(family[1]?.id??null);setBattleKey(k=>k+1);if(user) setUser({...user,xp});}}/>}
          {view==="packs" && <PacksView user={user} go={go} onOpen={async(cost,type)=>{const r=await api("/api/cards",{method:"POST",body:JSON.stringify({action:"pack",cost,type})});setCards(c=>[...r.cards,...c]);setUser({...user,coins:r.coins});return r.cards as CardT[]}} onCard={setDetail}/>}
          {view==="teams" && <TeamsView teams={teams} cards={cards} go={go}
            onSave={async(t)=>{const r=await api("/api/teams",{method:"POST",body:JSON.stringify(t)}); setTeams(ts=>t.id?ts.map(x=>x.id===r.team.id?r.team:x):[r.team,...ts]); sfx.levelUp(); showToast(`${r.team.name} is ready for adventure!`)}}
            onDelete={async(t)=>{const before=teams; setTeams(ts=>ts.filter(x=>x.id!==t.id)); showToast(`${t.name} has disbanded (they're still friends).`); try{await api(`/api/teams?id=${t.id}`,{method:"DELETE"})}catch{setTeams(before)}}}/>}
          {view==="trophies" && <TrophiesView user={user} cards={cards} battles={battles} teams={teams} go={go}
            onDeleteBattle={async(id)=>{const before=battles; setBattles(id==="all"?[]:battles.filter(b=>b.id!==id)); try{await api(`/api/battles?id=${id}`,{method:"DELETE"})}catch{setBattles(before)}}}/>}
          {view==="profile" && <ProfileView user={user} cards={cards} battles={battles} soundOn={soundOn} toggleSound={toggleSound} volume={volume}
            setVolume={(v)=>{setVolume(v);setSfxVolume(v)}} onLogout={logout}
            onSave={async(p)=>{const r=await api("/api/profile",{method:"PATCH",body:JSON.stringify(p)});setUser(r.user);sfx.levelUp();showToast("Trainer card updated!")}}/>}
          <p className="mt-10 text-center text-xs font-semibold text-slate-400/80">PokePals is a fan-made clubhouse for learning and play. Pokémon and Poké Ball are trademarks of Nintendo / Creatures Inc. / GAME FREAK inc. Card artwork via PokéAPI.</p>
        </div>
      </main>

      {detail && <CardModal card={detail} close={()=>setDetail(null)} toggleFav={toggleFav} onDelete={deleteCard} battleWith={battleWith}
        redesign={(c)=>{setEditing(c);setLabKey(k=>k+1);setDetail(null);go("create")}}
        onEdit={async(patch)=>{const optimistic={...detail,...patch}; setCards(cs=>cs.map(c=>c.id===detail.id?optimistic:c)); setDetail(optimistic);
          const r=await api("/api/cards",{method:"PATCH",body:JSON.stringify({id:detail.id,...patch})}); setCards(cs=>cs.map(c=>c.id===r.card.id?r.card:c)); setDetail(r.card); showToast("Card updated!")}}/>}
      {toast && <div className="anim-pop fixed bottom-5 inset-x-0 mx-auto w-fit z-[80] flex items-center gap-2.5 whitespace-nowrap rounded-full bg-slate-900 py-2.5 pl-3 pr-5 font-black text-white shadow-2xl"><Pokeball size={26}/>{toast}</div>}
    </div>
  );
}

/* ================= LOADING / AUTH ================= */
function LoadingScreen(){
  return <div className="flex min-h-screen">
    <div className="hidden w-[272px] bg-[#172B4D] p-5 lg:block"><div className="flex items-center gap-3"><Pokeball size={46} className="anim-ball"/><div className="h-6 w-28 animate-pulse rounded-full bg-white/20"/></div>
      <div className="mt-8 space-y-2.5">{Array.from({length:8}).map((_,i)=><div key={i} className="h-12 animate-pulse rounded-2xl bg-white/10" style={{animationDelay:`${i*90}ms`}}/>)}</div></div>
    <div className="flex-1 bg-[#FFF6DE] p-7">
      <div className="flex items-center gap-3"><Pokeball size={38} className="anim-ball lg:hidden"/><div><p className="font-display text-2xl font-extrabold">Opening your card box…</p><p className="text-sm font-bold text-slate-400">Pikachu is just finding your favourites.</p></div></div>
      <div className="mt-6 h-44 animate-pulse rounded-[28px] bg-amber-200/50"/>
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="animate-pulse rounded-3xl bg-white p-3" style={{animationDelay:`${i*80}ms`}}><div className="h-32 rounded-2xl bg-slate-100"/><div className="mt-3 h-4 w-2/3 rounded-full bg-slate-100"/><div className="mt-2 h-3 w-1/2 rounded-full bg-slate-100"/></div>)}</div>
    </div>
  </div>;
}

function AuthScreen({onAuth}:{onAuth:(d:{user:UserT;cards:CardT[];teams:TeamT[];battles:BattleT[]})=>void}){
  const [mode,setMode]=useState<"login"|"signup">("login");
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [pw,setPw]=useState("");
  const [avatar,setAvatar]=useState(25); const [fav,setFav]=useState("Electric");
  const [err,setErr]=useState(""); const [busy,setBusy]=useState("");
  async function submit(action:string){
    setErr(""); setBusy(action);
    try{
      const d=await api("/api/auth",{method:"POST",body:JSON.stringify(action==="demo"?{action}:{action,name,email,password:pw,avatarDexId:avatar,favoriteType:fav})});
      onAuth(d);
    }catch(e){ setErr(e instanceof Error?e.message:"Try again"); sfx.error(); }
    setBusy("");
  }
  const field="w-full rounded-2xl bg-slate-50 px-4 py-3.5 font-bold outline-none ring-2 ring-slate-200 placeholder:font-semibold placeholder:text-slate-300 focus:bg-white focus:ring-[#FFCB05]";
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.08fr_1fr]">
      <section className="relative overflow-hidden bg-[#172B4D] text-white">
        <div className="dots-light absolute inset-0"/>
        <div className="absolute -right-24 -top-24 opacity-[.13]"><Pokeball size={380} className="anim-spin-slow"/></div>
        <div className="relative flex h-full flex-col px-6 py-7 sm:px-10 lg:py-10">
          <div className="flex items-center gap-3"><Pokeball size={48}/><div><p className="font-display text-[28px] font-extrabold leading-none">Poke<span className="text-[#FFCB05]">Pals</span></p><p className="text-[10px] font-black uppercase tracking-[.3em] text-blue-300">Clubhouse for kids</p></div>
            <span className="ml-auto rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-black ring-1 ring-white/20">Ages 6–12 · No ads, ever</span></div>
          <h1 className="font-display mt-9 max-w-[560px] text-[42px] font-extrabold leading-[.98] sm:text-[58px]">Collect them.<br/><span className="text-[#FFCB05]">Battle them.</span><br/>Invent your own.</h1>
          <p className="mt-4 max-w-md text-[17px] font-semibold leading-relaxed text-blue-100">Open booster packs, fight animated battles where types really matter, then head to the Create Lab and design a Pokémon nobody has ever seen before.</p>
          {/* floating friends */}
          <div className="relative mx-auto mt-4 h-[240px] w-full max-w-[580px] sm:h-[280px]">
            {[{id:6,x:"0%",y:26,s:170,d:"0s"},{id:25,x:"34%",y:6,s:205,d:".5s"},{id:133,x:"68%",y:44,s:150,d:"1s"},{id:39,x:"82%",y:0,s:104,d:".2s"},{id:7,x:"16%",y:128,s:118,d:".8s"},{id:175,x:"60%",y:150,s:100,d:"1.3s"}].map(p=>(
              <button key={p.id} onClick={()=>sfx.cry(p.id)} title="Tap me!" className="anim-floaty absolute transition hover:scale-110" style={{left:p.x,top:p.y,animationDelay:p.d}}>
                <img src={sprite(p.id)} alt="" style={{width:p.s,height:p.s}} className="object-contain drop-shadow-[0_16px_16px_rgba(0,0,0,.35)]"/>
              </button>))}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/25 px-3.5 py-1.5 text-xs font-black text-blue-100">Psst — tap a Pokémon to hear its cry</span>
          </div>
          <div className="mt-auto grid gap-2.5 pt-6 sm:grid-cols-3">
            {[[Swords,"#EE1515","Real battles","Types, crits, potions & cheering"],[Wand2,"#3FB950","Create Lab","Dragons, bunnies & trainer caps"],[Volume2,"#2A75BB","Full sound","Zaps, splashes & fanfares"]].map(([Icon,c,t,s])=>{
              const I=Icon as typeof Swords; return <div key={String(t)} className="rounded-3xl bg-white/[.08] p-3.5 ring-1 ring-white/10">
                <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{background:String(c)}}><I size={18}/></span>
                <b className="font-display mt-2 block leading-none">{String(t)}</b><span className="text-[12px] font-semibold text-blue-200">{String(s)}</span></div>})}
          </div>
        </div>
      </section>

      <section className="dots flex items-center justify-center bg-[#FFF6DE] px-5 py-10">
        <div className="anim-rise w-full max-w-[440px]">
          <button onClick={()=>submit("demo")} disabled={!!busy} className="group flex w-full items-center gap-4 rounded-[26px] bg-slate-900 p-4 text-left text-white shadow-[0_6px_0_rgba(30,41,59,.3)] transition hover:brightness-125 active:translate-y-1 active:shadow-none disabled:opacity-60">
            <img src={sprite(25)} alt="Pikachu" className="anim-bob h-16 w-16 shrink-0 object-contain"/>
            <span className="flex-1"><b className="font-display block text-[21px] font-extrabold leading-tight">{busy==="demo"?"Catching Pikachu…":"Jump in as Ash — no sign-up"}</b>
              <span className="text-[13px] font-semibold text-slate-300">16 cards, 3 teams and a home-made Sparkit are waiting for you.</span></span>
            {busy==="demo"?<Loader2 className="animate-spin"/>:<span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFCB05] text-slate-900 transition group-hover:translate-x-1"><Play size={18} className="fill-current"/></span>}
          </button>
          <div className="mt-3 flex justify-center"><PhoneLinkButton variant="text"/></div>
          <div className="my-6 flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-300/70"/>or use your own trainer<span className="h-px flex-1 bg-slate-300/70"/></div>
          <div className="rounded-[28px] bg-white p-6 shadow-xl shadow-amber-900/5 ring-1 ring-slate-200/80">
            <div className="flex rounded-full bg-slate-100 p-1">
              {(["login","signup"] as const).map(m=><button key={m} onClick={()=>{setMode(m);sfx.click()}} className={`font-display flex-1 rounded-full py-2.5 font-extrabold ${mode===m?"bg-white text-slate-900 shadow":"text-slate-500"}`}>{m==="login"?"I'm back!":"I'm new here"}</button>)}
            </div>
            <form className="mt-5 space-y-3.5" onSubmit={e=>{e.preventDefault();submit(mode)}}>
              {mode==="signup" && <>
                <div><label className="text-sm font-black text-slate-500">Trainer name</label>
                  <input value={name} onChange={e=>setName(e.target.value)} placeholder="Misty, Professor Waffle…" className={`${field} mt-1`}/></div>
                <div><span className="text-sm font-black text-slate-500">Choose your partner</span>
                  <div className="mt-1.5 flex gap-2">{[25,4,7,1,133,39].map(id=>(
                    <button type="button" key={id} onClick={()=>{setAvatar(id);sfx.cry(id)}} className={`grid h-[58px] flex-1 place-items-center rounded-2xl transition hover:-translate-y-1 ${avatar===id?"bg-[#FFF3B0] ring-[3px] ring-slate-900":"bg-slate-50 ring-1 ring-slate-200"}`}><img src={sprite(id)} alt="" className="h-12 w-12 object-contain"/></button>))}</div></div>
                <div><span className="text-sm font-black text-slate-500">Favourite type</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">{["Electric","Fire","Water","Grass","Fairy","Ghost","Dragon"].map(t=>(
                    <button type="button" key={t} onClick={()=>{setFav(t);sfx.attack(t)}} className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-black text-white ${fav===t?"ring-[3px] ring-slate-900 ring-offset-1":"opacity-75"}`} style={{background:typeInfo(t).color,color:t==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={t} size={13}/>{t}</button>))}</div></div>
              </>}
              <div><label className="text-sm font-black text-slate-500">Email {mode==="signup"&&<span className="font-bold text-slate-300">(a grown-up's is fine)</span>}</label>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className={`${field} mt-1`}/></div>
              <div><label className="text-sm font-black text-slate-500">Password</label>
                <input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="At least 6 characters" className={`${field} mt-1`}/></div>
              {err && <p className="anim-pop rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 ring-1 ring-red-200">{err}</p>}
              <button disabled={!!busy} className="font-display flex w-full items-center justify-center gap-2 rounded-full bg-[#EE1515] py-4 text-xl font-extrabold text-white shadow-[0_5px_0_#991B1B] transition hover:brightness-110 active:translate-y-1 active:shadow-none disabled:opacity-60">
                {busy&&busy!=="demo"?<Loader2 className="animate-spin"/>:<Pokeball size={24}/>} {mode==="login"?"Into the clubhouse!":"Create my trainer (+6 free cards)"}
              </button>
            </form>
            <p className="mt-4 text-center text-[13px] font-semibold text-slate-400">Demo trainer: <b className="text-slate-600">ash@pokepals.club</b> · <b className="text-slate-600">pikachu123</b></p>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs font-bold text-slate-400"><Shield size={13}/> Passwords are hashed, progress is saved, and nothing here costs real money.</p>
        </div>
      </section>
    </div>
  );
}

/* ================= SHARED ================= */
function Empty({dex,title,body,action,onAction}:{dex?:number;title:string;body:string;action?:string;onAction?:()=>void}){
  return <div className="anim-rise rounded-[28px] border-[3px] border-dashed border-slate-200 bg-white/70 px-6 py-12 text-center">
    {dex?<img src={sprite(dex)} alt="" className="anim-bob mx-auto h-28 w-28 object-contain opacity-90"/>:<Pokeball size={64} className="anim-ball mx-auto"/>}
    <h3 className="font-display mt-3 text-2xl font-extrabold">{title}</h3>
    <p className="mx-auto mt-1 max-w-sm font-semibold text-slate-500">{body}</p>
    {action&&<button onClick={onAction} className="font-display mt-5 rounded-full bg-slate-900 px-6 py-3 font-extrabold text-white shadow-[0_4px_0_rgba(30,41,59,.3)] transition active:translate-y-1 active:shadow-none">{action}</button>}
  </div>;
}
function Modal({children,close,wide}:{children:React.ReactNode;close:()=>void;wide?:boolean}){
  return <div className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-[2px]" onClick={close}>
    <div className={`anim-pop relative my-auto w-full ${wide?"max-w-3xl":"max-w-2xl"} rounded-[28px] bg-white shadow-2xl`} onClick={e=>e.stopPropagation()}>
      <button onClick={close} className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full bg-slate-100 font-black hover:bg-slate-200"><X size={18}/></button>
      {children}
    </div>
  </div>;
}

/* ================= HOME ================= */
function HomeView({user,cards,battles,teams,go,onCard,battleWith,onClaim}:{user:UserT;cards:CardT[];battles:BattleT[];teams:TeamT[];go:(v:View)=>void;onCard:(c:CardT)=>void;battleWith:(c?:CardT)=>void;onClaim:(n:number)=>void}){
  const [claimed,setClaimed]=useState(false);
  const buddy=cards.find(c=>c.favorite)||cards[0];
  const wins=battles.filter(b=>b.result==="win").length;
  const customs=cards.filter(c=>c.isCustom);
  const typeCounts=useMemo(()=>{const m:Record<string,number>={};cards.forEach(c=>m[c.type]=(m[c.type]||0)+1);return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6)},[cards]);
  const quests=[
    {label:"Win 10 battles",now:wins,goal:10,icon:Swords,color:"#EE1515",reward:100},
    {label:"Collect 20 cards",now:cards.length,goal:20,icon:Layers,color:"#2A75BB",reward:80},
    {label:"Invent 3 Pokémon",now:customs.length,goal:3,icon:Wand2,color:"#3FB950",reward:120},
    {label:"Build 3 teams",now:teams.length,goal:3,icon:Users,color:"#0891B2",reward:60},
  ];
  return <div className="anim-rise space-y-5">
    <section className="relative overflow-hidden rounded-[28px] bg-[#2A75BB] text-white shadow-lg">
      <div className="dots-light absolute inset-0"/>
      <div className="absolute -right-10 top-1/2 -translate-y-1/2 opacity-20"><Pokeball size={300} className="anim-spin-slow"/></div>
      <div className="relative flex flex-wrap items-center gap-5 px-6 py-6 sm:px-8">
        <div className="min-w-[260px] flex-1">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.2em] text-[#FFCB05]"><CalendarDays size={14}/> {new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})}</p>
          <h2 className="font-display mt-1.5 text-[34px] font-extrabold leading-[1.02] sm:text-[42px]">Hey {user.name.split(" ")[0]}!<br/>What adventure today?</h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button onClick={()=>battleWith(buddy)} className="font-display flex items-center gap-2 rounded-full bg-[#EE1515] px-6 py-3 text-lg font-extrabold shadow-[0_5px_0_#991B1B] transition hover:brightness-110 active:translate-y-1 active:shadow-none"><Swords size={19}/> Battle now</button>
            <button onClick={()=>{sfx.sparkle();go("create")}} className="font-display flex items-center gap-2 rounded-full bg-white px-6 py-3 text-lg font-extrabold text-slate-900 shadow-[0_5px_0_rgba(30,41,59,.35)] transition active:translate-y-1 active:shadow-none"><Wand2 size={19}/> Invent a Pokémon</button>
            <button disabled={claimed} onClick={()=>{setClaimed(true);onClaim(30)}} className="flex items-center gap-2 rounded-full bg-black/25 px-5 py-3 font-black ring-1 ring-white/30 transition enabled:hover:bg-black/35 disabled:opacity-60"><Coins size={17} className="text-[#FFCB05]"/> {claimed?"Daily coins claimed":"Claim 30 daily coins"}</button>
          </div>
        </div>
        {buddy && <button onClick={()=>sfx.cry(buddy.dexId ?? buddy.name.length*17+buddy.hp,buddy.isCustom?buddy.cryStyle:"classic")} className="relative shrink-0 text-center">
          <span className="absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FFCB05] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-900">Buddy of the day</span>
          <CreatureArt card={buddy} className="anim-floaty mt-6 h-44 w-44 sm:h-52 sm:w-52"/>
          <span className="font-display block text-xl font-extrabold leading-none">{buddy.name} <span className="text-sm text-blue-200">Lv. {buddy.level}</span></span>
        </button>}
      </div>
    </section>

    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {[{l:"Cards collected",v:cards.length,s:`${cards.filter(c=>c.rarity==="Legendary"||c.rarity==="Ultra Rare").length} shiny ones`,i:Layers,c:"#2A75BB",v2:"cards" as View},
        {l:"Battles won",v:wins,s:battles.length?`${Math.round(wins/battles.length*100)}% win rate`:"No battles yet",i:Trophy,c:"#EE1515",v2:"battle" as View},
        {l:"Your inventions",v:customs.length,s:customs[0]?`Latest: ${customs[0].name}`:"The Lab is waiting",i:FlaskConical,c:"#3FB950",v2:"create" as View},
        {l:"Coins to spend",v:user.coins,s:`${Math.floor(user.coins/100)} booster packs`,i:Coins,c:"#D97706",v2:"packs" as View}].map(s=>(
        <button key={s.l} onClick={()=>go(s.v2)} className="group flex items-center gap-3.5 rounded-[24px] bg-white p-4 text-left ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-lg">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white transition group-hover:-rotate-6" style={{background:s.c}}><s.i size={22}/></span>
          <span className="min-w-0"><b className="font-display block text-[28px] font-extrabold leading-none">{s.v}</b><span className="block truncate text-[13px] font-black text-slate-500">{s.l}</span><span className="block truncate text-xs font-bold text-slate-300">{s.s}</span></span>
        </button>))}
    </div>

    <div className="grid items-start gap-5 xl:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <section>
          <div className="mb-3 flex items-end justify-between"><div><h3 className="font-display text-[22px] font-extrabold leading-none">Favourite cards</h3><p className="text-sm font-bold text-slate-400">Tap a card to see it up close — it shines when you hover, too.</p></div>
            <button onClick={()=>go("cards")} className="hidden items-center gap-1 font-black text-[#2A75BB] hover:underline sm:flex">All {cards.length} cards <ChevronRight size={16}/></button></div>
          {cards.length? <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-4">
            {[...cards].sort((a,b)=>Number(b.favorite)-Number(a.favorite)||b.level-a.level).slice(0,4).map(c=><TradingCard key={c.id} card={c} onClick={()=>{sfx.flip();onCard(c)}}/>)}
          </div> : <Empty dex={25} title="No cards yet!" body="Every trainer starts somewhere. Invent your very first Pokémon in the Create Lab." action="Open the Create Lab" onAction={()=>go("create")}/>}
        </section>

        <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
          <h3 className="font-display flex items-center gap-2 text-xl font-extrabold"><Target className="text-[#EE1515]"/> Trainer quests</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quests.map(q=>{const done=q.now>=q.goal; return <div key={q.label} className={`rounded-3xl p-4 ring-1 ${done?"bg-green-50 ring-green-200":"bg-slate-50 ring-slate-100"}`}>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{background:done?"#3FB950":q.color}}>{done?<Check size={17}/>:<q.icon size={17}/>}</span>
                <b className="flex-1 leading-tight">{q.label}</b>
                <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-black text-amber-600 ring-1 ring-slate-200"><Coins size={12}/>{q.reward}</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full transition-all duration-700" style={{width:`${Math.min(100,q.now/q.goal*100)}%`,background:done?"#3FB950":q.color}}/></div>
              <p className="mt-1.5 text-xs font-black text-slate-400">{done?"Quest complete — brilliant work!":`${q.now} of ${q.goal} · ${q.goal-q.now} to go`}</p>
            </div>})}
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="relative overflow-hidden rounded-[28px] bg-[#FFCB05] p-5">
          <div className="dots absolute inset-0 opacity-50"/>
          <div className="relative flex items-center gap-4">
            <img src={sprite(6)} alt="Charizard" className="anim-floaty h-28 w-28 shrink-0 object-contain"/>
            <div><p className="text-[11px] font-black uppercase tracking-[.2em] text-amber-700">Booster packs</p>
              <h3 className="font-display text-2xl font-extrabold leading-tight text-slate-900">A Legendary could be hiding in there</h3>
              <button onClick={()=>go("packs")} className="mt-2.5 flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-black text-white transition hover:brightness-125"><ShoppingBag size={15}/> Open a pack · 100</button></div>
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between"><h3 className="font-display text-xl font-extrabold">Recent battles</h3><button onClick={()=>go("trophies")} className="text-sm font-black text-[#2A75BB] hover:underline">History</button></div>
          {battles.length? <div className="mt-3 space-y-1.5">{battles.slice(0,5).map(b=>(
            <div key={b.id} className="flex items-center gap-2.5 rounded-2xl bg-slate-50 p-2.5">
              {b.myDexId?<img src={sprite(b.myDexId)} alt="" className="h-11 w-11 object-contain"/>:<span className="grid h-11 w-11 place-items-center rounded-xl bg-[#FFF3B0]"><Wand2 size={18} className="text-amber-600"/></span>}
              <span className="min-w-0 flex-1"><b className="block truncate text-[15px] leading-tight">{b.myCardName} vs {b.opponentName}</b>
                <span className="text-xs font-bold text-slate-400">{new Date(b.createdAt).toLocaleDateString(undefined,{day:"numeric",month:"short"})} · {b.turns} turns · +{b.xpEarned} XP</span></span>
              <span className={`font-display shrink-0 rounded-full px-3 py-1 text-[13px] font-extrabold ${b.result==="win"?"bg-green-100 text-green-700":"bg-slate-200 text-slate-500"}`}>{b.result==="win"?"WON":"lost"}</span>
            </div>))}</div>
          : <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-center font-semibold text-slate-400">No battles yet. The stadium crowd is getting restless!</p>}
        </section>

        <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
          <h3 className="font-display flex items-center gap-2 text-xl font-extrabold"><BookOpen className="text-[#2A75BB]"/> Types you collect</h3>
          <div className="mt-3.5 space-y-2.5">
            {typeCounts.map(([t,n])=>(
              <div key={t} className="flex items-center gap-2.5">
                <TypePill type={t} small/>
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full transition-all duration-700" style={{width:`${n/Math.max(...typeCounts.map(x=>x[1]))*100}%`,background:typeInfo(t).color}}/></div>
                <b className="w-5 text-right text-sm">{n}</b>
              </div>))}
            {!typeCounts.length&&<p className="font-semibold text-slate-400">Collect a card and your type chart will appear here.</p>}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#FFF6DE] p-3 text-[13px] font-black text-amber-800">
            <span className="flex items-center gap-1.5"><TypeIcon type="Water" size={15}/> Water</span><ChevronRight size={14}/>
            <span className="flex items-center gap-1.5"><Flame size={15}/> Fire</span><ChevronRight size={14}/>
            <span className="flex items-center gap-1.5"><TypeIcon type="Grass" size={15}/> Grass</span><ChevronRight size={14}/>
            <span className="flex items-center gap-1.5"><TypeIcon type="Water" size={15}/> Water</span>
          </div>
          <p className="mt-1.5 text-center text-xs font-bold text-slate-300">The type triangle — memorise this and you&apos;ll win a lot.</p>
        </section>
      </div>
    </div>
  </div>;
}

/* ================= CARDS ================= */
function CardsView({cards,onCard,toggleFav,go,addCatalog}:{cards:CardT[];onCard:(c:CardT)=>void;toggleFav:(c:CardT)=>void;go:(v:View)=>void;addCatalog:(n:string)=>Promise<void>}){
  const [q,setQ]=useState(""); const [type,setType]=useState("All"); const [rarity,setRarity]=useState("All");
  const [sort,setSort]=useState("favourite"); const [onlyMine,setOnlyMine]=useState(false); const [tab,setTab]=useState<"mine"|"dex">("mine");
  const [adding,setAdding]=useState("");
  const present=Object.keys(TYPES).filter(t=>cards.some(c=>c.type===t||c.secondaryType===t));
  const shown=cards.filter(c=>(type==="All"||c.type===type||c.secondaryType===type)&&(rarity==="All"||c.rarity===rarity)&&(!onlyMine||c.isCustom)&&(`${c.name} ${c.type} ${c.secondaryType} ${c.habitat} ${c.ability} ${c.moveOne} ${c.moveTwo}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="level"?b.level-a.level:sort==="hp"?b.hp-a.hp:sort==="power"?(b.attack+b.hp)-(a.attack+a.hp):Number(b.favorite)-Number(a.favorite)||b.level-a.level);
  return <div className="anim-rise space-y-5">
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex rounded-full bg-white p-1 ring-1 ring-slate-200">
        {([["mine",`My box (${cards.length})`],["dex","Pokédex to discover"]] as const).map(([k,l])=>(
          <button key={k} onClick={()=>{setTab(k);sfx.flip()}} className={`font-display rounded-full px-5 py-2.5 font-extrabold ${tab===k?"bg-slate-900 text-white shadow":"text-slate-500"}`}>{l}</button>))}
      </div>
      <div className="relative min-w-[200px] flex-1">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, type or move…" className="w-full rounded-full bg-white py-3.5 pl-11 pr-4 font-bold outline-none ring-1 ring-slate-200 placeholder:font-semibold placeholder:text-slate-300 focus:ring-2 focus:ring-[#FFCB05]"/>
      </div>
      <button onClick={()=>go("create")} className="font-display flex items-center gap-1.5 rounded-full bg-[#3FB950] px-5 py-3.5 font-extrabold text-white shadow-[0_4px_0_#166534] transition active:translate-y-1 active:shadow-none"><Plus size={18}/> Invent one</button>
    </div>

    {tab==="dex" ? (
      <>
        <p className="font-semibold text-slate-500">Every Pokémon in the Pokédex, {CATALOG.length} of them. Cards you already own get a tick — tap one you&apos;re missing and we&apos;ll add it to your box to practise with.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {CATALOG.filter(c=>c.name.toLowerCase().includes(q.toLowerCase())||c.type.toLowerCase().includes(q.toLowerCase())).map((c,i)=>{
            const owned=cards.some(x=>x.dexId===c.dexId&&!x.isCustom); const t=typeInfo(c.type);
            return <div key={c.name} className="anim-rise overflow-hidden rounded-[24px] bg-white ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-lg" style={{animationDelay:`${(i%10)*40}ms`}}>
              <div className="dots-light relative grid h-32 place-items-center" style={{background:t.light}}>
                <span className="absolute left-3 top-2.5 font-display text-sm font-extrabold text-slate-400">#{String(c.dexId).padStart(3,"0")}</span>
                {owned&&<span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-green-500 px-2 py-0.5 text-[11px] font-black text-white"><Check size={12}/> Got it</span>}
                <button onClick={()=>sfx.cry(c.dexId)}><img src={sprite(c.dexId)} alt={c.name} loading="lazy" className={`h-28 w-28 object-contain ${owned?"":"opacity-80 saturate-[.75]"}`}/></button>
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2"><b className="font-display truncate text-lg leading-none">{c.name}</b><TypePill type={c.type} small/></div>
                <p className="mt-1.5 line-clamp-2 min-h-[36px] text-[13px] font-semibold leading-snug text-slate-400">{c.description}</p>
                <button disabled={adding===c.name} onClick={async()=>{setAdding(c.name);await addCatalog(c.name);setAdding("")}}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-slate-100 py-2.5 text-sm font-black transition hover:bg-[#FFCB05] disabled:opacity-50">
                  {adding===c.name?<Loader2 size={15} className="animate-spin"/>:<Plus size={15}/>} {owned?"Add another copy":"Add to my box"}</button>
              </div>
            </div>})}
        </div>
      </>
    ) : (
      <>
        <div className="flex flex-wrap items-center gap-1.5">
          {["All",...present].map(t=>(
            <button key={t} onClick={()=>{setType(t);sfx.click()}} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-black text-white transition ${type===t?"ring-[3px] ring-slate-900 ring-offset-1":"opacity-70 hover:opacity-100"}`}
              style={t==="All"?{background:"#1E293B"}:{background:typeInfo(t).color,color:t==="Electric"?"#3B2E00":"#fff"}}>
              {t!=="All"&&<TypeIcon type={t} size={14}/>}{t}</button>))}
          <div className="ml-auto flex flex-wrap gap-2">
            <button onClick={()=>setOnlyMine(!onlyMine)} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-black ring-1 ${onlyMine?"bg-[#3FB950] text-white ring-transparent":"bg-white text-slate-600 ring-slate-200"}`}><Wand2 size={14}/> My inventions</button>
            <select value={rarity} onChange={e=>setRarity(e.target.value)} className="rounded-full bg-white px-3.5 py-2 text-[13px] font-black text-slate-600 outline-none ring-1 ring-slate-200">
              {["All","Common","Rare","Ultra Rare","Legendary"].map(r=><option key={r} value={r}>{r==="All"?"Any rarity":r}</option>)}</select>
            <select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-full bg-white px-3.5 py-2 text-[13px] font-black text-slate-600 outline-none ring-1 ring-slate-200">
              <option value="favourite">Favourites first</option><option value="level">Highest level</option><option value="power">Strongest</option><option value="hp">Most HP</option><option value="name">A to Z</option>
            </select>
          </div>
        </div>
        {!cards.length ? <Empty dex={133} title="Your card box is empty" body="Invent your first Pokémon, or open a booster pack and see what the universe hands you." action="Open a booster pack" onAction={()=>go("packs")}/>
        : !shown.length ? <Empty dex={54} title="Psyduck can't find that one" body={`No cards match ${q?`"${q}"`:"those filters"} — and Psyduck has checked twice, which gave it a headache.`} action="Show me everything" onAction={()=>{setQ("");setType("All");setRarity("All");setOnlyMine(false)}}/>
        : <>
          <p className="text-sm font-black text-slate-400">Showing {shown.length} of {cards.length} cards {onlyMine&&"· all invented by you"}</p>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {shown.map((c,i)=>(
              <div key={c.id} className="anim-rise relative" style={{animationDelay:`${(i%12)*45}ms`}}>
                <button onClick={()=>toggleFav(c)} title={c.favorite?"Remove favourite":"Make favourite"}
                  className={`absolute -right-1.5 -top-1.5 z-30 grid h-9 w-9 place-items-center rounded-full shadow-md ring-2 ring-white transition hover:scale-115 ${c.favorite?"bg-[#EE1515] text-white":"bg-white text-slate-300 hover:text-[#EE1515]"}`}>
                  <Heart size={17} className={c.favorite?"fill-current":""}/>
                </button>
                {c.isCustom&&<span className="absolute -left-1.5 -top-1.5 z-30 flex -rotate-6 items-center gap-1 rounded-full bg-[#3FB950] px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-white shadow"><Wand2 size={11}/> Mine</span>}
                <TradingCard card={c} onClick={()=>{sfx.flip();onCard(c)}}/>
              </div>))}
          </div>
        </>}
      </>
    )}
  </div>;
}

/* ================= CARD MODAL ================= */
function CardModal({card,close,toggleFav,onDelete,battleWith,redesign,onEdit}:{card:CardT;close:()=>void;toggleFav:(c:CardT)=>void;onDelete:(c:CardT)=>void;battleWith:(c:CardT)=>void;redesign:(c:CardT)=>void;onEdit:(p:Partial<CardT>)=>Promise<void>}){
  const [editing,setEditing]=useState(false); const [confirm,setConfirm]=useState(false); const [busy,setBusy]=useState(false);
  const [f,setF]=useState({name:card.name,description:card.description,moveOne:card.moveOne,moveTwo:card.moveTwo,personality:card.personality});
  const t=typeInfo(card.type);
  const stats=[["Health",card.hp,180,"#3FB950",Heart],["Attack",card.attack,130,"#EE1515",Swords],["Defense",card.defense,130,"#2A75BB",Shield],["Speed",card.speed,130,"#0891B2",Wind]] as const;
  const field="w-full rounded-2xl bg-slate-50 px-4 py-3 font-bold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]";
  return <Modal close={close} wide>
    <div className="grid md:grid-cols-[360px_1fr]">
      <div className="relative overflow-hidden rounded-t-[28px] bg-[#172B4D] p-6 md:rounded-l-[28px] md:rounded-tr-none">
        <div className="dots-light absolute inset-0"/>
        <div className="relative flex justify-center"><TradingCard card={card} large/></div>
        <button onClick={()=>sfx.cry(card.dexId ?? card.name.length*17+card.hp+card.level*3,card.isCustom?card.cryStyle:"classic")} className="relative mx-auto mt-4 flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 font-black text-white ring-1 ring-white/25 hover:bg-white/20"><Volume2 size={16}/> Hear {card.name} cry</button>
      </div>
      <div className="max-h-[86vh] overflow-y-auto p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 pr-8">
          <TypePill type={card.type}/>{card.secondaryType&&card.secondaryType!=="None"&&<TypePill type={card.secondaryType}/>}<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">{card.rarity}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-500">Level {card.level}</span>
          {card.isCustom&&<span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-black text-green-700"><Wand2 size={12}/> Invented by you</span>}
        </div>
        <h2 className="font-display mt-2 text-4xl font-extrabold leading-none">{card.name}</h2>
        <p className="mt-2 font-semibold leading-relaxed text-slate-500">{card.description}</p>

        {editing ? <div className="anim-rise mt-5 space-y-3">
          <div><label className="text-sm font-black text-slate-500">Nickname</label><input value={f.name} onChange={e=>setF({...f,name:e.target.value})} maxLength={24} className={`${field} mt-1`}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-black text-slate-500">Quick move</label><input value={f.moveOne} onChange={e=>setF({...f,moveOne:e.target.value})} maxLength={28} className={`${field} mt-1`}/></div>
            <div><label className="text-sm font-black text-slate-500">Big move</label><input value={f.moveTwo} onChange={e=>setF({...f,moveTwo:e.target.value})} maxLength={28} className={`${field} mt-1`}/></div>
          </div>
          <div><label className="text-sm font-black text-slate-500">Personality</label><input value={f.personality} onChange={e=>setF({...f,personality:e.target.value})} maxLength={20} className={`${field} mt-1`}/></div>
          <div><label className="text-sm font-black text-slate-500">Card story</label><textarea value={f.description} onChange={e=>setF({...f,description:e.target.value})} rows={3} maxLength={260} className={`${field} mt-1 resize-none`}/></div>
          <div className="flex gap-2 pt-1">
            <button disabled={busy||f.name.trim().length<2} onClick={async()=>{setBusy(true);await onEdit(f);setBusy(false);setEditing(false);sfx.levelUp()}} className="font-display flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3FB950] py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_#166534] active:translate-y-1 active:shadow-none disabled:opacity-50">{busy?<Loader2 className="animate-spin"/>:<Check/>} Save card</button>
            <button onClick={()=>setEditing(false)} className="rounded-full bg-slate-100 px-6 font-black">Cancel</button>
          </div>
        </div> : <>
          <div className="mt-5 space-y-2.5">
            {stats.map(([l,v,max,c,Icon])=>(
              <div key={l} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white" style={{background:c}}><Icon size={15}/></span>
                <span className="w-16 text-sm font-black text-slate-500">{l}</span>
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full transition-all duration-700" style={{width:`${Math.min(100,v/max*100)}%`,background:c}}/></div>
                <b className="font-display w-9 text-right text-lg">{v}</b>
              </div>))}
          </div>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {[[card.moveOne,false],[card.moveTwo,true]].map(([m,strong])=>(
              <button key={String(m)} onClick={()=>sfx.attack(card.type)} className="rounded-3xl p-4 text-left text-white transition hover:-translate-y-0.5" style={{background:t.color,color:card.type==="Electric"?"#3B2E00":"#fff"}}>
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider opacity-80"><TypeIcon type={card.type} size={13}/> {strong?"Big move · can miss":"Quick move · always hits"}</span>
                <span className="flex items-end justify-between gap-2"><b className="font-display text-xl font-extrabold leading-tight">{String(m)}</b><b className="font-display text-3xl font-extrabold leading-none">{movePower(card.attack,!!strong)}</b></span>
                <span className="text-xs font-bold opacity-80">Tap to hear it</span>
              </button>))}
          </div>
          {card.isCustom&&<div className="mt-4 rounded-3xl bg-[#172B4D] p-4 text-white">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.2em] text-[#FFCB05]"><FlaskConical size={14}/> Create Lab profile</p>
            {card.ability&&<p className="mt-2.5 rounded-2xl bg-white/10 px-3.5 py-2.5 text-sm font-bold leading-relaxed ring-1 ring-white/10"><span className="font-black text-[#FFCB05]">Ability · </span>{card.ability}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {[["Habitat",card.habitat],["Card finish",card.cardFinish],["Pattern",card.pattern],["Voice",card.cryStyle]].map(([l,v])=>(
                <div key={l} className="rounded-2xl bg-white/10 px-3 py-2.5 ring-1 ring-white/10"><span className="block text-[10px] font-black uppercase tracking-widest text-blue-300">{l}</span><b className="block truncate capitalize leading-tight">{v}</b></div>))}
            </div>
            {(card.evolvesFrom||card.evolvesTo)&&<p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-black text-blue-100">
              <span className="text-blue-300">Evolution</span>
              {card.evolvesFrom&&<><span className="rounded-full bg-white/10 px-3 py-1">{card.evolvesFrom}</span><ChevronRight size={15} className="text-[#FFCB05]"/></>}
              <span className="rounded-full bg-[#FFCB05] px-3 py-1 text-slate-900">{card.name}</span>
              {card.evolvesTo&&<><ChevronRight size={15} className="text-[#FFCB05]"/><span className="rounded-full bg-white/10 px-3 py-1">{card.evolvesTo}</span></>}
            </p>}
          </div>}
          <p className="mt-4 rounded-2xl bg-[#FFF6DE] px-4 py-3 text-sm font-bold text-amber-800"><b>Trainer note:</b> {card.name} is a {card.personality.toLowerCase()} {card.type} type, so keep it away from {t.weak} moves — they hit for extra. Winning battles levels it up.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={()=>battleWith(card)} className="font-display flex flex-1 items-center justify-center gap-2 rounded-full bg-[#EE1515] px-5 py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_#991B1B] transition active:translate-y-1 active:shadow-none"><Swords size={18}/> Battle with {card.name}</button>
            <button onClick={()=>toggleFav(card)} className={`grid h-[50px] w-[54px] place-items-center rounded-full ring-2 transition ${card.favorite?"bg-red-50 text-[#EE1515] ring-red-200":"text-slate-300 ring-slate-200 hover:text-[#EE1515]"}`}><Heart className={card.favorite?"fill-current":""}/></button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button onClick={()=>setEditing(true)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-100 py-3 font-black hover:bg-slate-200"><Pencil size={16}/> Edit details</button>
            {card.isCustom&&<button onClick={()=>redesign(card)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-green-100 py-3 font-black text-green-700 hover:bg-green-200"><Wand2 size={16}/> Redesign in the Lab</button>}
            {confirm
              ? <button onClick={()=>onDelete(card)} className="anim-pop flex flex-1 items-center justify-center gap-2 rounded-full bg-[#EE1515] py-3 font-black text-white">Really release {card.name}?</button>
              : <button onClick={()=>setConfirm(true)} className="flex items-center justify-center gap-2 rounded-full px-5 py-3 font-black text-slate-400 ring-2 ring-slate-100 hover:bg-red-50 hover:text-red-500"><Trash2 size={16}/> Release</button>}
          </div>
        </>}
      </div>
    </div>
  </Modal>;
}

/* ================= PACKS ================= */
const PACKS=[
  {name:"Classic Pack",cost:100,type:"Any",color:"#2A75BB",accent:"#FFCB05",dex:25,desc:"Three cards from anywhere in the Pokédex. The last one is always Rare or better."},
  {name:"Sparking Pack",cost:150,type:"Electric",color:"#D97706",accent:"#FFCB05",dex:835,desc:"Mostly Electric friends, plus a few surprises who wandered in because they like the buzz."},
  {name:"Legend Hunter",cost:250,type:"Any",color:"#172B4D",accent:"#C026D3",dex:151,desc:"Every card is Rare or better, and Mew is a genuine possibility. Deep breaths."},
];
function PacksView({user,onOpen,onCard,go}:{user:UserT;onOpen:(c:number,t:string)=>Promise<CardT[]>;onCard:(c:CardT)=>void;go:(v:View)=>void}){
  const [stage,setStage]=useState<"shop"|"shaking"|"reveal">("shop");
  const [pack,setPack]=useState(PACKS[0]); const [got,setGot]=useState<CardT[]>([]); const [flipped,setFlipped]=useState<number[]>([]);
  const [err,setErr]=useState("");
  async function open(p:typeof PACKS[0]){
    if(user.coins<p.cost){ setErr(`You need ${p.cost-user.coins} more coins for that one. One battle win should do it!`); sfx.error(); return; }
    setErr(""); setPack(p); setStage("shaking"); setFlipped([]);
    sfx.pop(); setTimeout(()=>sfx.packTear(),650);
    try{
      const [cards]=await Promise.all([onOpen(p.cost,p.type),new Promise(r=>setTimeout(r,1500))]);
      setGot(cards); setStage("reveal"); sfx.sparkle();
    }catch(e){ setStage("shop"); setErr(e instanceof Error?e.message:"The pack got stuck."); }
  }
  function flip(i:number){
    if(flipped.includes(i)) return;
    const c=got[i]; setFlipped([...flipped,i]);
    if(c.rarity==="Legendary"||c.rarity==="Ultra Rare"){ sfx.levelUp(); setTimeout(()=>sfx.sparkle(),250); } else { sfx.flip(); sfx.cry(c.dexId); }
  }
  const Foil=({p,big}:{p:typeof PACKS[0];big?:boolean})=>(
    <div className={`relative mx-auto ${big?"w-[240px]":"w-[168px]"} overflow-hidden rounded-[14px] shadow-[0_16px_30px_rgba(30,41,59,.3)]`} style={{background:p.color}}>
      {[0,1].map(k=><div key={k} className={`flex ${k?"":""}`}>{Array.from({length:18}).map((_,i)=><span key={i} className="h-3.5 flex-1" style={{background:i%2?"rgba(0,0,0,.28)":"rgba(255,255,255,.18)"}}/>)}</div>)}
      <div className="dots-light relative px-4 py-4 text-center">
        <p className="text-[9px] font-black uppercase tracking-[.3em]" style={{color:p.accent}}>PokePals Trading Cards</p>
        <p className={`font-display font-extrabold leading-[.95] text-white ${big?"text-3xl":"text-[22px]"}`}>{p.name}</p>
        <div className="relative mx-auto my-1 grid place-items-center">
          <span className="absolute h-28 w-28 rounded-full bg-white/20"/><span className="absolute h-20 w-20 rounded-full bg-white/20"/>
          <img src={sprite(p.dex)} alt="" className={`anim-bob relative object-contain drop-shadow-xl ${big?"h-40 w-40":"h-28 w-28"}`}/>
        </div>
        <div className="flex items-center justify-center gap-1.5">
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-800">3 CARDS</span>
          <span className="rounded-full px-2.5 py-0.5 text-[10px] font-black text-slate-900" style={{background:p.accent}}>1 SHINY CHANCE</span>
        </div>
      </div>
      <div className="flex">{Array.from({length:18}).map((_,i)=><span key={i} className="h-3.5 flex-1" style={{background:i%2?"rgba(0,0,0,.28)":"rgba(255,255,255,.18)"}}/>)}</div>
    </div>
  );
  if(stage==="shaking") return <div className="anim-rise rounded-[28px] bg-[#172B4D] px-6 py-16 text-center text-white">
    <div className="dots-light"><div className="anim-pack inline-block"><Foil p={pack} big/></div>
    <h2 className="font-display mt-8 text-3xl font-extrabold">Riiiiiip…</h2><p className="font-semibold text-blue-200">Something inside is wiggling.</p></div>
  </div>;
  if(stage==="reveal") return <div className="anim-rise space-y-6">
    <div className="text-center">
      <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{flipped.length>=3?"What a pack!":"Tap each card to reveal it"}</h2>
      <p className="mt-1 font-semibold text-slate-500">{flipped.length>=3?`All three are in your card box. You have ${user.coins} coins left.`:`${3-flipped.length} still hiding. Save the last one for a drumroll.`}</p>
    </div>
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 min-[520px]:grid-cols-3">
      {got.map((c,i)=>flipped.includes(i)
        ? <div key={c.id} className="anim-flip relative">
            {(c.rarity==="Legendary"||c.rarity==="Ultra Rare")&&<span className="anim-pop absolute -top-3 inset-x-0 mx-auto w-fit z-30 flex -rotate-3 items-center gap-1 whitespace-nowrap rounded-full bg-[#C026D3] px-3.5 py-1.5 text-xs font-black uppercase tracking-wide text-white shadow-lg"><Crown size={13}/> {c.rarity}!</span>}
            <TradingCard card={c} onClick={()=>onCard(c)}/></div>
        : <button key={c.id} onClick={()=>flip(i)} className="group relative grid min-h-[330px] place-items-center overflow-hidden rounded-[18px] bg-[#2A75BB] p-[7px] shadow-lg ring-1 ring-black/15 transition hover:-translate-y-2 hover:rotate-1">
            <span className="dots-light absolute inset-[7px] rounded-[13px] bg-[#172B4D]"/>
            <span className="relative text-center">
              <Pokeball size={92} className="anim-bob mx-auto drop-shadow-xl"/>
              <span className="font-display mt-4 block text-xl font-extrabold text-white">Pokémon</span>
              <span className="mt-1 block text-xs font-black uppercase tracking-[.25em] text-[#FFCB05]">Tap to flip</span>
            </span>
          </button>)}
    </div>
    <div className="flex flex-wrap justify-center gap-2.5">
      {flipped.length<3&&<button onClick={()=>{setFlipped([0,1,2]);sfx.levelUp()}} className="rounded-full bg-white px-6 py-3 font-black ring-2 ring-slate-200">Flip them all</button>}
      <button onClick={()=>setStage("shop")} className="font-display rounded-full bg-slate-900 px-7 py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_rgba(30,41,59,.3)] active:translate-y-1 active:shadow-none">Open another pack</button>
      <button onClick={()=>go("cards")} className="rounded-full bg-white px-6 py-3.5 font-black ring-2 ring-slate-200">See my collection</button>
    </div>
  </div>;
  return <div className="anim-rise space-y-5">
    <section className="flex flex-wrap items-center gap-4 rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80">
      <span className="grid h-14 w-14 place-items-center rounded-3xl bg-amber-100 text-amber-600"><Coins size={28}/></span>
      <div className="flex-1"><h2 className="font-display text-2xl font-extrabold leading-none">You have {user.coins} coins</h2>
        <p className="font-semibold text-slate-500">Coins only come from battling and daily claims — there&apos;s nothing to buy with real money here.</p></div>
      <button onClick={()=>go("battle")} className="flex items-center gap-2 rounded-full bg-red-50 px-5 py-3 font-black text-[#EE1515] ring-1 ring-red-100 hover:bg-red-100"><Swords size={17}/> Earn coins in battle</button>
    </section>
    {err&&<p className="anim-pop rounded-3xl bg-red-50 px-5 py-4 font-bold text-red-600 ring-1 ring-red-200">{err}</p>}
    <div className="grid gap-4 md:grid-cols-3">
      {PACKS.map((p,i)=>(
        <article key={p.name} className="anim-rise rounded-[28px] bg-white p-5 text-center ring-1 ring-slate-200/80 transition hover:-translate-y-1.5 hover:shadow-xl" style={{animationDelay:`${i*90}ms`}}>
          <Foil p={p}/>
          <h3 className="font-display mt-5 text-[22px] font-extrabold leading-none">{p.name}</h3>
          <p className="mx-auto mt-1.5 min-h-[63px] max-w-[280px] text-[14px] font-semibold leading-relaxed text-slate-500">{p.desc}</p>
          <button onClick={()=>open(p)} disabled={user.coins<p.cost}
            className="font-display mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#EE1515] py-3.5 text-lg font-extrabold text-white shadow-[0_5px_0_#991B1B] transition enabled:hover:brightness-110 enabled:active:translate-y-1 enabled:active:shadow-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">
            <Coins size={18}/> {user.coins<p.cost?`Need ${p.cost-user.coins} more`:`Rip it open · ${p.cost}`}
          </button>
        </article>))}
    </div>
    <p className="rounded-[24px] bg-white/70 p-4 text-center text-sm font-semibold text-slate-500 ring-1 ring-slate-200/70"><b className="text-slate-700">Honest odds:</b> Classic packs guarantee a Rare or better in the last slot (12% Legendary). Legend Hunter makes every slot Rare or better, with a 22% Legendary chance each time.</p>
  </div>;
}

/* ================= TEAMS ================= */
function TeamsView({teams,cards,go,onSave,onDelete}:{teams:TeamT[];cards:CardT[];go:(v:View)=>void;onSave:(t:{id?:number;name:string;motto:string;color:string;cardIds:number[]})=>Promise<void>;onDelete:(t:TeamT)=>void}){
  const [form,setForm]=useState<{id?:number;name:string;motto:string;color:string;cardIds:number[]}|null>(null);
  const [busy,setBusy]=useState(false); const [err,setErr]=useState("");
  const ids=(t:TeamT)=>{try{return (JSON.parse(t.cardIds) as number[]).filter(id=>cards.some(c=>c.id===id))}catch{return []}};
  const COLORS=["#EE1515","#2A75BB","#3FB950","#D97706","#C026D3","#0891B2","#172B4D","#EE99AC"];
  return <div className="anim-rise space-y-5">
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-[240px] flex-1 font-semibold text-slate-500">A great team covers each other&apos;s weaknesses. If your ace is scared of Water, bring a Grass friend along.</p>
      <button onClick={()=>{setForm({name:"",motto:"We can do it together!",color:"#EE1515",cardIds:[]});sfx.pop()}} className="font-display flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_rgba(30,41,59,.3)] active:translate-y-1 active:shadow-none"><Plus size={19}/> New team</button>
    </div>
    {!teams.length ? <Empty dex={831} title="No teams yet" body="Pick three Pokémon who get along, give them a motto, and suddenly you have a crew." action="Build my first team" onAction={()=>setForm({name:"",motto:"We can do it together!",color:"#EE1515",cardIds:[]})}/>
    : <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {teams.map((t,i)=>{const members=ids(t).map(id=>cards.find(c=>c.id===id)!); const power=members.reduce((s,c)=>s+c.attack+c.hp,0);
        return <article key={t.id} className="anim-rise overflow-hidden rounded-[28px] bg-white ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-xl" style={{animationDelay:`${i*70}ms`}}>
          <div className="dots-light relative px-5 pb-1 pt-5 text-white" style={{background:t.color}}>
            <h3 className="font-display text-[26px] font-extrabold leading-none">{t.name}</h3>
            <p className="mt-1 text-sm font-bold text-white/85">&ldquo;{t.motto}&rdquo;</p>
            <div className="flex items-end justify-center gap-1 pt-2">
              {members.length?members.map((c,j)=><button key={c.id} onClick={()=>sfx.cry(c.dexId)} className="transition hover:-translate-y-1.5"><CreatureArt card={c} className={`${j===1?"h-32 w-32":"h-28 w-28"} anim-bob`}/></button>)
                :<p className="py-8 font-black text-white/80">This team is empty — edit it to add friends.</p>}
            </div>
          </div>
          <div className="p-4">
            <div className="space-y-1.5">{members.map(c=>(
              <div key={c.id} className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3 py-2">
                <b className="font-display flex-1 truncate">{c.name}</b><TypePill type={c.type} small/>
                <span className="text-xs font-black text-slate-400">Lv. {c.level} · HP {c.hp}</span>
              </div>))}</div>
            <div className="mt-3 flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-black text-amber-700"><Zap size={14}/> Team power {power}</span>
              <span className="text-xs font-bold text-slate-300">{new Set(members.map(c=>c.type)).size} types covered</span>
              <span className="ml-auto flex gap-1.5">
                <button onClick={()=>go("battle")} title="Battle" className="grid h-10 w-10 place-items-center rounded-full bg-red-50 text-[#EE1515] hover:bg-red-100"><Swords size={17}/></button>
                <button onClick={()=>setForm({id:t.id,name:t.name,motto:t.motto,color:t.color,cardIds:ids(t)})} title="Edit team" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><Pencil size={16}/></button>
                <button onClick={()=>onDelete(t)} title="Delete team" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 hover:bg-red-100 hover:text-red-500"><Trash2 size={16}/></button>
              </span>
            </div>
          </div>
        </article>})}
    </div>}
    {form && <Modal close={()=>setForm(null)} wide>
      <div className="max-h-[88vh] overflow-y-auto p-6 sm:p-7">
        <h2 className="font-display text-3xl font-extrabold">{form.id?"Edit your team":"Build a dream team"}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><label className="text-sm font-black text-slate-500">Team name</label>
            <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} maxLength={40} placeholder="Dream Team, Cuddle Squad…" className="mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3.5 font-display text-xl font-extrabold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]"/></div>
          <div><label className="text-sm font-black text-slate-500">Team motto</label>
            <input value={form.motto} onChange={e=>setForm({...form,motto:e.target.value})} maxLength={80} className="mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3.5 font-bold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]"/></div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm font-black text-slate-500">Banner colour</span>
          {COLORS.map(c=><button key={c} onClick={()=>setForm({...form,color:c})} className={`h-9 w-9 rounded-full transition hover:scale-110 ${form.color===c?"ring-[3px] ring-slate-900 ring-offset-2":"ring-1 ring-black/10"}`} style={{background:c}}/>)}
          <span className="ml-auto rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-black">{form.cardIds.length} of 3 chosen</span>
        </div>
        <div className="dots-light mt-4 flex min-h-[128px] items-end justify-center gap-2 rounded-[24px] px-4 pt-4 transition-colors" style={{background:form.color}}>
          {form.cardIds.length?form.cardIds.map(id=>{const c=cards.find(x=>x.id===id)!;return <CreatureArt key={id} card={c} className="anim-pop h-28 w-28"/>})
            :<p className="self-center pb-4 font-black text-white/85">Your team will line up here</p>}
        </div>
        <div className="mt-4 grid max-h-[300px] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
          {cards.map(c=>{const on=form.cardIds.includes(c.id); return (
            <button key={c.id} onClick={()=>{sfx.cry(c.dexId); setForm({...form,cardIds:on?form.cardIds.filter(x=>x!==c.id):form.cardIds.length<3?[...form.cardIds,c.id]:form.cardIds})}}
              className={`relative rounded-3xl p-2.5 transition hover:-translate-y-1 ${on?"bg-[#FFF3B0] ring-[3px] ring-slate-900":form.cardIds.length>=3?"bg-slate-50 opacity-45":"bg-slate-50 ring-1 ring-slate-200"}`}>
              {on&&<span className="absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-xs font-black text-white">{form.cardIds.indexOf(c.id)+1}</span>}
              <CreatureArt card={c} className="mx-auto h-[74px] w-[74px]"/>
              <span className="font-display block truncate text-[15px] font-extrabold leading-tight">{c.name}</span>
              <span className="text-[11px] font-black text-slate-400">{c.type} · Lv. {c.level}</span>
            </button>)})}
        </div>
        {err&&<p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-600">{err}</p>}
        <button disabled={busy} onClick={async()=>{
            if(!form.name.trim()){setErr("Your team needs a name!");sfx.error();return}
            if(!form.cardIds.length){setErr("Pick at least one Pokémon — a team of nobody is just a hat.");sfx.error();return}
            setBusy(true); await onSave(form); setBusy(false); setForm(null);
          }} className="font-display mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#3FB950] py-4 text-xl font-extrabold text-white shadow-[0_5px_0_#166534] active:translate-y-1 active:shadow-none disabled:opacity-60">
          {busy?<Loader2 className="animate-spin"/>:<Check/>} {form.id?"Save team":"That's my team!"}
        </button>
      </div>
    </Modal>}
  </div>;
}

/* ================= TROPHIES ================= */
function TrophiesView({user,cards,battles,teams,go,onDeleteBattle}:{user:UserT;cards:CardT[];battles:BattleT[];teams:TeamT[];go:(v:View)=>void;onDeleteBattle:(id:number|"all")=>void}){
  const wins=battles.filter(b=>b.result==="win").length;
  let streak=0; for(const b of battles){ if(b.result==="win") streak++; else break; }
  const badges=[
    {name:"First Catch",desc:"Own your first card",got:cards.length>=1,icon:PokeballIcon,color:"#EE1515",prog:`${Math.min(cards.length,1)}/1`},
    {name:"Collector",desc:"Collect 15 cards",got:cards.length>=15,icon:Layers,color:"#2A75BB",prog:`${cards.length}/15`},
    {name:"Inventor",desc:"Create a Pokémon in the Lab",got:cards.some(c=>c.isCustom),icon:Wand2,color:"#3FB950",prog:`${cards.filter(c=>c.isCustom).length}/1`},
    {name:"Mad Scientist",desc:"Invent 5 Pokémon",got:cards.filter(c=>c.isCustom).length>=5,icon:FlaskConical,color:"#0891B2",prog:`${cards.filter(c=>c.isCustom).length}/5`},
    {name:"First Victory",desc:"Win a battle",got:wins>=1,icon:Swords,color:"#D97706",prog:`${Math.min(wins,1)}/1`},
    {name:"Gym Challenger",desc:"Win 10 battles",got:wins>=10,icon:Medal,color:"#C026D3",prog:`${wins}/10`},
    {name:"Champion",desc:"Win 25 battles",got:wins>=25,icon:Crown,color:"#172B4D",prog:`${wins}/25`},
    {name:"Team Player",desc:"Build 3 teams",got:teams.length>=3,icon:Users,color:"#F08030",prog:`${teams.length}/3`},
    {name:"Shiny Hunter",desc:"Own an Ultra Rare",got:cards.some(c=>c.rarity==="Ultra Rare"||c.rarity==="Legendary"),icon:Sparkles,color:"#B45309",prog:cards.some(c=>c.rarity==="Ultra Rare")?"Done":"0/1"},
    {name:"Legend Friend",desc:"Own a Legendary card",got:cards.some(c=>c.rarity==="Legendary"),icon:Star,color:"#7C3AED",prog:cards.some(c=>c.rarity==="Legendary")?"Done":"0/1"},
    {name:"Type Master",desc:"Collect 6 different types",got:new Set(cards.map(c=>c.type)).size>=6,icon:BookOpen,color:"#0F766E",prog:`${new Set(cards.map(c=>c.type)).size}/6`},
    {name:"Seasoned Trainer",desc:"Reach trainer level 5",got:trainerLevel(user.xp)>=5,icon:Trophy,color:"#991B1B",prog:`Lv. ${trainerLevel(user.xp)}/5`},
  ];
  const won=badges.filter(b=>b.got).length;
  return <div className="anim-rise space-y-5">
    <section className="relative overflow-hidden rounded-[28px] bg-[#172B4D] text-white">
      <div className="dots-light absolute inset-0"/>
      <div className="relative flex flex-wrap items-center gap-5 px-6 py-6 sm:px-8">
        <img src={sprite(user.avatarDexId)} alt="" className="anim-floaty h-32 w-32 object-contain"/>
        <div className="min-w-[240px] flex-1">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#FFCB05]">Trainer level {trainerLevel(user.xp)}</p>
          <h2 className="font-display mt-1 text-4xl font-extrabold leading-none">{won} of {badges.length} badges, {user.name.split(" ")[0]}</h2>
          <div className="mt-3.5 h-4 max-w-md overflow-hidden rounded-full bg-black/30"><div className="h-full rounded-full bg-[#FFCB05] transition-all duration-700" style={{width:`${user.xp%400/400*100}%`}}/></div>
          <p className="mt-1.5 text-sm font-bold text-blue-200">{400-user.xp%400} XP until level {trainerLevel(user.xp)+1}</p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          {[["Wins",wins],["Win rate",battles.length?`${Math.round(wins/battles.length*100)}%`:"—"],["Streak",streak]].map(([l,v])=>(
            <div key={String(l)} className="rounded-3xl bg-white/10 px-5 py-3.5 ring-1 ring-white/15"><b className="font-display block text-3xl font-extrabold leading-none">{v}</b><span className="text-[11px] font-black uppercase tracking-wider text-blue-300">{l}</span></div>))}
        </div>
      </div>
    </section>

    <section className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4">
      {badges.map((b,i)=>(
        <button key={b.name} onClick={()=>b.got?sfx.levelUp():sfx.click()} className={`anim-rise rounded-[24px] p-4 text-left ring-1 transition hover:-translate-y-1 ${b.got?"bg-white ring-slate-200/80":"bg-white/50 ring-slate-200/50"}`} style={{animationDelay:`${i*45}ms`}}>
          <span className={`relative grid h-14 w-14 place-items-center rounded-full text-white ${b.got?"shadow-lg":"opacity-30 grayscale"}`} style={{background:b.color}}>
            <b.icon size={26}/>
            {b.got&&<span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[#FFCB05] text-amber-800 ring-2 ring-white"><Check size={13} strokeWidth={3.5}/></span>}
          </span>
          <b className={`font-display mt-3 block text-lg font-extrabold leading-tight ${b.got?"":"text-slate-400"}`}>{b.name}</b>
          <span className="block text-[13px] font-semibold leading-snug text-slate-400">{b.desc}</span>
          <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-black ${b.got?"bg-green-100 text-green-700":"bg-slate-100 text-slate-400"}`}>{b.got?"Earned":b.prog}</span>
        </button>))}
    </section>

    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display flex-1 text-[22px] font-extrabold">Battle history</h3>
        {battles.length>0&&<><span className="text-sm font-black text-slate-400">{battles.length} battles · {battles.reduce((s,b)=>s+b.coinsEarned,0)} coins earned</span>
        <button onClick={()=>onDeleteBattle("all")} className="text-sm font-black text-slate-300 hover:text-red-500">Clear history</button></>}
      </div>
      {!battles.length ? <div className="mt-4"><Empty dex={94} title="The stadium is quiet… too quiet" body="Gengar is hiding in the shadows waiting for a challenger. That could be you." action="Start a battle" onAction={()=>go("battle")}/></div>
      : <div className="mt-4 space-y-2">
        {battles.map(b=>(
          <div key={b.id} className="group flex flex-wrap items-center gap-3 rounded-3xl bg-slate-50 p-3 ring-1 ring-transparent transition hover:bg-white hover:ring-slate-200">
            <span className={`font-display grid h-11 w-11 shrink-0 place-items-center rounded-2xl font-extrabold text-white ${b.result==="win"?"bg-[#3FB950]":"bg-slate-300"}`}>{b.result==="win"?"W":"L"}</span>
            <span className="flex items-center gap-1">
              {b.myDexId?<img src={sprite(b.myDexId)} alt="" className="h-14 w-14 object-contain"/>:<span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FFF3B0]"><Wand2 className="text-amber-600"/></span>}
              <span className="font-display text-sm font-extrabold text-slate-300">VS</span>
              {b.opponentDexId&&<img src={sprite(b.opponentDexId)} alt="" className={`h-14 w-14 -scale-x-100 object-contain ${b.result==="win"?"opacity-60 grayscale-[.4]":""}`}/>}
            </span>
            <span className="min-w-[180px] flex-1">
              <b className="font-display block text-lg leading-tight">{b.myCardName} {b.result==="win"?"beat":"lost to"} {b.opponentName}</b>
              <span className="text-[13px] font-bold text-slate-400">{b.myType} vs {b.opponentType} · {b.turns} turns · {new Date(b.createdAt).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</span>
            </span>
            <span className="flex gap-1.5">
              <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-black ring-1 ring-slate-200"><Coins size={14} className="text-amber-500"/>+{b.coinsEarned}</span>
              <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-black ring-1 ring-slate-200"><Star size={14} className="fill-[#2A75BB] text-[#2A75BB]"/>+{b.xpEarned}</span>
            </span>
            <button onClick={()=>onDeleteBattle(b.id)} title="Remove" className="grid h-9 w-9 place-items-center rounded-full text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"><Trash2 size={16}/></button>
          </div>))}
      </div>}
    </section>
  </div>;
}
function PokeballIcon({size=24}:{size?:number}){ return <Pokeball size={size}/>; }

/* ================= PROFILE ================= */
function ProfileView({user,cards,battles,soundOn,toggleSound,volume,setVolume,onSave,onLogout}:{user:UserT;cards:CardT[];battles:BattleT[];soundOn:boolean;toggleSound:()=>void;volume:number;setVolume:(v:number)=>void;onSave:(p:object)=>Promise<void>;onLogout:()=>void}){
  const [name,setName]=useState(user.name); const [avatar,setAvatar]=useState(user.avatarDexId); const [fav,setFav]=useState(user.favoriteType);
  const [busy,setBusy]=useState(false);
  const dirty=name!==user.name||avatar!==user.avatarDexId||fav!==user.favoriteType;
  return <div className="anim-rise grid items-start gap-5 xl:grid-cols-[400px_1fr]">
    {/* trainer card */}
    <section className="relative overflow-hidden rounded-[28px] bg-[#172B4D] text-white shadow-lg">
      <div className="dots-light absolute inset-0"/>
      <div className="absolute -right-16 -top-16 opacity-15"><Pokeball size={230} className="anim-spin-slow"/></div>
      <div className="relative p-6">
        <div className="flex items-center justify-between"><p className="text-[11px] font-black uppercase tracking-[.28em] text-[#FFCB05]">Official trainer card</p><Pokeball size={30}/></div>
        <div className="mt-5 flex items-center gap-4">
          <span className="grid h-28 w-28 shrink-0 place-items-center rounded-[24px] bg-[#FFCB05] ring-4 ring-white/80"><img src={sprite(avatar)} alt="" className="anim-bob h-24 w-24 object-contain"/></span>
          <div className="min-w-0">
            <h2 className="font-display truncate text-3xl font-extrabold leading-tight">{name||user.name}</h2>
            <p className="font-bold text-blue-200">Trainer level {trainerLevel(user.xp)}</p>
            <div className="mt-2"><TypePill type={fav}/></div>
            <p className="mt-2 text-xs font-bold text-blue-300">Joined {new Date(user.createdAt).toLocaleDateString(undefined,{month:"long",year:"numeric"})}<br/>{user.email}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-2 text-center">
          {[["Cards",cards.length],["Wins",battles.filter(b=>b.result==="win").length],["Made",cards.filter(c=>c.isCustom).length],["Coins",user.coins]].map(([l,v])=>(
            <div key={String(l)} className="rounded-2xl bg-white/10 py-3 ring-1 ring-white/10"><b className="font-display block text-2xl font-extrabold leading-none">{v}</b><span className="text-[10px] font-black uppercase tracking-widest text-blue-300">{l}</span></div>))}
        </div>
        <div className="mt-4"><div className="flex justify-between text-xs font-black text-blue-200"><span>{user.xp} XP</span><span>Level {trainerLevel(user.xp)+1} at {trainerLevel(user.xp)*400}</span></div>
          <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-black/30"><div className="h-full rounded-full bg-[#FFCB05] transition-all" style={{width:`${user.xp%400/400*100}%`}}/></div></div>
        <button onClick={onLogout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-3 font-black ring-1 ring-white/20 transition hover:bg-[#EE1515]"><LogOut size={17}/> Sign out</button>
      </div>
    </section>

    <div className="space-y-5">
      <section className="rounded-[28px] bg-white p-6 ring-1 ring-slate-200/80">
        <h3 className="font-display text-[22px] font-extrabold">Make it yours</h3>
        <div className="mt-4"><label className="text-sm font-black text-slate-500">Trainer name</label>
          <input value={name} onChange={e=>setName(e.target.value)} maxLength={40} className="font-display mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3.5 text-xl font-extrabold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]"/></div>
        <div className="mt-5"><span className="text-sm font-black text-slate-500">Partner Pokémon</span>
          <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-10 xl:grid-cols-5 2xl:grid-cols-10">
            {[25,4,7,1,133,39,175,835,448,151].map(id=>(
              <button key={id} onClick={()=>{setAvatar(id);sfx.cry(id)}} className={`grid aspect-square place-items-center rounded-3xl transition hover:-translate-y-1 ${avatar===id?"bg-[#FFF3B0] ring-[3px] ring-slate-900":"bg-slate-50 ring-1 ring-slate-200"}`}>
                <img src={sprite(id)} alt="" className="h-[86%] w-[86%] object-contain"/></button>))}
          </div></div>
        <div className="mt-5"><span className="text-sm font-black text-slate-500">Favourite type</span>
          <div className="mt-2 flex flex-wrap gap-1.5">{Object.keys(TYPES).map(t=>(
            <button key={t} onClick={()=>{setFav(t);sfx.attack(t)}} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-black text-white ${fav===t?"ring-[3px] ring-slate-900 ring-offset-1":"opacity-70 hover:opacity-100"}`} style={{background:typeInfo(t).color,color:t==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={t} size={14}/>{t}</button>))}</div></div>
        <button disabled={!dirty||busy||name.trim().length<2} onClick={async()=>{setBusy(true);await onSave({name:name.trim(),avatarDexId:avatar,favoriteType:fav});setBusy(false)}}
          className="font-display mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#3FB950] py-4 text-xl font-extrabold text-white shadow-[0_5px_0_#166534] transition enabled:active:translate-y-1 enabled:active:shadow-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">
          {busy?<Loader2 className="animate-spin"/>:<Check/>} {dirty?"Save my trainer card":"Everything's saved"}
        </button>
      </section>

      <section className="rounded-[28px] bg-white p-6 ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFCB05] text-slate-900"><Smartphone size={22}/></span>
          <div className="min-w-[220px] flex-1"><h3 className="font-display text-[22px] font-extrabold leading-none">Take it on your phone</h3>
            <p className="text-sm font-bold text-slate-400">Install PokePals on the home screen and it opens full-screen with its own icon.</p></div>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-3.5"><b className="flex items-center gap-1.5 text-sm font-black"><Smartphone size={15}/> On an iPhone</b>
            <p className="mt-1 text-[13px] font-semibold leading-snug text-slate-500">In Safari tap <b>Share</b>, then <b>Add to Home Screen</b>, then <b>Add</b>.</p></div>
          <div className="rounded-2xl bg-slate-50 p-3.5"><b className="flex items-center gap-1.5 text-sm font-black"><Download size={15}/> On an Android</b>
            <p className="mt-1 text-[13px] font-semibold leading-snug text-slate-500">Tap the button below, or use the browser menu and choose <b>Install app</b>.</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <span className="min-w-[240px] flex-1"><InstallAppButton variant="wide"/></span>
          <span className="min-w-[220px] flex-1"><PhoneLinkButton variant="wide"/></span>
        </div>
        <p className="mt-3 rounded-2xl bg-[#FFF6DE] p-3.5 text-sm font-semibold text-amber-800"><b>Good to know:</b> progress saves to your trainer account, not just this phone — so signing in on a tablet shows the very same cards and coins. Installed or not, everything works the same.</p>
      </section>

      <section className="rounded-[28px] bg-white p-6 ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#2A75BB] text-white">{soundOn?<Volume2 size={22}/>:<VolumeX size={22}/>}</span>
          <div className="flex-1"><h3 className="font-display text-[22px] font-extrabold leading-none">Sound board</h3>
            <p className="text-sm font-bold text-slate-400">Every sound is made live in your browser — no two zaps are quite alike.</p></div>
          <button onClick={toggleSound} className={`relative h-9 w-[68px] rounded-full transition ${soundOn?"bg-[#3FB950]":"bg-slate-200"}`} aria-label="Toggle sound">
            <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${soundOn?"left-9":"left-1"}`}/></button>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <VolumeX size={18} className="text-slate-300"/>
          <input type="range" min={0} max={100} value={volume*100} onChange={e=>setVolume(Number(e.target.value)/100)} onMouseUp={()=>sfx.sparkle()} className="flex-1"/>
          <Volume2 size={18} className="text-slate-400"/><b className="w-12 text-right">{Math.round(volume*100)}%</b>
        </div>
        <p className="mt-5 text-sm font-black text-slate-500">Battle moves by type</p>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
          {Object.keys(TYPES).map(t=>(
            <button key={t} onClick={()=>sfx.attack(t)} className="flex flex-col items-center gap-1 rounded-2xl py-3 text-[12px] font-black text-white transition hover:-translate-y-1 active:scale-95" style={{background:typeInfo(t).color,color:t==="Electric"?"#3B2E00":"#fff"}}>
              <TypeIcon type={t} size={19}/>{t}</button>))}
        </div>
        <p className="mt-5 text-sm font-black text-slate-500">Clubhouse noises</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {([["Victory fanfare",()=>sfx.win()],["Poké Ball catch",()=>{sfx.throwBall();setTimeout(()=>sfx.catch(),400)}],["Pack ripping",()=>sfx.packTear()],["Level up",()=>sfx.levelUp()],["Super effective!",()=>sfx.superEffective()],["Potion heal",()=>sfx.heal()],["Crowd cheer",()=>sfx.cheer()],["Coins",()=>sfx.coin()],["Fainting",()=>sfx.faint()]] as [string,()=>void][]).map(([l,fn])=>(
            <button key={l} onClick={fn} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2.5 font-black transition hover:bg-[#FFCB05] active:scale-95"><Play size={14} className="fill-current"/>{l}</button>))}
        </div>
        <p className="mt-5 rounded-2xl bg-[#FFF6DE] p-3.5 text-sm font-semibold text-amber-800"><b>For grown-ups:</b> sound can be switched off here or from the sidebar, and the choice is remembered. There are no ads, no chat, and no way to spend real money.</p>
      </section>
    </div>
  </div>;
}
