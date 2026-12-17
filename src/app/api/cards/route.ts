import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { cards, users } from "@/db/schema";
import { currentUser, cardFrom } from "@/lib/server";
import { CATALOG } from "@/lib/catalog";

const num=(v:unknown,d:number,min:number,max:number)=>{const n=Number(v);return isNaN(n)?d:Math.max(min,Math.min(max,Math.round(n)))};
function cardValues(userId:number,b:Record<string,unknown>){
  return {
    userId,name:String(b.name||"").trim().slice(0,24),dexId:b.dexId?Number(b.dexId):null,
    type:String(b.type||"Electric"),rarity:String(b.rarity||"Rare"),
    hp:num(b.hp,90,30,190),attack:num(b.attack,70,20,140),defense:num(b.defense,60,20,140),speed:num(b.speed,70,20,140),
    level:num(b.level,15,1,100),moveOne:String(b.moveOne||"Quick Tackle").slice(0,28),moveTwo:String(b.moveTwo||"Super Spin").slice(0,28),
    description:String(b.description||"A brand-new friend, invented in the Create Lab.").slice(0,260),
    isCustom:b.isCustom!==false,favorite:!!b.favorite,bodyShape:String(b.bodyShape||"round"),bodyColor:String(b.bodyColor||"#FFCB05"),
    accentColor:String(b.accentColor||"#EE1515"),eyes:String(b.eyes||"sparkle"),accessory:String(b.accessory||"none"),personality:String(b.personality||"Brave"),
    secondaryType:String(b.secondaryType||"None"),ability:String(b.ability||"").slice(0,120),pattern:String(b.pattern||"none"),
    habitat:String(b.habitat||"Sunny Meadow").slice(0,40),cardFinish:String(b.cardFinish||"classic"),cryStyle:String(b.cryStyle||"chirpy"),
    evolvesFrom:String(b.evolvesFrom||"").slice(0,24),evolvesTo:String(b.evolvesTo||"").slice(0,24),
  };
}

export async function POST(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const b=await req.json();
  // Booster pack: server picks cards so coins can't be faked
  if(b.action==="pack"){
    const cost=Number(b.cost)||100;
    if(u.coins<cost) return NextResponse.json({error:"You need more coins! Win a battle to earn some."},{status:400});
    const pool=CATALOG.filter(c=> !b.type || b.type==="Any" ? true : c.type===b.type || Math.random()<0.35);
    const picks=[];
    for(let i=0;i<3;i++){
      const roll=Math.random();
      const want = cost>=250 ? (roll<0.22?"Legendary":roll<0.62?"Ultra Rare":"Rare") : i===2 ? (roll<0.12?"Legendary":roll<0.45?"Ultra Rare":"Rare") : roll<0.7?"Common":"Rare";
      const options=pool.filter(c=>c.rarity===want);
      const src=options.length?options:pool;
      picks.push(src[Math.floor(Math.random()*src.length)]);
    }
    const inserted=await db.insert(cards).values(picks.map(t=>cardFrom(u.id,t))).returning();
    const [updated]=await db.update(users).set({coins:u.coins-cost}).where(eq(users.id,u.id)).returning();
    return NextResponse.json({cards:inserted,coins:updated.coins});
  }
  if(b.action==="addCatalog"){
    const t=CATALOG.find(c=>c.name===b.name); if(!t) return NextResponse.json({error:"Not found"},{status:404});
    const [c]=await db.insert(cards).values(cardFrom(u.id,t)).returning();
    return NextResponse.json({card:c});
  }
  // The Create Lab can save a baby, the current form, and its future evolution together.
  if(b.action==="family"){
    const family=Array.isArray(b.cards)?b.cards.slice(0,3):[];
    if(family.length!==3||family.some((c:Record<string,unknown>)=>String(c.name||"").trim().length<2))
      return NextResponse.json({error:"An evolution family needs three named Pokémon."},{status:400});
    const inserted=await db.insert(cards).values(family.map((c:Record<string,unknown>)=>cardValues(u.id,c))).returning();
    const [updated]=await db.update(users).set({xp:u.xp+60}).where(eq(users.id,u.id)).returning();
    return NextResponse.json({cards:inserted,xp:updated.xp});
  }
  if(String(b.name||"").trim().length<2) return NextResponse.json({error:"Your Pokémon needs a name with at least 2 letters."},{status:400});
  const [c]=await db.insert(cards).values(cardValues(u.id,b)).returning();
  const [updated]=await db.update(users).set({xp:u.xp+30}).where(eq(users.id,u.id)).returning();
  return NextResponse.json({card:c,xp:updated.xp});
}
export async function PATCH(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const b=await req.json(); const id=Number(b.id);
  const patch:Record<string,unknown>={};
  for(const k of ["name","type","rarity","moveOne","moveTwo","description","bodyShape","bodyColor","accentColor","eyes","accessory","personality","secondaryType","ability","pattern","habitat","cardFinish","cryStyle","evolvesFrom","evolvesTo"]) if(b[k]!==undefined) patch[k]=String(b[k]);
  for(const k of ["hp","attack","defense","speed","level"]) if(b[k]!==undefined) patch[k]=num(b[k],50,1,200);
  if(b.favorite!==undefined) patch.favorite=!!b.favorite;
  if(b.dexId!==undefined) patch.dexId=b.dexId?Number(b.dexId):null;
  const [c]=await db.update(cards).set(patch).where(and(eq(cards.id,id),eq(cards.userId,u.id))).returning();
  if(!c) return NextResponse.json({error:"Card not found"},{status:404});
  return NextResponse.json({card:c});
}
export async function DELETE(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const id=Number(new URL(req.url).searchParams.get("id"));
  await db.delete(cards).where(and(eq(cards.id,id),eq(cards.userId,u.id)));
  return NextResponse.json({ok:true});
}
