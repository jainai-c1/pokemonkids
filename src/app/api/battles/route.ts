import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { battles, users, cards } from "@/db/schema";
import { currentUser, publicUser } from "@/lib/server";
export async function POST(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const b=await req.json();
  const win=b.result==="win";
  const xpEarned=win?Math.min(120,Number(b.xpEarned)||60):20;
  const coinsEarned=win?Math.min(100,Number(b.coinsEarned)||45):10;
  const [battle]=await db.insert(battles).values({
    userId:u.id,myCardName:String(b.myCardName||"Pikachu"),myDexId:b.myDexId?Number(b.myDexId):null,myType:String(b.myType||"Normal"),
    opponentName:String(b.opponentName||"Eevee"),opponentDexId:b.opponentDexId?Number(b.opponentDexId):null,opponentType:String(b.opponentType||"Normal"),
    result:win?"win":"loss",xpEarned,coinsEarned,turns:Number(b.turns)||1,
  }).returning();
  const [updated]=await db.update(users).set({xp:u.xp+xpEarned,coins:u.coins+coinsEarned}).where(eq(users.id,u.id)).returning();
  let leveledCard=null;
  if(win && b.cardId){
    const [c]=await db.select().from(cards).where(and(eq(cards.id,Number(b.cardId)),eq(cards.userId,u.id)));
    if(c){ const [lc]=await db.update(cards).set({level:Math.min(100,c.level+1),hp:c.hp+2,attack:c.attack+1}).where(eq(cards.id,c.id)).returning(); leveledCard=lc; }
  }
  return NextResponse.json({battle,user:publicUser(updated),card:leveledCard});
}
export async function DELETE(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const id=new URL(req.url).searchParams.get("id");
  if(id==="all") await db.delete(battles).where(eq(battles.userId,u.id));
  else await db.delete(battles).where(and(eq(battles.id,Number(id)),eq(battles.userId,u.id)));
  return NextResponse.json({ok:true});
}
