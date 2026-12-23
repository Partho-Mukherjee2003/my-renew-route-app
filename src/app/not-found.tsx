"use client";

import type { PointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const faces = ["front", "back", "right", "left", "top", "bottom"];

const NotFound = () => {
  const router = useRouter();

  // The 404 scene leans towards the mouse
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${x * 24}deg`);
    e.currentTarget.style.setProperty("--rx", `${y * -16}deg`);
  };

  return (
    <main className="nf" onPointerMove={tilt}>
      <style>{css}</style>

      <div className="nf-scene" aria-hidden="true">
        <div className="nf-tilt">
          <span className="nf-num">4</span>
          <div className="nf-slot">
            <div className="nf-cube">
              {faces.map((face) => (
                <span key={face} className={`nf-face nf-${face}`}>
                  {face === "top" || face === "bottom" ? "" : "?"}
                </span>
              ))}
            </div>
            <span className="nf-shadow" />
          </div>
          <span className="nf-num">4</span>
        </div>
      </div>

      <h1>This stop isn&apos;t on our route</h1>
      <p>The page you&apos;re looking for has moved, or it was never here.</p>

      <div className="nf-actions">
        <Link href="/" className="nf-btn nf-primary">
          Back to home
        </Link>
        <button type="button" onClick={() => router.back()} className="nf-btn">
          Go back
        </button>
      </div>

      <nav className="nf-links" aria-label="Helpful pages">
        <Link href="/services">Services</Link>
        <Link href="/waste-categories">Categories</Link>
        <Link href="/about">About Us</Link>
      </nav>
    </main>
  );
};

const css = `
.nf{min-height:calc(100dvh - 72px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 16px;text-align:center;background:#f7efe6;color:#2b211c;overflow:hidden}
.nf-scene{perspective:900px;margin-bottom:36px}
.nf-tilt{--s:clamp(76px,22vw,150px);display:flex;align-items:center;gap:calc(var(--s) * .28);transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .2s ease-out}
.nf-num{font:900 calc(var(--s) * 1.5)/1 system-ui,sans-serif;color:#7a3e26;text-shadow:1px 1px 0 #5c2d1b,2px 2px 0 #5c2d1b,3px 3px 0 #5c2d1b,4px 4px 0 #5c2d1b,5px 5px 0 #5c2d1b,6px 6px 0 #5c2d1b,7px 7px 0 #4a2416,8px 8px 0 #4a2416}
.nf-slot{position:relative;width:var(--s);height:var(--s);perspective:700px}
.nf-cube{width:100%;height:100%;position:relative;transform-style:preserve-3d;animation:nf-turn 9s linear infinite}
.nf-face{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 calc(var(--s) * .5)/1 system-ui,sans-serif;color:#7a3e26;background:linear-gradient(90deg,transparent 42%,#b98f6c 42% 58%,transparent 58%) top/100% 24% no-repeat,#dfbfa0;border:2px solid #b98f6c;box-sizing:border-box}
.nf-front{transform:translateZ(calc(var(--s) / 2))}
.nf-back{transform:rotateY(180deg) translateZ(calc(var(--s) / 2))}
.nf-right{transform:rotateY(90deg) translateZ(calc(var(--s) / 2))}
.nf-left{transform:rotateY(-90deg) translateZ(calc(var(--s) / 2))}
.nf-top{transform:rotateX(90deg) translateZ(calc(var(--s) / 2))}
.nf-bottom{transform:rotateX(-90deg) translateZ(calc(var(--s) / 2))}
.nf-top.nf-face{background:linear-gradient(90deg,transparent 42%,#b98f6c 42% 58%,transparent 58%),#ecd3b8}
.nf-shadow{position:absolute;left:5%;right:5%;bottom:-42px;height:12px;border-radius:50%;background:rgba(43,33,28,.16)}
.nf h1{margin:0;font-size:clamp(24px,5vw,36px);font-weight:800;letter-spacing:-.02em}
.nf p{margin:10px 0 0;max-width:420px;font-size:16px;line-height:1.6;color:#6b5d54}
.nf-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:28px}
.nf-btn{font-family:inherit;cursor:pointer;border:1.5px solid #7a3e26;border-radius:10px;padding:11px 22px;font-size:14px;font-weight:600;color:#7a3e26;background:transparent;text-decoration:none;transition:translate .15s,background-color .2s}
.nf-btn:hover{translate:0 -2px;background:#e7d8c8}
.nf-primary{background:#0c45b0;border-color:#0c45b0;color:#fff}
.nf-primary:hover{background:#09388f}
.nf-links{display:flex;flex-wrap:wrap;justify-content:center;gap:24px;margin-top:28px;font-size:14px}
.nf-links a{color:inherit;text-underline-offset:5px}
.nf-btn:focus-visible,.nf-links a:focus-visible{outline:2px solid #0c45b0;outline-offset:3px}
.dark .nf{background:#17100d;color:#f7efe6}
.dark .nf p{color:#cbb8a6}
.dark .nf-num{color:#dfbfa0;text-shadow:1px 1px 0 #96543a,2px 2px 0 #96543a,3px 3px 0 #96543a,4px 4px 0 #7a3e26,5px 5px 0 #7a3e26,6px 6px 0 #7a3e26,7px 7px 0 #5c2d1b,8px 8px 0 #5c2d1b}
.dark .nf-btn{border-color:#dfbfa0;color:#dfbfa0}
.dark .nf-btn:hover{background:#2b1b14}
.dark .nf-primary{background:#0c45b0;border-color:#0c45b0;color:#fff}
.dark .nf-primary:hover{background:#09388f}
.dark .nf-shadow{background:rgba(0,0,0,.45)}
@keyframes nf-turn{from{transform:rotateX(-20deg) rotateY(0deg)}to{transform:rotateX(-20deg) rotateY(360deg)}}
@media (prefers-reduced-motion:reduce){.nf-cube{animation:none;transform:rotateX(-20deg) rotateY(-30deg)}.nf-tilt{transform:none}}
`;

export default NotFound;
