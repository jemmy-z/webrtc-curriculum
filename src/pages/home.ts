import "../styles.css";
import { mountChrome } from "../lib/layout";
import { MODULES, continueTarget, getProgress, overall, statusLabel } from "../lib/progress";

const main = mountChrome({
  title: "Learning WebRTC: From Networks to Live Calls",
  next: { href: "/m/01-packets-ip/", label: "Start module 1" },
});

const stats = overall();
const cont = continueTarget();

const hero = document.createElement("section");
hero.innerHTML = `
  <h1>Learning WebRTC: From Networks to Live Calls</h1>
  <p class="lede">A 13-module visual course on networking and WebRTC, starting with packets and ending with the decision to build or buy a real-time media stack.</p>
`;

const progressCard = document.createElement("section");
progressCard.className = "card";
progressCard.innerHTML = `
  <h2>Your progress</h2>
  <p data-overall>${stats.done} of ${stats.total} modules done · ${stats.pct}%</p>
  <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${stats.total}" aria-valuenow="${stats.done}"><span style="width:${stats.pct}%"></span></div>
  <p><a class="btn primary" data-continue href="${cont.href}">${cont.label}</a></p>
  <p class="muted">Progress and quiz scores are saved in this browser.</p>
`;
const reset = document.createElement("button");
reset.className = "btn";
reset.type = "button";
reset.textContent = "Reset progress";
let confirmReset = false;
reset.addEventListener("click", () => {
  if (!confirmReset) {
    confirmReset = true;
    reset.textContent = "Confirm reset progress";
    return;
  }
  localStorage.removeItem("webrtc-curriculum-progress-v1");
  location.reload();
});
progressCard.append(reset);

const path = document.createElement("section");
path.className = "card";
path.innerHTML = `
  <h2>Learning path</h2>
  <ol>
    <li>1–5 · Networking foundations: IP, TCP, UDP, DNS, NAT, encryption</li>
    <li>6–9 · Connecting and sending media: signaling, ICE, RTP, quality</li>
    <li>10–12 · Building a communication service: SFUs, telephone networks, production</li>
    <li>13 · Capstone: build vs buy</li>
  </ol>
`;

const plays = document.createElement("section");
plays.className = "card";
plays.innerHTML = `
  <h2>Live playgrounds</h2>
  <div class="btn-row">
    <a class="btn" href="/play/ice/">ICE candidates</a>
    <a class="btn" href="/play/loopback/">Loopback call</a>
    <a class="btn" href="/play/datachannel/">Data channel</a>
    <a class="btn" href="/play/chat/">Group chat</a>
  </div>
`;

const grid = document.createElement("section");
grid.className = "grid modules";
for (const m of MODULES) {
  const p = getProgress(m.id);
  const a = document.createElement("a");
  a.className = "card module-card";
  a.href = m.path;
  a.innerHTML = `<span class="badge">${statusLabel(p)}</span><h2>${m.n}. ${m.title}</h2>`;
  grid.append(a);
}

main.append(hero, progressCard, path, plays, grid);
