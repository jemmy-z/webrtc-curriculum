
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




function PubSubFlow(){
 const t=useGrokTheme();
 const [step,setStep]=useState(0);
 const steps=[
 {title:"Negotiate over HTTPS",text:"The chat client sends an HTTPS request to the app server's negotiate endpoint. The app server returns a short-lived access token and the Web PubSub client URL.",a:"client",b:"app",label:"HTTPS"},
 {title:"Open a WebSocket",text:"The client uses that URL to open a secure WebSocket (wss://) to a hub in Azure Web PubSub. The connection runs over TCP and TLS.",a:"client",b:"pubsub",label:"WSS"},
 {title:"Join a group",text:"If permitted, the client joins a group within the hub, such as a chat room. Groups are subsets of the connections in a hub.",a:"client",b:"pubsub",label:"join group"},
 {title:"Fan out a message",text:"When the client sends a message to the group, Azure Web PubSub delivers it to the other clients in that group over their WebSocket connections.",a:"pubsub",b:"other",label:"chat message"},
 ];
 return <div style={{display:"flex",flexDirection:"column",gap:10}}>
 <Note>A general example of a real-time chat app. Azure Web PubSub is shown only as a public reference.</Note>
 <svg viewBox="0 0 340 440" width="100%" role="img" aria-label="Azure Web PubSub chat: client negotiates with app server, joins a group in a hub, and the service fans messages to other clients. WebRTC may use the same service for signaling, while media goes over UDP with DTLS-SRTP." style={{display:"block",width:"100%",fontFamily:t.font.family}}>
 <defs>
 <marker id="psArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={t.text.secondary}/></marker>
 </defs>
 <text x="170" y="16" textAnchor="middle" fontSize="13" fontWeight="600" fill={t.text.primary}>Chat over Azure Web PubSub</text>
 {[
 [92,62,206,28,"HTTPS negotiate"],
 [90,90,166,132,"WSS"],
 [252,150,270,190,""],
 ].slice(0,0).length}
 <rect x="4" y="30" width="104" height="50" rx="8" fill={step<4?t.fill.accentSubtle:t.bg.elevated} stroke={t.border.strong}/>
 <text x="56" y="51" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>Client A</text>
 <text x="56" y="67" textAnchor="middle" fontSize="11" fill={t.text.secondary}>chat sender</text>

 <rect x="218" y="30" width="118" height="50" rx="8" fill={step===0?t.fill.accentSubtle:t.bg.elevated} stroke={step===0?t.dataviz.categorical[0]:t.border.strong} strokeWidth={step===0?2.5:1}/>
 <text x="277" y="51" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>App server</text>
 <text x="277" y="67" textAnchor="middle" fontSize="11" fill={t.text.secondary}>token + client URL</text>
 <line x1="108" y1="55" x2="216" y2="55" stroke={t.text.secondary} strokeWidth="1.5" markerEnd="url(#psArrow)"/>
 <text x="162" y="47" textAnchor="middle" fontSize="11" fill={t.text.secondary}>1 · HTTPS</text>

 <rect x="92" y="116" width="164" height="54" rx="8" fill={step>=1?t.fill.accentSubtle:t.bg.elevated} stroke={t.dataviz.categorical[0]} strokeWidth="2"/>
 <text x="174" y="137" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>Web PubSub hub</text>
 <text x="174" y="154" textAnchor="middle" fontSize="11" fill={t.text.secondary}>chat group</text>
 <line x1="56" y1="80" x2="116" y2="116" stroke={t.text.secondary} strokeWidth="1.5" markerEnd="url(#psArrow)"/>
 <text x="110" y="102" fontSize="11" fill={t.text.secondary}>2–3 · WSS</text>

 {[4,122,240].map((x,i)=><g key={x}>
 <line x1="174" y1="170" x2={x+48} y2="202" stroke={t.text.secondary} strokeWidth="1.5" markerEnd="url(#psArrow)"/>
 <rect x={x} y="204" width="96" height="36" rx="8" fill={t.bg.elevated} stroke={step===3?t.dataviz.categorical[0]:t.border.strong}/>
 <text x={x+48} y="226" textAnchor="middle" fontSize="12" fill={t.text.primary}>{"Client "+["B","C","D"][i]}</text>
 </g>)}
 <text x="170" y="258" textAnchor="middle" fontSize="11" fill={t.text.secondary}>4 · Fan-out over TCP + TLS</text>

 <line x1="4" y1="274" x2="336" y2="274" stroke={t.border.default}/>
 <text x="170" y="296" textAnchor="middle" fontSize="13" fontWeight="600" fill={t.text.primary}>WebRTC call</text>
 <rect x="4" y="310" width="104" height="48" rx="8" fill={t.bg.elevated} stroke={t.border.strong}/>
 <rect x="232" y="310" width="104" height="48" rx="8" fill={t.bg.elevated} stroke={t.border.strong}/>
 <text x="56" y="339" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>Client A</text>
 <text x="284" y="339" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>Client B</text>
 <line x1="108" y1="334" x2="232" y2="334" stroke={t.text.secondary} strokeWidth="1.5" strokeDasharray="5 4"/>
 <text x="170" y="325" textAnchor="middle" fontSize="11" fill={t.text.secondary}>SDP + ICE</text>
 <text x="170" y="350" textAnchor="middle" fontSize="11" fill={t.text.secondary}>via Web PubSub</text>

 <line x1="56" y1="358" x2="134" y2="390" stroke={t.dataviz.categorical[0]} strokeWidth="2"/>
 <line x1="284" y1="358" x2="206" y2="390" stroke={t.dataviz.categorical[0]} strokeWidth="2"/>
 <rect x="90" y="390" width="160" height="44" rx="8" fill={t.fill.accentSubtle} stroke={t.dataviz.categorical[0]} strokeWidth="1.5"/>
 <text x="170" y="408" textAnchor="middle" fontSize="12" fontWeight="600" fill={t.text.primary}>UDP + DTLS-SRTP</text>
 <text x="170" y="424" textAnchor="middle" fontSize="11" fill={t.text.secondary}>media: P2P or via SFU</text>
 </svg>
 <Controls>{steps.map((s,i)=><Btn key={s.title} active={step===i} onClick={()=>setStep(i)}>{(i+1)+". "+s.title}</Btn>)}</Controls>
 <Note>{steps[step].text}</Note>
 <Note>The same Web PubSub service can carry WebRTC signaling: SDP offers and answers, and ICE candidates. Audio and video then travel separately over UDP, peer-to-peer or through an SFU.</Note>
 </div>;
}

