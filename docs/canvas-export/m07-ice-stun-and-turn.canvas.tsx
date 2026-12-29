
import { Callout, Page, Section, Text, BulletList, LinkCards, useGrokTheme, useState, useEffect, useRef, Fragment, Image } from "grok/canvas";
import type { ReactNode, CSSProperties } from "grok/canvas";

type CourseState = { last: number; modules: Record<string, { status: "progress" | "done"; score?: number; total?: number }> };
const COURSE_KEY = "webrtc-course-progress-v1";
let courseMemory: CourseState = { last: 0, modules: {} };

function courseEnv(): any { return globalThis as any; }

function loadCourse(): CourseState {
  try {
    const raw = courseEnv().localStorage.getItem(COURSE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.modules && typeof parsed.modules === "object") return parsed as CourseState;
    }
  } catch (_) { /* Storage may be unavailable in this frame. */ }
  return courseMemory;
}

function saveCourse(s: CourseState) {
  courseMemory = s;
  try { courseEnv().localStorage.setItem(COURSE_KEY, JSON.stringify(s)); } catch (_) { /* Keep in-memory progress. */ }
  try {
    const w = courseEnv().window;
    if (w && w.dispatchEvent && courseEnv().Event) w.dispatchEvent(new (courseEnv().Event)("webrtc-course-progress"));
  } catch (_) { /* No browser events. */ }
}

function markCourse(id: number, score?: number, total?: number) {
  const s = loadCourse();
  const prev = s.modules[String(id)];
  const next: CourseState = { last: id, modules: { ...s.modules } };
  next.modules[String(id)] = score !== undefined && total !== undefined
    ? { status: "done", score, total }
    : prev ? prev : { status: "progress" };
  saveCourse(next);
}

function useCourse(): CourseState {
  const [s, setS] = useState<CourseState>(loadCourse);
  useEffect(() => {
    const w = courseEnv().window;
    const sync = () => setS(loadCourse());
    sync();
    if (!w || !w.addEventListener) return;
    w.addEventListener("storage", sync);
    w.addEventListener("webrtc-course-progress", sync);
    w.addEventListener("focus", sync);
    return () => {
      w.removeEventListener("storage", sync);
      w.removeEventListener("webrtc-course-progress", sync);
      w.removeEventListener("focus", sync);
    };
  }, []);
  return s;
}

type CourseModule = { id: number; title: string; summary: string; href: string };
const COURSE_HOME = "https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/afab48d0-318d-462d-8746-7674bea1c3e9";
const COURSE: CourseModule[] = [{"id":1,"title":"Packets and the IP layer","summary":"How data is wrapped and forwarded across networks.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/1c65cdef-2b24-4cfd-879d-2c83684ce82f"},{"id":2,"title":"TCP vs UDP","summary":"Reliable ordered streams versus independent datagrams.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/51dff109-f9fc-4177-b02f-bfe6ae7ebc89"},{"id":3,"title":"DNS, ports and sockets","summary":"How a name becomes an address and reaches one program.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/b82c5d22-5c9e-4ab6-863e-251992ed03de"},{"id":4,"title":"NAT and firewalls","summary":"Why many devices share an address and inbound traffic is filtered.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/7f430666-ea53-4da1-86d9-bdcb30f4ce72"},{"id":5,"title":"TLS and DTLS","summary":"Handshakes, certificates and encryption keys.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/5701918d-b693-4504-bb2f-1256e9b35f08"},{"id":6,"title":"HTTP, WebSocket and signaling","summary":"Compare an Azure Web PubSub chat app with WebRTC signaling and media.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/77c43982-53bf-43c5-8aea-746570f9deb3"},{"id":7,"title":"ICE, STUN and TURN","summary":"Finding a working media path through NATs and firewalls.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/7fe3c156-12a2-4bb7-be58-2443a78688d7"},{"id":8,"title":"RTP, RTCP, SRTP and codecs","summary":"Timing, feedback, encryption and compression for media.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/eb2a8f16-13ce-4140-ac54-a74197d851d7"},{"id":9,"title":"Jitter, loss and congestion control","summary":"Keeping live media smooth when the network misbehaves.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/51feacbf-f81d-4d15-abaa-44f73ded6876"},{"id":10,"title":"P2P, SFU and MCU topologies","summary":"How group calls distribute media, and what simulcast changes.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/e6dea1ae-9e09-4441-a191-9e0f992d465c"},{"id":11,"title":"The telephone network","summary":"SIP, the PSTN, and where Twilio and Vonage fit.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/664d8985-8c0c-42b5-8284-fa24e6e53285"},{"id":12,"title":"Running WebRTC in production","summary":"Scaling, observability, security and HIPAA.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/7b451856-c369-4e6f-9406-01c4c7e77fb1"},{"id":13,"title":"Owning WebRTC at scale: build vs buy","summary":"Apply the course to the decision to run your own media stack.","href":"https://cursor.com/canvas/store-02f03fd5-b954-4e93-bb55-424d69f82cc9/9daa0cf9-c7fe-4954-b17e-1f9a6c1b0c44"}];

