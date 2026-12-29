import "../styles.css";
import { mountChrome } from "../lib/layout";
import { joinRoom, type RoomHandle } from "../lib/room";
import { ICE_SERVERS, randomRoom } from "../lib/signal";

const main = mountChrome({
  title: "Data channel playground",
  prev: { href: "/m/10-sfu-simulcast/", label: "Prev: SFU module" },
  next: { href: "/play/chat/", label: "Next: group chat" },
});

main.innerHTML = `
  <h1>Data channel chat</h1>
  <p class="lede">Two tabs or devices share a 6-character room. Signaling rides the Worker. Chat text then moves on an RTCDataChannel, peer to peer, using public STUN only.</p>
  <label class="field">Room code <input id="room" type="text" maxlength="6" /></label>
  <div class="btn-row">
    <button class="btn" id="new" type="button">New code</button>
    <button class="btn primary" id="join" type="button">Join</button>
  </div>
  <p id="status" class="muted">Not connected.</p>
  <div class="log" id="log"></div>
  <label class="field">Message <input id="msg" type="text" /></label>
  <button class="btn primary" id="send" type="button">Send</button>
`;

const roomInput = document.getElementById("room") as HTMLInputElement;
roomInput.value = new URLSearchParams(location.search).get("room") || randomRoom();
const logEl = document.getElementById("log")!;
const statusEl = document.getElementById("status")!;
let room: RoomHandle | null = null;
let pc: RTCPeerConnection | null = null;
let dc: RTCDataChannel | null = null;
let polite = false;

function log(line: string): void {
  logEl.textContent += `${line}\n`;
}

function setStatus(text: string, busy = false): void {
  statusEl.textContent = text;
  statusEl.className = busy ? "status-busy" : "muted";
}

function makePc(): RTCPeerConnection {
  pc?.close();
  pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc.onicecandidate = (e) => {
    if (e.candidate) room?.send({ type: "signal", payload: { candidate: e.candidate } });
  };
  pc.ondatachannel = (e) => bindDc(e.channel);
  return pc;
}

function bindDc(channel: RTCDataChannel): void {
  dc = channel;
  dc.onopen = () => setStatus("Data channel open");
  dc.onmessage = (e) => log(`peer: ${e.data}`);
}

async function startAsOfferer(): Promise<void> {
  const peer = makePc();
  bindDc(peer.createDataChannel("chat"));
  const offer = await peer.createOffer();
  await peer.setLocalDescription(offer);
  room?.send({ type: "signal", payload: { sdp: peer.localDescription } });
}

document.getElementById("new")!.addEventListener("click", () => {
  roomInput.value = randomRoom();
});

document.getElementById("join")!.addEventListener("click", async () => {
  const code = roomInput.value.trim().toUpperCase();
  try {
    room?.close();
    room = await joinRoom(
      code,
      async (msg) => {
        if (msg.type === "welcome") {
          polite = Number(msg.peers) > 1;
          log(`joined as ${polite ? "answerer" : "offerer"}`);
          if (!polite) return;
        }
        if (msg.type === "peer-joined" && !polite) await startAsOfferer();
        if (msg.type === "signal") {
          const payload = msg.payload as { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit };
          if (!pc) makePc();
          if (payload.sdp) {
            await pc!.setRemoteDescription(payload.sdp);
            if (payload.sdp.type === "offer") {
              const answer = await pc!.createAnswer();
              await pc!.setLocalDescription(answer);
              room?.send({ type: "signal", payload: { sdp: pc!.localDescription } });
            }
          }
          if (payload.candidate) await pc!.addIceCandidate(payload.candidate);
        }
        if (msg.type === "error") setStatus(String(msg.error || "Error"), true);
      },
      setStatus,
    );
    room.send({ type: "hello" });
    history.replaceState(null, "", `?room=${code}`);
  } catch (err) {
    setStatus(err instanceof Error ? err.message : "Join failed", true);
  }
});

document.getElementById("send")!.addEventListener("click", () => {
  const input = document.getElementById("msg") as HTMLInputElement;
  const text = input.value.trim();
  if (!text || !dc || dc.readyState !== "open") return;
  dc.send(text);
  log(`you: ${text}`);
  input.value = "";
});
