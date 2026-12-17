"use client";
import { useId } from "react";
import { Zap, Flame, Droplets, Leaf, Sparkles, Ghost, Crown, Eye, Circle, Dumbbell, Mountain, Bug, Snowflake, Layers, Star } from "lucide-react";
import { typeInfo, sprite, RARITY, type CardT } from "@/lib/catalog";

const ICONS: Record<string, typeof Zap> = { Electric:Zap, Fire:Flame, Water:Droplets, Grass:Leaf, Fairy:Sparkles, Ghost:Ghost, Dragon:Crown, Psychic:Eye, Normal:Circle, Fighting:Dumbbell, Rock:Mountain, Bug:Bug, Ice:Snowflake, Ground:Layers };
export function TypeIcon({type,size=14,className=""}:{type:string;size?:number;className?:string}){
  const I=ICONS[type]||Circle; return <I size={size} className={className} strokeWidth={2.8}/>;
}
export function TypePill({type,small}:{type:string;small?:boolean}){
  const t=typeInfo(type);
  return <span className={`inline-flex items-center gap-1 rounded-full font-black text-white shadow-sm ${small?"px-2 py-0.5 text-[10px]":"px-2.5 py-1 text-xs"}`} style={{background:t.color,color:type==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={type} size={small?11:13}/>{type}</span>;
}

export const CARD_FINISHES: Record<string,{label:string;frame:string;note:string}> = {
  classic:{label:"Classic yellow",frame:"#FFD23F",note:"Like a real booster-pack card"},
  midnight:{label:"Midnight",frame:"#172B4D",note:"Sleek, serious, a bit mysterious"},
  galaxy:{label:"Galaxy foil",frame:"#312E81",note:"Tiny stars all over the card"},
  candy:{label:"Candy shop",frame:"#F472B6",note:"Sweet enough to eat (please don't)"},
  mint:{label:"Mint sparkle",frame:"#2DD4BF",note:"Fresh from the Whisper Forest"},
  champion:{label:"Champion gold",frame:"#B45309",note:"For future Gym Leaders only"},
};

type Look = {bodyShape:string;bodyColor:string;accentColor:string;eyes:string;accessory:string;pattern?:string;type?:string};
export function CustomCreature({look,className=""}:{look:Look;className?:string}){
  const {bodyShape:s,bodyColor:b,accentColor:a,eyes,accessory,pattern="none"}=look;
  const dark="#1E293B", face=s==="robot" ? "#7DD3FC" : dark;
  const uid=useId().replace(/[^a-zA-Z0-9]/g,"");
  const bodyShapeEl = s==="ghost"
    ? <path d="M42 168 L42 96 C42 62 68 42 100 42 C132 42 158 62 158 96 L158 168 L138 150 L119 168 L100 150 L81 168 L62 150 Z" fill={b}/>
    : s==="robot" ? <rect x="42" y="58" width="116" height="114" rx="30" fill={b}/>
    : s==="mushroom" ? <ellipse cx="100" cy="124" rx="50" ry="52" fill={b}/>
    : s==="turtle" ? <ellipse cx="100" cy="114" rx="52" ry="60" fill={b}/>
    : <ellipse cx="100" cy="112" rx={s==="dragon"?56:62} ry={s==="dragon"?64:60} fill={b}/>;
  const patternEls = () => {
    const spots=[[58,82,10],[146,76,8],[48,136,12],[154,142,10],[76,164,8],[132,168,7],[100,62,6]] as [number,number,number][];
    if(pattern==="spots") return <g fill={a} opacity=".5">{spots.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r}/>)}</g>;
    if(pattern==="bubbles") return <g fill="rgba(255,255,255,.28)" stroke={a} strokeWidth="2.5">{spots.map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r}/><circle cx={x-r*.3} cy={y-r*.3} r={r*.22} fill="#fff" stroke="none"/></g>)}</g>;
    if(pattern==="stripes") return <g stroke={a} strokeWidth="10" strokeLinecap="round" opacity=".42">{[64,92,148,174].map(y=><path key={y} d={`M28 ${y} C70 ${y-12} 130 ${y+12} 174 ${y-6}`} fill="none"/>)}</g>;
    if(pattern==="stars") return <g fill={a} opacity=".72">{spots.map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r/10})`} d="M0 -11 L3 -3 L11 -3 L5 2 L7 10 L0 5 L-7 10 L-5 2 L-11 -3 L-3 -3 Z"/>)}</g>;
    if(pattern==="hearts") return <g fill={a} opacity=".62">{spots.map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r/10})`} d="M0 9 C-12 0 -9 -10 -3 -10 C0 -10 0 -6 0 -5 C0 -6 1 -10 4 -10 C10 -10 12 0 0 9Z"/>)}</g>;
    if(pattern==="bolts") return <g fill={a} opacity=".75">{spots.map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r/9}) rotate(${i%2?14:-10})`} d="M3 -13 L-7 2 L-1 2 L-4 13 L8 -3 L1 -3 Z"/>)}</g>;
    if(pattern==="leaves") return <g fill={a} opacity=".58">{spots.map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r/9}) rotate(${i*37})`} d="M0 -12 C9 -5 9 7 0 12 C-9 7 -9 -5 0 -12Z"/>)}</g>;
    return null;
  };
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Custom Pokémon">
      <defs><clipPath id={`body-${uid}`}>{bodyShapeEl}</clipPath></defs>
      {accessory==="backpack" && <g><rect x="142" y="88" width="42" height="66" rx="16" fill={a}/><rect x="150" y="112" width="26" height="28" rx="9" fill="#FFF7DE"/><path d="M156 88 C158 74 172 74 174 88" fill="none" stroke={a} strokeWidth="6"/></g>}
      {/* tails, wings, shells and gills behind the body */}
      {s==="cat" && <><path d="M152 150 C185 140 188 95 170 78" fill="none" stroke={b} strokeWidth="16" strokeLinecap="round"/><circle cx="170" cy="76" r="10" fill={a}/></>}
      {s==="axolotl" && <g fill={a}>
        {[[-1,62,-38],[-1,84,-8],[-1,106,24],[1,62,38],[1,84,8],[1,106,-24]].map(([side,y,r],i)=>(
          <ellipse key={i} cx={100+side*62} cy={y} rx="24" ry="10" transform={`rotate(${r} ${100+side*62} ${y})`}/>))}
        <path d="M148 158 C182 154 188 128 176 112 C190 138 184 172 150 176Z" fill={b}/>
      </g>}
      {s==="turtle" && <g><ellipse cx="100" cy="116" rx="76" ry="66" fill={a}/><ellipse cx="100" cy="116" rx="64" ry="54" fill="none" stroke="#FFF7DE" strokeWidth="4" opacity=".55"/>
        {[[58,82],[142,82],[44,126],[156,126],[72,164],[130,164]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="14" ry="10" fill="#FFF7DE" opacity=".35"/>)}</g>}
      {s==="dragon" && <><path d="M52 92 L8 58 L20 96 L4 96 L34 128 Z" fill={a}/><path d="M148 92 L192 58 L180 96 L196 96 L166 128 Z" fill={a}/><path d="M150 158 C182 162 190 140 182 128 L196 146 L178 172 C166 180 152 172 150 158Z" fill={b}/></>}
      {s==="bunny" && <><g transform="rotate(-10 72 40)"><ellipse cx="72" cy="38" rx="14" ry="40" fill={b}/><ellipse cx="72" cy="42" rx="7" ry="28" fill={a} opacity=".75"/></g><g transform="rotate(12 128 40)"><ellipse cx="128" cy="38" rx="14" ry="40" fill={b}/><ellipse cx="128" cy="42" rx="7" ry="28" fill={a} opacity=".75"/></g></>}
      {s==="cat" && <><path d="M52 74 L44 28 L86 48 Z" fill={b}/><path d="M148 74 L156 28 L114 48 Z" fill={b}/><path d="M56 66 L52 40 L76 52 Z" fill={a}/><path d="M144 66 L148 40 L124 52 Z" fill={a}/></>}
      {s==="dragon" && <><path d="M64 52 C58 32 66 20 78 12 C76 28 80 38 86 46 Z" fill="#FFF7DE" stroke={dark} strokeOpacity=".12"/><path d="M136 52 C142 32 134 20 122 12 C124 28 120 38 114 46 Z" fill="#FFF7DE" stroke={dark} strokeOpacity=".12"/></>}
      {s==="bird" && <path d="M100 44 C92 24 78 18 68 22 C80 28 84 36 86 44 C90 26 104 18 112 20 C106 30 106 38 108 46 C116 32 128 30 134 34 C122 40 114 48 112 54 Z" fill={a}/>}
      {s==="round" && <><path d="M100 52 C100 38 106 30 116 24" fill="none" stroke="#4C9A3F" strokeWidth="5" strokeLinecap="round"/><path d="M116 24 C128 10 144 12 148 14 C146 28 132 34 116 24Z" fill="#78C850"/><path d="M114 28 C104 12 88 12 84 16 C88 30 100 34 114 28Z" fill="#5DA843"/></>}
      {s==="robot" && <g><path d="M100 58 V30" stroke={dark} strokeWidth="5" strokeLinecap="round"/><circle cx="100" cy="24" r="10" fill={a}/><circle cx="97" cy="21" r="3" fill="#fff"/>
        <rect x="28" y="88" width="14" height="34" rx="7" fill={a}/><rect x="158" y="88" width="14" height="34" rx="7" fill={a}/></g>}
      {s!=="ghost" && s!=="robot" && <><ellipse cx="68" cy="178" rx="20" ry="9" fill={s==="turtle"?a:b}/><ellipse cx="132" cy="178" rx="20" ry="9" fill={s==="turtle"?a:b}/></>}
      {s==="robot" && <><rect x="58" y="172" width="32" height="12" rx="6" fill={dark}/><rect x="110" y="172" width="32" height="12" rx="6" fill={dark}/></>}
      {bodyShapeEl}
      <g clipPath={`url(#body-${uid})`}>{patternEls()}</g>
      {s==="bird" && <><path d="M44 96 C22 104 18 132 34 146 C44 132 48 114 44 96Z" fill={a}/><path d="M156 96 C178 104 182 132 166 146 C156 132 152 114 156 96Z" fill={a}/></>}
      {!["bird","ghost","robot","turtle"].includes(s) && <><ellipse cx="40" cy="122" rx="12" ry="20" fill={b} transform="rotate(24 40 122)"/><ellipse cx="160" cy="122" rx="12" ry="20" fill={b} transform="rotate(-24 160 122)"/></>}
      {s==="turtle" && <><ellipse cx="34" cy="126" rx="11" ry="20" fill={b} transform="rotate(34 34 126)"/><ellipse cx="166" cy="126" rx="11" ry="20" fill={b} transform="rotate(-34 166 126)"/></>}
      {s==="ghost" && <><ellipse cx="38" cy="112" rx="14" ry="10" fill={b} transform="rotate(-28 38 112)"/><ellipse cx="162" cy="112" rx="14" ry="10" fill={b} transform="rotate(28 162 112)"/></>}
      {s==="robot" && <g><rect x="56" y="76" width="88" height="58" rx="20" fill="#172B4D"/>
        <rect x="72" y="146" width="56" height="16" rx="8" fill={dark} opacity=".16"/>
        {[84,100,116].map((x,i)=><circle key={x} cx={x} cy="154" r="5" fill={i===1?"#FFCB05":a}/>)}</g>}
      {!["ghost","robot"].includes(s) && <ellipse cx="100" cy="142" rx="34" ry="29" fill="#FFF9E8"/>}
      {s==="dragon" && <g stroke={a} strokeWidth="3" strokeLinecap="round" opacity=".55"><path d="M80 130 H120"/><path d="M76 144 H124"/><path d="M82 158 H118"/></g>}
      {s==="cat" && <g stroke={dark} strokeWidth="2.4" strokeLinecap="round" opacity=".45"><path d="M38 108 H62M40 120 L62 116M162 108 H138M160 120 L138 116"/></g>}
      {s==="mushroom" && <g><path d="M26 88 C30 38 66 16 100 16 C134 16 170 38 174 88 C140 72 60 72 26 88Z" fill={a}/>
        {[[62,48,13],[112,34,10],[146,62,9],[92,66,7],[38,72,7]].map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} fill="#FFF7DE" opacity=".92"/>)}</g>}
      <circle cx="62" cy="116" r="10" fill={a} opacity=".65"/>
      <circle cx="138" cy="116" r="10" fill={a} opacity=".65"/>
      {eyes==="happy" && <g fill="none" stroke={face} strokeWidth="5" strokeLinecap="round"><path d="M68 102 C74 90 88 90 92 102"/><path d="M108 102 C114 90 128 90 132 102"/></g>}
      {eyes==="wink" && <g><ellipse cx="80" cy="100" rx="9" ry="13" fill={face}/><circle cx="83" cy="94" r="4" fill={s==="robot"?"#172B4D":"#fff"}/><path d="M108 100 C114 94 126 94 132 100" fill="none" stroke={face} strokeWidth="5" strokeLinecap="round"/></g>}
      {eyes==="hearts" && <g fill={s==="robot"?"#F9A8D4":"#E11D48"}>{[80,120].map(cx=><path key={cx} transform={`translate(${cx} 100) scale(1.35)`} d="M0 9 C-12 0 -9 -10 -3 -10 C0 -10 0 -6 0 -5 C0 -6 1 -10 4 -10 C10 -10 12 0 0 9Z"/>)}</g>}
      {eyes==="sleepy" && <g><g fill="none" stroke={face} strokeWidth="5" strokeLinecap="round"><path d="M68 98 C76 106 86 106 92 98"/><path d="M108 98 C116 106 126 106 132 98"/></g><text x="148" y="62" fontSize="22" fontWeight="900" fill={a} fontFamily="Baloo 2, sans-serif">z</text><text x="162" y="44" fontSize="16" fontWeight="900" fill={a} fontFamily="Baloo 2, sans-serif">z</text></g>}
      {eyes==="star" && <g fill={face}>{[80,120].map(cx=><path key={cx} d={`M${cx} 84 L${cx+5} 96 L${cx+17} 97 L${cx+7} 104 L${cx+10} 116 L${cx} 109 L${cx-10} 116 L${cx-7} 104 L${cx-17} 97 L${cx-5} 96 Z`}/>)}</g>}
      {(eyes==="sparkle"||!["happy","sleepy","star","wink","hearts"].includes(eyes)) && <g><ellipse cx="80" cy="100" rx="9" ry="13" fill={face}/><ellipse cx="120" cy="100" rx="9" ry="13" fill={face}/><circle cx="83" cy="94" r="4" fill={s==="robot"?"#172B4D":"#fff"}/><circle cx="123" cy="94" r="4" fill={s==="robot"?"#172B4D":"#fff"}/><circle cx="77" cy="106" r="2" fill={s==="robot"?"#172B4D":"#fff"}/><circle cx="117" cy="106" r="2" fill={s==="robot"?"#172B4D":"#fff"}/></g>}
      {s==="bird"
        ? <path d="M86 112 L114 112 L100 130 Z" fill="#F59E0B"/>
        : eyes==="sleepy" ? <circle cx="100" cy="118" r="5" fill="none" stroke={face} strokeWidth="3.5"/>
        : <path d="M88 112 C92 120 98 120 100 114 C102 120 108 120 112 112" fill="none" stroke={face} strokeWidth="4" strokeLinecap="round"/>}
      {s==="bunny" && <><rect x="93" y="118" width="14" height="12" rx="4" fill="#fff"/><path d="M100 118 V130" stroke="#CBD5E1" strokeWidth="2"/></>}
      {accessory==="cap" && <g><path d="M62 62 C66 36 84 26 100 26 C116 26 134 36 138 62 Z" fill="#EE1515"/><path d="M58 62 H150 C156 62 158 70 150 72 H62 Z" fill="#fff"/><circle cx="100" cy="44" r="9" fill="#fff"/><circle cx="100" cy="44" r="5" fill="#EE1515"/></g>}
      {accessory==="crown" && <g transform="rotate(-5 100 42)"><path d="M68 58 L62 28 L84 42 L100 20 L116 42 L138 28 L132 58Z" fill="#FFCB05" stroke="#B45309" strokeWidth="2"/><circle cx="82" cy="50" r="5" fill="#EE1515"/><circle cx="100" cy="46" r="6" fill="#2A75BB"/><circle cx="118" cy="50" r="5" fill="#3FB950"/></g>}
      {accessory==="party" && <g transform="rotate(12 126 42)"><path d="M98 66 L126 12 L152 66Z" fill={a}/><path d="M108 48 H142M116 32 H136" stroke="#FFCB05" strokeWidth="6" strokeLinecap="round"/><circle cx="126" cy="12" r="9" fill="#FFCB05"/></g>}
      {accessory==="headphones" && <g><path d="M50 96 C50 48 72 34 100 34 C128 34 150 48 150 96" fill="none" stroke={dark} strokeWidth="9" strokeLinecap="round"/>
        <rect x="36" y="88" width="26" height="42" rx="13" fill={a}/><rect x="138" y="88" width="26" height="42" rx="13" fill={a}/>
        <circle cx="49" cy="109" r="7" fill="#fff" opacity=".75"/><circle cx="151" cy="109" r="7" fill="#fff" opacity=".75"/></g>}
      {accessory==="backpack" && <path d="M62 96 C82 116 118 132 148 138" fill="none" stroke={a} strokeWidth="9" strokeLinecap="round"/>}
      {accessory==="bow" && <g transform="translate(140 56) rotate(16)"><path d="M0 0 L-26 -14 L-26 14 Z" fill={a}/><path d="M0 0 L26 -14 L26 14 Z" fill={a}/><circle r="8" fill={a}/><circle r="4" fill="#fff" opacity=".6"/></g>}
      {accessory==="star" && <g transform="translate(142 52)"><path d="M0 -20 L6 -6 L20 -5 L9 4 L13 18 L0 9 L-13 18 L-9 4 L-20 -5 L-6 -6 Z" fill="#FFCB05" stroke="#D97706" strokeWidth="2"/></g>}
      {accessory==="scarf" && <g><path d="M58 132 C76 146 124 146 142 132 L146 148 C124 164 76 164 54 148 Z" fill={a}/><path d="M128 150 L142 150 L148 184 L134 188 L126 168 Z" fill={a}/><path d="M62 140 H138" stroke="#fff" strokeWidth="4" opacity=".5"/></g>}
      {accessory==="glasses" && <g fill="rgba(255,255,255,.18)" stroke={dark} strokeWidth="4"><circle cx="80" cy="100" r="19"/><circle cx="120" cy="100" r="19"/><path d="M99 98 H101M61 94 L44 86M139 94 L156 86" fill="none"/></g>}
      {accessory==="flower" && <g transform="translate(56 58)">{[0,72,144,216,288].map(r=><ellipse key={r} cx="0" cy="-12" rx="8" ry="12" fill="#F9A8D4" transform={`rotate(${r})`}/>)}<circle r="7" fill="#FFCB05"/></g>}
    </svg>
  );
}