function PubSubCompare({id}:{id:number}){
 const t=useGrokTheme();
 const [severity,setSeverity]=useState(0);
 const [round,setRound]=useState(0);
 // One shared control varies both latency and loss in this simplified model.
 const loss=[0,5,10,20,30][severity];
 const latency=[30,60,100,180,300][severity];
 const jitter=[0,10,20,40,70][severity];
 const count=6;
 const packets=Array.from({length:count},(_,i)=>{
   const threshold=((i*29+17+round*13)%100);
   return {i,lost:threshold<loss,delay:latency+(i%2===1?jitter:0)+(i===3?jitter:0)};
 });
 const jitterAllowance=50;
 let tcpClock=0;
 const chat=packets.map(p=>{
   const retry=p.lost?latency*2+40:0;
   const available=p.delay+retry;
   const completion=Math.max(tcpClock,available);
   const blocked=completion>available||p.lost;
   tcpClock=completion;
   return {...p,completion,blocked};
 });
 // Model timeline: messages are sent at separate moments; each packet's deadline is relative to its own send time.
 const media=packets.map(p=>({...p,play:!p.lost&&p.delay<=latency+jitterAllowance}));
 const lostCount=packets.filter(p=>p.lost).length;
 const dropped=media.filter(p=>!p.play).length;
 const box:CSSProperties={minWidth:0,border:"1px solid "+t.border.default,borderRadius:8,padding:10,display:"flex",flexDirection:"column",gap:8};
 const row=(good:boolean):CSSProperties=>({display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:4,padding:"6px 8px",borderRadius:6,
 background:good?t.fill.accentSubtle:t.bg.subtle,fontSize:12,lineHeight:"17px"});
 return <Root id={id}>
 <Note>General example: a chat app using Azure Web PubSub alongside a WebRTC call. All timing, loss and packet-rate values here are illustrative.</Note>
 <Slider label="Network impairment" value={severity} min={0} max={4} onChange={setSeverity}/>
 <Note>Illustrative conditions: {loss}% loss setting · {latency} ms base latency · up to {jitter * 2} ms additional jitter.</Note>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,280px),1fr))",gap:10}}>
 <div style={box}>
 <Note strong>Chat · Azure Web PubSub</Note>
 <Diagram height={150} label="Chat messages fan out from Azure Web PubSub to clients B and C over TCP and TLS"
 nodes={[
 {id:"a",x:70,y:2,w:200,h:44,title:"Web PubSub",sub:"TCP + TLS group fan-out"},
 {id:"b",x:8,y:104,w:140,h:40,title:"Client B"},
 {id:"c",x:192,y:104,w:140,h:40,title:"Client C"},
 ]} edges={[{a:"a",b:"b"},{a:"a",b:"c"}]} active={["a"]} edgesOn={[0,1]}/>
 {chat.map(p=><div key={p.i} style={row(!p.blocked)}>
 <span>{"Message "+(p.i+1)}</span>
 <span>{p.lost?"retransmitted":p.blocked?"waited in order":"delivered"} · {p.completion} ms</span>
 </div>)}
 <Note>{count} of {count} chat messages delivered in order to each group member. {lostCount?"TCP retransmitted the lost data, and later messages waited behind it.":"Small messages arrived without retransmission."}</Note>
 </div>
 <div style={box}>
 <Note strong>Media · WebRTC SFU</Note>
 <Diagram height={150} label="Media packets flow through an SFU over UDP to clients B and C"
 nodes={[
 {id:"a",x:100,y:2,w:140,h:40,title:"SFU",sub:"UDP + SRTP"},
 {id:"b",x:8,y:104,w:140,h:40,title:"Client B"},
 {id:"c",x:192,y:104,w:140,h:40,title:"Client C"},
 ]} edges={[{a:"a",b:"b"},{a:"a",b:"c"}]} active={["a"]} edgesOn={[0,1]}/>
 {media.map(p=><div key={p.i} style={row(p.play)}>
 <span>{"Audio packet "+(p.i+1)}</span>
 <span>{p.lost?"lost · gap":p.play?"played · "+p.delay+" ms":"late · dropped"}</span>
 </div>)}
 <Note>{count-dropped} of {count} audio packets played after an illustrative 50 ms jitter buffer. Lost or late audio leaves a short gap instead of stopping playback.</Note>
 </div>
 </div>
 <Note>Illustrative audio stream: about 50 packets per second when each packet carries 20 ms of audio. This view shows six packets as a snapshot. Actual WebRTC can request some retransmissions, but real-time audio often skips data that would arrive too late.</Note>
 <Controls><Btn onClick={()=>setRound(round+1)}>New traffic sample</Btn></Controls>
 </Root>;
}


