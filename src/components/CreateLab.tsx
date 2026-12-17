"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dices, Save, Sparkles, Wand2, Heart, Swords, Shield, Wind, Check, Loader2, Lightbulb, Undo2, Redo2, Shuffle, Copy, Trash2, Pencil, FilePlus2, Trophy, Volume2, RefreshCw, FolderOpen, ClipboardCopy, Import, ChevronRight, Layers, Star } from "lucide-react";
import { TYPES, type CardT, type LabDraftT } from "@/lib/catalog";
import { TradingCard, CustomCreature, CreatureArt, TypeIcon, HabitatScene, CARD_FINISHES } from "./Creature";
import { sfx } from "@/lib/sound";

export type Draft = Omit<CardT,"id"|"userId"|"createdAt">;
export const blankDraft=():Draft=>({name:"",dexId:null,type:"Electric",secondaryType:"None",rarity:"Rare",hp:100,attack:75,defense:62,speed:80,level:15,moveOne:"Paw Zaps",moveTwo:"Starlight Storm",description:"",ability:"",isCustom:true,favorite:false,bodyShape:"cat",bodyColor:"#FFCB05",accentColor:"#2A75BB",eyes:"sparkle",accessory:"star",pattern:"bolts",habitat:"Sunny Meadow",cardFinish:"classic",cryStyle:"chirpy",evolvesFrom:"",evolvesTo:"",personality:"Brave"});
const design=(d:Partial<Draft>):Draft=>({...blankDraft(),...d});
const api=async(url:string,opts?:RequestInit)=>{const r=await fetch(url,{headers:{"Content-Type":"application/json"},...opts});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Something went wobbly.");return d};

const SHAPES=[["round","Sprout"],["cat","Kitten"],["dragon","Dragon"],["bird","Birdie"],["bunny","Bunny"],["ghost","Ghostie"],["turtle","Turtle"],["axolotl","Axolotl"],["mushroom","Mushroom"],["robot","Robot"]];
const COLORS=["#FFCB05","#F08030","#EE1515","#F85888","#EE99AC","#A78BFA","#2A75BB","#7DD3FC","#5EEAD4","#78C850","#A8B820","#FFF7DE","#E2D6FF","#CBD5E1","#705898","#92400E","#1E293B"];
const EYES=[["sparkle","Sparkly"],["happy","Happy"],["wink","Winking"],["hearts","Heart eyes"],["sleepy","Sleepy"],["star","Star-struck"]];
const ACC=[["none","None"],["cap","Trainer cap"],["crown","Crown"],["party","Party hat"],["headphones","Headphones"],["backpack","Backpack"],["bow","Bow"],["star","Star clip"],["scarf","Scarf"],["glasses","Glasses"],["flower","Flower"]];
const PATTERNS=[["none","Plain"],["spots","Spots"],["stripes","Stripes"],["stars","Stars"],["hearts","Hearts"],["bubbles","Bubbles"],["bolts","Lightning"],["leaves","Leaves"]];
const HABITATS=[
  ["Sunny Meadow","Picnics and races"],["Bubble Lagoon","Warm water, big bubbles"],["Whisper Forest","Moss, shade and secrets"],
  ["Volcano Peak","Toasty views"],["Snowcap Village","Hot cocoa weather"],["Starry Hill","Best naps in the galaxy"],["Candy Dunes","Do not lick the scenery"],
];
const CRIES=[["chirpy","Chirpy"],["bubbly","Bubbly"],["roar","Mighty roar"],["robot","Robot beeps"],["spooky","Spooky echo"],["sleepy","Sleepy hum"]];
const PERSONALITIES=["Brave","Gentle","Silly","Sleepy","Curious","Heroic","Mischievous","Kind","Energetic","Mysterious"];
const ABILITIES:Record<string,string[]>={
  Electric:["Spare Lightning · Shares a cheerful zap with anyone whose torch has run out","Static Hugs · Every cuddle ends with spectacular hair"],
  Fire:["Toasty Heart · Can warm a whole tent just by having a nap","Ember Trail · Leaves tiny sparks that turn into fireflies"],
  Water:["Bubble Taxi · Can carry a whole picnic inside one enormous bubble","Puddle Portal · Pops out of any puddle, usually with snacks"],
  Grass:["Cozy Spores · Friends nearby feel brave and slightly sleepy","Sunbeam Snack · Turns sunshine into energy and excellent moods"],
  Fairy:["Glitter Trail · Nobody can stay grumpy where it has walked","Dream Dust · Helps worried friends fall asleep safely"],
  Ghost:["Friendly Haunting · Only haunts people who need cheering up","Shadow Pocket · Can hide three sandwiches and a whole umbrella"],
  Dragon:["Sky Guardian · Always knows the way home, even above the clouds","Treasure Heart · Collects shiny things, then gives them away"],
  Psychic:["Dream Gills · Hears wishes before anyone says them out loud","Future Peek · Knows when it will rain and where the biscuits are"],
  Normal:["Champion Cuddle · Scientifically the comfiest hug in the clubhouse","Lucky Bounce · Lands safely no matter how silly the jump"],
  Fighting:["Hero Stance · Teammates feel braver just standing nearby","Meteor Muscles · Can open any jar. Any jar at all"],
  Rock:["Mountain Manners · Nothing can rush it, and that is its power","Crystal Shell · Sunlight makes it sparkle like a disco ball"],
  Bug:["Garden Stampede · Summons every butterfly in the neighbourhood","Silk Surprise · Weaves hammocks faster than anyone can blink"],
  Ice:["Snowglobe Heart · Makes gentle snow whenever it giggles","Aurora Coat · Shimmers with northern lights after dark"],
  Ground:["Burrow Express · Has a shortcut under every hill","Dusty Dash · Kicks up clouds shaped exactly like itself"],
};
const MOVE_HINTS:Record<string,[string,string][]> = {
  Electric:[["Paw Zaps","Starlight Storm"],["Sparkle Dash","Thunder Hug"],["Buzzy Bounce","Lightning Parade"]],
  Fire:[["Toasty Tackle","Volcano Cuddle"],["Ember Swirl","Dragon Sneeze"],["Warm Paw","Meteor Marshmallow"]],
  Water:[["Bubble Bounce","Rainbow Splash"],["Puddle Stomp","Tidal Tickle"],["Squirt surprise","Waterfall Whoosh"]],
  Grass:[["Petal Slap","Jungle Jamboree"],["Vine High-Five","Sunbeam Blast"],["Leaf Twirl","Ancient Forest Hug"]],
  Fairy:[["Glitter Gust","Moonlight Parade"],["Cupcake Kiss","Rainbow Ribbon"],["Sparkle Spin","Dream Dust Storm"]],
  Ghost:[["Boo!","Midnight Giggles"],["Shadow Tag","Haunted Hide-and-Seek"],["Spooky Sneeze","Phantom Parade"]],
  Dragon:[["Claw Tap","Sky Roar"],["Tail Whomp","Comet Breath"],["Wing Gust","Legendary Roar"]],
  Psychic:[["Mind Tickle","Galaxy Swirl"],["Thought Bubble","Dream Beam"],["Spoon Bend","Cosmic Whoosh"]],
  Normal:[["Quick Tackle","Super Spin"],["Belly Bounce","Mega Cuddle"],["Happy Hop","Champion Charge"]],
  Fighting:[["Karate Chop","Meteor Punch"],["Double Kick","Hero Slam"],["Focus Paw","Champion Combo"]],
  Rock:[["Pebble Pop","Mountain Mambo"],["Rock Roll","Avalanche Hug"],["Stone Stomp","Boulder Bowling"]],
  Bug:[["Wing Buzz","Butterfly Blizzard"],["Leaf Nibble","Silk Surprise"],["Antenna Tickle","Garden Stampede"]],
  Ice:[["Snowball","Blizzard Blanket"],["Frosty Breath","Aurora Avalanche"],["Icicle Tap","Polar Parade"]],
  Ground:[["Mud Splash","Earthquake Giggle"],["Sand Kick","Canyon Rumble"],["Dig Surprise","Tectonic Tickle"]],
};
const NAME_BITS:Record<string,string[]> = {
  Electric:["Spark","Zap","Volt","Buzz","Amp","Jolt"],Fire:["Ember","Blaze","Cinder","Flint","Toast","Pyro"],
  Water:["Bubbl","Splash","Puddl","Coral","Wave","Drop"],Grass:["Sprout","Fern","Petal","Moss","Bloom","Leaf"],
  Fairy:["Glimmer","Cupcake","Twinkl","Petal","Mochi","Luma"],Ghost:["Boo","Wisp","Gloam","Phanto","Spook","Misty"],
  Dragon:["Drako","Ember","Sky","Rumble","Comet","Nimbus"],Psychic:["Nova","Luna","Orbit","Mira","Cosmo","Echo"],
  Normal:["Pip","Biscuit","Button","Nugget","Pudding","Waffle"],Fighting:["Brock","Champ","Kiko","Toro","Bruno","Flex"],
  Rock:["Pebble","Boulder","Cliff","Flint","Granit","Rocky"],Bug:["Flutter","Beetle","Cricket","Moth","Petal","Ziggy"],
  Ice:["Snow","Frost","Glacier","Popsicle","Aurora","Chilly"],Ground:["Dusty","Muddi","Canyon","Burrow","Terra","Dune"],
};
const ENDINGS=["it","o","y","le","in","ette","us","ie","ar","oo"];
const STORIES=[
  (n:string)=>`${n} was invented on a rainy Tuesday and has been causing cheerful trouble ever since. It keeps its best treasures in a tiny backpack.`,
  (n:string)=>`Nobody knows where ${n} came from, but it always turns up exactly when someone needs a friend — usually with snacks.`,
  (n:string)=>`${n} loves naps in sunny spots, races it definitely shouldn't win, and hugs. Especially hugs. Its best move took a whole summer to learn.`,
  (n:string)=>`The Professor says ${n} shouldn't be able to do that. ${n} does it anyway, then takes a bow.`,
  (n:string)=>`${n} collects shiny things and gives them away again the same day. Somehow it always ends up with more friends than it started with.`,
];
const RECIPES:{title:string;blurb:string;draft:Draft}[]=[
  {title:"Starpond Axolotl",blurb:"Psychic / Water · Starry Hill",draft:design({name:"Lunalotl",type:"Psychic",secondaryType:"Water",rarity:"Ultra Rare",hp:104,attack:82,defense:70,speed:66,level:21,moveOne:"Thought Bubble",moveTwo:"Galaxy Splash",description:"Lunalotl paddles through quiet ponds at midnight, collecting fallen stars in its feathery gills. It returns them to the sky before breakfast.",ability:ABILITIES.Psychic[0],bodyShape:"axolotl",bodyColor:"#E2D6FF",accentColor:"#F85888",eyes:"star",accessory:"star",pattern:"stars",habitat:"Starry Hill",cardFinish:"galaxy",cryStyle:"spooky",personality:"Mysterious",evolvesFrom:"Pondlet",evolvesTo:"Cosmolotl"})},
  {title:"Volcano Turtle",blurb:"Fire / Rock · Super tough",draft:design({name:"Magmurtle",type:"Fire",secondaryType:"Rock",rarity:"Ultra Rare",hp:158,attack:84,defense:118,speed:34,level:28,moveOne:"Ember Swirl",moveTwo:"Volcano Cuddle",description:"Magmurtle carries a tiny volcano on its shell. It is mostly used for toasting marshmallows and warming cold toes.",ability:ABILITIES.Fire[0],bodyShape:"turtle",bodyColor:"#FDBA74",accentColor:"#57534E",eyes:"sleepy",accessory:"none",pattern:"spots",habitat:"Volcano Peak",cardFinish:"champion",cryStyle:"roar",personality:"Kind",evolvesFrom:"Pebblit",evolvesTo:"Calderagon"})},
  {title:"Mushroom Healer",blurb:"Grass / Fairy · Very cozy",draft:design({name:"Mossmallow",type:"Grass",secondaryType:"Fairy",rarity:"Rare",hp:126,attack:58,defense:92,speed:38,level:14,moveOne:"Petal Pat",moveTwo:"Ancient Forest Hug",description:"Mossmallow grows in the quietest part of Whisper Forest. Injured trainers follow its fireflies and wake up feeling brave again.",ability:ABILITIES.Grass[0],bodyShape:"mushroom",bodyColor:"#FFF7DE",accentColor:"#3FB950",eyes:"sleepy",accessory:"flower",pattern:"spots",habitat:"Whisper Forest",cardFinish:"mint",cryStyle:"sleepy",personality:"Gentle",evolvesFrom:"Sporeling",evolvesTo:"Eldercap"})},
  {title:"Turbo Robot",blurb:"Electric / Fighting · Zoomy",draft:design({name:"Boltbot",type:"Electric",secondaryType:"Fighting",rarity:"Rare",hp:88,attack:94,defense:76,speed:118,level:18,moveOne:"Turbo Tap",moveTwo:"Lightning Parade",description:"Boltbot was built to deliver sandwiches, but it discovered racing and now every lunch arrives with a victory lap.",ability:"Turbo Battery · Gets faster whenever the crowd cheers",bodyShape:"robot",bodyColor:"#CBD5E1",accentColor:"#EE1515",eyes:"sparkle",accessory:"headphones",pattern:"bolts",habitat:"Sunny Meadow",cardFinish:"midnight",cryStyle:"robot",personality:"Energetic",evolvesFrom:"Pipbot",evolvesTo:"Champion-9"})},
  {title:"Candy Bunny",blurb:"Fairy · Sweet and speedy",draft:design({name:"Mochihop",type:"Fairy",rarity:"Rare",hp:92,attack:70,defense:58,speed:104,level:16,moveOne:"Cupcake Kiss",moveTwo:"Rainbow Ribbon",description:"Mochihop bounces across the Candy Dunes leaving glitter footprints. Follow them and you will find a picnic, never a trap.",ability:ABILITIES.Fairy[0],bodyShape:"bunny",bodyColor:"#FFF7DE",accentColor:"#F85888",eyes:"hearts",accessory:"party",pattern:"hearts",habitat:"Candy Dunes",cardFinish:"candy",cryStyle:"chirpy",personality:"Silly",evolvesFrom:"Pudding",evolvesTo:"Mochiqueen"})},
  {title:"Snow Ghost",blurb:"Ghost / Ice · Spooky-cute",draft:design({name:"Booflake",type:"Ghost",secondaryType:"Ice",rarity:"Ultra Rare",hp:96,attack:90,defense:66,speed:92,level:24,moveOne:"Spooky Sneeze",moveTwo:"Blizzard Blanket",description:"Booflake haunts snowdrifts and jump-scares hikers, then apologises with hot cocoa. It insists this is excellent ghost manners.",ability:ABILITIES.Ghost[0],bodyShape:"ghost",bodyColor:"#E2D6FF",accentColor:"#7DD3FC",eyes:"wink",accessory:"scarf",pattern:"stars",habitat:"Snowcap Village",cardFinish:"midnight",cryStyle:"spooky",personality:"Mischievous",evolvesFrom:"Chillisp",evolvesTo:"Phantomere"})},
  {title:"Lagoon Dragon",blurb:"Dragon / Water · Big hitter",draft:design({name:"Coralisk",type:"Dragon",secondaryType:"Water",rarity:"Legendary",hp:144,attack:112,defense:88,speed:76,level:38,moveOne:"Wing Gust",moveTwo:"Comet Breath",description:"Coralisk guards the Bubble Lagoon and rescues lost swimmers. It accepts payment only in stories, preferably funny ones.",ability:ABILITIES.Dragon[0],bodyShape:"dragon",bodyColor:"#5EEAD4",accentColor:"#2A75BB",eyes:"sparkle",accessory:"crown",pattern:"bubbles",habitat:"Bubble Lagoon",cardFinish:"galaxy",cryStyle:"roar",personality:"Heroic",evolvesFrom:"Coralet",evolvesTo:"Lagoonarch"})},
  {title:"Backpack Explorer",blurb:"Normal / Grass · All-rounder",draft:design({name:"Waffle",type:"Normal",secondaryType:"Grass",rarity:"Common",hp:110,attack:72,defense:74,speed:70,level:13,moveOne:"Happy Hop",moveTwo:"Champion Charge",description:"Waffle has a map for every hill and a snack for every emergency. Nobody has ever seen the bottom of its backpack.",ability:ABILITIES.Normal[1],bodyShape:"cat",bodyColor:"#FDBA74",accentColor:"#3FB950",eyes:"happy",accessory:"backpack",pattern:"leaves",habitat:"Whisper Forest",cardFinish:"classic",cryStyle:"chirpy",personality:"Curious",evolvesFrom:"Pancake",evolvesTo:"Atlas"})},
];
const CHALLENGES:{title:string;prompt:string;setup:Partial<Draft>;checks:{label:string;test:(d:Draft)=>boolean}[]}[]=[
  {title:"Guardian of Bubble Lagoon",prompt:"Design a Water / Fairy friend who keeps swimmers safe — and makes the lagoon sparkle.",
    setup:{type:"Water",secondaryType:"Fairy",habitat:"Bubble Lagoon",pattern:"bubbles",cryStyle:"bubbly",ability:ABILITIES.Water[0]},
    checks:[{label:"Water / Fairy",test:d=>d.type==="Water"&&d.secondaryType==="Fairy"},{label:"Lives in Bubble Lagoon",test:d=>d.habitat==="Bubble Lagoon"},{label:"Bubbles or hearts",test:d=>["bubbles","hearts"].includes(d.pattern)},{label:"Has a special ability",test:d=>d.ability.trim().length>8},{label:"Story of 70+ letters",test:d=>d.description.trim().length>=70}]},
  {title:"A robot with a heart",prompt:"Build an Electric robot who was made for a job, but discovered something it loves much more.",
    setup:{bodyShape:"robot",type:"Electric",cryStyle:"robot",pattern:"bolts",cardFinish:"midnight"},
    checks:[{label:"Robot body",test:d=>d.bodyShape==="robot"},{label:"Electric type",test:d=>d.type==="Electric"},{label:"Robot voice",test:d=>d.cryStyle==="robot"},{label:"Wears something",test:d=>d.accessory!=="none"},{label:"Story of 70+ letters",test:d=>d.description.trim().length>=70}]},
  {title:"Tiny legend",prompt:"Make a small Pokémon with a huge destiny: shiny card, mighty stats, and a whole evolution family.",
    setup:{rarity:"Ultra Rare",cardFinish:"galaxy",habitat:"Starry Hill",pattern:"stars"},
    checks:[{label:"Ultra Rare or Legendary",test:d=>["Ultra Rare","Legendary"].includes(d.rarity)},{label:"Galaxy or Champion foil",test:d=>["galaxy","champion"].includes(d.cardFinish)},{label:"Power rating 85+",test:d=>(d.hp+d.attack+d.defense+d.speed)/4>=85},{label:"Both evolutions named",test:d=>!!d.evolvesFrom.trim()&&!!d.evolvesTo.trim()},{label:"Has a special ability",test:d=>d.ability.trim().length>8}]},
  {title:"Cozy forest healer",prompt:"Invent the Pokémon every tired trainer hopes to meet in Whisper Forest.",
    setup:{type:"Grass",secondaryType:"Fairy",habitat:"Whisper Forest",bodyShape:"mushroom",cryStyle:"sleepy"},
    checks:[{label:"Grass type",test:d=>d.type==="Grass"},{label:"Lives in Whisper Forest",test:d=>d.habitat==="Whisper Forest"},{label:"Gentle or Kind",test:d=>["Gentle","Kind"].includes(d.personality)},{label:"Defense beats Attack",test:d=>d.defense>d.attack},{label:"Story of 70+ letters",test:d=>d.description.trim().length>=70}]},
];
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const safeDraft=(value:unknown):Draft=>{
  if(!value||typeof value!=="object") return blankDraft();
  return {...blankDraft(),...(value as Partial<Draft>),dexId:null,isCustom:true};
};
const completion=(d:Draft)=>{
  const checks=[d.name.trim().length>=2,d.description.trim().length>=40,!!d.ability.trim(),!!d.moveOne.trim()&&!!d.moveTwo.trim(),d.pattern!=="none"||d.accessory!=="none",!!d.evolvesFrom.trim()&&!!d.evolvesTo.trim()];
  return Math.round(checks.filter(Boolean).length/checks.length*100);
};
function encodeDesign(d:Draft){
  const bytes=new TextEncoder().encode(JSON.stringify(d)); let binary="";
  bytes.forEach(b=>binary+=String.fromCharCode(b)); return btoa(binary);
}
function decodeDesign(code:string){
  const binary=atob(code.trim()); const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return safeDraft(JSON.parse(new TextDecoder().decode(bytes)));
}

export default function CreateLab({initial,onSave,onBattle,editing,onFamilySaved}:{initial:Draft;onSave:(d:Draft)=>Promise<void>;onBattle:()=>void;editing?:CardT|null;onFamilySaved?:(cards:CardT[],xp:number)=>void}){
  const [d,setD]=useState<Draft>(initial);
  const [saving,setSaving]=useState(false); const [saved,setSaved]=useState(false); const [err,setErr]=useState("");
  const [tab,setTab]=useState<"look"|"powers"|"story"|"evolution">("look");
  const [drafts,setDrafts]=useState<LabDraftT[]>([]); const [draftsLoading,setDraftsLoading]=useState(true);
  const [draftsError,setDraftsError]=useState(""); const [activeDraftId,setActiveDraftId]=useState<number|null>(null);
  const [snapshot,setSnapshot]=useState(()=>JSON.stringify(initial)); const [status,setStatus]=useState("");
  const [savingDraft,setSavingDraft]=useState(false); const [challengeIdx,setChallengeIdx]=useState(0);
  const [past,setPast]=useState<Draft[]>([]); const [future,setFuture]=useState<Draft[]>([]);
  const [importCode,setImportCode]=useState(""); const [renaming,setRenaming]=useState<number|null>(null); const [renameValue,setRenameValue]=useState("");
  const [familySaving,setFamilySaving]=useState(false); const [familyDone,setFamilyDone]=useState(false);
  const lastHistory=useRef(0);
  const power=Math.round((d.hp+d.attack+d.defense+d.speed)/4);
  const dirty=JSON.stringify(d)!==snapshot;
  const challenge=CHALLENGES[challengeIdx];
  const challengeDone=challenge.checks.filter(c=>c.test(d)).length;
  const preview:CardT=useMemo(()=>({...d,id:editing?.id||0,userId:0,createdAt:"",name:d.name.trim()||"Your Pokémon",description:d.description||"Your brand-new Pokémon is waiting for its story…"}),[d,editing]);

  useEffect(()=>{ (async()=>{
    try{ const r=await api("/api/drafts"); setDrafts(r.drafts||[]); }
    catch{ setDraftsError("Your draft shelf couldn't load just now."); }
    setDraftsLoading(false);
  })() },[]);

  function remember(){
    const now=Date.now();
    if(now-lastHistory.current>450) setPast(p=>[...p.slice(-39),d]);
    lastHistory.current=now; setFuture([]);
  }
  const set=(patch:Partial<Draft>)=>{ remember(); setD(x=>({...x,...patch})); setSaved(false); setFamilyDone(false); };
  function replaceDesign(next:Draft,activeId:number|null=null,clean=false){
    setPast(p=>[...p.slice(-39),d]); setFuture([]); setD(next); setActiveDraftId(activeId);
    setSnapshot(clean?JSON.stringify(next):""); setSaved(false); setFamilyDone(false); setErr("");
  }
  function undo(){ const prev=past[past.length-1]; if(!prev) return; setFuture(f=>[d,...f]); setPast(past.slice(0,-1)); setD(prev); sfx.click(); }
  function redo(){ const next=future[0]; if(!next) return; setPast(p=>[...p,d]); setFuture(future.slice(1)); setD(next); sfx.click(); }

  function surpriseMe(){
    sfx.sparkle();
    const type=pick(Object.keys(TYPES));
    const others=Object.keys(TYPES).filter(t=>t!==type);
    const name=cap(pick(NAME_BITS[type]||NAME_BITS.Normal)+pick(ENDINGS));
    const moves=pick(MOVE_HINTS[type]||MOVE_HINTS.Normal);
    const total=300+Math.random()*90;
    const hp=Math.round(total*(.26+Math.random()*.08)), attack=Math.round(total*(.2+Math.random()*.1)), defense=Math.round(total*(.18+Math.random()*.08));
    const next=design({type,secondaryType:Math.random()<.55?pick(others):"None",name,bodyShape:pick(SHAPES)[0],bodyColor:pick(COLORS.slice(0,14)),accentColor:pick(COLORS),eyes:pick(EYES)[0],accessory:pick(ACC)[0],
      pattern:pick(PATTERNS)[0],habitat:pick(HABITATS)[0],cardFinish:pick(Object.keys(CARD_FINISHES)),cryStyle:pick(CRIES)[0],ability:pick(ABILITIES[type]||ABILITIES.Normal),
      personality:pick(PERSONALITIES),moveOne:moves[0],moveTwo:moves[1],description:pick(STORIES)(name),
      hp:clamp(hp,50,170),attack:clamp(attack,35,125),defense:clamp(defense,30,120),speed:clamp(Math.round(total-hp-attack-defense),25,125),
      level:8+Math.floor(Math.random()*30),rarity:Math.random()<.18?"Ultra Rare":Math.random()<.65?"Rare":"Common"});
    const evo=evolutionNames(name,type); replaceDesign({...next,...evo}); setStatus("A whole new Pokémon just appeared in the Lab!");
  }
  function inventName(){
    sfx.pop(); const n=cap(pick(NAME_BITS[d.type]||NAME_BITS.Normal)+pick(ENDINGS));
    set({name:n, description:d.description||pick(STORIES)(n), ...(d.evolvesFrom&&d.evolvesTo?{}:evolutionNames(n,d.type))});
  }
  async function save(){
    if(d.name.trim().length<2){ setErr("Your Pokémon needs a name first! Try the dice in the Story tab if you're stuck."); setTab("story"); sfx.error(); return; }
    setErr(""); setSaving(true);
    try{
      const final={...d,name:d.name.trim(),description:d.description||pick(STORIES)(d.name.trim())};
      await onSave(final); setD(final); setSnapshot(JSON.stringify(final)); setSaved(true); sfx.catch();
    }catch(e){ setErr(e instanceof Error?e.message:"Something went wobbly. Try again."); sfx.error(); }
    setSaving(false);
  }
  async function saveDraft(){
    setSavingDraft(true); setErr("");
    const active=drafts.find(x=>x.id===activeDraftId);
    const title=active?.title || (d.name.trim()?`${d.name.trim()} draft`:`${d.type} ${SHAPES.find(s=>s[0]===d.bodyShape)?.[1]||"Pokémon"} idea`);
    try{
      const r=activeDraftId
        ? await api("/api/drafts",{method:"PATCH",body:JSON.stringify({id:activeDraftId,title,data:d})})
        : await api("/api/drafts",{method:"POST",body:JSON.stringify({title,data:d})});
      setDrafts(ds=>[r.draft,...ds.filter(x=>x.id!==r.draft.id)]);
      setActiveDraftId(r.draft.id); setSnapshot(JSON.stringify(d));
      setStatus(`Draft saved to your shelf: ${r.draft.title}`); sfx.levelUp();
    }catch(e){ setErr(e instanceof Error?e.message:"That draft couldn't be saved."); sfx.error(); }
    setSavingDraft(false);
  }
  async function duplicateDraft(record:LabDraftT){
    try{
      const r=await api("/api/drafts",{method:"POST",body:JSON.stringify({title:`${record.title} (copy)`.slice(0,60),data:safeDraft(JSON.parse(record.data))})});
      setDrafts(ds=>[r.draft,...ds]); setStatus("Draft duplicated — remix the copy however you like."); sfx.pop();
    }catch(e){ setErr(e instanceof Error?e.message:"Couldn't duplicate that draft."); }
  }
  async function deleteDraft(record:LabDraftT){
    const before=drafts; setDrafts(ds=>ds.filter(x=>x.id!==record.id));
    if(activeDraftId===record.id) setActiveDraftId(null);
    setStatus(`Deleted the draft “${record.title}”. Your finished cards are safe.`); sfx.pop();
    try{ await api(`/api/drafts?id=${record.id}`,{method:"DELETE"}); }catch{ setDrafts(before); }
  }
  async function renameDraft(record:LabDraftT){
    const title=renameValue.trim().slice(0,60); setRenaming(null);
    if(!title||title===record.title) return;
    setDrafts(ds=>ds.map(x=>x.id===record.id?{...x,title}:x));
    try{ await api("/api/drafts",{method:"PATCH",body:JSON.stringify({id:record.id,title})}); }catch{ setDrafts(ds=>ds.map(x=>x.id===record.id?record:x)); }
  }
  function familyDesigns():Draft[]{
    const currentName=d.name.trim()||"Your Pokémon";
    const generated=evolutionNames(d.name.trim()||"Sparkit",d.type);
    const babyName=d.evolvesFrom.trim()||generated.evolvesFrom, futureName=d.evolvesTo.trim()||generated.evolvesTo;
    const scale=(n:number,f:number,max:number)=>clamp(Math.round(n*f),25,max);
    return [
      {...d,name:babyName,level:Math.max(1,d.level-8),hp:scale(d.hp,.72,170),attack:scale(d.attack,.72,125),defense:scale(d.defense,.76,125),speed:scale(d.speed,.84,125),
        rarity:"Common",eyes:"happy",accessory:d.accessory==="crown"?"star":d.accessory,cardFinish:"classic",favorite:false,evolvesFrom:"",evolvesTo:currentName,
        moveTwo:`${d.moveOne} Practice`.slice(0,28),description:`${babyName} is the tiny first form of ${currentName}. It practises its best move on puddles, pillows and very patient friends.`},
      {...d,name:currentName,evolvesFrom:babyName,evolvesTo:futureName},
      {...d,name:futureName,level:Math.min(100,d.level+14),hp:scale(d.hp,1.22,190),attack:scale(d.attack,1.24,140),defense:scale(d.defense,1.2,140),speed:scale(d.speed,1.14,140),
        rarity:d.rarity==="Legendary"?"Legendary":"Ultra Rare",eyes:"sparkle",accessory:"crown",cardFinish:d.cardFinish==="galaxy"?"galaxy":"champion",favorite:false,
        evolvesFrom:currentName,evolvesTo:"",moveTwo:`Mega ${d.moveTwo}`.slice(0,28),
        description:`${futureName} is what ${currentName} dreams of becoming: bigger, braver, and still absolutely certain that snacks solve most problems.`},
    ];
  }
  async function saveFamily(){
    if(editing) return;
    if(d.name.trim().length<2){ setErr("Give the middle form a name first, then the Lab can build its whole family."); setTab("story"); sfx.error(); return; }
    setFamilySaving(true); setErr("");
    try{
      const family=familyDesigns();
      if(!family[1].description) family[1]={...family[1],description:pick(STORIES)(family[1].name)};
      const r=await api("/api/cards",{method:"POST",body:JSON.stringify({action:"family",cards:family})});
      onFamilySaved?.(r.cards,r.xp); setD(family[1]); setSnapshot(JSON.stringify(family[1])); setFamilyDone(true); sfx.catch(); setTimeout(()=>sfx.levelUp(),500);
    }catch(e){ setErr(e instanceof Error?e.message:"The evolution machine got hiccups. Try again."); sfx.error(); }
    setFamilySaving(false);
  }
  const slider=(label:string,key:"hp"|"attack"|"defense"|"speed",Icon:typeof Heart,color:string,min:number,max:number,hint:string)=>(
    <div>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl text-white" style={{background:color}}><Icon size={16}/></span>
        <span className="flex-1"><b className="font-display block leading-none">{label}</b><span className="text-[11px] font-bold text-slate-400">{hint}</span></span>
        <b className="font-display w-12 rounded-xl bg-slate-100 py-1 text-center text-lg">{d[key]}</b>
      </div>
      <input type="range" min={min} max={max} value={d[key]} onChange={e=>set({[key]:Number(e.target.value)} as Partial<Draft>)} className="mt-2 w-full"/>
    </div>
  );
  const swatches=(value:string,key:"bodyColor"|"accentColor")=>(
    <div className="flex flex-wrap gap-1.5">
      {COLORS.map(c=><button key={c} aria-label={c} onClick={()=>{set({[key]:c} as Partial<Draft>);sfx.click()}} className={`h-8 w-8 rounded-full transition hover:scale-115 ${value===c?"ring-[3px] ring-slate-900 ring-offset-2 scale-110":"ring-1 ring-black/15"}`} style={{background:c}}/>)}
      <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full bg-white text-lg font-black text-slate-400 ring-1 ring-slate-300" title="Pick any colour">+
        <input type="color" value={value} onChange={e=>set({[key]:e.target.value} as Partial<Draft>)} className="absolute inset-0 cursor-pointer opacity-0"/></label>
    </div>
  );
  const pill=(active:boolean)=>`rounded-full px-4 py-2 text-sm font-black transition hover:-translate-y-0.5 ${active?"bg-slate-900 text-white":"bg-slate-100 text-slate-600 hover:bg-slate-200"}`;
  const crySeed=(d.name.length*17+d.hp+d.level*3)||133;

  return (
    <div className="anim-rise space-y-5">
      {/* ---------- studio banner + challenge ---------- */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#172B4D] text-white shadow-lg">
        <div className="dots-light absolute inset-0"/>
        <div className="relative grid gap-5 p-5 sm:p-6 xl:grid-cols-[1fr_380px]">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.24em] text-[#FFCB05]"><Wand2 size={14}/> Create Lab · Studio Edition</p>
            <h2 className="font-display mt-1.5 text-[32px] font-extrabold leading-[1.02] sm:text-4xl">{editing?`Redesign ${editing.name}, properly this time.`:"Invent it. Save the draft. Evolve the whole family."}</h2>
            <p className="mt-2 max-w-xl font-semibold leading-relaxed text-blue-100">Ten body shapes, painted patterns, dual types, special abilities, illustrated habitats, holographic finishes and a voice you choose — then keep every half-finished idea on your own draft shelf.</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {!editing && <button onClick={()=>{replaceDesign(blankDraft(),null,true);setTab("look");setStatus("A clean sheet of paper. What will it become?");sfx.pop()}} className="flex items-center gap-2 rounded-full bg-white px-5 py-3 font-black text-slate-900 transition hover:bg-[#FFF3B0]"><FilePlus2 size={17}/> Blank design</button>}
              <button onClick={surpriseMe} className="flex items-center gap-2 rounded-full bg-[#FFCB05] px-5 py-3 font-black text-slate-900 shadow-[0_4px_0_#B45309] transition active:translate-y-1 active:shadow-none"><Dices size={18}/> Surprise me!</button>
              <button onClick={saveDraft} disabled={savingDraft} className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 font-black ring-1 ring-white/25 transition hover:bg-white/20 disabled:opacity-60">
                {savingDraft?<Loader2 size={17} className="animate-spin"/>:<Save size={17}/>} {activeDraftId?"Update draft":"Save as draft"}{dirty&&<span className="h-2 w-2 rounded-full bg-[#FFCB05]"/>}
              </button>
            </div>
            {status && <p className="anim-pop mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3.5 py-1.5 text-[13px] font-black text-blue-100"><Check size={14} className="text-green-400"/>{status}</p>}
          </div>
          {!editing && <div className="rounded-[24px] bg-white p-4 text-slate-900 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FFF3B0] text-amber-600"><Trophy size={21}/></span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-[.2em] text-slate-400">Design challenge {challengeIdx+1} of {CHALLENGES.length}</p>
                <h3 className="font-display text-xl font-extrabold leading-tight">{challenge.title}</h3>
              </div>
              <button onClick={()=>{setChallengeIdx((challengeIdx+1)%CHALLENGES.length);sfx.flip()}} title="Next challenge" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><RefreshCw size={16}/></button>
            </div>
            <p className="mt-2 text-sm font-semibold leading-snug text-slate-500">{challenge.prompt}</p>
            <div className="mt-3 space-y-1.5">
              {challenge.checks.map(c=>{const done=c.test(d); return <p key={c.label} className={`flex items-center gap-2 text-[13px] font-black ${done?"text-green-600":"text-slate-400"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full ${done?"bg-green-500 text-white":"bg-slate-100"}`}>{done&&<Check size={12} strokeWidth={3.5}/>}</span>{c.label}</p>})}
            </div>
            <button onClick={()=>{set(challenge.setup);setStatus("Challenge set up in the Lab — the rest is yours!");sfx.sparkle()}}
              className="mt-3.5 w-full rounded-full bg-slate-900 py-2.5 text-sm font-black text-white transition hover:brightness-125">
              {challengeDone===challenge.checks.length?"Challenge complete — brilliant!":`Set it up for me · ${challengeDone}/${challenge.checks.length}`}
            </button>
          </div>}
        </div>
      </section>

      {/* ---------- recipes ---------- */}
      {!editing && <section>
        <div className="mb-2.5 flex items-end justify-between gap-3">
          <div><h3 className="font-display text-[22px] font-extrabold leading-none">Start from a recipe</h3>
          <p className="text-sm font-bold text-slate-400">Fully finished starting points — change absolutely everything.</p></div>
          <span className="hidden shrink-0 items-center gap-1 text-xs font-black text-slate-300 sm:flex">Scroll <ChevronRight size={14}/></span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {RECIPES.map((recipe,i)=>(
            <button key={recipe.title} onClick={()=>{replaceDesign(recipe.draft);setTab("look");setStatus(`${recipe.title} is on the workbench.`);sfx.cry(recipe.draft.hp,recipe.draft.cryStyle)}}
              className="anim-rise group w-[196px] shrink-0 overflow-hidden rounded-[24px] bg-white text-left ring-1 ring-slate-200/80 transition hover:-translate-y-1.5 hover:shadow-xl" style={{animationDelay:`${i*55}ms`}}>
              <span className="relative block h-[118px] overflow-hidden">
                <HabitatScene habitat={recipe.draft.habitat} className="absolute inset-0 h-full w-full"/>
                <CreatureArt card={recipe.draft} className="anim-bob absolute inset-0 m-auto h-[112px] w-[112px] transition group-hover:scale-110"/>
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-black text-slate-600">RECIPE {i+1}</span>
              </span>
              <span className="block p-3.5">
                <b className="font-display block truncate text-[17px] font-extrabold leading-tight">{recipe.title}</b>
                <span className="text-xs font-bold text-slate-400">{recipe.blurb}</span>
              </span>
            </button>))}
        </div>
      </section>}

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_400px]">
        <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1.5">
              <button onClick={undo} disabled={!past.length} title="Undo" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 transition enabled:hover:bg-slate-200 disabled:opacity-35"><Undo2 size={17}/></button>
              <button onClick={redo} disabled={!future.length} title="Redo" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 transition enabled:hover:bg-slate-200 disabled:opacity-35"><Redo2 size={17}/></button>
            </div>
            <button onClick={()=>{set({bodyColor:pick(COLORS.slice(0,14)),accentColor:pick(COLORS),pattern:pick(PATTERNS)[0]});sfx.sparkle()}} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-4 py-2.5 text-sm font-black hover:bg-[#FFF3B0]"><Shuffle size={15}/> Remix colours</button>
            <span className="ml-auto flex items-center gap-2 text-sm font-black text-slate-400">
              <span className={`h-2.5 w-2.5 rounded-full ${dirty?"bg-amber-400":"bg-green-500"}`}/>
              {activeDraftId?`Editing “${drafts.find(x=>x.id===activeDraftId)?.title||"draft"}”`:dirty?"Unsaved design":"Design saved"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2">
            {([["look","1 · Look"],["powers","2 · Powers"],["story","3 · Story"],["evolution","4 · Evolution"]] as const).map(([k,l])=>(
              <button key={k} onClick={()=>{setTab(k);sfx.click()}} className={`font-display rounded-full px-1 py-2.5 text-[13px] font-extrabold transition sm:text-[15px] ${tab===k?"bg-[#FFCB05] text-slate-900 shadow-[0_3px_0_#B45309]":"bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>{l}</button>))}
          </div>

          {tab==="look" && <div className="anim-rise mt-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-extrabold">Body shape <span className="text-sm font-bold text-slate-400">· ten to choose from now</span></h3>
              <div className="mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {SHAPES.map(([k,l])=>(
                  <button key={k} onClick={()=>{set({bodyShape:k});sfx.pop()}} className={`rounded-3xl p-2 transition hover:-translate-y-1 ${d.bodyShape===k?"bg-[#FFF3B0] ring-[3px] ring-slate-900":"bg-slate-50 ring-1 ring-slate-200"}`}>
                    <CustomCreature look={{bodyShape:k,bodyColor:d.bodyColor,accentColor:d.accentColor,eyes:d.eyes,accessory:"none",pattern:d.pattern}} className="mx-auto h-16 w-16"/>
                    <span className="block text-xs font-black">{l}</span>
                  </button>))}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><h3 className="font-display mb-2 text-lg font-extrabold">Body colour</h3>{swatches(d.bodyColor,"bodyColor")}</div>
              <div><h3 className="font-display mb-2 text-lg font-extrabold">Cheeks, pattern & details</h3>{swatches(d.accentColor,"accentColor")}</div>
            </div>
            <div><h3 className="font-display mb-2 text-lg font-extrabold">Painted pattern</h3>
              <div className="flex flex-wrap gap-2">{PATTERNS.map(([k,l])=><button key={k} onClick={()=>{set({pattern:k});sfx.click()}} className={pill(d.pattern===k)}>{l}</button>)}</div></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><h3 className="font-display mb-2 text-lg font-extrabold">Eyes</h3>
                <div className="flex flex-wrap gap-2">{EYES.map(([k,l])=><button key={k} onClick={()=>{set({eyes:k});sfx.click()}} className={pill(d.eyes===k)}>{l}</button>)}</div></div>
              <div><h3 className="font-display mb-2 text-lg font-extrabold">Finishing touch</h3>
                <div className="flex flex-wrap gap-2">{ACC.map(([k,l])=><button key={k} onClick={()=>{set({accessory:k});sfx.click()}} className={pill(d.accessory===k)}>{l}</button>)}</div></div>
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold">Where does it live?</h3>
              <p className="text-sm font-bold text-slate-400">This becomes the illustrated scene behind your Pokémon on the card.</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-4">
                {HABITATS.map(([name,blurb])=>(
                  <button key={name} onClick={()=>{set({habitat:name});sfx.pop()}} className={`overflow-hidden rounded-3xl text-left transition hover:-translate-y-1 ${d.habitat===name?"ring-[3px] ring-slate-900":"ring-1 ring-slate-200"}`}>
                    <span className="relative block h-[68px]"><HabitatScene habitat={name} className="absolute inset-0 h-full w-full"/>
                      {d.habitat===name&&<span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-white"><Check size={14}/></span>}</span>
                    <span className="block bg-white px-3 py-2"><b className="block truncate text-sm font-black leading-tight">{name}</b><span className="text-[11px] font-bold text-slate-400">{blurb}</span></span>
                  </button>))}
              </div>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <h3 className="font-display text-lg font-extrabold">Card finish</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {Object.entries(CARD_FINISHES).map(([k,f])=>(
                    <button key={k} onClick={()=>{set({cardFinish:k});sfx.flip()}} className={`rounded-2xl p-[5px] text-left transition hover:-translate-y-0.5 ${d.cardFinish===k?"ring-[3px] ring-slate-900 ring-offset-1":"ring-1 ring-black/10"}`} style={{background:f.frame}}>
                      <span className="block rounded-[11px] bg-white px-3 py-2"><b className="block text-[13px] font-black leading-tight">{f.label}</b><span className="text-[11px] font-bold leading-tight text-slate-400">{f.note}</span></span>
                    </button>))}
                </div>
              </div>
              <div>
                <h3 className="font-display flex items-center gap-2 text-lg font-extrabold"><Volume2 size={18} className="text-[#2A75BB]"/> Its voice</h3>
                <p className="text-sm font-bold text-slate-400">Tap one to hear it. This is the cry used in battles, too.</p>
                <div className="mt-2.5 flex flex-wrap gap-2">{CRIES.map(([k,l])=><button key={k} onClick={()=>{set({cryStyle:k});sfx.cry(crySeed,k)}} className={pill(d.cryStyle===k)}>{l}</button>)}</div>
              </div>
            </div>
            <button onClick={()=>setTab("powers")} className="font-display w-full rounded-full bg-[#2A75BB] py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_#1E3A5F] transition hover:brightness-110 active:translate-y-1 active:shadow-none">Looking good! Now the powers →</button>
          </div>}

          {tab==="powers" && <div className="anim-rise mt-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-extrabold">Main type <span className="text-sm font-bold text-slate-400">— decides its moves and battle sound</span></h3>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
                {Object.entries(TYPES).map(([t,info])=>(
                  <button key={t} onClick={()=>{const m=pick(MOVE_HINTS[t]); set({type:t,secondaryType:d.secondaryType===t?"None":d.secondaryType,moveOne:m[0],moveTwo:m[1],ability:d.ability||ABILITIES[t][0]}); sfx.attack(t)}}
                    className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-[13px] font-black text-white transition hover:-translate-y-1 ${d.type===t?"ring-[3px] ring-slate-900 ring-offset-2 scale-[1.04]":"opacity-80 hover:opacity-100"}`}
                    style={{background:info.color,color:t==="Electric"?"#3B2E00":"#fff"}}>
                    <TypeIcon type={t} size={20}/>{t}
                  </button>))}
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-slate-400"><Lightbulb size={14}/> Tapping a type plays its battle sound. Go on, try Electric.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
              <h3 className="font-display text-lg font-extrabold">Second type <span className="text-sm font-bold text-slate-400">· optional, but very cool</span></h3>
              <p className="text-sm font-semibold text-slate-500">A Water / Fairy Pokémon can land super-effective hits with either side of its personality. The Arena will tell you which type did the work.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button onClick={()=>set({secondaryType:"None"})} className={pill(d.secondaryType==="None")}>Just {d.type}</button>
                {Object.keys(TYPES).filter(t=>t!==d.type).map(t=>(
                  <button key={t} onClick={()=>{set({secondaryType:t});sfx.attack(t)}} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-black text-white transition hover:-translate-y-0.5 ${d.secondaryType===t?"ring-[3px] ring-slate-900 ring-offset-1":"opacity-75 hover:opacity-100"}`}
                    style={{background:TYPES[t].color,color:t==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={t} size={14}/>{t}</button>))}
              </div>
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold">Battle style</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([["All-rounder","Good at everything",{hp:112,attack:78,defense:76,speed:74}],["Super tough","A brick wall with feelings",{hp:158,attack:72,defense:116,speed:38}],["Big hitter","Ends fights quickly",{hp:96,attack:118,defense:58,speed:78}],["Zoomy","Blink and it's behind you",{hp:88,attack:86,defense:60,speed:124}]] as [string,string,Partial<Draft>][]).map(([label,blurb,stats])=>(
                  <button key={label} onClick={()=>{set(stats);sfx.levelUp()}} className="rounded-3xl bg-slate-50 p-3.5 text-left ring-1 ring-slate-200 transition hover:-translate-y-1 hover:bg-[#FFF3B0]">
                    <b className="font-display block font-extrabold leading-tight">{label}</b><span className="text-xs font-bold text-slate-400">{blurb}</span>
                  </button>))}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {slider("Health (HP)","hp",Heart,"#3FB950",40,180,"How many hits it can take")}
              {slider("Attack","attack",Swords,"#EE1515",25,130,"How hard its moves land")}
              {slider("Defense","defense",Shield,"#2A75BB",25,130,"How well it shrugs off hits")}
              {slider("Speed","speed",Wind,"#0891B2",20,130,"How zoomy it is")}
            </div>
            <div className="flex items-center gap-4 rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <div className="flex-1">
                <div className="flex justify-between text-sm font-black"><span>Power rating</span><span>{power<60?"Cute and cozy":power<80?"A real battler":power<100?"Gym Leader material":"LEGENDARY?!"}</span></div>
                <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#FFCB05] transition-all duration-300" style={{width:`${Math.min(100,power/1.15)}%`}}/></div>
                <p className="mt-1.5 text-xs font-bold text-slate-400">{power>105?"The Professor has raised an eyebrow. This will be a very short battle.":power<55?"Mostly here for cuddles, and honestly? Respect.":"Nicely balanced — the Arena will give it a proper fight."}</p>
              </div>
              <b className="font-display text-4xl font-extrabold">{power}</b>
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold">Special ability</h3>
                <button onClick={()=>{set({ability:pick(ABILITIES[d.type]||ABILITIES.Normal)});sfx.sparkle()}} className="flex items-center gap-1.5 text-sm font-black text-[#2A75BB] hover:underline"><Sparkles size={14}/> Suggest one for {d.type}</button>
              </div>
              <input value={d.ability} onChange={e=>set({ability:e.target.value})} maxLength={120} placeholder="Bubble Taxi · Can carry a whole picnic inside one enormous bubble"
                className="mt-2 w-full rounded-2xl bg-slate-50 px-4 py-3.5 font-bold outline-none ring-2 ring-slate-200 placeholder:font-semibold placeholder:text-slate-300 focus:bg-white focus:ring-[#FFCB05]"/>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block"><span className="text-sm font-black text-slate-500">Quick move</span>
                <input value={d.moveOne} onChange={e=>set({moveOne:e.target.value})} maxLength={28} className="mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3 font-bold outline-none ring-2 ring-slate-200 focus:ring-[#FFCB05]"/></label>
              <label className="block"><span className="text-sm font-black text-slate-500">Big move</span>
                <input value={d.moveTwo} onChange={e=>set({moveTwo:e.target.value})} maxLength={28} className="mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3 font-bold outline-none ring-2 ring-slate-200 focus:ring-[#FFCB05]"/></label>
              <label className="block"><span className="text-sm font-black text-slate-500">Rarity</span>
                <select value={d.rarity} onChange={e=>set({rarity:e.target.value})} className="mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3 font-bold outline-none ring-2 ring-slate-200 focus:ring-[#FFCB05]">
                  {["Common","Rare","Ultra Rare","Legendary"].map(r=><option key={r}>{r}</option>)}</select></label>
            </div>
            <button onClick={()=>{const m=pick(MOVE_HINTS[d.type]);set({moveOne:m[0],moveTwo:m[1]});sfx.sparkle()}} className="flex items-center gap-2 text-sm font-black text-[#2A75BB] hover:underline"><Wand2 size={15}/> Invent move names for me</button>
            <button onClick={()=>setTab("story")} className="font-display w-full rounded-full bg-[#2A75BB] py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_#1E3A5F] transition hover:brightness-110 active:translate-y-1 active:shadow-none">Now give it a name →</button>
          </div>}

          {tab==="story" && <div className="anim-rise mt-6 space-y-5">
            <div>
              <span className="font-display text-lg font-extrabold">What&apos;s it called?</span>
              <div className="mt-2 flex gap-2">
                <input value={d.name} onChange={e=>set({name:e.target.value})} maxLength={24} placeholder="Sparkit, Bubblo, Captain Waffle…"
                  className="font-display min-w-0 flex-1 rounded-2xl bg-slate-50 px-5 py-3.5 text-2xl font-extrabold outline-none ring-2 ring-slate-200 placeholder:text-lg placeholder:font-bold placeholder:text-slate-300 focus:bg-white focus:ring-[#FFCB05]"/>
                <button onClick={inventName} className="flex shrink-0 items-center gap-2 rounded-2xl bg-[#FFCB05] px-4 font-black shadow-[0_4px_0_#B45309] transition active:translate-y-1 active:shadow-none"><Dices size={19}/> <span className="hidden sm:inline">Invent one</span></button>
              </div>
            </div>
            <div>
              <span className="font-display text-lg font-extrabold">Personality</span>
              <div className="mt-2 flex flex-wrap gap-2">{PERSONALITIES.map(p=><button key={p} onClick={()=>{set({personality:p});sfx.click()}} className={pill(d.personality===p)}>{p}</button>)}</div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-lg font-extrabold">The story on the back of the card</span>
                <button onClick={()=>{set({description:pick(STORIES)(d.name.trim()||"Your Pokémon")});sfx.sparkle()}} className="flex shrink-0 items-center gap-1.5 text-sm font-black text-[#2A75BB] hover:underline"><Sparkles size={14}/> Write one for me</button>
              </div>
              <textarea value={d.description} onChange={e=>set({description:e.target.value})} rows={4} maxLength={260}
                placeholder="Where did it come from? What does it love? What's the silliest thing it has ever done?"
                className="mt-2 w-full resize-none rounded-2xl bg-slate-50 px-4 py-3 font-semibold leading-relaxed outline-none ring-2 ring-slate-200 placeholder:text-slate-300 focus:bg-white focus:ring-[#FFCB05]"/>
              <p className="text-right text-xs font-bold text-slate-300">{d.description.length} / 260</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-3"><span className="text-sm font-black text-slate-500">Starting level</span>
                <input type="number" min={1} max={100} value={d.level} onChange={e=>set({level:Math.max(1,Math.min(100,Number(e.target.value)||1))})} className="w-20 rounded-xl bg-slate-50 px-3 py-2 text-center font-black outline-none ring-2 ring-slate-200"/></label>
              <div className="min-w-[220px] flex-1 rounded-2xl bg-[#FFF6DE] px-4 py-3 text-sm font-bold text-amber-800">
                <b>Design {completion(d)}% finished.</b> {completion(d)===100?"Name, story, ability, moves, look and evolution — that's a real card.":"The meter counts a name, story, ability, moves, a look, and both evolutions."}
              </div>
            </div>
            <button onClick={()=>setTab("evolution")} className="font-display w-full rounded-full bg-[#2A75BB] py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_#1E3A5F] transition hover:brightness-110 active:translate-y-1 active:shadow-none">Meet its evolution family →</button>
          </div>}

          {tab==="evolution" && <div className="anim-rise mt-6 space-y-5">
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-[240px] flex-1">
                <h3 className="font-display text-xl font-extrabold">One idea, three cards</h3>
                <p className="font-semibold text-slate-500">The Lab builds a tiny first form and a mighty future form around your design. Save them together and all three land in your card box, ready to battle.</p>
              </div>
              <button onClick={()=>{const n=d.name.trim()||cap(pick(NAME_BITS[d.type])+pick(ENDINGS));set({name:n,...evolutionNames(n,d.type)});sfx.sparkle()}} className="flex items-center gap-2 rounded-full bg-[#FFCB05] px-5 py-3 font-black shadow-[0_4px_0_#B45309] active:translate-y-1 active:shadow-none"><Wand2 size={17}/> Invent family names</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="text-sm font-black text-slate-500">Evolves from (baby form)</span>
                <input value={d.evolvesFrom} onChange={e=>set({evolvesFrom:e.target.value})} maxLength={24} placeholder="Pondlet" className="font-display mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3 text-xl font-extrabold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]"/></label>
              <label className="block"><span className="text-sm font-black text-slate-500">Evolves into (future form)</span>
                <input value={d.evolvesTo} onChange={e=>set({evolvesTo:e.target.value})} maxLength={24} placeholder="Cosmolotl" className="font-display mt-1 w-full rounded-2xl bg-slate-50 px-4 py-3 text-xl font-extrabold outline-none ring-2 ring-slate-200 focus:bg-white focus:ring-[#FFCB05]"/></label>
            </div>
            <div className="relative overflow-hidden rounded-[26px] bg-[#172B4D] p-4 sm:p-5">
              <div className="dots-light absolute inset-0"/>
              <div className="relative grid grid-cols-3 items-end gap-2 sm:gap-3">
                {familyDesigns().map((stage,i)=>(
                  <div key={i} className="relative text-center">
                    {i<2 && <ChevronRight className="absolute -right-3 top-1/3 z-10 text-[#FFCB05] sm:-right-4" size={26} strokeWidth={3.5}/>}
                    <div className={`relative mx-auto overflow-hidden rounded-[22px] ring-2 ${i===1?"ring-[#FFCB05]":"ring-white/25"}`} style={{height:i===0?132:i===1?164:184}}>
                      <HabitatScene habitat={stage.habitat} className="absolute inset-0 h-full w-full"/>
                      <CreatureArt card={stage} className={`anim-bob absolute inset-0 m-auto ${i===0?"h-24 w-24":i===1?"h-36 w-36":"h-44 w-44"}`}/>
                      <span className="absolute left-2 top-2 rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">{["Baby","Yours","Future"][i]}</span>
                    </div>
                    <b className="font-display mt-2.5 block truncate text-lg font-extrabold leading-tight text-white">{stage.name}</b>
                    <span className="text-xs font-black text-blue-200">Lv. {stage.level} · HP {stage.hp} · {stage.rarity}</span>
                    <span className="mt-1 block truncate text-[11px] font-bold text-blue-300">{stage.moveTwo}</span>
                  </div>))}
              </div>
            </div>
            {familyDone ? (
              <div className="anim-pop flex flex-wrap items-center gap-3 rounded-3xl bg-green-50 p-4 ring-2 ring-green-200">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-green-500 text-white"><Layers/></span>
                <p className="min-w-[200px] flex-1 font-black text-green-800">The whole family is in your card box! (+60 XP)<span className="block text-sm font-bold text-green-600">The future form is wearing a crown. It earned it.</span></p>
                <button onClick={onBattle} className="font-display flex items-center gap-2 rounded-full bg-[#EE1515] px-6 py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#991B1B] active:translate-y-1 active:shadow-none"><Swords size={18}/> Battle with {d.name}!</button>
              </div>
            ) : (
              <button onClick={saveFamily} disabled={familySaving||!!editing} className="font-display flex w-full items-center justify-center gap-2 rounded-full bg-[#172B4D] py-4 text-xl font-extrabold text-white shadow-[0_5px_0_rgba(23,43,77,.35)] transition enabled:hover:brightness-125 enabled:active:translate-y-1 enabled:active:shadow-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">
                {familySaving?<Loader2 className="animate-spin"/>:<Sparkles size={20}/>}
                {editing?"Finish redesigning this card first":"Save all three evolution cards · +60 XP"}
              </button>
            )}
            <p className="flex items-start gap-2 text-sm font-semibold text-slate-400"><Lightbulb size={16} className="mt-0.5 shrink-0"/>Prefer just one card? No problem — the big green button below saves only the middle form, with its family written into the Lab profile.</p>
          </div>}

          {err && <p className="anim-pop mt-5 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-600 ring-1 ring-red-200">{err}</p>}
          {saved ? (
            <div className="anim-pop mt-6 flex flex-wrap items-center gap-3 rounded-3xl bg-green-50 p-4 ring-2 ring-green-200">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-green-500 text-white"><Check/></span>
              <p className="min-w-[180px] flex-1 font-black text-green-800">{d.name} is in your card box! {editing?"":"(+30 XP for inventing)"}<span className="block text-sm font-bold text-green-600">Want to see what it can do?</span></p>
              <button onClick={onBattle} className="font-display flex items-center gap-2 rounded-full bg-[#EE1515] px-6 py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#991B1B] active:translate-y-1 active:shadow-none"><Swords size={18}/> Battle with {d.name}!</button>
              <button onClick={()=>{replaceDesign(blankDraft(),null,true);setTab("look")}} className="rounded-full bg-white px-5 py-3 font-black ring-2 ring-slate-200">Make another</button>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button onClick={save} disabled={saving} className="font-display flex min-w-[240px] flex-1 items-center justify-center gap-2 rounded-full bg-[#3FB950] py-4 text-xl font-extrabold text-white shadow-[0_6px_0_#166534] transition hover:brightness-110 active:translate-y-1.5 active:shadow-none disabled:opacity-60 sm:text-2xl">
                {saving?<Loader2 className="animate-spin"/>:<Save size={22}/>} {editing?"Save changes":"Catch it! Add to my cards"}
              </button>
              <button onClick={saveDraft} disabled={savingDraft} className="flex items-center justify-center gap-2 rounded-full bg-slate-100 px-6 py-4 font-black transition hover:bg-[#FFF3B0] disabled:opacity-60">
                {savingDraft?<Loader2 size={18} className="animate-spin"/>:<FolderOpen size={18}/>} Draft{dirty&&<span className="h-2 w-2 rounded-full bg-amber-400"/>}
              </button>
            </div>
          )}
        </section>

        {/* ---------- live preview ---------- */}
        <aside className="sticky top-6">
          <div className="relative overflow-hidden rounded-[28px] bg-[#1E3A5F] p-6">
            <div className="dots-light absolute inset-0"/>
            <div className="relative flex items-center justify-between">
              <p className="text-xs font-black uppercase tracking-[.25em] text-[#FFCB05]">Live card preview</p>
              <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-black text-white">{completion(d)}% finished</span>
            </div>
            <div className="relative mt-2.5 h-2.5 overflow-hidden rounded-full bg-black/30"><div className="h-full rounded-full bg-[#3FB950] transition-all duration-500" style={{width:`${completion(d)}%`}}/></div>
            <div className="relative mx-auto mt-4 flex justify-center" key={d.bodyShape+d.type+d.habitat+d.cardFinish}><div className="anim-pop w-full max-w-[320px]"><TradingCard card={preview} large/></div></div>
            <div className="relative mt-4 flex flex-wrap justify-center gap-1.5">
              {[d.habitat,CARD_FINISHES[d.cardFinish]?.label||"Classic",`${CRIES.find(c=>c[0]===d.cryStyle)?.[1]||"Chirpy"} voice`,d.pattern==="none"?"No pattern":`${cap(d.pattern)} pattern`].map(chip=>(
                <span key={chip} className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-black text-blue-100 ring-1 ring-white/15">{chip}</span>))}
            </div>
            <button onClick={()=>sfx.cry(crySeed,d.cryStyle)} className="relative mx-auto mt-4 flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 font-black text-white ring-1 ring-white/30 transition hover:bg-white/20"><Volume2 size={16}/> Hear {d.name.trim()||"its"} cry</button>
            <div className="relative mt-5 grid grid-cols-4 gap-2 text-center text-white">
              {([["HP",d.hp],["ATK",d.attack],["DEF",d.defense],["SPD",d.speed]] as [string,number][]).map(([l,v])=>(
                <div key={l} className="rounded-2xl bg-white/10 py-2"><b className="font-display block text-xl leading-none">{v}</b><span className="text-[10px] font-black tracking-widest text-blue-200">{l}</span></div>))}
            </div>
          </div>
          <p className="mt-3 px-2 text-center text-sm font-semibold text-slate-400">Your invention keeps its habitat, foil, ability and voice everywhere — collection, teams and the Arena included.</p>
        </aside>
      </div>

      {/* ---------- draft shelf ---------- */}
      <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/80 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#172B4D] text-[#FFCB05]"><FolderOpen size={22}/></span>
          <div className="min-w-[220px] flex-1">
            <h3 className="font-display text-[24px] font-extrabold leading-none">My draft shelf {drafts.length>0&&<span className="text-slate-300">· {drafts.length}</span>}</h3>
            <p className="mt-0.5 text-sm font-bold text-slate-400">Half-finished ideas live here, saved to your account. Open one, remix a copy, or share a design code with a friend.</p>
          </div>
          <button onClick={async()=>{
              const code=encodeDesign(d); setImportCode(code);
              try{ await navigator.clipboard.writeText(code); setStatus("Design code copied — send it to a friend!"); }
              catch{ setStatus("Design code is in the box below — copy it from there."); }
              sfx.sparkle();
            }} className="flex items-center gap-2 rounded-full bg-slate-100 px-5 py-3 text-sm font-black hover:bg-[#FFF3B0]"><ClipboardCopy size={16}/> Copy design code</button>
          <button onClick={saveDraft} disabled={savingDraft} className="flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-black text-white disabled:opacity-60">{savingDraft?<Loader2 size={16} className="animate-spin"/>:<Save size={16}/>} Save current</button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <input value={importCode} onChange={e=>setImportCode(e.target.value)} placeholder="Paste a friend's design code here…"
            className="min-w-[240px] flex-1 rounded-full bg-slate-50 px-5 py-3 text-sm font-bold outline-none ring-2 ring-slate-200 placeholder:font-semibold placeholder:text-slate-300 focus:bg-white focus:ring-[#FFCB05]"/>
          <button disabled={!importCode.trim()} onClick={()=>{
              try{ const next=decodeDesign(importCode); replaceDesign(next); setStatus(`Imported ${next.name||"a mystery design"} onto the workbench!`); setErr(""); sfx.levelUp(); window.scrollTo({top:0,behavior:"smooth"}); }
              catch{ setErr("That design code looks a bit squashed. Check you copied the whole thing."); sfx.error(); }
            }} className="flex items-center gap-2 rounded-full bg-[#2A75BB] px-5 py-3 text-sm font-black text-white disabled:opacity-40"><Import size={16}/> Import design</button>
        </div>

        {draftsLoading ? (
          <div className="mt-5 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {[0,1,2].map(i=><div key={i} className="animate-pulse rounded-[24px] bg-slate-50 p-4" style={{animationDelay:`${i*100}ms`}}>
              <div className="flex gap-4"><div className="h-24 w-24 rounded-3xl bg-slate-200/70"/><div className="flex-1"><div className="h-5 w-3/4 rounded-full bg-slate-200"/><div className="mt-2.5 h-3.5 w-1/2 rounded-full bg-slate-200/70"/><div className="mt-5 h-3 rounded-full bg-slate-200/70"/></div></div>
            </div>)}
          </div>
        ) : draftsError ? (
          <p className="mt-5 rounded-3xl bg-red-50 px-5 py-4 font-bold text-red-600 ring-1 ring-red-200">{draftsError} Refresh the page and your ideas should be back.</p>
        ) : !drafts.length ? (
          <div className="mt-5 rounded-[24px] border-[3px] border-dashed border-slate-200 px-6 py-10 text-center">
            <CustomCreature look={{bodyShape:"mushroom",bodyColor:"#FFF7DE",accentColor:"#3FB950",eyes:"sleepy",accessory:"flower",pattern:"spots"}} className="anim-bob mx-auto h-24 w-24"/>
            <h4 className="font-display mt-2 text-xl font-extrabold">A very tidy, very empty shelf</h4>
            <p className="mx-auto mt-1 max-w-sm text-sm font-semibold text-slate-400">Start a design, press “Save current”, and future you will be extremely grateful.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {drafts.map((record,i)=>{
              let parsed=blankDraft(); try{ parsed=safeDraft(JSON.parse(record.data)); }catch{}
              const done=completion(parsed), active=record.id===activeDraftId;
              return <article key={record.id} className={`anim-rise overflow-hidden rounded-[24px] ring-1 transition hover:-translate-y-1 hover:shadow-lg ${active?"bg-[#FFF9E8] ring-[3px] ring-[#FFCB05]":"bg-slate-50 ring-slate-200/80"}`} style={{animationDelay:`${i*55}ms`}}>
                <div className="flex gap-3.5 p-4">
                  <button onClick={()=>{replaceDesign(parsed,record.id,true);setStatus(`Opened “${record.title}”.`);sfx.cry(parsed.hp,parsed.cryStyle);window.scrollTo({top:0,behavior:"smooth"})}}
                    className="relative h-[104px] w-[104px] shrink-0 overflow-hidden rounded-3xl ring-1 ring-black/10">
                    <HabitatScene habitat={parsed.habitat} className="absolute inset-0 h-full w-full"/>
                    <CreatureArt card={parsed} className="anim-bob absolute inset-0 m-auto h-[98px] w-[98px]"/>
                  </button>
                  <div className="min-w-0 flex-1">
                    {renaming===record.id ? (
                      <span className="flex gap-1.5">
                        <input autoFocus value={renameValue} onChange={e=>setRenameValue(e.target.value)} maxLength={60}
                          onKeyDown={e=>{if(e.key==="Enter") renameDraft(record); if(e.key==="Escape") setRenaming(null)}}
                          className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-sm font-black outline-none ring-2 ring-[#FFCB05]"/>
                        <button onClick={()=>renameDraft(record)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-500 text-white"><Check size={16}/></button>
                      </span>
                    ) : <b className="font-display block truncate text-[18px] font-extrabold leading-tight">{record.title}</b>}
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-black text-slate-400">
                      <span className="flex items-center gap-1"><TypeIcon type={parsed.type} size={12}/>{parsed.type}{parsed.secondaryType!=="None"?` / ${parsed.secondaryType}`:""}</span>
                      · {SHAPES.find(s=>s[0]===parsed.bodyShape)?.[1]||"Pokémon"}
                      {active&&<span className="rounded-full bg-[#FFCB05] px-2 py-0.5 text-[10px] text-amber-900">ON THE WORKBENCH</span>}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#3FB950]" style={{width:`${done}%`}}/></div>
                      <b className="text-xs">{done}%</b>
                    </div>
                    <p className="mt-1.5 text-[11px] font-bold text-slate-400">{parsed.name?`${parsed.name} · `:"No name yet · "}Saved {new Date(record.updatedAt).toLocaleDateString(undefined,{day:"numeric",month:"short"})} at {new Date(record.updatedAt).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 border-t border-slate-200/70 bg-white/70 px-3.5 py-2.5">
                  <button onClick={()=>{replaceDesign(parsed,record.id,true);sfx.flip();window.scrollTo({top:0,behavior:"smooth"})}} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-900 py-2.5 text-sm font-black text-white hover:brightness-125"><FolderOpen size={15}/> Open draft</button>
                  <button onClick={()=>duplicateDraft(record)} title="Duplicate" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-[#FFF3B0]"><Copy size={16}/></button>
                  <button onClick={()=>{setRenaming(record.id);setRenameValue(record.title)}} title="Rename" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><Pencil size={15}/></button>
                  <button onClick={()=>deleteDraft(record)} title="Delete draft" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 hover:bg-red-100 hover:text-red-500"><Trash2 size={16}/></button>
                </div>
              </article>})}
          </div>
        )}
        <p className="mt-4 flex items-center gap-1.5 text-xs font-bold text-slate-400"><Star size={13} className="text-amber-400"/> Drafts are private to your trainer account. Design codes only contain the Pokémon design — never your email or password.</p>
      </section>
    </div>
  );
}
function evolutionNames(name:string,type:string){
  const clean=name.replace(/[^A-Za-z]/g,"")||"Sparkit";
  const root=clean.slice(0,Math.max(3,Math.ceil(clean.length/2)));
  const suffix:Record<string,string>={Electric:"volt",Fire:"flare",Water:"tide",Grass:"elder",Fairy:"queen",Ghost:"mere",Dragon:"arch",Psychic:"nova",Normal:"champ",Fighting:"titan",Rock:"mount",Bug:"wing",Ice:"glacier",Ground:"terra"};
  return {evolvesFrom:`${root}let`.slice(0,24),evolvesTo:`${root}${suffix[type]||"prime"}`.slice(0,24)};
}