const motionCss = ".course-root *, .course-root *::before, .course-root *::after{box-sizing:border-box}.course-root button:focus-visible,.course-root a:focus-visible,.course-root select:focus-visible,.course-root input:focus-visible{outline:2px solid var(--course-focus);outline-offset:2px}@keyframes courseDash{to{stroke-dashoffset:-20}}.course-flow{stroke-dasharray:6 4;animation:courseDash 1s linear infinite}@media(prefers-reduced-motion:reduce){.course-root *, .course-root *::before,.course-root *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}.course-root .course-flow{animation:none!important}}";

function Root({ children, id }: { children: ReactNode; id?: number }) {
  const t = useGrokTheme();
  const touch = () => { if (id) { const s = loadCourse(); if (!s.modules[String(id)] || s.last !== id) markCourse(id); } };
  return <div className="course-root" onClick={touch} onChange={touch}
    style={{ width: "100%", minWidth: 0, color: t.text.primary, fontFamily: t.font.family, fontSize: 14, lineHeight: "20px", display: "flex", flexDirection: "column", gap: 12, ["--course-focus" as string]: t.border.focus }}>
    <style>{motionCss}</style>{children}
  </div>;
}

function Btn({ children, onClick, active = false, disabled = false, label, grow = false }: {
  children: ReactNode; onClick: () => void; active?: boolean; disabled?: boolean; label?: string; grow?: boolean;
}) {
  const t = useGrokTheme();
  return <button type="button" aria-label={label} aria-pressed={active} disabled={disabled} onClick={onClick}
    style={{ minHeight: 44, minWidth: 44, flex: grow ? "1 1 0" : "0 1 auto", boxSizing: "border-box", maxWidth: "100%",
      padding: "8px 10px", borderRadius: 8, border: (active ? "2px solid " : "1px solid ") + (active ? t.border.strong : t.border.default),
      background: active ? t.fill.accentSubtle : t.bg.base, color: t.text.primary, fontFamily: t.font.family,
      fontSize: 13, lineHeight: "18px", fontWeight: active ? 600 : 400, cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.45 : 1, overflowWrap: "break-word" }}>{children}</button>;
}

function Controls({ children }: { children: ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minWidth: 0 }}>{children}</div>;
}

function Choice<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return <div role="group" aria-label={label}><Controls>
    {options.map(o => <Btn key={String(o.value)} active={o.value === value} onClick={() => onChange(o.value)}>{o.label}</Btn>)}
  </Controls></div>;
}

function Slider({ label, value, min, max, step = 1, unit = "", onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void;
}) {
  const t = useGrokTheme();
  return <label style={{ display: "block", minWidth: 0, color: t.text.primary }}>
    <span>{label}: <strong>{value}{unit}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={(e: { currentTarget: HTMLInputElement }) => onChange(Number(e.currentTarget.value))}
      style={{ display: "block", width: "100%", minHeight: 44, margin: 0, accentColor: t.dataviz.categorical[0] }} />
  </label>;
}

function Note({ children, strong = false }: { children: ReactNode; strong?: boolean }) {
  const t = useGrokTheme();
  return <div style={{ color: strong ? t.text.primary : t.text.secondary, fontWeight: strong ? 600 : 400, fontSize: 13, lineHeight: "19px", overflowWrap: "break-word" }}>{children}</div>;
}

function MiniTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  const t = useGrokTheme();
  const cell: CSSProperties = { padding: "7px 5px", borderBottom: "1px solid " + t.border.default, textAlign: "left", verticalAlign: "top", overflowWrap: "anywhere" };
  return <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", fontSize: 12, lineHeight: "17px", color: t.text.primary }}>
    <thead><tr>{head.map((h, i) => <th key={i} scope="col" style={{ ...cell, fontWeight: 600 }}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={cell}>{c}</td>)}</tr>)}</tbody>
  </table>;
}

