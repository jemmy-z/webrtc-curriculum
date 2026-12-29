
import { Page, Section, Text, BulletList, LinkCards, useGrokTheme, useState, useEffect, useRef, Fragment, Image } from "grok/canvas";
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




const M11_STEPS=[
 {title:"Phone dials",text:"A caller dials the clinic's phone number. The call enters the public switched telephone network (PSTN)."},
 {title:"Carrier routes the call",text:"The telephone carrier or voice provider looks up the number and routes the call. Providers such as Twilio and Vonage supply phone numbers and connect to the PSTN."},
 {title:"SIP trunk",text:"The carrier sends a SIP INVITE over a SIP trunk to the receiving service. SIP sets up, changes and ends the call; it does not itself carry the audio."},
 {title:"Session border controller",text:"The session border controller (SBC) or SIP gateway checks and relays the call between networks. It helps control access and handle differences in addressing and transport."},
 {title:"Media bridge",text:"A SIP gateway converts or bridges the telephone audio into the application's media room, for example WebRTC or another audio pipeline."},
 {title:"Voice AI answers",text:"The application answers with SIP 200 OK. Audio flows both ways, usually as RTP, and the Voice AI agent speaks with the caller."},
];
function M11Diagram({step=0}:{step?:number}){
 const names=[
 ["Phone","PSTN caller"],["Carrier","Twilio / Vonage"],["SIP trunk","SIP signaling"],
 ["SBC / gateway","network boundary"],["Media bridge","audio conversion"],["App / Voice AI","answers the call"]
 ];
 const nodes=names.map((n,i)=>{
 const row=Math.floor(i/2),col=row%2===0?i%2:1-(i%2);
 return {id:String(i),x:col===0?6:184,y:6+row*112,w:150,h:52,title:n[0],sub:n[1]};
 });
 return <Diagram height={284} label="Telephone call path: phone to carrier to SIP trunk to SBC to media bridge to app or Voice AI" 
 nodes={nodes} edges={nodes.slice(0,5).map((n,i)=>({a:n.id,b:String(i+1)}))} active={[String(step)]} edgesOn={step>0?[step-1]:[]}/>;
}
function M11Sim(){
 const [step,setStep]=useState(0);
 const [answered,setAnswered]=useState(false);
 return <Root id={11}>
 <M11Diagram step={step}/>
 <Note strong>{M11_STEPS[step].title}</Note>
 <div aria-live="polite"><Note>{M11_STEPS[step].text}</Note></div>
 <StepNav step={step} count={M11_STEPS.length} onChange={(n:number)=>{setStep(n);setAnswered(n===5);}}/>
 <Note strong>{answered?"Call state: connected":"Call state: connecting"}</Note>
 {answered?<Controls><Btn onClick={()=>{setStep(0);setAnswered(false);}}>Hang up and reset</Btn></Controls>:null}
 </Root>;
}
function M11Key(){
 const t=useGrokTheme();
 return <svg viewBox="0 0 340 208" width="100%" role="img" aria-label="SIP signaling sets up a call through carriers and gateways, while RTP carries the audio between media endpoints" style={{display:"block",width:"100%",fontFamily:t.font.family}}>
 <rect x="4" y="8" width="100" height="46" rx="8" fill={t.bg.elevated} stroke={t.border.strong}/>
 <rect x="236" y="8" width="100" height="46" rx="8" fill={t.bg.elevated} stroke={t.border.strong}/>
 <rect x="116" y="8" width="108" height="46" rx="8" fill={t.bg.elevated} stroke={t.border.strong}/>
 {[[54,"Caller"],[170,"Carrier"],[286,"Your app"]].map(([x,l])=><text key={String(x)} x={x} y="36" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>{l}</text>)}
 <line x1="54" y1="54" x2="54" y2="184" stroke={t.border.strong} strokeDasharray="4 4"/>
 <line x1="170" y1="54" x2="170" y2="184" stroke={t.border.strong} strokeDasharray="4 4"/>
 <line x1="286" y1="54" x2="286" y2="184" stroke={t.border.strong} strokeDasharray="4 4"/>
 {[
 {y:82,a:54,b:286,l:"SIP INVITE"},
 {y:126,a:286,b:54,l:"SIP 200 OK"},
 ].map(r=><g key={r.y}>
 <line x1={r.a} y1={r.y} x2={r.b} y2={r.y} stroke={t.dataviz.categorical[0]} strokeWidth="1.8"/>
 <polygon points={r.b>r.a?(r.b+","+r.y+" "+(r.b-8)+","+(r.y-5)+" "+(r.b-8)+","+(r.y+5)):(r.b+","+r.y+" "+(r.b+8)+","+(r.y-5)+" "+(r.b+8)+","+(r.y+5))} fill={t.dataviz.categorical[0]}/>
 <rect x="112" y={r.y-16} width="116" height="15" fill={t.bg.base}/>
 <text x="170" y={r.y-4} textAnchor="middle" fontSize="11" fill={t.text.primary}>{r.l}</text>
 </g>)}
 <line x1="54" y1="170" x2="286" y2="170" stroke={t.dataviz.categorical[2]} strokeWidth="3"/>
 <rect x="104" y="154" width="132" height="15" fill={t.bg.base}/>
 <text x="170" y="166" textAnchor="middle" fontSize="11" fill={t.text.primary}>RTP audio, both ways</text>
 <text x="170" y="203" textAnchor="middle" fontSize="11" fill={t.text.secondary}>Simplified exchange; SIP ACK is omitted</text>
 </svg>;
}

