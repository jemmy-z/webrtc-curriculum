
import { Grid, Callout, TableOfContents, Table, ChangeEvent, Page, Section, Text, BulletList, LinkCards, useGrokTheme, useState, useEffect, useRef, Fragment, Image } from "grok/canvas";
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



type Tone = "a" | "b" | "c" | "n" | "plain";

function useInk() {
  const t = useGrokTheme();
  const tone = (k: Tone) => {
    if (k === "a") return { stroke: t.dataviz.categorical[0], fill: t.fill.accentSubtle };
    if (k === "b") return { stroke: t.dataviz.categorical[1], fill: t.bg.subtle };
    if (k === "c") return { stroke: t.dataviz.categorical[2], fill: t.bg.subtle };
    if (k === "n") return { stroke: t.border.strong, fill: t.bg.subtle };
    return { stroke: t.border.default, fill: t.bg.elevated };
  };
  return { t, tone };
}

function Svg({ vb, label, children }: { vb: string; label: string; children: ReactNode }) {
  const t = useGrokTheme();
  return (
    <svg viewBox={vb} width="100%" role="img" aria-label={label}
      style={{ display: "block", maxWidth: "100%", height: "auto", fontFamily: t.font.family, overflow: "visible" }}>
      {children}
    </svg>
  );
}

function Box({ x, y, w, h, lines, tone = "plain", size = 13, dashed = false }: {
  x: number; y: number; w: number; h: number; lines: string[]; tone?: Tone; size?: number; dashed?: boolean;
}) {
  const { t, tone: tn } = useInk();
  const c = tn(tone);
  const lh = size + 4;
  const start = y + h / 2 - ((lines.length - 1) * lh) / 2 + size * 0.35;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={c.fill} stroke={c.stroke} strokeWidth={1.5}
        strokeDasharray={dashed ? "5 4" : undefined} />
      {lines.map((s, i) => (
        <text key={i} x={x + w / 2} y={start + i * lh} textAnchor="middle" fontSize={size}
          fontWeight={i === 0 ? 600 : 400} fill={i === 0 ? t.text.primary : t.text.secondary}>{s}</text>
      ))}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, label, dashed = false, both = false, lx, ly, anchor = "middle" }: {
  x1: number; y1: number; x2: number; y2: number; label?: string; dashed?: boolean; both?: boolean;
  lx?: number; ly?: number; anchor?: "start" | "middle" | "end";
}) {
  const t = useGrokTheme();
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (hx: number, hy: number, a: number) => {
    const s = 7;
    const p1 = [hx - s * Math.cos(a - 0.45), hy - s * Math.sin(a - 0.45)];
    const p2 = [hx - s * Math.cos(a + 0.45), hy - s * Math.sin(a + 0.45)];
    return <polygon points={hx + "," + hy + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1]} fill={t.text.secondary} />;
  };
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.text.secondary} strokeWidth={1.5}
        strokeDasharray={dashed ? "5 4" : undefined} />
      {head(x2, y2, ang)}
      {both ? head(x1, y1, ang + Math.PI) : null}
      {label ? (
        <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2 - 6} textAnchor={anchor} fontSize={12}
          fill={t.text.secondary}>{label}</text>
      ) : null}
    </g>
  );
}

function Lbl({ x, y, children, size = 12, anchor = "middle", strong = false, mono = false }: {
  x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end"; strong?: boolean; mono?: boolean;
}) {
  const t = useGrokTheme();
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={strong ? 600 : 400}
      fill={strong ? t.text.primary : t.text.secondary} fontFamily={mono ? t.font.mono : undefined}>{children}</text>
  );
}

function Line({ x1, y1, x2, y2, dashed = false }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean }) {
  const t = useGrokTheme();
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.text.tertiary} strokeWidth={1.5} strokeDasharray={dashed ? "4 4" : undefined} />;
}

function Frame({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ width: "100%", minWidth: 0, ...style }}>{children}</div>;
}

/* ---------- Section 1 diagrams ---------- */

function HttpsFlow() {
  return (
    <Frame>
      <Svg vb="0 0 340 300" label="HTTPS flow: browser sends a short TCP request through an L7 load balancer to any stateless app server, which replies and is done.">
        <Box x={90} y={8} w={160} h={44} lines={["Browser / client"]} tone="a" />
        <Arrow x1={170} y1={52} x2={170} y2={86} both />
        <Lbl x={180} y={74} anchor="start">TCP + TLS, short</Lbl>
        <Box x={60} y={88} w={220} h={46} lines={["L7 load balancer", "reads HTTP, picks any server"]} tone="n" />
        <Arrow x1={170} y1={134} x2={170} y2={168} both />
        <Box x={14} y={170} w={96} h={44} lines={["App 1"]} />
        <Box x={122} y={170} w={96} h={44} lines={["App 2"]} />
        <Box x={230} y={170} w={96} h={44} lines={["App 3"]} />
        <Lbl x={170} y={240} strong>Stateless: any server can answer</Lbl>
        <Lbl x={170} y={260}>Request ends, connection is free</Lbl>
        <Lbl x={170} y={280}>Scale on requests per second</Lbl>
      </Svg>
    </Frame>
  );
}