type DN = { id: string; x: number; y: number; w?: number; h?: number; title: string; sub?: string; };
type DE = { a: string; b: string; label?: string; dashed?: boolean; dx?: number; dy?: number; };
function Diagram({ nodes, edges = [], active = [], edgesOn = [], label, height, colors = {}, zones = [] }: {
  nodes: DN[]; edges?: DE[]; active?: string[]; edgesOn?: number[]; label: string; height: number;
  colors?: Record<string, number>; zones?: { x: number; y: number; w: number; h: number; title: string }[];
}) {
  const t = useGrokTheme();
  const get = (id: string) => {
    const n = nodes.find(v => v.id === id)!;
    return { ...n, w: n.w ?? 100, h: n.h ?? 48 };
  };
  const clip = (n: ReturnType<typeof get>, tx: number, ty: number) => {
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    const dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return [cx, cy];
    const sx = dx ? (n.w / 2) / Math.abs(dx) : Infinity;
    const sy = dy ? (n.h / 2) / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  };
  return <svg viewBox={"0 0 340 " + height} width="100%" role="img" aria-label={label}
    style={{ display: "block", width: "100%", maxWidth: "100%", height: "auto", fontFamily: t.font.family }}>
    {zones.map((z, i) => <g key={"z" + i}>
      <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={10} fill="none" stroke={t.border.strong} strokeDasharray="5 4" />
      <text x={z.x + 8} y={z.y + 16} fontSize={11} fill={t.text.secondary}>{z.title}</text>
    </g>)}
    {edges.map((e, i) => {
      const a = get(e.a), b = get(e.b);
      const p = clip(a, b.x + b.w / 2, b.y + b.h / 2);
      const q = clip(b, a.x + a.w / 2, a.y + a.h / 2);
      const on = edgesOn.includes(i);
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const h1 = [q[0] - 7 * Math.cos(ang - 0.45), q[1] - 7 * Math.sin(ang - 0.45)];
      const h2 = [q[0] - 7 * Math.cos(ang + 0.45), q[1] - 7 * Math.sin(ang + 0.45)];
      const color = on ? t.dataviz.categorical[0] : t.text.tertiary;
      return <g key={"e" + i}>
        <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={on ? 2.5 : 1.3}
          strokeDasharray={e.dashed ? "5 4" : undefined} className={on && !e.dashed ? "course-flow" : undefined} />
        <polygon points={[q, h1, h2].map(v => v.join(",")).join(" ")} fill={color} />
      </g>;
    })}
    {nodes.map(raw => {
      const n = get(raw.id);
      const on = active.includes(n.id);
      const ci = colors[n.id];
      const stroke = ci !== undefined ? t.dataviz.categorical[ci] : on ? t.dataviz.categorical[0] : t.border.strong;
      const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
      return <g key={n.id}>
        <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={8} fill={on ? t.fill.accentSubtle : t.bg.elevated}
          stroke={stroke} strokeWidth={on ? 2.5 : 1.3} />
        <text x={cx} y={n.sub ? cy - 3 : cy + 4} textAnchor="middle" fontSize={13} fontWeight={600} fill={t.text.primary}>{n.title}</text>
        {n.sub ? <text x={cx} y={cy + 13} textAnchor="middle" fontSize={11} fill={t.text.secondary}>{n.sub}</text> : null}
      </g>;
    })}
    {edges.map((e, i) => {
      if (!e.label) return null;
      const a = get(e.a), b = get(e.b);
      const x = (a.x + a.w / 2 + b.x + b.w / 2) / 2 + (e.dx ?? 0);
      const y = (a.y + a.h / 2 + b.y + b.h / 2) / 2 + (e.dy ?? 0);
      const width = e.label.length * 5.8 + 8;
      return <g key={"l" + i}>
        <rect x={x - width / 2} y={y - 11} width={width} height={15} rx={3} fill={t.bg.base} />
        <text x={x} y={y} textAnchor="middle" fontSize={11} fill={t.text.secondary}>{e.label}</text>
      </g>;
    })}
  </svg>;
}

function StepNav({ step, count, onChange, auto = false }: { step: number; count: number; onChange: (n: number) => void; auto?: boolean }) {
  const t = useGrokTheme();
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (!auto) return;
    const w = courseEnv().window;
    if (!w || !w.matchMedia) return;
    const mq = w.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setReduced(!!mq.matches); if (mq.matches) setPlaying(false); };
    sync();
    if (mq.addEventListener) {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
  }, [auto]);
  useEffect(() => {
    if (!playing || reduced) return;
    if (step >= count - 1) { setPlaying(false); return; }
    const timer = setTimeout(() => onChange(step + 1), 4500);
    return () => clearTimeout(timer);
  }, [playing, reduced, step, count, onChange]);
  const go = (n: number) => { setPlaying(false); onChange(n); };
  return <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2 }}>
      {Array.from({ length: count }, (_, i) =>
        <button key={i} type="button" aria-label={"Step " + (i + 1)} aria-current={i === step ? "step" : undefined}
          onClick={() => go(i)} style={{ width: 44, height: 44, minWidth: 44, minHeight: 44, padding: 0, border: 0, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ width: 26, height: 26, borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid " + (i === step ? t.dataviz.categorical[0] : t.border.strong),
            background: i === step ? t.fill.accentSubtle : t.bg.base, color: t.text.primary, fontSize: 12, fontWeight: i === step ? 600 : 400 }}>{i + 1}</span>
        </button>)}
    </div>
    <Controls>
      <Btn grow disabled={step === 0} onClick={() => go(step - 1)}>Previous</Btn>
      <Btn grow disabled={step === count - 1} onClick={() => go(step + 1)}>Next</Btn>
      {auto ? <Btn disabled={reduced} active={playing} onClick={() => {
        if (!playing && step === count - 1) onChange(0);
        setPlaying(!playing);
      }}>{playing ? "Pause" : "Auto-play"}</Btn> : null}
    </Controls>
    <div style={{ textAlign: "center", fontSize: 12, color: t.text.secondary }}>
      Step {step + 1} of {count}{auto && reduced ? " · Auto-play is off because reduced motion is enabled" : ""}
    </div>
  </div>;
}

