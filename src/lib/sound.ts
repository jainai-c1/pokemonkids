// Tiny synthesized sound engine — every noise is made with WebAudio, no files needed.
let ctx: AudioContext | null = null;
let muted = false;
let volume = 0.85;
export const setMuted = (m:boolean)=>{muted=m};
export const setVolume = (v:number)=>{volume=v};
function ac(){
  if(typeof window==="undefined") return null;
  if(!ctx){ try{ ctx=new (window.AudioContext || (window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext)(); }catch{ return null; } }
  if(ctx.state==="suspended") void ctx.resume();
  return ctx;
}
function tone(freq:number, at:number, dur:number, type:OscillatorType="sine", vol=.18, slideTo?:number){
  const a=ac(); if(!a||muted) return;
  const o=a.createOscillator(), g=a.createGain();
  const t=a.currentTime+at;
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t+dur);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol*volume,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+.05);
}
function noise(at:number,dur:number,vol=.14,filterFreq=1200){
  const a=ac(); if(!a||muted) return;
  const len=Math.floor(a.sampleRate*dur), buf=a.createBuffer(1,len,a.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=a.createBufferSource(); src.buffer=buf;
  const f=a.createBiquadFilter(); f.type="bandpass"; f.frequency.value=filterFreq; f.Q.value=.7;
  const g=a.createGain(); g.gain.value=vol*volume;
  src.connect(f).connect(g).connect(a.destination); src.start(a.currentTime+at);
}
const seq=(notes:number[],step=.09,type:OscillatorType="triangle",vol=.2,dur=.22)=>notes.forEach((n,i)=>tone(n,i*step,dur,type,vol));

export const sfx = {
  click(){ tone(660,0,.08,"triangle",.12,880); },
  pop(){ tone(320,0,.14,"sine",.22,720); noise(0,.05,.05,2000); },
  flip(){ noise(0,.16,.10,2600); tone(520,.04,.1,"triangle",.07,780); },
  sparkle(){ [1318,1568,2093,2637].forEach((n,i)=>tone(n,i*.06,.3,"sine",.10)); },
  error(){ tone(220,0,.16,"square",.07,180); tone(180,.12,.2,"square",.07,140); },
  heal(){ seq([523,659,784,1046],.09,"sine",.16,.35); },
  cheer(){ seq([392,523,659],.07,"triangle",.16,.2); noise(.1,.25,.05,4000); },
  coin(){ tone(988,0,.09,"square",.08); tone(1319,.08,.24,"square",.08); },
  levelUp(){ seq([523,659,784,1046,1318],.09,"triangle",.18,.32); },
  packTear(){ noise(0,.35,.18,900); noise(.08,.25,.12,1800); tone(160,0,.3,"sawtooth",.05,60); },
  throwBall(){ tone(300,0,.35,"sine",.14,900); noise(0,.2,.05,3000); },
  catch(){ tone(180,0,.12,"sine",.2,90); [0,.28,.56].forEach(t=>tone(240,t+.1,.08,"triangle",.12,180)); seq([784,988,1318],.1,"triangle",.14,.3); },
  faint(){ tone(700,0,.7,"triangle",.14,120); },
  win(){ seq([523,523,523,659,784,1046,784,1046],.11,"triangle",.19,.3); [0,.9,1.0].forEach(t=>noise(t,.3,.04,5000)); tone(1318,1.0,.6,"sine",.12); },
  lose(){ seq([392,370,349,311],.16,"triangle",.14,.34); },
  superEffective(){ tone(180,0,.25,"sawtooth",.1,60); noise(0,.3,.16,700); [1046,1318,1568].forEach((n,i)=>tone(n,.05+i*.05,.22,"square",.06)); },
  attack(type:string){
    switch(type){
      case "Electric": for(let i=0;i<7;i++) tone(900+Math.random()*1400,i*.035,.07,"square",.09,300); noise(0,.28,.14,4200); break;
      case "Fire": noise(0,.55,.2,500); tone(120,0,.5,"sawtooth",.09,55); noise(.15,.4,.1,1100); break;
      case "Water": noise(0,.5,.16,1600); tone(700,0,.4,"sine",.1,240); [1200,900,1500].forEach((n,i)=>tone(n,.12+i*.08,.12,"sine",.07,n*.6)); break;
      case "Grass": noise(0,.4,.12,2800); seq([659,784,988],.07,"triangle",.1,.18); break;
      case "Ghost": tone(880,0,.6,"sine",.13,220); tone(933,0,.6,"sine",.08,233); noise(.1,.4,.05,600); break;
      case "Psychic": [0,.08,.16,.24].forEach((t,i)=>tone(500+i*220,t,.3,"sine",.11,1400+i*300)); break;
      case "Fairy": seq([1046,1318,1568,2093,1568],.06,"sine",.11,.28); break;
      case "Ice": for(let i=0;i<6;i++) tone(1800+Math.random()*1600,i*.045,.18,"sine",.09); noise(0,.3,.08,6000); break;
      case "Dragon": tone(90,0,.6,"sawtooth",.16,180); noise(0,.55,.14,400); tone(180,.1,.4,"sawtooth",.08,70); break;
      case "Rock": case "Ground": tone(80,0,.4,"sine",.26,40); noise(0,.35,.18,300); noise(.12,.2,.1,500); break;
      case "Fighting": noise(0,.12,.2,800); tone(150,0,.18,"sine",.22,60); noise(.14,.12,.16,900); break;
      case "Bug": for(let i=0;i<10;i++) tone(1500+Math.sin(i)*500,i*.03,.05,"square",.05); break;
      default: noise(0,.14,.16,1000); tone(240,0,.2,"triangle",.16,90);
    }
  },
  cry(dexId:number|null, style="classic"){
    // A cheerful made-up "cry" whose pitch depends on the creature; the Create Lab
    // can also give a custom Pokemon a whole different voice.
    const base=420+((dexId||133)*37)%520;
    switch(style){
      case "roar": tone(95,0,.55,"sawtooth",.17,190); tone(142,.05,.48,"sawtooth",.1,80); noise(0,.45,.1,380); break;
      case "bubbly": [0,.1,.21,.34].forEach((t,i)=>tone(500+i*180+base*.15,t,.18,"sine",.14,900+i*220)); noise(.05,.3,.04,1800); break;
      case "robot": [base,base*1.5,base*1.12,base*2].forEach((n,i)=>tone(n,i*.09,.075,"square",.075)); tone(base*2.4,.38,.16,"square",.06,base*1.8); break;
      case "spooky": tone(base*1.5,0,.65,"sine",.12,base*.55); tone(base*1.58,.04,.6,"sine",.07,base*.6); noise(.12,.4,.035,600); break;
      case "sleepy": tone(base*.8,0,.35,"triangle",.1,base*.62); tone(base*.7,.38,.45,"triangle",.09,base*.5); break;
      case "chirpy": [0,.08,.17,.28].forEach((t,i)=>tone(base*(1.2+i*.18),t,.1,"sine",.12,base*(1.55+i*.2))); break;
      default: tone(base,0,.12,"square",.07,base*1.4); tone(base*1.25,.1,.1,"square",.07,base*1.7); tone(base*1.5,.2,.22,"triangle",.12,base*1.1);
    }
  },
};
