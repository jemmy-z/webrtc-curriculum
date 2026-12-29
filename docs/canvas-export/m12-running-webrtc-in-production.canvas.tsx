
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




type M12State={rooms:string[][];drain:boolean[];next:number;message:string};
function M12Sim(){
 const t=useGrokTheme();
 const [state,setState]=useState<M12State>({rooms:[["A"],["B"],[]],drain:[false,false,false],next:2,message:"Illustrative cluster: each node holds up to two rooms, and each room holds one live call."});
 const update=(fn:(d:M12State)=>void)=>setState(prev=>{const d:M12State=JSON.parse(JSON.stringify(prev));fn(d);return d;});
 const add=()=>update(d=>{
  let best=-1;
  d.rooms.forEach((r,i)=>{if(!d.drain[i]&&r.length<2&&(best<0||r.length<d.rooms[best].length))best=i;});
  if(best<0){d.message="No available room capacity. Finish a call or return a drained node to service.";return;}
  const name=String.fromCharCode(65+(d.next%26));
  d.next++;d.rooms[best].push(name);
  d.message="Room "+name+" was placed on node "+(best+1)+", the available node with the fewest rooms.";
 });
 const end=(node:number)=>update(d=>{
  const removed=d.rooms[node].shift();
  if(removed)d.message="Room "+removed+" ended on node "+(node+1)+".";
 });
 const drain=(node:number)=>update(d=>{
  d.drain[node]=!d.drain[node];
  d.message=d.drain[node]?"Node "+(node+1)+" is draining. Existing rooms continue, but no new rooms are placed there.":"Node "+(node+1)+" is accepting new rooms again.";
 });
 return <Root id={12}>
 <Controls><Btn onClick={add}>Create a room</Btn><Btn onClick={()=>setState({rooms:[["A"],["B"],[]],drain:[false,false,false],next:2,message:"Cluster reset."})}>Reset</Btn></Controls>
 <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,180px),1fr))",gap:8}}>
 {state.rooms.map((rooms,i)=><div key={i} style={{border:"1px "+(state.drain[i]?"dashed ":"solid ")+t.border.strong,borderRadius:8,padding:10,display:"flex",flexDirection:"column",gap:8,minWidth:0}}>
 <Note strong>{"SFU node "+(i+1)}</Note>
 <Note>{state.drain[i]?(rooms.length?"Draining":"Empty · safe to stop"):"Accepting rooms"}</Note>
 <div style={{display:"flex",gap:4,flexWrap:"wrap",minHeight:34}}>
 {rooms.length?rooms.map(r=><span key={r} style={{padding:"6px 10px",borderRadius:6,background:t.fill.accentSubtle,border:"1px solid "+t.dataviz.categorical[0]}}>{"Room "+r}</span>):<Note>No rooms</Note>}
 </div>
 <Btn disabled={!rooms.length} onClick={()=>end(i)}>End a room</Btn>
 <Btn active={state.drain[i]} onClick={()=>drain(i)}>{state.drain[i]?"Return to service":"Drain node"}</Btn>
 </div>)}
 </div>
 <div aria-live="polite"><Note>{state.message}</Note></div>
 </Root>;
}
function M12Diagram(){
 return <Diagram height={300} label="Production media path: patients connect through TURN or directly to SFU nodes; authentication and monitoring protect and observe the media service"
 nodes={[
 {id:"user",x:8,y:8,w:140,title:"Patient",sub:"authorized user"},
 {id:"api",x:192,y:8,w:140,title:"App server",sub:"issues room token"},
 {id:"dir",x:100,y:108,w:140,title:"Room directory",sub:"room → SFU node"},
 {id:"sfu",x:8,y:210,w:140,h:56,title:"SFU node",sub:"handles live media"},
 {id:"mon",x:192,y:210,w:140,h:56,title:"Monitoring",sub:"quality + audit logs"},
 ]}
 edges={[{a:"user",b:"api"},{a:"api",b:"dir"},{a:"user",b:"sfu"},{a:"dir",b:"sfu"},{a:"sfu",b:"mon"}]}/>;
}
function M12Metrics(){
 const [p,setP]=useState("healthy");
 const data:Record<string,{rtt:string;loss:string;jitter:string;explain:string}>={
 healthy:{rtt:"Low",loss:"None",jitter:"Low",explain:"Packets arrive promptly and evenly. Playback is smooth."},
 loss:{rtt:"Low",loss:"High",jitter:"Low",explain:"Many packets are missing. Check wireless interference, congestion and the selected media path."},
 queue:{rtt:"High",loss:"Some",jitter:"High",explain:"Both delay and jitter are high. A congested network may be queuing packets; check whether bitrate adaptation reduced the stream."},
 };
 const d=data[p];
 return <Root id={12}>
 <Choice<string> label="Call condition" value={p} onChange={setP} options={[{value:"healthy",label:"Healthy"},{value:"loss",label:"Packet loss"},{value:"queue",label:"Congestion"}]}/>
 <MiniTable head={["Round-trip time","Packet loss","Jitter"]} rows={[[d.rtt,d.loss,d.jitter]]}/>
 <Note>{d.explain} Illustrative qualitative readings.</Note>
 <Note>Security checkpoint: a standard SFU decrypts and re-encrypts media on each connection. If that media contains patient information, the SFU, its recordings and related logs need appropriate HIPAA safeguards.</Note>
 </Root>;
}