type VideoInfo = { asset: string; id: string; title: string; channel: string; length: string; why: string };
function Videos({ items, images }: { items: VideoInfo[]; images: ReactNode[] }) {
  const t = useGrokTheme();
  return <Root>{items.map((v, videoIndex) => <figure key={v.id} style={{ margin: 0, minWidth: 0 }}>
    <a href={"https://www.youtube.com/watch?v=" + v.id} target="_blank" rel="noopener noreferrer"
      aria-label={"Watch on YouTube: " + v.title}
      style={{ display: "block", position: "relative", width: "100%", aspectRatio: "16 / 9", background: t.bg.subtle, borderRadius: 8, overflow: "hidden" }}>
      {images[videoIndex]}
    </a>
    <div style={{ margin: "8px 0 2px", color: t.text.primary, fontWeight: 600 }}>{v.title}</div>
    <figcaption style={{ margin: "0 0 8px", color: t.text.secondary, fontSize: 13, lineHeight: "19px" }}>
      {v.why} — {v.channel}{v.length ? " · " + v.length : ""}
    </figcaption>
    <a href={"https://youtu.be/" + v.id} target="_blank" rel="noopener noreferrer"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: 44, boxSizing: "border-box",
        border: "1px solid " + t.border.default, borderRadius: 8, padding: "8px 12px", color: t.text.primary, textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
      Open in YouTube
    </a>
  </figure>)}</Root>;
}

type QuizQ = { q: string; options: string[]; answer: number; why: string };
function Quiz({ id, questions }: { id: number; questions: QuizQ[] }) {
  const t = useGrokTheme();
  const course = useCourse();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const saved = course.modules[String(id)];
  const pick = (qi: number, oi: number) => {
    if (answers[qi] !== null) return;
    const next = answers.slice(); next[qi] = oi; setAnswers(next);
    if (next.every(a => a !== null)) {
      const score = next.reduce<number>((sum, a, i) => sum + (a === questions[i].answer ? 1 : 0), 0);
      markCourse(id, score, questions.length);
    }
  };
  return <Root id={id}>
    {questions.map((q, qi) => <div key={qi} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontWeight: 600 }}>{qi + 1}. {q.q}</div>
      {q.options.map((o, oi) => {
        const chosen = answers[qi];
        const revealed = chosen !== null && (oi === chosen || oi === q.answer);
        const correct = oi === q.answer;
        return <button key={oi} type="button" disabled={chosen !== null} aria-pressed={chosen === oi} onClick={() => pick(qi, oi)}
          style={{ minHeight: 44, width: "100%", boxSizing: "border-box", textAlign: "left", padding: "9px 12px", borderRadius: 8,
            border: (revealed ? "2px solid " : "1px solid ") + (revealed ? (correct ? t.text.success : t.text.danger) : t.border.default),
            background: revealed && correct ? t.fill.successSubtle : t.bg.base, color: t.text.primary,
            fontFamily: t.font.family, fontSize: 14, lineHeight: "20px", cursor: chosen === null ? "pointer" : "default" }}>
          {o}{revealed ? (correct ? " ✓" : " ✗") : ""}
        </button>;
      })}
      {answers[qi] !== null ? <div aria-live="polite" style={{ fontSize: 13, color: t.text.secondary }}>
        <strong style={{ color: answers[qi] === q.answer ? t.text.success : t.text.danger }}>{answers[qi] === q.answer ? "Correct. " : "Not quite. "}</strong>{q.why}
      </div> : null}
    </div>)}
    {answers.every(a => a !== null) ? <Controls>
      <Note strong>Module done · {saved?.score ?? 0} of {questions.length} correct</Note>
      <Btn onClick={() => setAnswers(questions.map(() => null))}>Try again</Btn>
    </Controls> : saved?.status === "done" ? <Note>Previously completed: {saved.score} of {saved.total} correct.</Note> : null}
  </Root>;
}

function CourseLink({ href, children, onClick, detail }: { href: string; children: ReactNode; onClick?: () => void; detail?: ReactNode }) {
  const t = useGrokTheme();
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}
    style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 44, minWidth: 0, flex: "1 1 140px",
      boxSizing: "border-box", padding: "10px 12px", border: "1px solid " + t.border.default, borderRadius: 8,
      background: t.bg.base, color: t.text.primary, textDecoration: "none", fontSize: 14, lineHeight: "20px", overflowWrap: "break-word" }}>
    <span style={{ fontWeight: 600 }}>{children}</span>
    {detail ? <span style={{ color: t.text.secondary, fontSize: 13, marginTop: 3 }}>{detail}</span> : null}
  </a>;
}

