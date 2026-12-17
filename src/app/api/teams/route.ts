import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { teams } from "@/db/schema";
import { currentUser } from "@/lib/server";
export async function POST(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const b=await req.json();
  if(!String(b.name||"").trim()) return NextResponse.json({error:"Give your team a name!"},{status:400});
  if(b.id){
    const [t]=await db.update(teams).set({name:String(b.name).slice(0,40),motto:String(b.motto||"We can do it!").slice(0,80),color:String(b.color||"#2A75BB"),cardIds:JSON.stringify((b.cardIds||[]).slice(0,3))}).where(and(eq(teams.id,Number(b.id)),eq(teams.userId,u.id))).returning();
    return NextResponse.json({team:t});
  }
  const [t]=await db.insert(teams).values({userId:u.id,name:String(b.name).slice(0,40),motto:String(b.motto||"We can do it!").slice(0,80),color:String(b.color||"#2A75BB"),cardIds:JSON.stringify((b.cardIds||[]).slice(0,3))}).returning();
  return NextResponse.json({team:t});
}
export async function DELETE(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  await db.delete(teams).where(and(eq(teams.id,Number(new URL(req.url).searchParams.get("id"))),eq(teams.userId,u.id)));
  return NextResponse.json({ok:true});
}