function WebrtcFlow() {
  return (
    <Frame>
      <Svg vb="0 0 340 470" label="WebRTC flow: signaling over HTTPS or WebSocket sets up the call; ICE uses STUN to find public addresses and TURN as a relay fallback; media flows as long-lived UDP SRTP streams through the SFU, which also connects the Voice AI agent.">
        <Box x={8} y={8} w={120} h={44} lines={["Patient", "browser / app"]} tone="a" />
        <Box x={212} y={8} w={120} h={44} lines={["Staff / other", "participant"]} tone="a" />
        <Arrow x1={68} y1={52} x2={140} y2={92} dashed both />
        <Arrow x1={272} y1={52} x2={200} y2={92} dashed both />
        <Box x={100} y={94} w={140} h={46} lines={["Signaling", "HTTPS / WebSocket"]} tone="n" />
        <Lbl x={170} y={158}>Signaling only sets up the call (dashed)</Lbl>

        <Arrow x1={60} y1={52} x2={60} y2={196} both />
        <Arrow x1={280} y1={52} x2={280} y2={196} both />
        <Box x={8} y={198} w={324} h={58} lines={["SFU (media server)", "each sends 1 upstream; SFU forwards copies"]} tone="c" />
        <Lbl x={70} y={130} anchor="start">UDP</Lbl>
        <Lbl x={70} y={146} anchor="start">SRTP</Lbl>
        <Lbl x={270} y={130} anchor="end">UDP</Lbl>
        <Lbl x={270} y={146} anchor="end">SRTP</Lbl>

        <Box x={100} y={290} w={140} h={44} lines={["Voice AI agent", "just a participant"]} tone="b" dashed />
        <Arrow x1={170} y1={256} x2={170} y2={290} both />

        <Box x={8} y={366} w={150} h={44} lines={["STUN", "what is my public IP?"]} tone="n" />
        <Box x={182} y={366} w={150} h={44} lines={["TURN relay", "fallback path"]} tone="n" />
        <Lbl x={170} y={434}>ICE gathers candidate paths (host, STUN, TURN)</Lbl>
        <Lbl x={170} y={454}>and picks one that works; media stays up for the call</Lbl>
      </Svg>
    </Frame>
  );
}

function Topo({ kind }: { kind: "mesh" | "sfu" | "mcu" }) {
  const t = useGrokTheme();
  const pts = [[40, 30], [160, 30], [40, 120], [160, 120]];
  const title = kind === "mesh" ? "Mesh" : kind === "sfu" ? "SFU" : "MCU";
  const sub = kind === "mesh" ? "each sends to every other" : kind === "sfu" ? "forward, no mixing" : "decode + mix + re-encode";
  return (
    <Frame>
      <Svg vb="0 0 200 170" label={title + ": " + sub}>
        <Lbl x={100} y={16} strong size={14}>{title}</Lbl>
        {kind === "mesh" ? (
          <g>
            <Line x1={40} y1={30} x2={160} y2={30} /><Line x1={40} y1={30} x2={40} y2={120} />
            <Line x1={160} y1={30} x2={160} y2={120} /><Line x1={40} y1={120} x2={160} y2={120} />
            <Line x1={40} y1={30} x2={160} y2={120} /><Line x1={160} y1={30} x2={40} y2={120} />
          </g>
        ) : pts.map((p, i) => <Line key={i} x1={p[0]} y1={p[1]} x2={100} y2={75} />)}
        {kind !== "mesh" ? (
          <g>
            <rect x={76} y={60} width={48} height={30} rx={6}
              fill={kind === "sfu" ? t.fill.accentSubtle : t.bg.subtle}
              stroke={kind === "sfu" ? t.dataviz.categorical[0] : t.border.strong} strokeWidth={1.5} />
            <Lbl x={100} y={80} strong size={12}>{kind.toUpperCase()}</Lbl>
          </g>
        ) : null}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={t.bg.elevated} stroke={t.text.secondary} strokeWidth={1.5} />)}
        <Lbl x={100} y={156} size={12}>{sub}</Lbl>
      </Svg>
    </Frame>
  );
}

/* ---------- Challenge diagrams ---------- */

function UdpLb() {
  const t = useGrokTheme();
  return (
    <Frame>
      <Svg vb="0 0 340 330" label="UDP load balancing: clients reach SFU nodes on fixed public IPs over a UDP port range; all participants of one room must land on the same node. In Kubernetes, pod NAT hides node addresses, so SFU pods often use host networking, one per node.">
        <Box x={8} y={8} w={100} h={40} lines={["Room A: P1"]} tone="a" size={12} />
        <Box x={120} y={8} w={100} h={40} lines={["Room A: P2"]} tone="a" size={12} />
        <Box x={232} y={8} w={100} h={40} lines={["Room B: P1"]} tone="b" size={12} />
        <Arrow x1={58} y1={48} x2={90} y2={104} />
        <Arrow x1={170} y1={48} x2={120} y2={104} />
        <Arrow x1={282} y1={48} x2={250} y2={104} />
        <Box x={8} y={106} w={150} h={62} lines={["SFU node 1", "public IP, UDP range", "hosts Room A"]} tone="c" size={12} />
        <Box x={182} y={106} w={150} h={62} lines={["SFU node 2", "public IP, UDP range", "hosts Room B"]} tone="c" size={12} />
        <Lbl x={170} y={190}>Room stays on one node: sticky routing</Lbl>
        <rect x={8} y={206} width={324} height={116} rx={8} fill="none" stroke={t.border.default} strokeDasharray="5 4" />
        <Lbl x={20} y={226} anchor="start" strong>Kubernetes node</Lbl>
        <Box x={20} y={236} w={130} h={40} lines={["Pod network", "NAT / SNAT"]} tone="n" size={12} />
        <Lbl x={160} y={252} anchor="start" size={12}>hides the node's</Lbl>
        <Lbl x={160} y={268} anchor="start" size={12}>public address</Lbl>
        <Box x={20} y={282} w={300} h={32} lines={["hostNetwork SFU pod: uses node IP directly"]} tone="c" size={12} />
      </Svg>
    </Frame>
  );
}

function TurnLadder() {
  const steps = [
    { l: ["1  Direct UDP to SFU", "fastest, preferred"], tone: "a" as Tone },
    { l: ["2  TURN over UDP", "relay when direct fails"], tone: "c" as Tone },
    { l: ["3  TURN over TCP", "UDP blocked by firewall"], tone: "b" as Tone },
    { l: ["4  TURN over TLS on 443", "looks like HTTPS; strictest networks"], tone: "n" as Tone },
  ];
  return (
    <Frame>
      <Svg vb="0 0 340 300" label="Fallback ladder for locked-down networks: direct UDP, then TURN over UDP, then TURN over TCP, then TURN over TLS on port 443. Each step down adds relay hops, latency and bandwidth cost.">
        {steps.map((s, i) => (
          <g key={i}>
            <Box x={8 + i * 14} y={8 + i * 62} w={250} h={48} lines={s.l} tone={s.tone} size={12} />
            {i < 3 ? <Arrow x1={40 + i * 14} y1={56 + i * 62} x2={40 + i * 14} y2={70 + i * 62} /> : null}
          </g>
        ))}
        <Arrow x1={320} y1={16} x2={320} y2={244} />
        <Lbl x={170} y={284}>Down the ladder: more relaying, latency, cost</Lbl>
      </Svg>
    </Frame>
  );
}

