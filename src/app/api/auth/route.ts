import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPassword, setSession, clearSession, currentUser, ensureDemo, giveStarter, fullState } from "@/lib/server";

export async function GET(){
  try{
    await ensureDemo(); // seed demo on first load
    const u=await currentUser();
    if(!u) return NextResponse.json({user:null});
    return NextResponse.json(await fullState(u.id));
  }catch(e){ console.error(e); return NextResponse.json({user:null,error:"load failed"},{status:500}); }
}
export async function POST(req:Request){
  const b=await req.json().catch(()=>({}));
  if(b.action==="logout"){ await clearSession(); return NextResponse.json({ok:true}); }
  if(b.action==="demo"){
    const u=await ensureDemo(); await setSession(u.id);
    return NextResponse.json(await fullState(u.id));
  }
  const email=String(b.email||"").trim().toLowerCase(), pw=String(b.password||"");
  if(!email.includes("@")||pw.length<6) return NextResponse.json({error:"Use a real email and a password with at least 6 characters."},{status:400});
  if(b.action==="signup"){
    const name=String(b.name||"").trim();
    if(name.length<2) return NextResponse.json({error:"Tell us your trainer name first!"},{status:400});
    const [exists]=await db.select().from(users).where(eq(users.email,email));
    if(exists) return NextResponse.json({error:"That email already has a trainer. Try signing in."},{status:409});
    const [u]=await db.insert(users).values({name,email,passwordHash:hashPassword(pw),avatarDexId:Number(b.avatarDexId)||25,favoriteType:String(b.favoriteType||"Electric"),coins:350,xp:120}).returning();
    await giveStarter(u.id); await setSession(u.id);
    return NextResponse.json(await fullState(u.id));
  }
  const [u]=await db.select().from(users).where(eq(users.email,email));
  if(!u||!verifyPassword(pw,u.passwordHash)) return NextResponse.json({error:"Hmm, that email and password don't match. Try again!"},{status:401});
  await setSession(u.id);
  return NextResponse.json(await fullState(u.id));
}