function CourseNav({ id }: { id: number }) {
  const prev = COURSE.find(m => m.id === id - 1);
  const next = COURSE.find(m => m.id === id + 1);
  return <Root><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    <CourseLink href={COURSE_HOME}>← Course home</CourseLink>
    {prev ? <CourseLink href={prev.href} onClick={() => markCourse(prev.id)}>← {prev.id}. {prev.title}</CourseLink> : null}
    {next ? <CourseLink href={next.href} onClick={() => markCourse(next.id)}>{next.id}. {next.title} →</CourseLink> : null}
  </div></Root>;
}




type NetKind="lan"|"open"|"restricted"|"symmetric"|"tcp"|"tls";
const NETS:{value:NetKind;label:string}[]=[
 {value:"open",label:"Public or full-cone"},
 {value:"restricted",label:"Restricted home NAT"},
 {value:"symmetric",label:"Symmetric NAT"},
 {value:"tcp",label:"Firewall blocking UDP"},
 {value:"tls",label:"Only TCP 443 allowed"},
];
type Cand="host"|"srflx"|"relay";
const CANDS:Cand[]=["host","srflx","relay"];
const CAND_LABEL:Record<Cand,string>={host:"host",srflx:"srflx",relay:"relay"};

function NetSelect({label,value,onChange}:{label:string;value:NetKind;onChange:(v:NetKind)=>void}){
 const t=useGrokTheme();
 return <label style={{display:"flex",flexDirection:"column",gap:4,minWidth:0,fontSize:13}}>
 <span style={{fontWeight:600}}>{label}</span>
 <select value={value} onChange={(e:{currentTarget:HTMLSelectElement})=>onChange(e.currentTarget.value as NetKind)}
 style={{width:"100%",minHeight:44,boxSizing:"border-box",padding:"8px",borderRadius:8,border:"1px solid "+t.border.strong,background:t.bg.elevated,color:t.text.primary,fontFamily:t.font.family,fontSize:16,colorScheme:t.kind}}>
 {NETS.map(n=><option key={n.value} value={n.value}>{n.label}</option>)}
 </select>
 </label>;
}

