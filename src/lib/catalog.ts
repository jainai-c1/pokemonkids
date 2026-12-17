export type CardT = {
  id: number; userId: number; name: string; dexId: number | null; type: string; rarity: string;
  hp: number; attack: number; defense: number; speed: number; level: number;
  moveOne: string; moveTwo: string; description: string; isCustom: boolean; favorite: boolean;
  bodyShape: string; bodyColor: string; accentColor: string; eyes: string; accessory: string;
  personality: string; secondaryType: string; ability: string; pattern: string; habitat: string;
  cardFinish: string; cryStyle: string; evolvesFrom: string; evolvesTo: string; createdAt: string;
};
export type LabDraftT = { id:number; userId:number; title:string; data:string; createdAt:string; updatedAt:string };
export type UserT = { id:number; name:string; email:string; avatarDexId:number; favoriteType:string; coins:number; xp:number; createdAt:string };
export type TeamT = { id:number; userId:number; name:string; motto:string; color:string; cardIds:string; createdAt:string };
export type BattleT = { id:number; userId:number; myCardName:string; myDexId:number|null; myType:string; opponentName:string; opponentDexId:number|null; opponentType:string; result:string; xpEarned:number; coinsEarned:number; turns:number; createdAt:string };

export const sprite = (dexId:number|null|undefined) => dexId ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexId}.png` : "";

export const TYPES: Record<string,{color:string; light:string; dark:string; icon:string; weak:string}> = {
  Electric:{color:"#F8D030",light:"#FFF3B0",dark:"#7A5A00",icon:"⚡",weak:"Ground"},
  Fire:{color:"#F08030",light:"#FFE0C2",dark:"#7C3A06",icon:"◆",weak:"Water"},
  Water:{color:"#6890F0",light:"#D6E4FF",dark:"#1E3A8A",icon:"●",weak:"Grass"},
  Grass:{color:"#78C850",light:"#DDF2CE",dark:"#285A12",icon:"✿",weak:"Fire"},
  Fairy:{color:"#EE99AC",light:"#FFE0E8",dark:"#7A2640",icon:"✦",weak:"Poison"},
  Ghost:{color:"#705898",light:"#E2D8F5",dark:"#33204F",icon:"☾",weak:"Ghost"},
  Dragon:{color:"#7038F8",light:"#E2D6FF",dark:"#34106E",icon:"★",weak:"Fairy"},
  Psychic:{color:"#F85888",light:"#FFD6E4",dark:"#7A1233",icon:"◎",weak:"Ghost"},
  Normal:{color:"#A8A878",light:"#ECECCF",dark:"#4F4F2B",icon:"●",weak:"Fighting"},
  Fighting:{color:"#C03028",light:"#FFD2CC",dark:"#5E120E",icon:"▲",weak:"Psychic"},
  Rock:{color:"#B8A038",light:"#F0E6B8",dark:"#5A4A08",icon:"⬣",weak:"Water"},
  Bug:{color:"#A8B820",light:"#EDF3B8",dark:"#4A5206",icon:"✿",weak:"Fire"},
  Ice:{color:"#98D8D8",light:"#D8F5F5",dark:"#1F5A5A",icon:"❄",weak:"Fire"},
  Ground:{color:"#E0C068",light:"#F7EBC3",dark:"#6B5310",icon:"■",weak:"Water"},
};
export const typeInfo = (t:string)=>TYPES[t]||TYPES.Normal;

// What beats what (kid-simple chart)
export const BEATS: Record<string,string[]> = {
  Electric:["Water","Bug"], Fire:["Grass","Bug","Ice"], Water:["Fire","Rock","Ground"],
  Grass:["Water","Rock","Ground"], Fairy:["Dragon","Fighting"], Ghost:["Ghost","Psychic"],
  Dragon:["Dragon"], Psychic:["Fighting"], Fighting:["Normal","Rock","Ice"], Rock:["Fire","Bug","Ice"],
  Bug:["Grass","Psychic"], Ice:["Grass","Dragon","Ground"], Ground:["Electric","Fire","Rock"], Normal:[],
};

export type Template = {name:string;dexId:number;type:string;rarity:string;hp:number;attack:number;defense:number;speed:number;level:number;moveOne:string;moveTwo:string;description:string;personality:string};
export const CATALOG: Template[] = [
  {name:"Pikachu",dexId:25,type:"Electric",rarity:"Rare",hp:90,attack:72,defense:52,speed:90,level:18,moveOne:"Quick Attack",moveTwo:"Thunderbolt",description:"Stores electricity in its cheeks. Hug it gently — it might give you a happy little zap!",personality:"Cheerful"},
  {name:"Charmander",dexId:4,type:"Fire",rarity:"Common",hp:82,attack:68,defense:48,speed:65,level:12,moveOne:"Scratch",moveTwo:"Ember",description:"The flame on its tail shows how it feels. A bright flame means a very happy Charmander.",personality:"Brave"},
  {name:"Squirtle",dexId:7,type:"Water",rarity:"Common",hp:88,attack:60,defense:70,speed:58,level:12,moveOne:"Tackle",moveTwo:"Water Gun",description:"Hides in its shell to stay safe, then pops out to spray water like a garden hose.",personality:"Playful"},
  {name:"Bulbasaur",dexId:1,type:"Grass",rarity:"Common",hp:92,attack:62,defense:66,speed:50,level:12,moveOne:"Vine Whip",moveTwo:"Razor Leaf",description:"A tiny seed grows on its back. Sunshine and naps make it grow big and strong.",personality:"Gentle"},
  {name:"Eevee",dexId:133,type:"Normal",rarity:"Rare",hp:86,attack:64,defense:58,speed:70,level:16,moveOne:"Swift",moveTwo:"Tail Whip Twirl",description:"Eevee can become almost anything when it grows up. What will your Eevee choose?",personality:"Curious"},
  {name:"Jigglypuff",dexId:39,type:"Fairy",rarity:"Common",hp:110,attack:52,defense:44,speed:38,level:14,moveOne:"Pound",moveTwo:"Singing Lullaby",description:"Its song is so sweet that everyone falls asleep. Then it draws on their faces!",personality:"Silly"},
  {name:"Snorlax",dexId:143,type:"Normal",rarity:"Rare",hp:160,attack:78,defense:72,speed:24,level:24,moveOne:"Body Slam",moveTwo:"Big Snore",description:"Eats 400 kilograms of food a day, then takes the world's comfiest nap anywhere.",personality:"Sleepy"},
  {name:"Gengar",dexId:94,type:"Ghost",rarity:"Ultra Rare",hp:96,attack:92,defense:60,speed:95,level:32,moveOne:"Shadow Punch",moveTwo:"Shadow Ball",description:"Loves to hide in shadows and jump out yelling 'BOO!' It thinks this is extremely funny.",personality:"Mischievous"},
  {name:"Dragonite",dexId:149,type:"Dragon",rarity:"Ultra Rare",hp:145,attack:102,defense:88,speed:80,level:38,moveOne:"Dragon Claw",moveTwo:"Hyper Beam",description:"A super kind dragon that rescues people lost at sea and flies them home safely.",personality:"Kind"},
  {name:"Charizard",dexId:6,type:"Fire",rarity:"Ultra Rare",hp:138,attack:104,defense:78,speed:96,level:40,moveOne:"Flamethrower",moveTwo:"Dragon Rage",description:"Its fire breath is hot enough to melt rocks. It never uses it on anyone weaker.",personality:"Proud"},
  {name:"Blastoise",dexId:9,type:"Water",rarity:"Ultra Rare",hp:142,attack:88,defense:105,speed:70,level:40,moveOne:"Water Pulse",moveTwo:"Hydro Pump",description:"The cannons on its shell can blast water so hard it can punch through steel.",personality:"Steady"},
  {name:"Venusaur",dexId:3,type:"Grass",rarity:"Ultra Rare",hp:140,attack:90,defense:92,speed:68,level:40,moveOne:"Petal Dance",moveTwo:"Solar Beam",description:"The big flower on its back smells wonderful and makes everyone feel calm.",personality:"Calm"},
  {name:"Mew",dexId:151,type:"Psychic",rarity:"Legendary",hp:130,attack:98,defense:98,speed:98,level:50,moveOne:"Psychic",moveTwo:"Aura Sphere",description:"A playful, super rare Pokémon that can turn invisible whenever it wants to hide.",personality:"Playful"},
  {name:"Psyduck",dexId:54,type:"Water",rarity:"Common",hp:84,attack:66,defense:54,speed:55,level:15,moveOne:"Scratch",moveTwo:"Confusion",description:"Always has a headache. When the headache gets big, amazing powers pop out!",personality:"Silly"},
  {name:"Growlithe",dexId:58,type:"Fire",rarity:"Common",hp:90,attack:76,defense:52,speed:66,level:17,moveOne:"Bite",moveTwo:"Flame Wheel",description:"A loyal puppy Pokémon with a super nose. It can smell a snack from a mile away.",personality:"Loyal"},
  {name:"Vulpix",dexId:37,type:"Fire",rarity:"Common",hp:78,attack:60,defense:50,speed:72,level:14,moveOne:"Quick Attack",moveTwo:"Fire Spin",description:"Born with one tail that splits into six beautiful tails as it grows up.",personality:"Elegant"},
  {name:"Togepi",dexId:175,type:"Fairy",rarity:"Rare",hp:76,attack:48,defense:72,speed:36,level:10,moveOne:"Charm",moveTwo:"Metronome",description:"Its shell is full of happiness. If you treat it kindly, it shares the happiness with you.",personality:"Sweet"},
  {name:"Lucario",dexId:448,type:"Fighting",rarity:"Ultra Rare",hp:120,attack:104,defense:76,speed:92,level:36,moveOne:"Metal Claw",moveTwo:"Aura Sphere",description:"Can sense feelings from far away. A noble hero who protects its friends.",personality:"Heroic"},
  {name:"Greninja",dexId:658,type:"Water",rarity:"Ultra Rare",hp:118,attack:100,defense:70,speed:112,level:37,moveOne:"Water Shuriken",moveTwo:"Hydro Pump",description:"Moves like a ninja and throws stars made of water that spin super fast.",personality:"Cool"},
  {name:"Rowlet",dexId:722,type:"Grass",rarity:"Common",hp:86,attack:64,defense:56,speed:52,level:9,moveOne:"Leafage",moveTwo:"Peck",description:"A round little owl that turns its head all the way around and loves to nap in bags.",personality:"Sleepy"},
  {name:"Yamper",dexId:835,type:"Electric",rarity:"Common",hp:88,attack:66,defense:54,speed:68,level:13,moveOne:"Nuzzle",moveTwo:"Spark",description:"This puppy loves fetching balls so much that it became a helper for scientists.",personality:"Energetic"},
  {name:"Wooloo",dexId:831,type:"Normal",rarity:"Common",hp:94,attack:52,defense:68,speed:42,level:11,moveOne:"Tackle",moveTwo:"Double Kick",description:"Its wool is so springy that if it rolls down a hill, it just bounces right back up.",personality:"Gentle"},
  {name:"Abra",dexId:63,type:"Psychic",rarity:"Common",hp:72,attack:82,defense:42,speed:88,level:16,moveOne:"Teleport Trick",moveTwo:"Psybeam",description:"Sleeps 18 hours a day, but can teleport away even while it's dreaming.",personality:"Sleepy"},
  {name:"Lapras",dexId:131,type:"Ice",rarity:"Rare",hp:150,attack:80,defense:84,speed:58,level:30,moveOne:"Ice Beam",moveTwo:"Surf",description:"Loves giving rides across the sea while singing a beautiful, gentle song.",personality:"Kind"},
  {name:"Ditto",dexId:132,type:"Normal",rarity:"Rare",hp:96,attack:62,defense:62,speed:62,level:20,moveOne:"Transform",moveTwo:"Copycat",description:"Can copy almost anything it sees — except it sometimes keeps its funny little face.",personality:"Silly"},
  {name:"Butterfree",dexId:12,type:"Bug",rarity:"Common",hp:84,attack:68,defense:54,speed:78,level:18,moveOne:"Gust",moveTwo:"Sleep Powder",description:"Its wings shine with colorful scales that shed water like a raincoat.",personality:"Graceful"},
  {name:"Geodude",dexId:74,type:"Rock",rarity:"Common",hp:80,attack:78,defense:96,speed:32,level:15,moveOne:"Rock Throw",moveTwo:"Magnitude",description:"Looks just like a rock. Try not to step on one during a hike!",personality:"Tough"},
  {name:"Magikarp",dexId:129,type:"Water",rarity:"Common",hp:70,attack:38,defense:60,speed:80,level:8,moveOne:"Splash",moveTwo:"Super Splash",description:"Splash! Splash! One day it will become something absolutely amazing. Believe in it.",personality:"Hopeful"},
  {name:"Mewtwo",dexId:150,type:"Psychic",rarity:"Legendary",hp:152,attack:118,defense:90,speed:110,level:55,moveOne:"Psychic",moveTwo:"Psystrike",description:"One of the most powerful Pokémon ever. It spends its time thinking big thoughts.",personality:"Mysterious"},
  {name:"Ponyta",dexId:77,type:"Fire",rarity:"Rare",hp:86,attack:78,defense:58,speed:94,level:20,moveOne:"Flame Charge",moveTwo:"Stomp",description:"Its fiery mane never burns people it trusts. It gets faster every time it runs.",personality:"Energetic"},
];
export const RARITY: Record<string,{stars:number;color:string;label:string}> = {
  Common:{stars:1,color:"#64748B",label:"Common"}, Rare:{stars:2,color:"#2A75BB",label:"Rare"},
  "Ultra Rare":{stars:3,color:"#D97706",label:"Ultra Rare"}, Legendary:{stars:4,color:"#C026D3",label:"Legendary"},
};
export const starterNames = ["Pikachu","Charmander","Squirtle","Bulbasaur","Eevee","Togepi"];