export function CreatureArt({card,className=""}:{card:Partial<CardT>&{name?:string};className?:string}){
  if(card.dexId) return <img src={sprite(card.dexId)} alt={card.name||"Pokémon"} className={`object-contain drop-shadow-[0_10px_10px_rgba(30,41,59,.22)] ${className}`} loading="lazy"/>;
  return <CustomCreature look={{bodyShape:card.bodyShape||"round",bodyColor:card.bodyColor||"#FFCB05",accentColor:card.accentColor||"#EE1515",eyes:card.eyes||"sparkle",accessory:card.accessory||"none",pattern:card.pattern||"none"}} className={`drop-shadow-[0_10px_10px_rgba(30,41,59,.18)] ${className}`}/>;
}

export function HabitatScene({habitat,className=""}:{habitat:string;className?:string}){
  const stars=[[24,22],[62,44],[96,18],[142,36],[188,16],[224,48],[268,24],[302,58],[44,72],[292,84],[168,66],[116,58]];
  return <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
    {habitat==="Bubble Lagoon" ? <>
      <rect width="320" height="190" fill="#7DD3FC"/><circle cx="272" cy="36" r="24" fill="#FFD23F"/>
      <g fill="#fff"><ellipse cx="58" cy="38" rx="42" ry="15"/><ellipse cx="82" cy="30" rx="26" ry="15"/></g>
      <path d="M0 112 C50 94 92 124 150 108 C214 90 262 122 320 104 V190 H0Z" fill="#0891B2"/>
      <path d="M0 142 C60 126 110 152 176 138 C240 124 276 150 320 138 V190 H0Z" fill="#0E7490"/>
      <g fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round">{[[28,132],[118,166],[222,128],[272,170],[70,178]].map(([x,y],i)=><path key={i} d={`M${x} ${y} q12 -8 24 0 q12 8 24 0`}/>)}</g>
      <g fill="rgba(255,255,255,.35)" stroke="#fff">{[[42,92,10],[72,70,6],[286,88,12],[254,70,6],[196,82,8]].map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r}/>)}</g>
    </> : habitat==="Volcano Peak" ? <>
      <rect width="320" height="190" fill="#FDBA74"/><circle cx="42" cy="36" r="22" fill="#FFF7DE"/>
      <path d="M96 190 L158 54 L190 54 L252 190Z" fill="#57534E"/><path d="M158 54 L190 54 L202 82 L146 82Z" fill="#292524"/>
      <path d="M164 58 C170 84 162 104 176 132 C184 104 178 86 186 62 C178 68 170 66 164 58Z" fill="#F97316"/>
      <path d="M0 190 L58 118 L112 190ZM224 190 L282 126 L320 190Z" fill="#78716C"/>
      <g fill="#EE1515">{[[38,176,5],[76,184,4],[272,178,6],[304,166,4],[132,184,4]].map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r}/>)}</g>
    </> : habitat==="Whisper Forest" ? <>
      <rect width="320" height="190" fill="#BBF7D0"/><circle cx="274" cy="34" r="20" fill="#FFD23F"/>
      {[18,62,246,292].map((x,i)=><g key={x}><rect x={x} y={70+(i%2)*12} width="13" height="92" rx="6" fill="#92400E"/>
        <circle cx={x+6} cy={58+(i%2)*10} r="38" fill={i%2?"#15803D":"#166534"}/><circle cx={x-18} cy={82+(i%2)*8} r="24" fill="#22C55E"/></g>)}
      <path d="M0 158 C70 138 130 166 196 150 C254 138 292 158 320 148 V190 H0Z" fill="#15803D"/>
      <g>{[[48,170],[92,178],[238,172],[282,180],[156,182]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill="#F9A8D4"/><circle cx={x} cy={y} r="2" fill="#FFCB05"/></g>)}</g>
    </> : habitat==="Snowcap Village" ? <>
      <rect width="320" height="190" fill="#BAE6FD"/><circle cx="276" cy="34" r="20" fill="#FFF7DE"/>
      <path d="M-10 176 L76 54 L160 176ZM104 176 L196 38 L292 176ZM238 176 L304 82 L340 176Z" fill="#64748B"/>
      <path d="M54 86 L76 54 L100 88 L86 80 L76 92 L66 80Z M172 74 L196 38 L222 76 L208 66 L196 80 L184 66Z" fill="#fff"/>
      <path d="M0 164 C70 148 140 172 214 158 C268 148 300 164 320 158 V190 H0Z" fill="#F8FAFC"/>
      <g fill="#fff">{stars.map(([x,y],i)=><circle key={i} cx={x} cy={y+18} r={i%3+2}/>)}</g>
    </> : habitat==="Starry Hill" ? <>
      <rect width="320" height="190" fill="#172B4D"/>
      <circle cx="272" cy="42" r="27" fill="#FFF3B0"/><circle cx="258" cy="34" r="24" fill="#172B4D"/>
      <g fill="#fff">{stars.map(([x,y],i)=><path key={i} transform={`translate(${x} ${y}) scale(${i%3===0?1:.65})`} d="M0 -8 L2 -2 L8 -2 L3 2 L5 8 L0 4 L-5 8 L-3 2 L-8 -2 L-2 -2Z"/>)}</g>
      <path d="M0 158 C58 118 118 150 178 132 C240 114 286 146 320 132 V190 H0Z" fill="#166534"/>
      <path d="M0 178 C80 158 150 182 230 168 C276 160 304 172 320 168 V190 H0Z" fill="#14532D"/>
    </> : habitat==="Candy Dunes" ? <>
      <rect width="320" height="190" fill="#FBCFE8"/><circle cx="46" cy="38" r="23" fill="#FFD23F"/>
      <g fill="#fff"><ellipse cx="240" cy="42" rx="46" ry="16"/><ellipse cx="268" cy="32" rx="28" ry="15"/></g>
      <path d="M0 132 C62 98 118 138 184 112 C248 88 292 126 320 112 V190 H0Z" fill="#F9A8D4"/>
      <path d="M0 168 C74 142 146 176 228 154 C276 142 304 158 320 154 V190 H0Z" fill="#F472B6"/>
      {[42,282].map(x=><g key={x}><rect x={x} y="92" width="7" height="64" rx="3" fill="#fff"/><circle cx={x+3} cy="82" r="24" fill="#fff"/><path d={`M${x+3} 82 m-18 0 a18 18 0 1 1 18 18 a12 12 0 1 1 -12 -12 a6 6 0 1 1 6 6`} fill="none" stroke="#EE1515" strokeWidth="6"/></g>)}
    </> : <>
      <rect width="320" height="190" fill="#BFE3FF"/><circle cx="276" cy="36" r="23" fill="#FFD23F"/>
      <g fill="#fff"><ellipse cx="62" cy="40" rx="44" ry="15"/><ellipse cx="90" cy="32" rx="28" ry="16"/><ellipse cx="188" cy="28" rx="34" ry="12"/></g>
      <path d="M0 140 C54 104 112 138 176 118 C240 98 288 130 320 116 V190 H0Z" fill="#78C850"/>
      <path d="M0 170 C74 150 150 176 232 160 C278 152 304 164 320 160 V190 H0Z" fill="#5DA843"/>
      <g>{[[34,166],[78,178],[252,166],[296,178],[140,182],[210,176]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill={i%2?"#fff":"#F9A8D4"}/><circle cx={x} cy={y} r="2" fill="#FFCB05"/></g>)}</g>
    </>}
  </svg>;
}