function M7Sim(){
 const t=useGrokTheme();
 const [a,setA]=useState<NetKind>("restricted");
 const [b,setB]=useState<NetKind>("restricted");
 const [lan,setLan]=useState(false);
 const [checked,setChecked]=useState(true);
 const firewalls=a==="tcp"||a==="tls"||b==="tcp"||b==="tls";
 const symmetricProblem=(a==="symmetric"&&b!=="open")||(b==="symmetric"&&a!=="open");
 const host=lan;
 const srflx= !firewalls&&!symmetricProblem;
 // With a symmetric NAT, a pair that also uses the other peer's learned reflexive address
 // is treated as unavailable in this simplified model.
 const relay=true;
 const success=(x:Cand,y:Cand)=>{
   if(x==="host"||y==="host"){
     if(x==="host"&&y==="host") return host;
     if(x==="relay"||y==="relay") return false;
     return host;
   }
   if(x==="relay"||y==="relay") return relay;
   return srflx;
 };
 // Prefer the highest-priority successful pair, using the worse endpoint type first.
 let winner:{x:Cand;y:Cand}|null=null;
 const ordered:{x:Cand;y:Cand}[]=[];
 for(let rank=0;rank<3;rank++) for(const x of CANDS) for(const y of CANDS){
   const worst=Math.max(CANDS.indexOf(x),CANDS.indexOf(y));
   const sum=CANDS.indexOf(x)+CANDS.indexOf(y);
   if(worst===rank) ordered.push({x,y});
 }
 ordered.sort((p,q)=>{
   const pa=CANDS.indexOf(p.x),pb=CANDS.indexOf(p.y),qa=CANDS.indexOf(q.x),qb=CANDS.indexOf(q.y);
   return (Math.max(pa,pb)-Math.max(qa,qb))||((pa+pb)-(qa+qb))||(pa-qa);
 });
 for(const p of ordered) if(success(p.x,p.y)){winner=p;break;}
 const kind:Cand=winner?(winner.x==="relay"||winner.y==="relay"?"relay":winner.x==="srflx"||winner.y==="srflx"?"srflx":"host"):"relay";
 const transport=a==="tls"||b==="tls"?"TURN/TLS on 443":a==="tcp"||b==="tcp"?"TURN/TCP":"TURN/UDP";
 const finalTransport=(a==="tls"||b==="tls")?"TURN/TLS on 443":transport;
 let explanation="";
 if(kind==="host") explanation="Both peers are on the same local network, so a host-to-host path works and wins.";
 else if(kind==="srflx") explanation="NAT traversal checks succeed. The controlling agent nominates a direct path using server-reflexive addresses; TURN is not needed.";
 else if(finalTransport==="TURN/TLS on 443") explanation="At least one firewall blocks UDP and ordinary TCP, leaving TCP 443 available. Media goes through TURN over TLS on port 443.";
 else if(finalTransport==="TURN/TCP") explanation="At least one firewall blocks UDP. The client reaches TURN over TCP, and TURN forwards the media onward.";
 else explanation="A symmetric NAT creates a different mapping for each destination. The server-reflexive address learned from STUN does not work for the other peer, so TURN relays the media.";

 const color=(c:Cand)=>t.dataviz.categorical[CANDS.indexOf(c)];
 const cell:CSSProperties={padding:"6px 2px",textAlign:"center",borderBottom:"1px solid "+t.border.default,fontSize:11,lineHeight:"15px",overflowWrap:"break-word"};
 return <Root id={7}>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:8}}>
 <NetSelect label="Peer A network" value={a} onChange={setA}/>
 <NetSelect label="Peer B network" value={b} onChange={setB}/>
 </div>
 <Controls>
 <Btn active={lan} onClick={()=>setLan(!lan)}>{lan?"Same local network: yes":"Same local network: no"}</Btn>
 <Btn onClick={()=>setChecked(!checked)}>{checked?"Show unchecked pairs":"Run connectivity checks"}</Btn>
 </Controls>
 <M7Topology mode={checked?kind:"none"}/>
 <div style={{display:"flex",flexWrap:"wrap",gap:12}}>
 {CANDS.map((c,i)=><span key={c} style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:12}}>
 <span style={{width:12,height:12,borderRadius:3,background:color(c),display:"inline-block"}}/>
 {["host · local IP","srflx · public IP:port from STUN","relay · allocated on TURN"][i]}
 </span>)}
 </div>
 <Note strong>Connectivity checks: STUN Binding requests for each candidate pair</Note>
 <table style={{width:"100%",tableLayout:"fixed",borderCollapse:"collapse"}}>
 <thead><tr><th style={cell}>A ↓ / B →</th>{CANDS.map(c=><th key={c} style={{...cell,borderTop:"3px solid "+color(c)}}>{c}</th>)}</tr></thead>
 <tbody>{CANDS.map(x=><tr key={x}>
 <th style={{...cell,borderLeft:"3px solid "+color(x)}}>{x}</th>
 {CANDS.map(y=>{
 const ok=success(x,y);
 const win=checked&&winner?.x===x&&winner?.y===y;
 return <td key={y} style={{...cell,background:win?t.fill.accentSubtle:"transparent",outline:win?"2px solid "+t.dataviz.categorical[0]:"none",outlineOffset:-2,fontWeight:win?600:400}}>
 {!checked?"—":win?"✓ chosen":ok?"✓ works":"✗ fails"}
 </td>;
 })}
 </tr>)}</tbody>
 </table>
 <div aria-live="polite" style={{display:"flex",flexDirection:"column",gap:4}}>
 <Note strong>{checked?"Selected: "+(kind==="relay"?finalTransport:kind==="host"?"host · local direct path":"srflx · direct path through NAT"):"Checks not run yet"}</Note>
 <Note>{checked?explanation:"Run the checks to see which candidate pairs succeed."}</Note>
 </div>
 <Note>Preference: host &gt; srflx &gt; relay. A working direct path is preferred, and TURN is the last resort. This is a simplified model; real ICE checks can reveal additional peer-reflexive addresses, and firewall policies vary.</Note>
 </Root>;
}