const VIDEO_DATA: VideoInfo[] = [{"id":"n_b2sJP2pBk","title":"What is VoIP?","channel":"PowerCert Animated Videos","length":"7:34","why":"An animated introduction to voice over IP.","asset":"video-11-1.jpg"},{"id":"T35t4czfWJo","title":"Integrate WebRTC, AI with POTS and old school mobile using Asterisk - Jöran Vinzens","channel":"CommCon","length":"19:57","why":"A conference talk connecting WebRTC and AI to traditional telephone calls.","asset":"video-11-2.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"Which SIP message starts a call?","options":["BYE","INVITE","ACK"],"answer":1,"why":"SIP INVITE asks to establish a session. BYE ends it."},{"q":"What carries the conversation's audio after the call is established?","options":["DNS","Only SIP INVITE messages","RTP, usually"],"answer":2,"why":"SIP negotiates the session, and RTP normally carries the audio."},{"q":"Why keep a carrier when building your own SFU?","options":["To reach ordinary phone numbers on the PSTN","SFUs cannot forward audio","Browsers cannot use UDP"],"answer":0,"why":"A carrier provides numbers and interconnection with the public telephone network."}];

export default function App() {
 return <Page width="column" title="11. The telephone network" summary="SIP, the PSTN, and where Twilio and Vonage fit.">
   <Section><CourseNav id={11} /></Section>
   <Section heading="SIP sets up the call; RTP carries audio"><Root><M11Key/></Root></Section>
   <Section heading="Simulation: trace an inbound phone call"><M11Sim /></Section>
   
   
   <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-11-1.jpg" alt="Thumbnail for What is VoIP?" width="100%" fit="cover" ratio="16 / 9" />,<Image src="asset:video-11-2.jpg" alt="Thumbnail for Integrate WebRTC, AI with POTS and old school mobile using Asterisk - Jöran Vinzens" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
   <Section heading="Key takeaways"><BulletList items={["The PSTN is the traditional telephone network; SIP is a signaling protocol used to start, modify and end IP calls.","A SIP trunk connects an organization's systems to a telephone carrier over IP.","An SBC or SIP gateway sits at the boundary between networks and controls the connection.","Twilio and Vonage provide carrier connectivity, phone numbers and related telephony services.","Running your own WebRTC server does not by itself connect you to the telephone network."]} /></Section>
   <Section heading="Check your understanding"><Quiz id={11} questions={QUIZ_DATA} /></Section>
   <Section heading="Sources"><LinkCards links={[{"title":"RFC 3261: Session Initiation Protocol","href":"https://www.rfc-editor.org/rfc/rfc3261.html","site":"rfc-editor.org"},{"title":"Twilio: Elastic SIP Trunking","href":"https://www.twilio.com/docs/sip-trunking","site":"www.twilio.com"},{"title":"Vonage: SIP overview","href":"https://developer.vonage.com/en/sip/overview","site":"developer.vonage.com"},{"title":"FCC: STIR/SHAKEN caller ID authentication","href":"https://www.fcc.gov/call-authentication","site":"www.fcc.gov"},{"title":"FCC: VoIP and 911 service","href":"https://www.fcc.gov/consumers/guides/voip-and-911-service","site":"www.fcc.gov"}]} /></Section>
   <Section heading="Continue"><CourseNav id={11} /></Section>
 </Page>;
}