export function Pokeball({size=34,className=""}:{size?:number;className?:string}){
  return <svg width={size} height={size} viewBox="0 0 100 100" className={className}><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M4 50 A46 46 0 0 1 96 50 Z" fill="#EE1515"/><rect x="4" y="45" width="92" height="10" fill="#1E293B"/><circle cx="50" cy="50" r="16" fill="#1E293B"/><circle cx="50" cy="50" r="11" fill="#fff"/><circle cx="50" cy="50" r="6" fill="#E2E8F0"/><circle cx="50" cy="50" r="46" fill="none" stroke="#1E293B" strokeWidth="4"/></svg>;
}

export const movePower=(attack:number,strong=false)=>Math.max(10,Math.round((attack*(strong?.78:.46))/5)*5);

export function TradingCard({card,onClick,large=false,animated=true}:{card:CardT;onClick?:()=>void;large?:boolean;animated?:boolean}){
  const t=typeInfo(card.type), r=RARITY[card.rarity]||RARITY.Common;
  const finish=CARD_FINISHES[card.cardFinish]||CARD_FINISHES.classic;
  const holo=card.rarity==="Legendary"||card.rarity==="Ultra Rare"||card.cardFinish==="galaxy"||card.cardFinish==="champion";
  const second=card.secondaryType&&card.secondaryType!=="None"&&card.secondaryType!==card.type ? card.secondaryType : "";
  return (
    <article onClick={onClick} className={`trading-card relative overflow-hidden rounded-[18px] p-[7px] shadow-[0_10px_24px_rgba(30,41,59,.20)] ring-1 ring-black/15 ${onClick?"cursor-pointer":""} ${large?"w-full max-w-[360px]":"w-full"}`} style={{background:finish.frame}}>
      {card.cardFinish==="galaxy" && <div className="pointer-events-none absolute inset-0">{[[8,6],[92,14],[16,94],[88,88],[50,3],[4,52],[96,58]].map(([x,y],i)=><Star key={i} size={i%2?8:11} className="absolute fill-white text-white" style={{left:`${x}%`,top:`${y}%`,animation:`twinkle 1.8s ease-in-out ${i*.25}s infinite`}}/>)}</div>}
      <div className="relative overflow-hidden rounded-[13px] px-3 pb-2.5 pt-2" style={{background:t.light}}>
        {(holo||card.cardFinish==="candy"||card.cardFinish==="mint") && <div className="dots pointer-events-none absolute inset-0 opacity-50"/>}
        <div className="shine z-20"/>
        <div className="relative flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[.14em]" style={{color:t.dark}}>{card.isCustom?"My creation":"Basic Pokémon"}</p>
            <h3 className={`font-display truncate font-extrabold leading-none text-slate-900 ${large?"text-[28px]":"text-[19px]"}`}>{card.name}</h3>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-[10px] font-black text-red-600">HP</span>
            <span className={`font-display font-extrabold leading-none ${large?"text-2xl":"text-lg"}`}>{card.hp}</span>
            <span className="flex -space-x-1.5">
              <span className="z-10 grid h-7 w-7 place-items-center rounded-full text-white ring-2 ring-white" style={{background:t.color,color:card.type==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={card.type} size={15}/></span>
              {second && <span className="grid h-7 w-7 place-items-center rounded-full text-white ring-2 ring-white" style={{background:typeInfo(second).color,color:second==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={second} size={14}/></span>}
            </span>
          </div>
        </div>
        <div className={`relative mt-1.5 overflow-hidden rounded-lg ring-2 ring-[#B8A038]/70 ${large?"h-56":"h-[148px]"}`} style={{background:t.color}}>
          {card.isCustom ? <HabitatScene habitat={card.habitat||"Sunny Meadow"} className="absolute inset-0 h-full w-full"/> : <>
            <div className="dots-light absolute inset-0"/>
            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/25"/>
            <div className="absolute -bottom-14 -left-6 h-28 w-40 rounded-[50%] bg-black/15"/>
          </>}
          <div className="absolute inset-x-8 bottom-3 h-4 rounded-[50%] bg-black/20 blur-[3px]"/>
          <CreatureArt card={card} className={`absolute inset-0 m-auto ${animated?"anim-bob":""} ${large?"h-52 w-52":"h-[140px] w-[140px]"}`}/>
          {holo && <>{[[14,16],[86,22],[74,78],[10,74]].map(([x,y],i)=><Star key={i} size={i%2?12:16} className="absolute fill-white text-white" style={{left:`${x}%`,top:`${y}%`,animation:`twinkle 1.8s ease-in-out ${i*.35}s infinite`}}/>)}</>}
        </div>
        <div className="relative -mt-2 flex justify-center">
          <span className="rounded-full bg-[#E8D9A0] px-3 py-0.5 text-[9.5px] font-black italic text-amber-900 shadow-sm ring-1 ring-amber-700/20">{card.type}{second?` / ${second}`:""} Pokémon · Lv. {card.level} · {card.personality}</span>
        </div>
        {large&&card.ability && <p className="relative mt-2 rounded-lg bg-white/65 px-2.5 py-1.5 text-[11px] font-bold leading-snug text-slate-600 ring-1 ring-slate-900/5"><span className="font-black uppercase tracking-wide" style={{color:t.dark}}>Ability · </span>{card.ability}</p>}
        <div className="relative mt-2 space-y-1.5">
          {[[card.moveOne,false],[card.moveTwo,true]].map(([m,strong])=>(
            <div key={String(m)} className="flex items-center gap-2 border-b border-slate-900/10 pb-1.5">
              <span className="flex shrink-0 gap-0.5">
                {Array.from({length:strong?3:2}).map((_,i)=><span key={i} className="grid h-[18px] w-[18px] place-items-center rounded-full text-white ring-1 ring-black/15" style={{background:t.color,color:card.type==="Electric"?"#3B2E00":"#fff"}}><TypeIcon type={card.type} size={10}/></span>)}
              </span>
              <span className={`font-display flex-1 truncate font-bold leading-tight ${large?"text-[17px]":"text-[14px]"}`}>{m}</span>
              <span className={`font-display font-extrabold ${large?"text-xl":"text-base"}`}>{movePower(card.attack,!!strong)}{strong?"×":""}</span>
            </div>
          ))}
        </div>
        <p className={`relative mt-1.5 line-clamp-2 font-semibold italic leading-snug text-slate-600 ${large?"text-xs":"text-[10.5px]"}`}>{card.description}</p>
        <div className="relative mt-2 flex items-center justify-between text-[9px] font-black uppercase tracking-wide text-slate-500">
          <span>Weak <span style={{color:t.dark}}>{t.weak}</span></span>
          <span className="flex items-center gap-1" style={{color:r.color}}>{Array.from({length:r.stars}).map((_,i)=><Star key={i} size={10} className="fill-current"/>)}{card.rarity}</span>
          <span>{card.isCustom?"★ LAB":`#${String(card.dexId||0).padStart(3,"0")}`}</span>
        </div>
      </div>
    </article>
  );
}
