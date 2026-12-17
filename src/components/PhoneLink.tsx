"use client";
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check, Share2, X, Smartphone, Download, Wifi, ShieldCheck, Loader2 } from "lucide-react";
import { sfx } from "@/lib/sound";
import { isIOS, isAndroid } from "@/lib/pwa";

function useDevice() {
  const [device, setDevice] = useState({ ios: false, android: false, origin: "" });
  useEffect(() => {
    setDevice({ ios: isIOS(), android: isAndroid(), origin: window.location.origin });
  }, []);
  return device;
}

export function PhoneLinkButton({ variant = "icon" }: { variant?: "icon" | "wide" | "text" }) {
  const [open, setOpen] = useState(false);
  const { android } = useDevice();
  return (
    <>
      {variant === "icon" && (
        <button onClick={() => { setOpen(true); sfx.pop(); }} title="Open on my phone" className="grid h-10 w-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 transition hover:bg-white/20">
          <Smartphone size={16} />
        </button>
      )}
      {variant === "wide" && (
        <button onClick={() => { setOpen(true); sfx.pop(); }} className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 font-black text-slate-800 ring-2 ring-slate-200 transition hover:bg-[#FFF3B0]">
          <Smartphone size={18} /> Open on my phone
        </button>
      )}
      {variant === "text" && (
        <button onClick={() => { setOpen(true); sfx.pop(); }} className="flex items-center justify-center gap-1.5 text-sm font-black text-slate-400 underline-offset-4 hover:text-slate-600 hover:underline">
          <Smartphone size={15} /> Open on your phone
        </button>
      )}
      {open && <PhoneLinkModal onClose={() => setOpen(false)} android={android} />}
    </>
  );
}

function PhoneLinkModal({ onClose, android }: { onClose: () => void; android: boolean }) {
  const { ios, origin } = useDevice();
  const [qr, setQr] = useState<string>("");
  const [qrError, setQrError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    if (!origin) return;
    let alive = true;
    QRCode.toDataURL(origin, { margin: 1, width: 480, errorCorrectionLevel: "M", color: { dark: "#172B4D", light: "#FFFFFF" } })
      .then((url) => { if (alive) setQr(url); })
      .catch(() => { if (alive) setQrError(true); });
    return () => { alive = false; };
  }, [origin]);

  const copy = useCallback(async () => {
    try { await navigator.clipboard.writeText(origin); setCopied(true); sfx.sparkle(); setTimeout(() => setCopied(false), 2200); }
    catch { setShareNote("Long-press the link above to copy it."); }
  }, [origin]);

  const share = useCallback(async () => {
    const data = { title: "PokePals Clubhouse", text: "Collect cards, battle, and invent your own Pokémon!", url: origin };
    try {
      if (navigator.share) { await navigator.share(data); sfx.cheer(); return; }
      await copy();
      setShareNote("Link copied — paste it into a message to yourself.");
    } catch { /* person cancelled the share sheet */ }
  }, [origin, copy]);

  const step = "flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5";
  const badge = "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#2A75BB] ring-1 ring-slate-200";

  return (
    <div className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div className="anim-pop relative my-auto w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X size={18} /></button>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFCB05] text-slate-900"><Smartphone size={24} /></span>
        <h3 className="font-display mt-3 pr-8 text-[26px] font-extrabold leading-tight">Open PokePals on a phone</h3>
        <p className="mt-1 text-sm font-semibold text-slate-500">Scan this with your phone camera and the clubhouse opens right on it — no app shop needed.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-[180px_1fr]">
          <div className="mx-auto w-[180px]">
            <div className="relative grid aspect-square place-items-center overflow-hidden rounded-3xl bg-white p-2.5 ring-2 ring-slate-200">
              {qr ? <img src={qr} alt="QR code linking to this app" className="h-full w-full object-contain" />
                : qrError ? <p className="p-2 text-center text-xs font-bold text-slate-400">QR couldn&apos;t be drawn — use the link instead.</p>
                : <Loader2 className="animate-spin text-slate-300" size={30} />}
              <span className="pointer-events-none absolute inset-0 grid place-items-center">
                <span className="h-7 w-7 rounded-full bg-[#EE1515] ring-4 ring-white" />
              </span>
            </div>
            <p className="mt-1.5 text-center text-[11px] font-black uppercase tracking-widest text-slate-400">Scan with camera</p>
          </div>
          <div className="space-y-2.5">
            <div className={step}>
              <span className={badge}><Wifi size={17} /></span>
              <p className="min-w-0 text-sm font-bold leading-snug">Same Wi-Fi? <span className="block font-semibold text-slate-500">Scanning works from anywhere — phone data is fine too.</span></p>
            </div>
            <button onClick={share} className="font-display flex w-full items-center justify-center gap-2 rounded-full bg-[#172B4D] py-3 text-[17px] font-extrabold text-white shadow-[0_4px_0_rgba(23,43,77,.3)] transition hover:brightness-125 active:translate-y-1 active:shadow-none">
              <Share2 size={17} /> Send the link to my phone
            </button>
            <div className="flex items-center gap-2 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200">
              <code className="min-w-0 flex-1 truncate text-[12px] font-bold text-slate-500">{origin || "loading…"}</code>
              <button onClick={copy} className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-black ring-1 ring-slate-200 hover:bg-[#FFF3B0]">
                {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
              </button>
            </div>
            {shareNote && <p className="rounded-2xl bg-[#FFF6DE] px-3.5 py-2.5 text-[13px] font-bold text-amber-800">{shareNote}</p>}
          </div>
        </div>

        <div className="mt-5">
          <h4 className="font-display text-lg font-extrabold">Then make it an app on the home screen</h4>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            <div className={`rounded-2xl p-3.5 ring-1 ${ios ? "bg-[#FFF3B0] ring-amber-300" : "bg-slate-50 ring-slate-200"}`}>
              <b className="flex items-center gap-1.5 text-sm font-black"><Smartphone size={15} /> iPhone / iPad{ios && <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] text-white">THIS DEVICE</span>}</b>
              <ol className="mt-1.5 space-y-1 text-[13px] font-semibold leading-snug text-slate-500">
                <li>1. Open the link in <b>Safari</b></li>
                <li>2. Tap <b>Share</b> → <b>Add to Home Screen</b></li>
                <li>3. Tap <b>Add</b>, then open the new icon</li>
              </ol>
            </div>
            <div className={`rounded-2xl p-3.5 ring-1 ${android ? "bg-[#FFF3B0] ring-amber-300" : "bg-slate-50 ring-slate-200"}`}>
              <b className="flex items-center gap-1.5 text-sm font-black"><Download size={15} /> Android</b>
              <ol className="mt-1.5 space-y-1 text-[13px] font-semibold leading-snug text-slate-500">
                <li>1. Open the link in <b>Chrome</b></li>
                <li>2. Tap <b>Install app</b> in the app, or the <b>⋮</b> menu</li>
                <li>3. Choose <b>Install app</b> and confirm</li>
              </ol>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FFF6DE] p-3.5 text-[13px] font-bold leading-snug text-amber-800">
            <ShieldCheck size={16} className="mt-0.5 shrink-0" /> No ads, no chat and no real money. Cards and coins are saved to your trainer account, so signing in on any device shows the same collection.
          </p>
        </div>
      </div>
    </div>
  );
}