function Drain() {
  const t = useGrokTheme();
  return (
    <Frame>
      <Svg vb="0 0 340 290" label="Stateless HTTPS servers can be removed at any time between requests. An SFU node holds live calls, so on scale-down it drains: it keeps active rooms, refuses new rooms, and shuts down only when the calls end.">
        <Lbl x={8} y={18} anchor="start" strong size={13}>HTTPS: stateless</Lbl>
        {[0, 1, 2].map(i => (
          <rect key={i} x={8 + i * 70} y={30} width={58} height={36} rx={6} fill={t.bg.subtle} stroke={t.border.strong} strokeWidth={1.5}
            strokeDasharray={i === 2 ? "5 4" : undefined} opacity={i === 2 ? 0.5 : 1} />
        ))}
        <Lbl x={218} y={53} anchor="start" size={12}>remove anytime</Lbl>
        <Lbl x={8} y={104} anchor="start" strong size={13}>SFU: stateful rooms</Lbl>
        <Box x={8} y={116} w={150} h={56} lines={["Node draining", "active calls continue"]} tone="b" size={12} />
        <Arrow x1={158} y1={144} x2={190} y2={144} />
        <Box x={192} y={116} w={140} h={56} lines={["Calls end", "node shuts down"]} tone="n" size={12} />
        <Lbl x={8} y={200} anchor="start" size={12}>While draining: keep active rooms,</Lbl>
        <Lbl x={8} y={218} anchor="start" size={12}>accept joins to them, refuse new rooms.</Lbl>
        <Lbl x={8} y={250} anchor="start" size={12}>Capacity unit: participants and tracks,</Lbl>
        <Lbl x={8} y={268} anchor="start" size={12}>not requests per second.</Lbl>
      </Svg>
    </Frame>
  );
}

function Fanout() {
  const t = useGrokTheme();
  const ys = [40, 90, 140, 190];
  return (
    <Frame>
      <Svg vb="0 0 340 300" label="Fan-out: four participants each send one track to the SFU, and the SFU forwards each track to the other three, so four upstreams become twelve downstreams.">
        <Lbl x={40} y={18} strong size={12}>4 upstreams</Lbl>
        <Lbl x={286} y={18} strong size={12}>12 downstreams</Lbl>
        {ys.map((y, i) => <Box key={"l" + i} x={8} y={y - 16} w={64} h={32} lines={["P" + (i + 1)]} tone="a" size={12} />)}
        {ys.map((y, i) => <Arrow key={"a" + i} x1={72} y1={y} x2={128} y2={115} />)}
        <rect x={130} y={80} width={80} height={70} rx={8} fill={t.fill.accentSubtle} stroke={t.dataviz.categorical[0]} strokeWidth={1.5} />
        <Lbl x={170} y={120} strong size={14}>SFU</Lbl>
        {ys.map((y, i) => <Box key={"r" + i} x={268} y={y - 16} w={64} h={32} lines={["P" + (i + 1)]} tone="a" size={12} />)}
        {ys.map((y, i) => (
          <g key={"b" + i}>
            <line x1={210} y1={115} x2={266} y2={y} stroke={t.dataviz.categorical[2]} strokeWidth={4} opacity={0.8} />
          </g>
        ))}
        <Lbl x={170} y={236}>Each sender's track is copied to the other 3</Lbl>
        <Lbl x={170} y={258} strong>Downstreams = N × (N − 1) × tracks</Lbl>
        <Lbl x={170} y={280}>Grows with the square of room size</Lbl>
      </Svg>
    </Frame>
  );
}

function Quality() {
  const t = useGrokTheme();
  const rows = [
    ["Adapt to network", "simulcast / SVC, GCC / TWCC"],
    ["Repair loss", "NACK, FEC, RED audio"],
    ["Smooth playback", "jitter buffer"],
    ["Agree on format", "Opus, VP8, H.264"],
    ["Device quirks", "browsers, iOS Safari"],
  ];
  return (
    <Frame>
      <Svg vb="0 0 340 250" label="Media quality stack a managed vendor handles: adapting to the network, repairing loss, smoothing playback, codec negotiation, and browser and iOS Safari quirks.">
        <rect x={8} y={6} width={324} height={238} rx={10} fill="none" stroke={t.dataviz.categorical[0]} strokeWidth={1.5} strokeDasharray="6 4" />
        <Lbl x={170} y={26} strong size={13}>Handled by a managed vendor</Lbl>
        {rows.map((r, i) => (
          <g key={i}>
            <rect x={20} y={38 + i * 40} width={300} height={32} rx={6} fill={t.bg.subtle} stroke={t.border.default} />
            <Lbl x={30} y={59 + i * 40} anchor="start" strong size={12}>{r[0]}</Lbl>
            <Lbl x={310} y={59 + i * 40} anchor="end" size={12}>{r[1]}</Lbl>
          </g>
        ))}
      </Svg>
    </Frame>
  );
}