const M6_STEPS=[
 {title:"Signaling",layer:"HTTPS / WebSocket over TCP + TLS",active:["signal","tls","tcp","ip"],caption:"Client A sends an SDP offer through the signaling service, and Client B returns an SDP answer. These messages describe codecs and carry ICE credentials and DTLS certificate fingerprints."},
 {title:"Find a path with ICE",layer:"ICE / STUN / TURN, usually over UDP",active:["ice","udp","ip","signal"],caption:"Each side gathers candidate addresses and trickles them to the other through signaling. Both sides run connectivity checks and select a working pair."},
 {title:"DTLS handshake",layer:"DTLS over UDP",active:["dtls","udp","ip"],caption:"The peers perform a DTLS handshake over the selected UDP path and verify each other's certificate against the SDP fingerprint. DTLS-SRTP then derives the keys used to protect media."},
 {title:"Media and feedback",layer:"SRTP / SRTCP over UDP",active:["rtp","udp","ip"],caption:"Audio and video flow as encrypted SRTP packets. RTCP sends feedback such as receiver reports, NACK for missing packets, PLI to request a new video keyframe, and bandwidth estimates."},
 {title:"Data channels",layer:"SCTP over DTLS over UDP",active:["sctp","dtls","udp","ip"],caption:"SCTP over DTLS carries application data, such as chat messages or file chunks, across the same connection. Each channel can be configured for reliable or partially reliable delivery."},
 {title:"Connecting through an SFU",layer:"The same steps, once per connection to the SFU",active:["signal","ice","dtls","rtp","sctp","udp","ip"],caption:"In a group call, each participant performs signaling, ICE and DTLS with the SFU rather than with every other participant. The SFU then forwards media among the participants."},
];
function M6Call(){
 const t=useGrokTheme();
 const [step,setStep]=useState(0);
 const s=M6_STEPS[step];
 const layers:[string,string,string][]=[
 ["signal","HTTPS / WebSocket","signaling only"],
 ["rtp","SRTP / RTP + RTCP","media + feedback"],
 ["sctp","SCTP","data channels"],
 ["dtls","DTLS","keys + protection"],
 ["tls","TLS","protects signaling"],
 ["ice","ICE / STUN / TURN","finds a path"],
 ["tcp","TCP","reliable transport"],
 ["udp","UDP","datagram transport"],
 ["ip","IP","addresses + routing"],
 ];
 return <Root id={6}>
 <svg viewBox="0 0 340 258" width="100%" role="img"
 aria-label={"Call setup step "+(step+1)+": "+s.title+". Active layer: "+s.layer}
 style={{display:"block",width:"100%",fontFamily:t.font.family}}>
 {layers.map((l,i)=>{
 const col=i%3,row=Math.floor(i/3);
 const x=3+col*113,y=3+row*84;
 const on=s.active.includes(l[0]);
 const words=l[1].length>15;
 return <g key={l[0]}>
 <rect x={x} y={y} width="108" height="76" rx="8" fill={on?t.fill.accentSubtle:t.bg.base}
 stroke={on?t.dataviz.categorical[0]:t.border.default} strokeWidth={on?2.5:1}/>
 {words?<Fragment>
 <text x={x+54} y={y+28} textAnchor="middle" fontSize="11" fontWeight="600" fill={t.text.primary}>{l[1].split(" / ")[0]}</text>
 <text x={x+54} y={y+42} textAnchor="middle" fontSize="11" fontWeight="600" fill={t.text.primary}>{l[1].split(" / ").slice(1).join(" / ")}</text>
 </Fragment>:<text x={x+54} y={y+34} textAnchor="middle" fontSize="11" fontWeight="600" fill={t.text.primary}>{l[1]}</text>}
 <text x={x+54} y={y+60} textAnchor="middle" fontSize="10" fill={t.text.secondary}>{l[2]}</text>
 </g>;
 })}
 </svg>
 <Note strong>{"Active: "+s.layer}</Note>
 <div aria-live="polite"><Note>{s.caption}</Note></div>
 <StepNav step={step} count={M6_STEPS.length} onChange={setStep} auto/>
 </Root>;
}
function M6Stack(){
 const t=useGrokTheme();
 const columns=[["HTTPS / WebSocket","TLS","TCP","IP"],["SRTP / RTP","DTLS key exchange","UDP","IP"]];
 return <svg viewBox="0 0 340 250" width="100%" role="img" aria-label="Signaling stack compared with media stack: signaling uses HTTPS or WebSocket over TLS and TCP; media uses SRTP over UDP after a DTLS key exchange." style={{display:"block",width:"100%",fontFamily:t.font.family}}>
 <text x="82" y="18" textAnchor="middle" fontWeight="600" fontSize="13" fill={t.text.primary}>Signaling</text>
 <text x="258" y="18" textAnchor="middle" fontWeight="600" fontSize="13" fill={t.text.primary}>Media</text>
 {[0,1,2,3].map(i=><g key={i}>{[0,1].map(j=><g key={j}>
 <rect x={4+j*172} y={30+i*55} width="160" height="44" rx="8" fill={t.bg.elevated} stroke={i===3?t.border.strong:t.dataviz.categorical[j===0?0:2]}/>
 <text x={84+j*172} y={57+i*55} textAnchor="middle" fontSize="13" fill={t.text.primary} fontWeight="600">{columns[j][i]}</text>
 </g>)}</g>)}
 </svg>;
}

