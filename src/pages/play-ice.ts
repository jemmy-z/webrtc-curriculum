import "../styles.css";
import { mountChrome } from "../lib/layout";
import { ICE_SERVERS } from "../lib/signal";
import { maskIp, parseCandidate } from "../lib/stats";

const main = mountChrome({
  title: "ICE playground",
  prev: { href: "/m/07-ice-stun-turn/", label: "Prev: ICE module" },
  next: { href: "/play/loopback/", label: "Next: loopback" },
});

main.innerHTML = `
  <h1>Live ICE candidates</h1>
  <p class="lede">This page asks your browser to gather ICE candidates against public STUN. No TURN is configured, so you should see host and usually srflx, and no relay.</p>
  <div class="btn-row">
    <button class="btn primary" id="gather" type="button">Gather candidates</button>
    <button class="btn" id="reveal" type="button">Reveal IPs</button>
  </div>
  <p id="status" class="muted">Idle.</p>
  <div id="list" class="card"></div>
`;

let reveal = false;
const rows: { type: string; ip: string; proto: string; raw: string }[] = [];

function draw(): void {
  const list = document.getElementById("list")!;
  list.replaceChildren();
  if (!rows.length) {
    list.textContent = "No candidates yet.";
    return;
  }
  for (const r of rows) {
    const div = document.createElement("div");
    div.className = "cand-row";
    div.innerHTML = `<span class="badge">${r.type}</span><span class="pill">${r.proto}</span><span class="pill">${maskIp(r.ip, reveal)}</span>`;
    list.append(div);
  }
}

document.getElementById("reveal")!.addEventListener("click", () => {
  reveal = !reveal;
  (document.getElementById("reveal") as HTMLButtonElement).textContent = reveal ? "Mask IPs" : "Reveal IPs";
  draw();
});

document.getElementById("gather")!.addEventListener("click", async () => {
  rows.length = 0;
  draw();
  const status = document.getElementById("status")!;
  status.textContent = "Gathering…";
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc.createDataChannel("probe");
  pc.onicecandidate = (ev) => {
    if (!ev.candidate?.candidate) {
      status.textContent = `Done. ${rows.length} candidates. Relay count: ${rows.filter((r) => r.type === "relay").length}.`;
      pc.close();
      return;
    }
    const parsed = parseCandidate(ev.candidate.candidate);
    rows.push({ ...parsed, raw: ev.candidate.candidate });
    draw();
  };
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
});

draw();
