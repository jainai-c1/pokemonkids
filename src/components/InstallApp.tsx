"use client";
import { useEffect, useState } from "react";
import { Download, Share, Plus, X, Smartphone, Check, MoreVertical, Sparkles } from "lucide-react";
import { initPwa, subscribeInstall, canPromptInstall, promptInstall, isStandalone, isIOS, isAndroid } from "@/lib/pwa";
import { sfx } from "@/lib/sound";

function useInstallState() {
  const [state, setState] = useState({ ready: false, available: false, ios: false, android: false, standalone: true });
  useEffect(() => {
    initPwa();
    const sync = () => setState({ ready: true, available: canPromptInstall(), ios: isIOS(), android: isAndroid(), standalone: isStandalone() });
    sync();
    return subscribeInstall(sync);
  }, []);
  return state;
}

function InstallHelp({ onClose, ios, android }: { onClose: () => void; ios: boolean; android: boolean }) {
  const step = "flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5";
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div className="anim-pop relative w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X size={18} /></button>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFCB05] text-slate-900"><Smartphone size={24} /></span>
        <h3 className="font-display mt-3 text-2xl font-extrabold leading-tight">Put PokePals on the home screen</h3>
        <p className="mt-1 text-sm font-semibold text-slate-500">Then it opens full-screen with its own icon, just like an app from the shop.</p>
        <div className="mt-4 space-y-2.5">
          {ios ? (
            <>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#2A75BB] ring-1 ring-slate-200"><Share size={18} /></span>
                <p className="text-sm font-bold leading-snug"><b>1. Tap the Share button</b><span className="block font-semibold text-slate-500">In Safari it&apos;s the square with an arrow, at the bottom (or top) of the screen.</span></p></div>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#2A75BB] ring-1 ring-slate-200"><Plus size={18} /></span>
                <p className="text-sm font-bold leading-snug"><b>2. Scroll down and tap “Add to Home Screen”</b><span className="block font-semibold text-slate-500">You may need to tap “More” first if you don&apos;t see it.</span></p></div>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-green-100 text-green-600"><Check size={18} /></span>
                <p className="text-sm font-bold leading-snug"><b>3. Tap “Add”</b><span className="block font-semibold text-slate-500">The PokePals icon appears with all your other apps. Open it and sign in once.</span></p></div>
            </>
          ) : (
            <>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#2A75BB] ring-1 ring-slate-200"><Download size={18} /></span>
                <p className="text-sm font-bold leading-snug"><b>1. Tap the “Install app” button</b><span className="block font-semibold text-slate-500">If your browser pops up a question, choose <b>Install</b>.</span></p></div>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#2A75BB] ring-1 ring-slate-200">{android ? <MoreVertical size={18} /> : <Smartphone size={18} />}</span>
                <p className="text-sm font-bold leading-snug"><b>2. No pop-up? Use the browser menu</b><span className="block font-semibold text-slate-500">{android ? "Tap the three dots and choose “Install app” or “Add to Home screen”." : "Open the address-bar menu and choose “Install PokePals”."}</span></p></div>
              <div className={step}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-green-100 text-green-600"><Check size={18} /></span>
                <p className="text-sm font-bold leading-snug"><b>3. Confirm</b><span className="block font-semibold text-slate-500">The icon lands on your home screen. Open it and sign in once.</span></p></div>
            </>
          )}
          <p className="flex items-start gap-2 rounded-2xl bg-[#FFF6DE] p-3.5 text-sm font-bold text-amber-800"><Sparkles size={16} className="mt-0.5 shrink-0" />Your cards, coins and battles are saved to your trainer account, so the same progress shows up on any phone or tablet you sign in on.</p>
        </div>
        <button onClick={() => { onClose(); void promptInstall(); sfx.click(); }} className="font-display mt-4 w-full rounded-full bg-slate-900 py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_rgba(30,41,59,.35)] active:translate-y-1 active:shadow-none">Try installing now</button>
      </div>
    </div>
  );
}

export function InstallAppButton({ variant = "sidebar" }: { variant?: "sidebar" | "chip" | "wide" }) {
  const { ready, available, ios, android, standalone } = useInstallState();
  const [help, setHelp] = useState(false);
  if (!ready || standalone) return null;

  async function go() {
    sfx.pop();
    if (available) {
      const outcome = await promptInstall();
      if (outcome === "accepted") { sfx.levelUp(); return; }
      if (outcome === "dismissed") return;
    }
    setHelp(true);
  }

  return (
    <>
      {variant === "sidebar" && (
        <button onClick={go} className="flex w-full items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#FFCB05] to-[#FDE68A] px-3.5 py-3 text-left text-slate-900 transition hover:brightness-105 active:translate-y-0.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-900 text-[#FFCB05]"><Download size={18} /></span>
          <span className="min-w-0 flex-1"><b className="font-display block truncate leading-none">Install app</b><span className="text-[11px] font-black text-amber-800">Add PokePals to your phone</span></span>
        </button>
      )}
      {variant === "chip" && (
        <button onClick={go} className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFCB05] px-3.5 py-2 text-[13px] font-black text-slate-900 ring-1 ring-amber-500/40">
          <Download size={15} /> Install app
        </button>
      )}
      {variant === "wide" && (
        <button onClick={go} className="font-display flex w-full items-center justify-center gap-2 rounded-full bg-[#172B4D] py-3.5 text-lg font-extrabold text-white shadow-[0_4px_0_rgba(23,43,77,.35)] transition hover:brightness-125 active:translate-y-1 active:shadow-none">
          <Download size={19} /> Install app on this phone
        </button>
      )}
      {help && <InstallHelp onClose={() => setHelp(false)} ios={ios} android={android} />}
    </>
  );
}
