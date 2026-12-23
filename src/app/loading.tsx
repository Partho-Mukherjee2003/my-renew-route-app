import type { CSSProperties } from "react";

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  front: string;
  side: string;
  top: string;
};

// A real 3D box made of CSS faces
const Box = ({ x, y, w, h, d, front, side, top }: BoxProps) => {
  const face = (style: CSSProperties) => (
    <span style={{ position: "absolute", ...style }} />
  );
  return (
    <div
      className="rr-3d"
      style={{ position: "absolute", left: x, top: y, width: w, height: h }}
    >
      {face({
        inset: 0,
        background: front,
        transform: `translateZ(${d / 2}px)`,
      })}
      {face({
        inset: 0,
        background: front,
        transform: `rotateY(180deg) translateZ(${d / 2}px)`,
      })}
      {face({
        top: 0,
        height: h,
        width: d,
        left: (w - d) / 2,
        background: side,
        transform: `rotateY(90deg) translateZ(${w / 2}px)`,
      })}
      {face({
        top: 0,
        height: h,
        width: d,
        left: (w - d) / 2,
        background: side,
        transform: `rotateY(-90deg) translateZ(${w / 2}px)`,
      })}
      {face({
        left: 0,
        width: w,
        height: d,
        top: (h - d) / 2,
        background: top,
        transform: `rotateX(90deg) translateZ(${h / 2}px)`,
      })}
    </div>
  );
};

const Loading = () => {
  return (
    <div className="rr-loading" role="status" aria-live="polite">
      <style>{css}</style>

      <div className="rr-stage" aria-hidden="true">
        <div className="rr-scene rr-3d">
          <div className="rr-road">
            <span />
          </div>

          <div className="rr-truck rr-3d">
            {/* items dropping into the truck */}
            {["#dfbfa0", "#0c45b0", "#8a9a5b"].map((color, i) => (
              <div
                key={color}
                className="rr-item rr-3d"
                style={{ animationDelay: `${i * 0.6}s`, left: 40 + i * 34 }}
              >
                <Box
                  x={0}
                  y={0}
                  w={16}
                  h={16}
                  d={16}
                  front={color}
                  side={color}
                  top="#f0d9be"
                />
              </div>
            ))}

            <Box
              x={20}
              y={92}
              w={220}
              h={14}
              d={70}
              front="#2b211c"
              side="#1c1410"
              top="#4a3328"
            />
            <Box
              x={22}
              y={22}
              w={142}
              h={70}
              d={76}
              front="#7a3e26"
              side="#5c2d1b"
              top="#96543a"
            />
            <Box
              x={170}
              y={42}
              w={66}
              h={50}
              d={72}
              front="#0c45b0"
              side="#093284"
              top="#2a63cc"
            />

            <div className="rr-label">RenewRoute</div>
            <div className="rr-window" />
            <div className="rr-windshield" />

            {[40, 82, 188].flatMap((x) =>
              [42, -42].map((z) => (
                <div
                  key={`${x}${z}`}
                  className="rr-wheel"
                  style={{ left: x, transform: `translateZ(${z}px)` }}
                >
                  <i />
                </div>
              )),
            )}
          </div>
        </div>
      </div>

      <p className="rr-title">Collecting your page</p>
      <p className="rr-text">
        The truck is on its way. This won&apos;t take long.
      </p>
      <div className="rr-bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
};

const css = `
.rr-loading{min-height:calc(100dvh - 72px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 16px;background:#f7efe6;color:#2b211c;overflow:hidden;text-align:center}
.rr-3d{transform-style:preserve-3d}
.rr-stage{width:100%;height:230px;display:flex;justify-content:center;align-items:center;perspective:1100px}
.rr-scene{position:relative;flex:none;width:260px;height:130px;transform:rotateX(-18deg) rotateY(-30deg)}
.rr-road{position:absolute;left:-60px;top:70px;width:380px;height:120px;background:#d9c5b0;border-radius:12px;transform:translateY(2px) rotateX(90deg);overflow:hidden}
.rr-road span{position:absolute;left:0;top:58px;height:4px;width:200%;background:repeating-linear-gradient(90deg,#f7efe6 0 26px,transparent 26px 48px);animation:rr-road .5s linear infinite}
.rr-truck{position:absolute;inset:0;animation:rr-bob .5s ease-in-out infinite alternate}
.rr-label{position:absolute;left:22px;top:44px;width:142px;font:700 17px/24px system-ui,sans-serif;color:#f7efe6;transform:translateZ(39px)}
.rr-window{position:absolute;left:184px;top:50px;width:40px;height:20px;border-radius:3px 8px 3px 3px;background:#cfe0ff;transform:translateZ(37px)}
.rr-windshield{position:absolute;left:200px;top:50px;width:60px;height:20px;border-radius:4px;background:#cfe0ff;transform:translateX(7px) rotateY(90deg)}
.rr-wheel{position:absolute;top:88px;width:36px;height:36px}
.rr-wheel i{display:block;width:100%;height:100%;box-sizing:border-box;border-radius:50%;border:7px solid #1c1410;background:linear-gradient(#1c1410,#1c1410) center/3px 100% no-repeat,#dfbfa0;animation:rr-spin .6s linear infinite}
.rr-item{position:absolute;top:0;width:16px;height:16px;opacity:0;animation:rr-drop 1.8s ease-in infinite}
.rr-title{margin:12px 0 4px;font-size:22px;font-weight:700}
.rr-text{margin:0;font-size:15px;color:#6b5d54}
.rr-bar{margin-top:20px;width:180px;height:4px;border-radius:4px;background:#e7d8c8;overflow:hidden}
.rr-bar span{display:block;width:40%;height:100%;border-radius:4px;background:#7a3e26;animation:rr-slide 1.3s ease-in-out infinite}
.dark .rr-loading{background:#17100d;color:#f7efe6}
.dark .rr-text{color:#cbb8a6}
.dark .rr-road{background:#3a2a21}
.dark .rr-bar{background:#4a3328}
.dark .rr-bar span{background:#dfbfa0}
@media (max-width:420px){.rr-scene{scale:.78}}
@keyframes rr-road{to{transform:translateX(-48px)}}
@keyframes rr-bob{to{translate:0 -3px}}
@keyframes rr-spin{to{rotate:360deg}}
@keyframes rr-drop{0%{translate:0 -60px;opacity:0;rotate:0deg}15%{opacity:1}55%{translate:0 12px;opacity:1;rotate:140deg}65%,100%{translate:0 24px;opacity:0;rotate:160deg}}
@keyframes rr-slide{from{translate:-100% 0}to{translate:260% 0}}
@media (prefers-reduced-motion:reduce){.rr-loading *{animation:none!important}}
`;

export default Loading;