function M6Sdp(){
 const t=useGrokTheme();
 const [pick,setPick]=useState(0);
 const parts=[
 {name:"m=audio 9 UDP/TLS/RTP/SAVPF 111",meaning:"An audio media section using SRTP over UDP and DTLS. The number 111 refers to a payload type."},
 {name:"a=rtpmap:111 opus/48000/2",meaning:"Payload type 111 is Opus audio, with a 48 kHz RTP clock and two channels as defined for this codec."},
 {name:"a=ice-ufrag:abcd",meaning:"An ICE username fragment. Together with the ICE password, it authenticates connectivity checks."},
 {name:"a=fingerprint:sha-256 AB:CD:...",meaning:"The fingerprint of the sender's DTLS certificate, checked during the DTLS handshake."},
 {name:"a=candidate:1 1 udp 2122260223 ...",meaning:"An ICE candidate describing one possible address where this peer can receive packets."},
 ];
 return <Root id={6}>
 <Note>Tap a line in this shortened, illustrative SDP to see what it describes.</Note>
 <div style={{display:"flex",flexDirection:"column",gap:5}}>
 {parts.map((p,i)=><Btn key={i} active={pick===i} onClick={()=>setPick(i)}><span style={{fontFamily:t.font.mono,fontSize:12,overflowWrap:"anywhere",display:"block",textAlign:"left"}}>{p.name}</span></Btn>)}
 </div>
 <Note>{parts[pick].meaning}</Note>
 <Diagram height={190} label="HTTP request and response compared with bidirectional WebSocket messages"
 nodes={[
 {id:"a",x:4,y:8,w:110,title:"Browser"},
 {id:"b",x:226,y:8,w:110,title:"Server"},
 {id:"c",x:4,y:130,w:110,title:"Browser"},
 {id:"d",x:226,y:130,w:110,title:"Server"},
 ]}
 edges={[{a:"a",b:"b",label:"HTTP request",dy:-12},{a:"d",b:"c",label:"WebSocket messages",dy:-12}]}/>
 <Note>HTTP commonly follows a request and response. A WebSocket starts with an HTTP upgrade and then lets either side send messages over the same connection.</Note>
 </Root>;
}