function Security() {
  return (
    <Frame>
      <Svg vb="0 0 340 270" label="Hop by hop encryption: each participant encrypts media with DTLS-SRTP to the SFU, the SFU decrypts and re-encrypts for the next hop, so it can access the media. With end-to-end encryption the SFU only sees ciphertext, but so does a server-side AI agent.">
        <Lbl x={8} y={18} anchor="start" strong size={13}>Standard SFU: hop-by-hop</Lbl>
        <Box x={8} y={28} w={84} h={44} lines={["Patient"]} tone="a" size={12} />
        <Box x={128} y={28} w={84} h={44} lines={["SFU", "decrypts"]} tone="b" size={12} />
        <Box x={248} y={28} w={84} h={44} lines={["AI agent"]} tone="a" size={12} />
        <Arrow x1={92} y1={50} x2={128} y2={50} />
        <Arrow x1={212} y1={50} x2={248} y2={50} />
        <Lbl x={110} y={90} size={11}>DTLS-SRTP</Lbl>
        <Lbl x={230} y={90} size={11}>DTLS-SRTP</Lbl>
        <Lbl x={170} y={112}>SFU can access media, so it handles PHI</Lbl>

        <Lbl x={8} y={150} anchor="start" strong size={13}>End-to-end (insertable streams)</Lbl>
        <Box x={8} y={160} w={84} h={44} lines={["Patient"]} tone="a" size={12} />
        <Box x={128} y={160} w={84} h={44} lines={["SFU sees", "ciphertext"]} tone="n" size={12} dashed />
        <Box x={248} y={160} w={84} h={44} lines={["AI agent", "needs key"]} tone="b" size={12} />
        <Arrow x1={92} y1={182} x2={128} y2={182} />
        <Arrow x1={212} y1={182} x2={248} y2={182} />
        <Lbl x={170} y={228}>Server-side AI must hear audio, so it needs the key</Lbl>
        <Lbl x={170} y={252}>Public UDP ports also face floods and DDoS</Lbl>
      </Svg>
    </Frame>
  );
}

function Observe() {
  const t = useGrokTheme();
  return (
    <Frame>
      <Svg vb="0 0 340 230" label="Observability shift: HTTPS on-call reads request logs, status codes and latency. WebRTC on-call debugs each call with getStats metrics such as RTT, jitter, packet loss, MOS and freeze rate, often across patient, SFU and TURN.">
        <Box x={8} y={8} w={324} h={70} lines={["HTTPS: request logs", "status code, latency, trace per request", "one request = one unit to debug"]} tone="n" size={12} />
        <Arrow x1={170} y1={78} x2={170} y2={104} />
        <rect x={8} y={106} width={324} height={116} rx={8} fill={t.fill.accentSubtle} stroke={t.dataviz.categorical[0]} strokeWidth={1.5} />
        <Lbl x={170} y={128} strong size={13}>New: per-call media quality</Lbl>
        {["RTT", "jitter", "packet loss"].map((s, i) => (
          <g key={s}>
            <rect x={20 + i * 102} y={140} width={94} height={30} rx={6} fill={t.bg.elevated} stroke={t.border.default} />
            <Lbl x={67 + i * 102} y={160} size={12} strong>{s}</Lbl>
          </g>
        ))}
        {["MOS", "freeze rate", "getStats"].map((s, i) => (
          <g key={s}>
            <rect x={20 + i * 102} y={178} width={94} height={30} rx={6} fill={t.bg.elevated} stroke={t.border.default} />
            <Lbl x={67 + i * 102} y={198} size={12} strong>{s}</Lbl>
          </g>
        ))}
      </Svg>
    </Frame>
  );
}

/* ---------- Section 3 ---------- */

function Vendors() {
  return (
    <Frame>
      <Svg vb="0 0 340 300" label="Two vendor layers: Daily provides the WebRTC media layer (SFU, TURN, edge, SDKs). Twilio and Vonage provide the phone network layer (SIP trunks, numbers, STIR/SHAKEN, E911). Owning an SFU replaces the first, not the second.">
        <Box x={60} y={6} w={220} h={40} lines={["Your app + Voice AI"]} tone="a" />
        <Box x={8} y={64} w={324} h={96} lines={["Daily: WebRTC media layer", "SFU · TURN · global edge", "SDKs · quality tuning · recording", "an in-house SFU replaces this"]} tone="c" size={12} />
        <Arrow x1={170} y1={46} x2={170} y2={64} both />
        <Box x={8} y={190} w={324} h={96} lines={["Twilio / Vonage: phone network layer", "SIP trunks · numbers / porting · STIR/SHAKEN", "E911 · carrier failover · toll fraud", "an in-house SFU does not replace this"]} tone="b" size={12} />
        <Arrow x1={170} y1={160} x2={170} y2={190} both />
      </Svg>
    </Frame>
  );
}

function Hybrid() {
  const t = useGrokTheme();
  return (
    <Frame>
      <Svg vb="0 0 340 330" label="Hybrid path: phone callers go from the PSTN through a carrier SIP trunk to a SIP gateway or SBC, then into the in-house media and AI stack. App and browser users connect to the in-house SFU directly over WebRTC.">
        <Box x={8} y={8} w={150} h={44} lines={["Phone caller", "PSTN"]} tone="b" size={12} />
        <Box x={182} y={8} w={150} h={44} lines={["App / browser", "user"]} tone="a" size={12} />
        <Arrow x1={83} y1={52} x2={83} y2={80} />
        <Box x={8} y={82} w={150} h={48} lines={["Carrier SIP trunk", "Twilio / Vonage"]} tone="b" size={12} />
        <Arrow x1={83} y1={130} x2={83} y2={158} />
        <Box x={8} y={160} w={150} h={48} lines={["SIP gateway / SBC", "SIP + RTP to WebRTC"]} tone="n" size={12} />
        <Arrow x1={83} y1={208} x2={120} y2={244} />
        <Arrow x1={257} y1={52} x2={220} y2={244} />
        <Lbl x={262} y={140} anchor="start" size={12}>WebRTC</Lbl>
        <rect x={8} y={246} width={324} height={76} rx={10} fill={t.fill.accentSubtle} stroke={t.dataviz.categorical[0]} strokeWidth={1.5} />
        <Lbl x={170} y={270} strong size={13}>In-house: SFU + media / AI stack</Lbl>
        <Lbl x={170} y={290} size={12}>rooms, TURN, Voice AI agent as participant</Lbl>
        <Lbl x={170} y={308} size={12}>Own the media; rent the phone network</Lbl>
      </Svg>
    </Frame>
  );
}

type Challenge = "udp" | "turn" | "scale" | "cost" | "quality" | "security" | "ops";

const CHALLENGES: { value: Challenge; label: string }[] = [
  { value: "udp", label: "UDP + LB" },
  { value: "turn", label: "TURN" },
  { value: "scale", label: "Scaling" },
  { value: "cost", label: "Bandwidth" },
  { value: "quality", label: "Quality" },
  { value: "security", label: "Security" },
  { value: "ops", label: "On-call" },
];

