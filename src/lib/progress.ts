export const MODULES = [
  { id: "01-packets-ip", n: 1, title: "Packets and the IP layer", path: "/m/01-packets-ip/" },
  { id: "02-tcp-udp", n: 2, title: "TCP vs UDP", path: "/m/02-tcp-udp/" },
  { id: "03-dns-sockets", n: 3, title: "DNS, ports, and sockets", path: "/m/03-dns-sockets/" },
  { id: "04-nat-firewalls", n: 4, title: "NAT and firewalls", path: "/m/04-nat-firewalls/" },
  { id: "05-tls-dtls", n: 5, title: "TLS and DTLS", path: "/m/05-tls-dtls/" },
  { id: "06-http-signaling", n: 6, title: "HTTP, WebSocket, and signaling", path: "/m/06-http-signaling/" },
  { id: "07-ice-stun-turn", n: 7, title: "ICE, STUN, and TURN", path: "/m/07-ice-stun-turn/" },
  { id: "08-rtp-srtp", n: 8, title: "RTP, RTCP, SRTP, and codecs", path: "/m/08-rtp-srtp/" },
  { id: "09-jitter-congestion", n: 9, title: "Jitter, loss, and congestion", path: "/m/09-jitter-congestion/" },
  { id: "10-sfu-simulcast", n: 10, title: "P2P vs SFU vs MCU", path: "/m/10-sfu-simulcast/" },
  { id: "11-pstn-sip", n: 11, title: "The telephone network", path: "/m/11-pstn-sip/" },
  { id: "12-production", n: 12, title: "Production WebRTC", path: "/m/12-production/" },
  { id: "13-capstone", n: 13, title: "Owning WebRTC at scale: build vs buy", path: "/m/13-capstone/" },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];
export type Status = "not-started" | "in-progress" | "done";

export interface ModuleProgress {
  status: Status;
  quizScore: number | null;
  quizTotal: number | null;
  updatedAt: number;
}

const KEY = "webrtc-curriculum-progress-v1";

type Store = Record<string, ModuleProgress>;

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Store;
  } catch {
    return {};
  }
}

function write(store: Store): void {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function getProgress(id: string): ModuleProgress {
  return (
    read()[id] ?? {
      status: "not-started",
      quizScore: null,
      quizTotal: null,
      updatedAt: 0,
    }
  );
}

export function markStarted(id: string): void {
  const store = read();
  const cur = store[id];
  if (cur?.status === "done") return;
  store[id] = {
    status: "in-progress",
    quizScore: cur?.quizScore ?? null,
    quizTotal: cur?.quizTotal ?? null,
    updatedAt: Date.now(),
  };
  write(store);
}

export function markQuiz(id: string, score: number, total: number): void {
  const store = read();
  store[id] = {
    status: "done",
    quizScore: score,
    quizTotal: total,
    updatedAt: Date.now(),
  };
  write(store);
}

export function overall(): { done: number; started: number; total: number; pct: number } {
  const total = MODULES.length;
  let done = 0;
  let started = 0;
  for (const m of MODULES) {
    const p = getProgress(m.id);
    if (p.status === "done") done += 1;
    if (p.status !== "not-started") started += 1;
  }
  return { done, started, total, pct: Math.round((done / total) * 100) };
}

export function continueTarget(): { href: string; label: string } {
  const inProg = MODULES.find((m) => getProgress(m.id).status === "in-progress");
  if (inProg) return { href: inProg.path, label: `Continue: ${inProg.n}. ${inProg.title}` };
  const next = MODULES.find((m) => getProgress(m.id).status === "not-started");
  if (next) return { href: next.path, label: `Continue: ${next.n}. ${next.title}` };
  return { href: "/m/13-capstone/", label: "Review the capstone" };
}

export function neighbors(id: string): { prev: { href: string; label: string }; next: { href: string; label: string } } {
  const i = MODULES.findIndex((m) => m.id === id);
  const prev = i <= 0 ? { href: "/", label: "Home" } : { href: MODULES[i - 1].path, label: `Prev: ${MODULES[i - 1].title}` };
  const next =
    i < 0 || i >= MODULES.length - 1
      ? { href: "/", label: "Home" }
      : { href: MODULES[i + 1].path, label: `Next: ${MODULES[i + 1].title}` };
  return { prev, next };
}

export function statusLabel(p: ModuleProgress): string {
  if (p.status === "done") {
    const score = p.quizScore != null && p.quizTotal != null ? ` · quiz ${p.quizScore}/${p.quizTotal}` : "";
    return `Done${score}`;
  }
  if (p.status === "in-progress") return "In progress";
  return "Not started";
}