function M7Topology({mode}:{mode:"host"|"srflx"|"relay"|"none"}){
 const t=useGrokTheme();
 const colors=t.dataviz.categorical;
 const col=mode==="host"?colors[0]:mode==="srflx"?colors[1]:mode==="relay"?colors[2]:t.text.tertiary;
 const active=mode!=="none";
 const box=(x:number,y:number,w:number,h:number,title:string,sub:string,on=false)=><g>
 <rect x={x} y={y} width={w} height={h} rx="8" fill={on?t.fill.accentSubtle:t.bg.elevated} stroke={on?col:t.border.strong} strokeWidth={on?2.5:1.3}/>
 <text x={x+w/2} y={y+h/2-3} textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>{title}</text>
 <text x={x+w/2} y={y+h/2+13} textAnchor="middle" fontSize="10" fill={t.text.secondary}>{sub}</text>
 </g>;
 const relay=mode==="relay";
 const lc=active?col:t.text.tertiary;
 const lw=active?2.5:1.4;
 return <svg viewBox="0 0 340 350" width="100%" role="img" aria-label="Peer A behind a home NAT, Peer B behind a hospital or corporate firewall, and the internet between them with STUN and TURN servers." style={{display:"block",width:"100%",fontFamily:t.font.family}}>
 <rect x="2" y="2" width="336" height="74" rx="10" fill="none" stroke={t.border.default} strokeDasharray="5 4"/>
 <text x="12" y="18" fontSize="11" fill={t.text.secondary}>Home network</text>
 <rect x="2" y="274" width="336" height="74" rx="10" fill="none" stroke={t.border.default} strokeDasharray="5 4"/>
 <text x="12" y="290" fontSize="11" fill={t.text.secondary}>Hospital or corporate network</text>
 <rect x="2" y="108" width="336" height="134" rx="16" fill={t.bg.subtle} stroke={t.border.strong}/>
 <text x="14" y="128" textAnchor="start" fontSize="12" fontWeight="600" fill={t.text.secondary}>Internet</text>

 <line x1="132" y1="46" x2="208" y2="46" stroke={lc} strokeWidth={lw}/>
 <line x1="132" y1="318" x2="208" y2="318" stroke={lc} strokeWidth={lw}/>
 {active?<g>
 <polyline points={(relay?"270,68 280,96 280,150":"270,68 270,96 170,96 170,150")} fill="none" stroke={lc} strokeWidth={lw}/>
 <polyline points={(relay?"280,200 280,250 270,296":"170,200 170,250 270,250 270,296")} fill="none" stroke={lc} strokeWidth={lw}/>
 </g>:<g>
 <polyline points="270,68 270,108" fill="none" stroke={lc} strokeWidth={lw}/>
 <polyline points="270,242 270,296" fill="none" stroke={lc} strokeWidth={lw}/>
 </g>}
 {box(12,24,120,44,"Peer A","home device",active)}
 {box(208,24,122,44,"Home NAT","translates address",active)}
 {box(12,296,120,44,"Peer B","office device",active)}
 {box(208,296,122,44,"Firewall","controls traffic",active)}
 {box(10,150,96,50,"STUN","discovers IP")}
 {box(118,150,104,50,mode==="host"?"Local path":"Direct path",mode==="host"?"host → host":"host / srflx",mode==="host"||mode==="srflx")}
 {box(228,150,104,50,"TURN","media relay",mode==="relay")}
 </svg>;
}

const M7_GATHER:{title:string;mode:"host"|"srflx"|"relay"|"none";text:string}[]=[
 {title:"Collect host candidates",mode:"host",text:"Each peer lists addresses on its own network interfaces. These are host candidates and work directly if both peers are on the same local network. Browsers may hide local addresses behind temporary mDNS names."},
 {title:"Ask STUN",mode:"none",text:"Each peer sends a STUN Binding request to a STUN server. The reply contains the public IP address and port the server observed: a server-reflexive (srflx) candidate. STUN does not carry the call's media."},
 {title:"Request a TURN allocation",mode:"none",text:"If TURN is configured, each peer can request a relayed address from the TURN server. Media sent to this relay candidate passes through that server."},
 {title:"Exchange candidates",mode:"none",text:"The peers exchange candidates through signaling. With trickle ICE, each candidate is sent as soon as it is found."},
 {title:"Check pairs for a direct path",mode:"srflx",text:"ICE sends STUN Binding requests between pairs of local and remote candidates. A successful response means that pair can carry traffic."},
 {title:"Fall back to a relay if needed",mode:"relay",text:"The controlling agent nominates the pair to use. If no direct pair works, it nominates a relayed pair through TURN."},
];

function M7Gather(){
 const [step,setStep]=useState(0);
 const s=M7_GATHER[step];
 return <Root id={7}>
 <M7Topology mode={s.mode}/>
 <Note strong>{s.title}</Note><Note>{s.text}</Note>
 <StepNav step={step} count={M7_GATHER.length} onChange={setStep}/>
 </Root>;
}

function M7Fallback(){
 const t=useGrokTheme();
 const rows=[
 ["1 · TURN over UDP","Preferred relay transport when UDP can reach the TURN server."],
 ["2 · TURN over TCP","Used when the firewall blocks UDP but allows other TCP connections."],
 ["3 · TURN over TLS on 443","Last resort for networks that allow only HTTPS-like traffic on port 443."],
 ];
 return <Root>
 <Note strong>Symmetric NAT</Note>
 <Diagram height={190} label="Symmetric NAT uses different public mappings for the STUN server and for the other peer"
 nodes={[
 {id:"a",x:4,y:70,w:112,h:52,title:"Peer A NAT",sub:"one local socket"},
 {id:"s",x:190,y:8,w:146,h:52,title:"STUN server",sub:"sees mapping X"},
 {id:"b",x:190,y:132,w:146,h:52,title:"Peer B",sub:"needs mapping Y"},
 ]} edges={[{a:"a",b:"s"},{a:"a",b:"b"}]} active={["a"]}/>
 <Note>A symmetric NAT creates a new mapping for each destination, so the srflx address reported by STUN is useless to the other peer.</Note>
 <Note strong>Hospital and corporate firewalls</Note>
 <Note>Some networks block UDP entirely and allow only port 443. TLS inspection or a required proxy can still block TURN unless that traffic is allowed.</Note>
 {rows.map((r,i)=><div key={r[0]} style={{display:"flex",flexDirection:"column",gap:6}}>
 {i>0?<div aria-hidden="true" style={{textAlign:"center",color:t.text.secondary}}>↓ if blocked</div>:null}
 <div style={{border:"1px solid "+t.border.default,borderLeft:"4px solid "+t.dataviz.categorical[2],borderRadius:8,padding:10}}>
 <Note strong>{r[0]}</Note><Note>{r[1]}</Note>
 </div>
 </div>)}
 </Root>;
}