function M6PubSub(){return <PubSubCompare id={6}/>;}

const VIDEO_DATA: VideoInfo[] = [{"id":"nRZePB4kzWo","title":"WebRTC Signaling Servers","channel":"Kranky Geek","length":"40:38","why":"A conference talk on the role of signaling in a WebRTC call.","asset":"video-6-1.jpg"},{"id":"5tBmkxpeTyE","title":"What Really Happens During a WebSockets Connection - Wiresharking WebSockets","channel":"Hussein Nasser","length":"13:53","why":"Looks at an actual WebSocket connection in captured traffic.","asset":"video-6-2.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"How does a browser client get permission to connect to Azure Web PubSub?","options":["It asks the app server to negotiate and receives a client URL and access token","It connects directly to the TURN server","It uses the DTLS fingerprint as a password"],"answer":0,"why":"The app server authenticates the user and returns a client access URL containing a signed token."},{"q":"An app sends SDP and ICE candidates through Web PubSub. Where does the call's audio go?","options":["Through Web PubSub as chat messages","Over UDP with DTLS-SRTP, peer-to-peer or through an SFU","Only through the app server's HTTPS endpoint"],"answer":1,"why":"Signaling only negotiates the call. Media uses its own transport path."},{"q":"What does an SDP fingerprint help verify?","options":["The chat group's name","The DNS cache lifetime","The certificate presented in the DTLS handshake"],"answer":2,"why":"Each peer checks that the certificate used in DTLS matches the fingerprint received through signaling."}];

export default function App() {
 return <Page width="column" title="6. HTTP, WebSocket and signaling" summary="Compare an Azure Web PubSub chat app with WebRTC signaling and media.">
   <Section><CourseNav id={6} /></Section>
   <Section heading="Chat messaging vs WebRTC media"><Root><PubSubFlow/></Root></Section>
   <Section heading="Simulation: chat and media on the same network"><M6PubSub /></Section>
   <Section heading="Signaling and media use different stacks"><Root><M6Stack/></Root></Section>
<Section heading="Read an SDP message"><M6Sdp/></Section>
<Section heading="Getting a call connected, end to end" id="call-connected" collapsible defaultOpen><M6Call/></Section>
   <Section heading="Live playground: WebSocket chat and signaling" id="live-playground"><Root><Note>Get a token, open a WebSocket, and join a group in a hub, as in the Azure Web PubSub example. The group fans out chat messages and can also carry WebRTC offers, answers and ICE candidates.</Note><CourseLink href="https://webrtc.jemmy.info">Try it live at webrtc.jemmy.info →</CourseLink></Root></Section>
   <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-6-1.jpg" alt="Thumbnail for WebRTC Signaling Servers" width="100%" fit="cover" ratio="16 / 9" />,<Image src="asset:video-6-2.jpg" alt="Thumbnail for What Really Happens During a WebSockets Connection - Wiresharking WebSockets" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
   <Section heading="Key takeaways"><BulletList items={["HTTP sends requests and responses; WebSocket keeps a connection open so either side can send messages at any time.","In the Azure Web PubSub chat example, the client gets a connection URL from an app server, connects to a hub, and joins a group where messages fan out.","WebRTC signaling exchanges SDP and ICE candidates. WebRTC does not define which signaling service carries them.","Once connected, WebRTC media travels separately, usually over UDP protected by DTLS-SRTP.","Chat favors reliable, ordered delivery. Live media favors low delay and can skip packets that arrive too late."]} /></Section>
   <Section heading="Check your understanding"><Quiz id={6} questions={QUIZ_DATA} /></Section>
   <Section heading="Sources"><LinkCards links={[{"title":"Microsoft Learn: Azure Web PubSub hubs, groups and connections","href":"https://learn.microsoft.com/en-us/azure/azure-web-pubsub/key-concepts","site":"learn.microsoft.com"},{"title":"Microsoft Learn: Azure Web PubSub client protocols and negotiation","href":"https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-client-protocols","site":"learn.microsoft.com"},{"title":"RFC 9110: HTTP Semantics","href":"https://www.rfc-editor.org/rfc/rfc9110.html","site":"rfc-editor.org"},{"title":"RFC 6455: The WebSocket Protocol","href":"https://www.rfc-editor.org/rfc/rfc6455.html","site":"rfc-editor.org"},{"title":"RFC 9429: JSEP","href":"https://www.rfc-editor.org/rfc/rfc9429.html","site":"rfc-editor.org"},{"title":"RFC 8866: Session Description Protocol","href":"https://www.rfc-editor.org/rfc/rfc8866.html","site":"rfc-editor.org"},{"title":"RFC 8831: WebRTC data channels","href":"https://www.rfc-editor.org/rfc/rfc8831.html","site":"rfc-editor.org"}]} /></Section>
   <Section heading="Continue"><CourseNav id={6} /></Section>
 </Page>;
}
