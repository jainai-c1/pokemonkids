import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { currentUser, publicUser } from "@/lib/server";
export async function PATCH(req:Request){
  const u=await currentUser(); if(!u) return NextResponse.json({error:"Sign in first"},{status:401});
  const b=await req.json();
  const [updated]=await db.update(users).set({
    name:b.name?String(b.name).slice(0,40):u.name,
    avatarDexId:b.avatarDexId?Number(b.avatarDexId):u.avatarDexId,
    favoriteType:b.favoriteType?String(b.favoriteType):u.favoriteType,
    coins:b.addCoins?u.coins+Math.min(200,Number(b.addCoins)):u.coins,
  }).where(eq(users.id,u.id)).returning();
  return NextResponse.json({user:publicUser(updated)});
}