const VIDEO_DATA: VideoInfo[] = [{"id":"kpd9kApUYdM","title":"Making sense of WebRTC statistics","channel":"Kranky Geek","length":"14:33","why":"Shows how to read WebRTC statistics when debugging calls.","asset":"video-12-1.jpg"},{"id":"3fRw4uKakLM","title":"Sean Dubois - Pion: Solving Production RTC problems with composable Go libraries","channel":"CommCon","length":"37:54","why":"A conference talk on solving production real-time communication problems.","asset":"video-12-2.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"What happens when an SFU node starts draining?","options":["All active calls immediately end","Existing calls continue and new rooms go elsewhere","The node accepts only new rooms"],"answer":1,"why":"Draining lets existing calls finish while preventing new rooms from being assigned to that node."},{"q":"Why is a standard SFU relevant to HIPAA when carrying patient calls?","options":["It has access to the media between encrypted connections","Every UDP server stores video forever","IP addresses are always medical records"],"answer":0,"why":"A standard SFU terminates separate encrypted connections, so it can process the media content."},{"q":"Which measurement is most useful for investigating choppy audio on one call?","options":["Only the app server's HTTP request count","The DNS name of the website","Per-call jitter, packet loss and round-trip time"],"answer":2,"why":"Media-specific measurements show what happened to that participant's stream."}];

export default function App() {
 return <Page width="column" title="12. Running WebRTC in production" summary="Scaling, observability, security and HIPAA.">
   <Section><CourseNav id={12} /></Section>
   <Section heading="A production media service"><Root><M12Diagram/></Root></Section>
   <Section heading="Simulation: place rooms and drain SFU nodes"><M12Sim /></Section>
   <Section heading="Read the symptoms of a call"><M12Metrics/></Section>
   
   <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-12-1.jpg" alt="Thumbnail for Making sense of WebRTC statistics" width="100%" fit="cover" ratio="16 / 9" />,<Image src="asset:video-12-2.jpg" alt="Thumbnail for Sean Dubois - Pion: Solving Production RTC problems with composable Go libraries" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
   <Section heading="Key takeaways"><BulletList items={["A room is live state on a media server. Drain nodes gradually instead of stopping them during calls.","Monitor per-call quality, including round-trip time, jitter, packet loss and freezes, using metrics such as WebRTC getStats().","Give clients short-lived authorization tokens limited to the rooms they may join, and protect public media and TURN ports.","Systems that handle electronic protected health information need administrative, physical and technical safeguards under the HIPAA Security Rule.","Limit who can access recordings and transcripts, and define how long they are retained."]} /></Section>
   <Section heading="Check your understanding"><Quiz id={12} questions={QUIZ_DATA} /></Section>
   <Section heading="Sources"><LinkCards links={[{"title":"LiveKit: Distributed routing and draining","href":"https://docs.livekit.io/transport/self-hosting/distributed/","site":"docs.livekit.io"},{"title":"MDN: RTCPeerConnection.getStats()","href":"https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats","site":"developer.mozilla.org"},{"title":"eCFR: HIPAA Security Standards for electronic protected health information","href":"https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C","site":"www.ecfr.gov"}]} /></Section>
   <Section heading="Continue"><CourseNav id={12} /></Section>
 </Page>;
}
