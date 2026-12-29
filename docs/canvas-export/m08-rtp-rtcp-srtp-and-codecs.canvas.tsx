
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


function M8Sim(){
 const t=useGrokTheme();
 const [tamper,setTamper]=useState<"none"|"header"|"payload"|"replay">("none");
 const [codec,setCodec]=useState("Opus");
 const codecs:[string,string,string][]=[
 ["Opus","Audio","Flexible audio codec designed for speech and music over the internet."],
 ["G.711","Audio","Low-delay telephony audio codec commonly used by the telephone network."],
 ["VP8","Video","Video codec widely supported by WebRTC browsers."],
 ["H.264","Video","Widely deployed video codec with broad hardware support, including mobile devices."],
 ["VP9","Video","Video codec that can compress more efficiently and supports scalable coding."],
 ["AV1","Video","Newer video codec offering efficient compression, with growing device support."],
 ];
 const current=codecs.find(c=>c[0]===codec)!;
 const outcomes:Record<typeof tamper,string>={
 none:"Accepted. The receiver verifies the authentication tag, checks that the packet is not a replay, and decrypts the payload.",
 header:"Rejected. Changing the readable RTP header invalidates the authentication tag.",
 payload:"Rejected. Changing the encrypted payload invalidates the authentication tag.",
 replay:"Rejected. The receiver remembers recently accepted packet numbers and discards a replayed packet."
 };
 return <Root id={8}>
 <Note strong>Check a received SRTP packet</Note>
 <Choice<typeof tamper> label="Packet condition" value={tamper} options={[
 {value:"none",label:"Unchanged"},{value:"header",label:"Alter RTP header"},{value:"payload",label:"Alter payload"},{value:"replay",label:"Replay packet"}
 ]} onChange={setTamper}/>
 <Diagram height={210} label="Receiver verification of an SRTP packet"
 nodes={[
 {id:"p",x:8,y:8,w:150,title:"Received packet",sub:tamper==="none"?"unchanged":tamper},
 {id:"v",x:182,y:8,w:150,title:"Verify tag",sub:"integrity + replay"},
 {id:"o",x:90,y:142,w:160,h:56,title:tamper==="none"?"Decrypt + decode":"Discard packet",sub:tamper==="none"?codec:"do not play"},
 ]} edges={[{a:"p",b:"v"},{a:"v",b:"o"}]} active={["o"]} edgesOn={[0,1]}/>
 <div aria-live="polite"><Note>{outcomes[tamper]}</Note></div>
 <Note strong>Choose a codec</Note>
 <Choice<string> label="Codec" value={codec} options={codecs.map(c=>({value:c[0],label:c[0]}))} onChange={setCodec}/>
 <div style={{borderTop:"1px solid "+t.border.default,paddingTop:8}}>
 <Note strong>{current[0]+" · "+current[1]}</Note><Note>{current[2]} The RTP payload type tells the receiver which negotiated codec to use.</Note>
 </div>
 </Root>;
}

const VIDEO_DATA: VideoInfo[] = [{"id":"bd7_uM0yhVQ","title":"RTP vs RTCP vs SRTP: What's the Difference?","channel":"Tsahi Levent-Levi","length":"5:36","why":"A concise comparison of RTP, RTCP and SRTP.","asset":"video-8-1.jpg"}];
const QUIZ_DATA: QuizQ[] = [{"q":"Which part of a typical SRTP packet is encrypted?","options":["The RTP header and the payload","The media payload","The UDP header"],"answer":1,"why":"The RTP header normally remains readable so receivers and forwarders can process the stream, while the payload is encrypted."},{"q":"What does the RTP SSRC identify?","options":["A media stream source","The user's DNS server","The video codec family"],"answer":0,"why":"The synchronization source identifier distinguishes one RTP stream from others."},{"q":"A receiver sees that an RTP packet was altered. How does it detect this?","options":["By checking the IP address length","By asking DNS","By verifying the SRTP authentication tag"],"answer":2,"why":"The authentication tag covers the RTP header and the encrypted payload."}];

export default function App() {
 return <Page width="column" title="8. RTP, RTCP, SRTP and codecs" summary="Timing, feedback, encryption and compression for media.">
   <Section><CourseNav id={8} /></Section>
   <Section heading="UDP vs SRTP: layers, not alternatives"><Root><><Note>SRTP (encrypted RTP media) runs on top of UDP. UDP and SRTP are different layers, not choices between two transports.</Note><LayerStacks/></></Root></Section>
   <Section heading="Simulation: verify a media packet"><M8Sim /></Section>
   <Section heading="Anatomy of one media packet"><Root><PacketAnatomy/></Root></Section>
<Section heading="What each layer handles"><Root><LayerRoles/></Root></Section>
   <Section heading="Live playground: WebRTC loopback" id="live-playground"><Root><Note>Connect two RTCPeerConnections on the same page and watch live getStats graphs for bitrate, packet loss and jitter.</Note><CourseLink href="https://webrtc.jemmy.info">Try it live at webrtc.jemmy.info →</CourseLink></Root></Section>
   <Section heading="Watch"><Videos items={VIDEO_DATA} images={[<Image src="asset:video-8-1.jpg" alt="Thumbnail for RTP vs RTCP vs SRTP: What's the Difference?" width="100%" fit="cover" ratio="16 / 9" />]} /></Section>
   <Section heading="Key takeaways"><BulletList items={["A codec compresses audio or video; RTP packages the compressed data with sequence numbers, timestamps and a stream identifier.","SRTP encrypts the RTP payload and protects the header and payload against tampering and replay.","RTCP carries feedback about reception, loss and bandwidth.","Both ends must agree on a codec during SDP negotiation."]} /></Section>
   <Section heading="Check your understanding"><Quiz id={8} questions={QUIZ_DATA} /></Section>
   <Section heading="Sources"><LinkCards links={[{"title":"RFC 768: User Datagram Protocol","href":"https://www.rfc-editor.org/rfc/rfc768.html","site":"rfc-editor.org"},{"title":"RFC 3550: RTP and RTCP","href":"https://www.rfc-editor.org/rfc/rfc3550.html","site":"rfc-editor.org"},{"title":"RFC 3711: Secure Real-time Transport Protocol","href":"https://www.rfc-editor.org/rfc/rfc3711.html","site":"rfc-editor.org"},{"title":"RFC 5764: DTLS-SRTP","href":"https://www.rfc-editor.org/rfc/rfc5764.html","site":"rfc-editor.org"},{"title":"RFC 6716: Opus audio codec","href":"https://www.rfc-editor.org/rfc/rfc6716.html","site":"rfc-editor.org"}]} /></Section>
   <Section heading="Continue"><CourseNav id={8} /></Section>
 </Page>;
}
