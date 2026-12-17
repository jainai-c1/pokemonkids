import { cookies } from "next/headers";
import crypto from "crypto";
import { eq, desc, and } from "drizzle-orm";
import { db } from "@/db";
import { users, cards, teams, battles, labDrafts } from "@/db/schema";
import { CATALOG, starterNames, type Template } from "./catalog";
import { bootstrapDb } from "@/db/bootstrap";

const SECRET = process.env.SESSION_SECRET || "pokepals-clubhouse-secret-2026";
export function hashPassword(pw:string){
  const salt=crypto.randomBytes(16).toString("hex");
  const hash=crypto.scryptSync(pw,salt,64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(pw:string, stored:string){
  const [salt,hash]=stored.split(":"); if(!salt||!hash) return false;
  const check=crypto.scryptSync(pw,salt,64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash),Buffer.from(check));
}
function sign(id:number){ return crypto.createHmac("sha256",SECRET).update(String(id)).digest("hex"); }
export async function setSession(id:number){
  const c=await cookies(); c.set("poke_session",`${id}.${sign(id)}`,{httpOnly:true,path:"/",maxAge:60*60*24*30,sameSite:"lax"});
}
export async function clearSession(){ const c=await cookies(); c.delete("poke_session"); }
export async function currentUser(){
  await bootstrapDb();
  const c=await cookies(); const v=c.get("poke_session")?.value; if(!v) return null;
  const [id,sig]=v.split("."); if(!id||sig!==sign(Number(id))) return null;
  const [u]=await db.select().from(users).where(eq(users.id,Number(id)));
  return u||null;
}
export const publicUser=(u:typeof users.$inferSelect)=>({id:u.id,name:u.name,email:u.email,avatarDexId:u.avatarDexId,favoriteType:u.favoriteType,coins:u.coins,xp:u.xp,createdAt:u.createdAt});

function cardFrom(userId:number,t:Template,extra:Partial<typeof cards.$inferInsert>={}){
  return {userId,name:t.name,dexId:t.dexId,type:t.type,rarity:t.rarity,hp:t.hp,attack:t.attack,defense:t.defense,speed:t.speed,level:t.level,moveOne:t.moveOne,moveTwo:t.moveTwo,description:t.description,personality:t.personality,isCustom:false,...extra};
}

const draftDesign=(d:Record<string,unknown>)=>JSON.stringify({dexId:null,isCustom:true,favorite:false,secondaryType:"None",ability:"",pattern:"none",habitat:"Sunny Meadow",cardFinish:"classic",cryStyle:"chirpy",evolvesFrom:"",evolvesTo:"",...d});
async function seedLabDrafts(userId:number){
  const existing=await db.select({id:labDrafts.id}).from(labDrafts).where(eq(labDrafts.userId,userId));
  if(existing.length) return;
  await db.insert(labDrafts).values([
    {userId,title:"Nebulotl — nearly finished",data:draftDesign({name:"Nebulotl",type:"Psychic",secondaryType:"Water",rarity:"Ultra Rare",hp:104,attack:82,defense:70,speed:66,level:21,moveOne:"Thought Bubble",moveTwo:"Galaxy Splash",description:"Nebulotl paddles through quiet ponds at midnight, collecting fallen stars in its feathery gills. It returns them to the sky before breakfast.",bodyShape:"axolotl",bodyColor:"#E2D6FF",accentColor:"#F85888",eyes:"star",accessory:"star",pattern:"stars",habitat:"Starry Hill",cardFinish:"galaxy",cryStyle:"spooky",ability:"Dream Gills · Heals a little courage after every super-effective hit",personality:"Mysterious",evolvesFrom:"Pondlet",evolvesTo:"Cosmolotl"})},
    {userId,title:"Mossmallow idea",data:draftDesign({name:"Mossmallow",type:"Grass",secondaryType:"Fairy",rarity:"Rare",hp:126,attack:58,defense:92,speed:38,level:14,moveOne:"Petal Pat",moveTwo:"Ancient Forest Hug",description:"",bodyShape:"mushroom",bodyColor:"#FFF7DE",accentColor:"#3FB950",eyes:"sleepy",accessory:"flower",pattern:"spots",habitat:"Whisper Forest",cardFinish:"mint",cryStyle:"sleepy",ability:"Cozy Spores · Friends nearby feel brave and slightly sleepy",personality:"Gentle"})},
    {userId,title:"Robo racer (needs a name!)",data:draftDesign({name:"",type:"Electric",secondaryType:"Fighting",rarity:"Rare",hp:88,attack:94,defense:76,speed:118,level:18,moveOne:"Turbo Tap",moveTwo:"Lightning Parade",description:"It was built to deliver sandwiches, but it discovered racing and now every lunch arrives with a victory lap.",bodyShape:"robot",bodyColor:"#CBD5E1",accentColor:"#EE1515",eyes:"sparkle",accessory:"headphones",pattern:"bolts",habitat:"Sunny Meadow",cardFinish:"midnight",cryStyle:"robot",ability:"Turbo Battery · Gets faster whenever the crowd cheers",personality:"Energetic"})},
  ]);
}
async function enrichDemoCards(userId:number){
  // Give the two original demo inventions the new studio details, but only
  // if nobody has customised them since.
  await db.update(cards).set({secondaryType:"Fairy",pattern:"bolts",habitat:"Starry Hill",cardFinish:"galaxy",cryStyle:"chirpy",ability:"Spare Lightning · Shares a cheerful zap with anyone whose torch has run out",evolvesFrom:"Pipzap",evolvesTo:"Voltigress"})
    .where(and(eq(cards.userId,userId),eq(cards.name,"Sparkit"),eq(cards.ability,"")));
  await db.update(cards).set({secondaryType:"Fairy",pattern:"bubbles",habitat:"Bubble Lagoon",cardFinish:"candy",cryStyle:"bubbly",ability:"Bubble Taxi · Can carry a whole picnic inside one enormous bubble",evolvesFrom:"Droplet",evolvesTo:"Lagoonelle"})
    .where(and(eq(cards.userId,userId),eq(cards.name,"Bubblo"),eq(cards.ability,"")));
}
export async function giveStarter(userId:number){
  const picks=CATALOG.filter(c=>starterNames.includes(c.name));
  await db.insert(cards).values(picks.map((t,i)=>cardFrom(userId,t,{favorite:i===0})));
  await db.insert(labDrafts).values({userId,title:"My first idea",data:draftDesign({name:"",type:"Grass",rarity:"Rare",hp:105,attack:68,defense:76,speed:54,level:12,moveOne:"Leaf Twirl",moveTwo:"Sunbeam Blast",description:"",bodyShape:"mushroom",bodyColor:"#FFF7DE",accentColor:"#3FB950",eyes:"happy",accessory:"flower",pattern:"spots",habitat:"Whisper Forest",cardFinish:"mint",cryStyle:"chirpy",personality:"Gentle"})});
}
export async function ensureDemo(){
  await bootstrapDb();
  const [existing]=await db.select().from(users).where(eq(users.email,"ash@pokepals.club"));
  if(existing){ await seedLabDrafts(existing.id); await enrichDemoCards(existing.id); return existing; }
  const [u]=await db.insert(users).values({name:"Ash Ketchum",email:"ash@pokepals.club",passwordHash:hashPassword("pikachu123"),avatarDexId:25,favoriteType:"Electric",coins:640,xp:1480}).returning();
  const names=["Pikachu","Charizard","Squirtle","Bulbasaur","Eevee","Jigglypuff","Snorlax","Gengar","Dragonite","Togepi","Psyduck","Growlithe","Lapras","Yamper"];
  const picks=names.map(n=>CATALOG.find(c=>c.name===n)!).filter(Boolean);
  const inserted=await db.insert(cards).values(picks.map((t,i)=>cardFrom(u.id,t,{favorite:[0,1,4,8].includes(i)}))).returning();
  // a custom creation so the Create Lab feels lived-in
  const [custom]=await db.insert(cards).values({userId:u.id,name:"Sparkit",dexId:null,type:"Electric",rarity:"Ultra Rare",hp:105,attack:88,defense:62,speed:96,level:22,moveOne:"Paw Zaps",moveTwo:"Starlight Storm",description:"Sparkit was invented on a rainy Tuesday. It keeps spare lightning in its tail and shares it with anyone whose torch has run out.",personality:"Brave",isCustom:true,favorite:true,bodyShape:"cat",bodyColor:"#FFCB05",accentColor:"#2A75BB",eyes:"sparkle",accessory:"star"}).returning();
  await db.insert(cards).values({userId:u.id,name:"Bubblo",dexId:null,type:"Water",rarity:"Rare",hp:118,attack:64,defense:80,speed:48,level:16,moveOne:"Bubble Bounce",moveTwo:"Rainbow Splash",description:"Bubblo blows bubbles big enough to ride in. On windy days the whole neighbourhood goes for a float.",personality:"Gentle",isCustom:true,bodyShape:"round",bodyColor:"#7DD3FC",accentColor:"#EE1515",eyes:"happy",accessory:"bow"});
  const byName=(n:string)=> n==="Sparkit"?custom.id:inserted.find(c=>c.name===n)?.id;
  await db.insert(teams).values([
    {userId:u.id,name:"Dream Team",motto:"We can do it together!",color:"#EE1515",cardIds:JSON.stringify([byName("Pikachu"),byName("Charizard"),byName("Dragonite")])},
    {userId:u.id,name:"Cuddle Squad",motto:"Too cute to lose.",color:"#EE99AC",cardIds:JSON.stringify([byName("Eevee"),byName("Togepi"),byName("Jigglypuff")])},
    {userId:u.id,name:"My Own Inventions",motto:"Made in the Create Lab",color:"#2A75BB",cardIds:JSON.stringify([byName("Sparkit"),byName("Pikachu"),byName("Yamper")])},
  ]);
  const now=Date.now();
  const hist=[
    ["Pikachu",25,"Electric","Squirtle",7,"Water","win",60,45,4,1],
    ["Charizard",6,"Fire","Venusaur",3,"Grass","win",80,55,5,2],
    ["Eevee",133,"Normal","Gengar",94,"Ghost","loss",20,10,6,3],
    ["Dragonite",149,"Dragon","Blastoise",9,"Water","win",75,50,5,5],
    ["Sparkit",null,"Electric","Psyduck",54,"Water","win",65,45,3,6],
    ["Snorlax",143,"Normal","Lucario",448,"Fighting","loss",25,10,7,8],
    ["Pikachu",25,"Electric","Yamper",835,"Electric","win",55,40,4,10],
    ["Lapras",131,"Ice","Dragonite",149,"Dragon","win",85,60,4,13],
  ] as const;
  await seedLabDrafts(u.id); await enrichDemoCards(u.id);
  await db.insert(battles).values(hist.map(h=>({userId:u.id,myCardName:h[0],myDexId:h[1],myType:h[2],opponentName:h[3],opponentDexId:h[4],opponentType:h[5],result:h[6],xpEarned:h[7],coinsEarned:h[8],turns:h[9],createdAt:new Date(now-h[10]*86400000)})));
  return u;
}
export async function fullState(userId:number){
  const [u]=await db.select().from(users).where(eq(users.id,userId));
  const [cs,ts,bs]=await Promise.all([
    db.select().from(cards).where(eq(cards.userId,userId)).orderBy(desc(cards.favorite),desc(cards.id)),
    db.select().from(teams).where(eq(teams.userId,userId)).orderBy(desc(teams.id)),
    db.select().from(battles).where(eq(battles.userId,userId)).orderBy(desc(battles.createdAt)),
  ]);
  return {user:publicUser(u),cards:cs,teams:ts,battles:bs};
}
export { cardFrom };