const CHALLENGE_NAMES: Record<Challenge, string> = {
  udp: "UDP networking and load balancing",
  turn: "TURN and restrictive firewalls",
  scale: "Scaling and draining",
  cost: "Bandwidth and egress cost",
  quality: "Media quality",
  security: "Security and compliance",
  ops: "Observability and on-call",
};

function ChallengeTabs({ value, onChange }: { value: Challenge; onChange: (v: Challenge) => void }) {
  const t = useGrokTheme();
  return (
    <div className="challenge-nav" style={{ width: "100%", minWidth: 0, maxWidth: "100%", marginBottom: 16, fontFamily: t.font.family }}>
      <style>{
        ".challenge-nav{container-type:inline-size;}" +
        ".challenge-nav .challenge-desktop{display:flex;flex-wrap:nowrap;gap:4px;width:100%;}" +
        ".challenge-nav .challenge-mobile{display:none;}" +
        ".challenge-nav button:focus-visible,.challenge-nav select:focus-visible{outline:2px solid var(--challenge-focus);outline-offset:-2px;}" +
        "@media (max-width:519px){.challenge-nav .challenge-desktop{display:none;}.challenge-nav .challenge-mobile{display:block;}}" +
        "@container (max-width:519px){.challenge-nav .challenge-desktop{display:none;}.challenge-nav .challenge-mobile{display:block;}}"
      }</style>
      <div className="challenge-desktop" role="group" aria-label="Challenge area" style={{ ["--challenge-focus" as string]: t.border.focus }}>
        {CHALLENGES.map(ch => {
          const active = ch.value === value;
          return (
            <button key={ch.value} type="button" aria-pressed={active} onClick={() => onChange(ch.value)}
              style={{
                flex: "1 1 0", minWidth: 44, minHeight: 44, boxSizing: "border-box", padding: "8px 4px",
                borderRadius: t.radius.md, border: "1px solid " + (active ? t.border.strong : t.border.default),
                background: active ? t.fill.accentSubtle : t.bg.base,
                color: t.text.primary, fontFamily: t.font.family, fontSize: 14, lineHeight: "18px",
                fontWeight: active ? 600 : 400, cursor: "pointer",
                textDecoration: active ? "underline" : "none", textUnderlineOffset: 4,
              }}>
              {ch.label}
            </button>
          );
        })}
      </div>
      <div className="challenge-mobile" style={{ ["--challenge-focus" as string]: t.border.focus }}>
        <select aria-label="Challenge area" value={value}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.currentTarget.value as Challenge)}
          style={{
            display: "block", width: "100%", maxWidth: "100%", minHeight: 48, boxSizing: "border-box",
            padding: "10px 12px", borderRadius: t.radius.md, border: "1px solid " + t.border.strong,
            background: t.bg.elevated, color: t.text.primary, colorScheme: t.kind,
            fontFamily: t.font.family, fontSize: 16, lineHeight: "24px", cursor: "pointer",
          }}>
          {CHALLENGES.map((ch, idx) => (
            <option key={ch.value} value={ch.value}>
              {idx + 1 + " of " + CHALLENGES.length + " · " + CHALLENGE_NAMES[ch.value]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ChallengePanel() {
  const [c, setC] = useState<Challenge>("udp");
  return (
    <>
      <ChallengeTabs value={c} onChange={(v: Challenge) => setC(v)} />
      {c === "udp" ? (
        <>
          <UdpLb />
          <BulletList items={[
            "Each SFU node needs a reachable public IP and a wide UDP port range; LiveKit, for example, defaults to UDP 50000–60000, or one muxed UDP port.",
            "A room lives on one node, so every participant's media must reach that node: routing is sticky, unlike round-robin HTTPS.",
            "Kubernetes pod networking adds NAT/SNAT that hides node addresses; L7 HTTP balancers do not carry UDP media.",
            "LiveKit's Kubernetes docs require host networking and limit it to one SFU pod per node, and do not support private clusters because of extra NAT.",
          ]} />
        </>
      ) : null}
      {c === "turn" ? (
        <>
          <TurnLadder />
          <BulletList items={[
            "Hospital and corporate firewalls often block UDP; RFC 8656 defines TURN over TCP and TLS for exactly that case.",
            "TURN over TLS on 443 resembles HTTPS, so it passes where little else does; LiveKit notes TURN/TLS must be on 443 when no load balancer fronts it.",
            "Every relayed call adds a hop, latency, and bandwidth that you pay for and operate.",
            "TURN servers (for example coturn) become their own cluster to size, secure, and monitor, with short-lived credentials.",
          ]} />
        </>
      ) : null}
      {c === "scale" ? (
        <>
          <Drain />
          <BulletList items={[
            "A room is live state: killing its node mid-call drops the call, unlike recycling a stateless HTTPS pod.",
            "Scale-down means draining: LiveKit keeps active rooms, accepts joins to them, refuses new rooms, and exits when calls end.",
            "LiveKit's Helm chart sets a 5-hour termination grace period so pods can drain during upgrades.",
            "Plan capacity by participants and tracks per node; LiveKit notes a room must fit on a single node.",
          ]} />
        </>
      ) : null}
      {c === "cost" ? (
        <>
          <Fanout />
          <Text>Illustrative example only, not measured: a 4-person room where each person sends 1 track gives 4 × 3 = 12 forwarded streams. If each stream were B kbps, SFU egress would be 12 × B. Audio bitrates are far below video, so audio-only rooms cost much less to forward.</Text>
          <BulletList items={[
            "Media is many small packets per second, so CPU and network limits can be packet rate, not just bandwidth.",
            "Cloud providers bill outbound data transfer; forwarded media is egress, and TURN relaying adds more.",
            "Simulcast lets the SFU send lower layers to weaker receivers, trading SFU logic for bandwidth.",
          ]} />
        </>
      ) : null}
      {c === "quality" ? (
        <>
          <Quality />
          <BulletList items={[
            "Networks vary mid-call; congestion control and layered video keep audio intelligible.",
            "Loss recovery and jitter buffers decide whether a call sounds clear or choppy.",
            "Browsers and iOS Safari differ in codec support and behavior; vendors typically absorb those quirks.",
          ]} />
        </>
      ) : null}
      {c === "security" ? (
        <>
          <Security />
          <BulletList items={[
            "Public UDP endpoints are exposed to floods and DDoS and need rate limits and protection.",
            "A standard SFU terminates DTLS-SRTP per hop, so it can access media: patient audio is PHI and the SFU falls in HIPAA scope.",
            "End-to-end encryption via insertable streams hides media from the SFU, but a server-side Voice AI agent must then hold the key.",
            "TURN credentials, recording, and retention become your controls and your audit surface.",
          ]} />
        </>
      ) : null}
      {c === "ops" ? (
        <>
          <Observe />
          <BulletList items={[
            "Request logs show status codes; call quality lives in per-participant stats (browser getStats) over time.",
            "Debugging one bad call means correlating patient network, TURN path, SFU node, and device.",
            "On-call needs new skills: reading media stats, packet captures, and ICE/TURN failures.",
          ]} />
        </>
      ) : null}
    </>
  );
}

/* ---------- UDP vs SRTP layers ---------- */

const PACKET_SIZES = { udp: 8, rtp: 12, auth: 10 };

function LayerStacks() {
  const { t, tone } = useInk();
  const cell: CSSProperties = {
    minWidth: 0, boxSizing: "border-box", borderRadius: 8, padding: "8px 6px",
    textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center",
    overflowWrap: "break-word", fontSize: 13, lineHeight: "18px", color: t.text.primary,
  };
  const layer = (name: string, detail: string, k: Tone) => (
    <div style={{ ...cell, border: "1.5px solid " + tone(k).stroke, background: tone(k).fill }}>
      <span style={{ fontWeight: 600 }}>{name}</span>
      <span style={{ fontSize: 12, lineHeight: "16px", color: t.text.secondary }}>{detail}</span>
    </div>
  );
  const split: CSSProperties = { display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 4, minWidth: 0 };
  const head: CSSProperties = { textAlign: "center", fontWeight: 600, fontSize: 14, lineHeight: "20px", paddingBottom: 4, color: t.text.primary };
  return (
    <Frame>
      <div role="img" aria-label="Aligned protocol stacks. HTTPS: IP, TCP, TLS, HTTP. WebRTC: IP, UDP with ICE, STUN and TURN beside it, DTLS for key exchange, and SRTP/RTP for media; data channels run SCTP over DTLS.">
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 0.85fr) minmax(0, 1.5fr)", gap: 6, fontFamily: t.font.family }}>
          <div style={head}>HTTPS</div>
          <div style={head}>WebRTC</div>

          {layer("HTTP", "requests, responses", "a")}
          <div style={split}>
            {layer("SRTP / RTP", "audio, video", "a")}
            {layer("SCTP", "data channels", "a")}
          </div>

          {layer("TLS", "encrypts HTTP", "c")}
          <div style={split}>
            {layer("DTLS", "keys for SRTP", "c")}
            {layer("DTLS", "secures SCTP", "c")}
          </div>

          {layer("TCP", "ordered, reliable", "n")}
          <div style={split}>
            {layer("UDP", "datagrams", "n")}
            <div style={{ ...cell, border: "1.5px dashed " + t.border.strong, background: t.bg.subtle }}>
              <span style={{ fontWeight: 600, fontSize: 12, lineHeight: "16px" }}>ICE / STUN / TURN</span>
              <span style={{ fontSize: 12, lineHeight: "16px", color: t.text.secondary }}>finds the path</span>
            </div>
          </div>

          {layer("IP", "addresses, routing", "plain")}
          {layer("IP", "addresses, routing", "plain")}
        </div>
      </div>
      <div style={{ marginTop: 10, fontSize: 13, lineHeight: "18px", color: t.text.secondary }}>
        Same row, same job. DTLS exchanges the SRTP keys over the same UDP path; SRTP media then travels directly over UDP, separate from the DTLS handshake. Data channels carry SCTP inside DTLS.
      </div>
    </Frame>
  );
}

function PacketAnatomy() {
  const { t } = useInk();
  const enc = t.dataviz.categorical[0];
  const auth = t.dataviz.categorical[2];
  const parts = [
    { name: "IP header", size: "", detail: "source and destination addresses", kind: "outer" },
    { name: "UDP header", size: PACKET_SIZES.udp + " bytes", detail: "src port · dst port · length · checksum", kind: "outer" },
    { name: "RTP header", size: PACKET_SIZES.rtp + " bytes", detail: "version · payload type · sequence number · timestamp · SSRC", kind: "auth" },
    { name: "Payload", size: "varies", detail: "for example, an Opus audio frame", kind: "enc" },
    { name: "SRTP auth tag", size: PACKET_SIZES.auth + " bytes", detail: "typical tag with HMAC-SHA1-80", kind: "tag" },
  ];
  return (
    <Frame>
      <div style={{ fontFamily: t.font.family, color: t.text.primary }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 76px", columnGap: 6, fontSize: 13, lineHeight: "18px" }}>
          {parts.map((p, idx) => (
            <Fragment key={p.name}>
              <div style={{
                gridColumn: 1, gridRow: idx + 1, minWidth: 0, boxSizing: "border-box", padding: "8px 10px",
                border: "1px solid " + t.border.default,
                borderBottom: idx < parts.length - 1 ? "none" : "1px solid " + t.border.default,
                borderLeft: "4px solid " + (p.kind === "enc" ? enc : p.kind === "auth" || p.kind === "tag" ? auth : t.border.strong),
                borderRadius: idx === 0 ? "8px 8px 0 0" : idx === parts.length - 1 ? "0 0 8px 8px" : 0,
                background: p.kind === "enc" ? t.fill.accentSubtle : t.bg.base,
                overflowWrap: "break-word",
              }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", columnGap: 8 }}>
                  <span style={{ fontWeight: 600 }}>{p.name}</span>
                  <span style={{ color: t.text.secondary, fontSize: 12 }}>{p.size}</span>
                </div>
                <div style={{ color: t.text.secondary, fontSize: 12, lineHeight: "17px" }}>{p.detail}</div>
                {p.kind === "auth" || p.kind === "enc" ? (
                  <div style={{ fontWeight: 600, fontSize: 12, lineHeight: "17px", marginTop: 2 }}>
                    {p.kind === "auth" ? "Readable on the wire · authenticated" : "Encrypted + authenticated"}
                  </div>
                ) : null}
              </div>
            </Fragment>
          ))}
          <div style={{
            gridColumn: 2, gridRow: "3 / 5", alignSelf: "stretch", margin: "6px 0", paddingLeft: 6,
            borderLeft: "2px solid " + auth, borderTop: "2px solid " + auth, borderBottom: "2px solid " + auth,
            width: 18, boxSizing: "border-box", position: "relative",
          }}>
            <span style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", width: 64, fontSize: 11, lineHeight: "14px" }}>covered by auth tag</span>
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 13, lineHeight: "18px", color: t.text.secondary }}>
          Simplified packet; optional extensions are omitted. IP and UDP headers are outside the SRTP authentication.
        </div>
      </div>
    </Frame>
  );
}

function LayerRoles() {
  const t = useGrokTheme();
  const roles = [
    { name: "UDP", text: "Delivery only. No ordering, retries, or connection." },
    { name: "RTP", text: "Sequence numbers and timestamps. Jitter buffers use them to reorder packets, play media smoothly, and spot loss." },
    { name: "SRTP", text: "Encrypts the media, checks integrity, and rejects replayed packets." },
    { name: "DTLS-SRTP", text: "Exchanges keys in a handshake over the same UDP path. Certificate fingerprints travel in SDP through signaling." },
  ];
  return (
    <Frame>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", columnGap: 24, fontFamily: t.font.family }}>
        {roles.map(r => (
          <div key={r.name} style={{ minWidth: 0, borderTop: "1px solid " + t.border.default, padding: "10px 0", display: "grid", gridTemplateColumns: "88px minmax(0, 1fr)", gap: 8, fontSize: 13, lineHeight: "19px" }}>
            <div style={{ fontWeight: 600, color: t.text.primary, overflowWrap: "anywhere" }}>{r.name}</div>
            <div style={{ color: t.text.secondary }}>{r.text}</div>
          </div>
        ))}
      </div>
      <div style={{ borderTop: "1px solid " + t.border.default, padding: "10px 0", fontFamily: t.font.family, fontSize: 13, lineHeight: "19px", color: t.text.secondary }}>
        <span style={{ fontWeight: 600, color: t.text.primary }}>RTCP</span> · feedback, such as NACK requests for lost packets and receiver reports.
      </div>
      <div style={{ borderTop: "1px solid " + t.border.default, padding: "10px 0 0", fontFamily: t.font.family, fontSize: 13, lineHeight: "19px", color: t.text.secondary }}>
        <span style={{ fontWeight: 600, color: t.text.primary }}>Why not TCP for media?</span> One lost packet holds up everything behind it (head-of-line blocking). A retransmitted packet that arrives late is useless for real-time audio or video.
      </div>
    </Frame>
  );
}

function layersSection() {
  return (
    <Section heading="UDP vs SRTP: layers, not alternatives" id="layers" collapsible defaultOpen={false}>
      <Text>SRTP (encrypted RTP media) runs on top of UDP. UDP and SRTP are different layers, not choices between two transports.</Text>
      <Section heading="Layered stacks"><LayerStacks /></Section>
      <Section heading="Anatomy of one media packet"><PacketAnatomy /></Section>
      <Section heading="What each layer handles"><LayerRoles /></Section>
    </Section>
  );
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
 <text x="8" y="112" fontSize="11" fill={t.text.secondary}>2–3 · WSS</text>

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

const VIDEO_DATA: VideoInfo[] = [{"id":"LVQnFzo3xn0","title":"Building an end-to-end WebRTC service","channel":"Kranky Geek","length":"30:23","why":"Covers the pieces involved in building a complete WebRTC service.","asset":"video-13-1.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"A team builds its own SFU. Does that replace a telephone carrier for PSTN calls?","options":["Yes, an SFU provides phone numbers","No, it still needs a carrier or SIP provider","Only if the SFU uses UDP"],"answer":1,"why":"An SFU routes media. A carrier connects the service to the public telephone network."},{"q":"In a standard SFU deployment, why does the SFU need healthcare safeguards?","options":["It can access media because it terminates encryption on each connection","It only forwards unencrypted IP addresses with no media","HIPAA applies only to DNS"],"answer":0,"why":"Standard SFUs use separate encrypted connections to each endpoint and can process the media."},{"q":"What should happen before removing an SFU node during deployment?","options":["Stop it immediately","Move every call by deleting its signaling","Drain it and wait for active calls to end"],"answer":2,"why":"Draining avoids interrupting live calls when removing a stateful media node."}];

export default function App() {
  return (
    <Page width="wide" title="13. Owning WebRTC at scale: build vs buy"
      summary="How real-time media differs from typical HTTPS request traffic, the challenges of running your own SFU, and which vendor pieces an SFU does and does not replace.">
      <Section><CourseNav id={13}/></Section>
      <TableOfContents items={[
        { label: "HTTPS vs WebRTC, side by side", id: "flows" },
{label:"Example: Azure Web PubSub chat compared with WebRTC",id:"azure-comparison"},
        { label: "UDP vs SRTP: layers, not alternatives", id: "layers" },
        { label: "Challenge areas", id: "challenges" },
        { label: "Vendor vs in-house", id: "vendors" },
        { label: "Sources", id: "sources" },
      ]} />
      <Callout lead="The core shift">HTTPS is short, stateless requests that any server can answer. WebRTC is long-lived, stateful media streams pinned to the server that holds the call.</Callout>

      <Section heading="HTTPS vs WebRTC, side by side" id="flows" collapsible defaultOpen>
        <Grid columns={2}>
          <Section heading="HTTPS requests"><HttpsFlow /></Section>
          <Section heading="WebRTC media"><WebrtcFlow /></Section>
        </Grid>
        <BulletList items={[
          "Signaling (who joins, offers, answers, ICE candidates) rides HTTPS or WebSocket; media is separate and usually UDP.",
          "ICE tries direct paths first, uses STUN to learn public addresses, and falls back to a TURN relay.",
          "The SFU forwards packets without mixing, so each participant uploads once.",
          "A Voice AI agent joins the SFU as just another participant: it receives the caller's audio and sends speech back.",
        ]} />
        <Section heading="Mesh vs SFU vs MCU">
          <Grid columns={3} plain>
            <Topo kind="mesh" />
            <Topo kind="sfu" />
            <Topo kind="mcu" />
          </Grid>
          <Text>Mesh makes every client upload to every other. An SFU forwards each stream selectively. An MCU decodes and mixes streams into one, which costs the most server CPU.</Text>
        </Section>
      </Section>

<Section heading="Example: Azure Web PubSub chat compared with WebRTC" id="azure-comparison" collapsible defaultOpen={false}>
<Root><PubSubFlow/></Root>
<PubSubCompare id={13}/>
</Section>

      {layersSection()}

      <Section heading="Challenge areas" id="challenges" collapsible defaultOpen={false}>
        <Text>Pick an area. Each shows one small diagram and a few points.</Text>
        <ChallengePanel />
      </Section>

      <Section heading="Vendor vs in-house" id="vendors" collapsible defaultOpen={false}>
        <Vendors />
        <Section heading="Hybrid path">
          <Hybrid />
          <Text>Own the SFU for app and browser media and for the AI agent, and keep a carrier SIP trunk for phone connectivity.</Text>
        </Section>
        <Section heading="What moves, what stays">
          <Table
            columns={["Capability", "Managed vendors (example)", "Hybrid"]}
            rows={[
              ["SFU media routing", "Daily", "In-house"],
              ["TURN relays", "Daily", "In-house"],
              ["Global edge", "Daily", "In-house"],
              ["Client SDKs", "Daily", "In-house"],
              ["Quality tuning", "Daily", "In-house"],
              ["Recording", "Daily", "In-house"],
              ["SIP trunks / PSTN", "Twilio / Vonage", "Vendor"],
              ["Numbers / porting", "Twilio / Vonage", "Vendor"],
              ["STIR/SHAKEN", "Twilio / Vonage", "Vendor"],
              ["E911", "Twilio / Vonage", "Vendor"],
              ["Carrier failover", "Twilio / Vonage", "Vendor"],
              ["Toll fraud defense", "Twilio / Vonage", "Vendor"],
            ]}
          />
          <Text>The FCC requires voice service providers to implement STIR/SHAKEN caller ID authentication, and interconnected VoIP providers to deliver 911 calls with a callback number and registered location. Keeping a carrier keeps those obligations with the carrier relationship.</Text>
        </Section>
      </Section>

      <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-13-1.jpg" alt="Thumbnail for Building an end-to-end WebRTC service" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
<Section heading="Key takeaways"><BulletList items={[
"WebRTC media is a long-lived stream, while signaling and services such as Azure Web PubSub carry messages over TCP-based connections.",
"Running an SFU means operating public UDP networking, TURN relays, stateful scaling and media quality controls.",
"A standard SFU can access media, so patient calls bring the server into HIPAA scope.",
"A hybrid design can own the media server while keeping a carrier for telephone connectivity."
]}/></Section>
<Section heading="Check your understanding"><Quiz id={13} questions={QUIZ_DATA}/></Section>
<Section heading="Sources" id="sources">
        <LinkCards links={[
{"title":"Microsoft Learn: Azure Web PubSub hubs, groups and connections","href":"https://learn.microsoft.com/en-us/azure/azure-web-pubsub/key-concepts","site":"learn.microsoft.com"},
{"title":"Microsoft Learn: Azure Web PubSub client protocols and negotiation","href":"https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-client-protocols","site":"learn.microsoft.com"},
          { title: "WebRTC for the Curious: connecting (ICE, STUN, TURN)", href: "https://webrtcforthecurious.com/docs/03-connecting/", site: "webrtcforthecurious.com" },
          { title: "WebRTC for the Curious: media communication", href: "https://webrtcforthecurious.com/docs/06-media-communication/", site: "webrtcforthecurious.com" },
          { title: "RFC 768: User Datagram Protocol (UDP)", href: "https://www.rfc-editor.org/rfc/rfc768.html", site: "rfc-editor.org" },
          { title: "RFC 3550: RTP and RTCP", href: "https://www.rfc-editor.org/rfc/rfc3550.html", site: "rfc-editor.org" },
          { title: "RFC 3711: Secure Real-time Transport Protocol (SRTP)", href: "https://www.rfc-editor.org/rfc/rfc3711.html", site: "rfc-editor.org" },
          { title: "RFC 5764: DTLS extension for SRTP key exchange", href: "https://www.rfc-editor.org/rfc/rfc5764.html", site: "rfc-editor.org" },
          { title: "RFC 8445: Interactive Connectivity Establishment (ICE)", href: "https://www.rfc-editor.org/rfc/rfc8445.html", site: "rfc-editor.org" },
          { title: "RFC 8656: TURN", href: "https://www.rfc-editor.org/rfc/rfc8656.html", site: "rfc-editor.org" },
          { title: "LiveKit: ports and firewall", href: "https://docs.livekit.io/transport/self-hosting/ports-firewall/", site: "docs.livekit.io" },
          { title: "LiveKit: Kubernetes and host networking", href: "https://docs.livekit.io/transport/self-hosting/kubernetes/", site: "docs.livekit.io" },
          { title: "LiveKit: distributed routing and draining", href: "https://docs.livekit.io/transport/self-hosting/distributed/", site: "docs.livekit.io" },
          { title: "LiveKit: end-to-end encryption", href: "https://docs.livekit.io/transport/encryption/", site: "docs.livekit.io" },
          { title: "FCC: STIR/SHAKEN caller ID authentication", href: "https://www.fcc.gov/call-authentication", site: "fcc.gov" },
          { title: "FCC: VoIP and 911 service", href: "https://www.fcc.gov/consumers/guides/voip-and-911-service", site: "fcc.gov" },
        ]} />
      </Section>
    <Section heading="Continue"><CourseNav id={13}/></Section>
</Page>
  );
}
