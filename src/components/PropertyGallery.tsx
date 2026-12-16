"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BackIcon } from "./Icons";
import type { Photo } from "@/lib/properties";

export default function PropertyGallery({ photos, title, subtitle }: { photos: Photo[]; title: string; subtitle: string }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const n = photos.length;
  const k = n ? ((i % n) + n) % n : 0;
  const swipe = useRef<number | null>(null);
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowRight") setI((x) => x + 1);
      else if (e.key === "ArrowLeft") setI((x) => x - 1);
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  useEffect(() => {
    tabs.current?.querySelector(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [k, open]);

  if (!n) return <div className="gbig" />;
  const x = photos[k];

  return (
    <>
      <button className="gbig" onClick={() => { setI(0); setOpen(true); }} aria-label={`See all ${n} photos`}>
        <Image src={photos[0].url} alt={`${title}, ${subtitle}${photos[0].label ? ", " + photos[0].label : ""}`} fill priority sizes="(max-width: 1000px) 100vw, 420px" />
        <span className="gall">See all {n} photos</span>
      </button>
      {open && (
        <div className="gpage" role="dialog" aria-label="Photos">
          <div className="gptop">
            <div className="gphd">
              <button className="btn" onClick={() => setOpen(false)}><BackIcon />Back</button>
              <div className="gpt"><b>{title}, {subtitle}</b><span>{n} photos</span></div>
            </div>
            <div className="gptabs" role="tablist" ref={tabs}>
              {photos.map((q, idx) => (
                <button key={idx} role="tab" aria-selected={idx === k} className={idx === k ? "on" : ""} onClick={() => setI(idx)}>
                  {q.label || `Photo ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
          <div className="gpbody">
            <h2>{x.label || `Photo ${k + 1}`}{k === 0 && <span className="tag" style={{ marginLeft: 8, verticalAlign: "middle" }}>Cover</span>}</h2>
            <div
              className="gpstage"
              onTouchStart={(e) => { swipe.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                if (swipe.current === null) return;
                const dx = e.changedTouches[0].clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(dx) > 50) setI((v) => v + (dx < 0 ? 1 : -1));
              }}
            >
              <Image src={x.url} alt={`${x.label || "Photo"} of ${title}`} width={1600} height={1200} sizes="(max-width: 1040px) 100vw, 1040px" />
              {n > 1 && (
                <>
                  <button className="gpnav prev" onClick={() => setI(k - 1)} aria-label="Previous photo"><BackIcon /></button>
                  <button className="gpnav next" onClick={() => setI(k + 1)} aria-label="Next photo"><BackIcon /></button>
                </>
              )}
              <span className="gpcount">{k + 1} / {n}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