const VIDEO_DATA: VideoInfo[] = [{"id":"JrxSDIJv5xs","title":"Swatting NATs with TURN and WebRTC","channel":"Kranky Geek","length":"24:08","why":"A conference talk on traversing NATs and using TURN relays.","asset":"video-7-1.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"Which candidate is learned by asking STUN what public address it sees?","options":["host","srflx","relay"],"answer":1,"why":"A server-reflexive candidate is the public IP address and port observed by the STUN server."},{"q":"A firewall allows only TCP port 443. Which fallback is most likely to connect?","options":["A direct UDP host path","TURN over TLS on 443","TURN over UDP"],"answer":1,"why":"TURN over TLS on 443 uses the port that restrictive networks commonly allow for HTTPS."},{"q":"Your phone switches from Wi-Fi to cellular during a call. What can ICE do?","options":["Restart with new credentials and gather new candidates","Only end the call","Convert all media to DNS"],"answer":0,"why":"An ICE restart finds a new path while keeping the existing WebRTC session."}];

export default function App() {
 return <Page width="column" title="7. ICE, STUN and TURN" summary="Finding a working media path through NATs and firewalls.">
   <Section><CourseNav id={7} /></Section>
   <Section heading="Finding a path across the internet"><Root><M7Topology mode="none"/></Root></Section>
   <Section heading="Simulation: NAT traversal"><M7Sim /></Section>
   <Section heading="ICE gathering, step by step" collapsible defaultOpen={false}><M7Gather/></Section>
<Section heading="When TURN is needed"><M7Fallback/></Section>
<Section heading="Why TURN costs money"><Callout lead="TURN carries the whole call">A TURN server relays every media byte, so running one costs bandwidth and cloud egress plus always-on servers. STUN only sends a tiny request and returns the observed public address. This course's live playgrounds use public STUN only, so they may fail behind symmetric NATs or on locked-down networks. That is exactly the case TURN exists for.</Callout></Section>
<Section heading="Trickle ICE and ICE restart"><BulletList items={[
"Trickle ICE sends each candidate as soon as it is found, instead of waiting for all candidates. Connectivity checks can start earlier, which speeds up call setup.",
"An ICE restart generates new ICE credentials and gathers candidates again, for example after switching from Wi-Fi to cellular, without tearing down the whole call."
]}/></Section>
   <Section heading="Live playground: ICE candidate gathering" id="live-playground"><Root><Note>Gather ICE candidates using the public STUN server stun:stun.l.google.com:19302 and see your real host and server-reflexive candidates.</Note><CourseLink href="https://webrtc.jemmy.info">Try it live at webrtc.jemmy.info →</CourseLink></Root></Section>
   <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-7-1.jpg" alt="Thumbnail for Swatting NATs with TURN and WebRTC" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
   <Section heading="Key takeaways"><BulletList items={["ICE gathers host, server-reflexive and relayed candidates and tests pairs of them.","STUN tells a device its public address; TURN forwards media when a direct path fails.","Host candidates are generally preferred over server-reflexive candidates, and relayed candidates come last.","Symmetric NATs and restrictive firewalls are common reasons a call needs TURN.","Trickle ICE speeds up setup, and an ICE restart can recover after a network change."]} /></Section>
   <Section heading="Check your understanding"><Quiz id={7} questions={QUIZ_DATA} /></Section>
   <Section heading="Sources"><LinkCards links={[{"title":"RFC 8445: Interactive Connectivity Establishment (ICE)","href":"https://www.rfc-editor.org/rfc/rfc8445.html","site":"rfc-editor.org"},{"title":"RFC 8489: Session Traversal Utilities for NAT (STUN)","href":"https://www.rfc-editor.org/rfc/rfc8489.html","site":"rfc-editor.org"},{"title":"RFC 8656: TURN","href":"https://www.rfc-editor.org/rfc/rfc8656.html","site":"rfc-editor.org"},{"title":"RFC 8838: Trickle ICE","href":"https://www.rfc-editor.org/rfc/rfc8838.html","site":"rfc-editor.org"},{"title":"RFC 9429: JSEP","href":"https://www.rfc-editor.org/rfc/rfc9429.html","site":"rfc-editor.org"},{"title":"RFC 8829: Original JSEP (obsoleted by RFC 9429)","href":"https://www.rfc-editor.org/rfc/rfc8829.html","site":"rfc-editor.org"},{"title":"WebRTC for the Curious: Connecting","href":"https://webrtcforthecurious.com/docs/03-connecting/","site":"webrtcforthecurious.com"}]} /></Section>
   <Section heading="Continue"><CourseNav id={7} /></Section>
 </Page>;
}
