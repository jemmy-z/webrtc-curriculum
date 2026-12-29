import "../styles.css";
import { mountChrome } from "../lib/layout";
import { ICE_SERVERS } from "../lib/signal";
import { sparkline } from "../lib/stats";

const main = mountChrome({
  title: "Loopback playground",
  prev: { href: "/m/08-rtp-srtp/", label: "Prev: RTP module" },
  next: { href: "/play/datachannel/", label: "Next: data channel" },
});

main.innerHTML = `
  <h1>Loopback call</h1>
  <p class="lede">Two RTCPeerConnections on this page. The mic and camera are used if you allow them; otherwise a canvas video and oscillator audio run with no permission prompt.</p>
  <div class="btn-row">
    <button class="btn primary" id="start" type="button">Start loopback</button>
    <button class="btn" id="impair" type="button">Impair: cap bitrate</button>
    <button class="btn" id="stop" type="button">Stop</button>
  </div>
  <p id="status" class="muted">Idle.</p>
  <div class="split two">
    <video class="video-tile" id="local" playsinline muted autoplay></video>
    <video class="video-tile" id="remote" playsinline autoplay></video>
  </div>
  <div class="card">
    <p>Bitrate <span id="br">0</span> kbps</p>
    <canvas class="spark" id="brc"></canvas>
    <p>Packets lost <span id="lost">0</span></p>
    <canvas class="spark" id="lostc"></canvas>
    <p>Jitter <span id="jit">0</span> ms</p>
    <canvas class="spark" id="jitc"></canvas>
    <p>RTT <span id="rtt">0</span> ms</p>
    <canvas class="spark" id="rttc"></canvas>
  </div>
`;

let pc1: RTCPeerConnection | null = null;
let pc2: RTCPeerConnection | null = null;
let timer: number | null = null;
let stream: MediaStream | null = null;
let audioCtx: AudioContext | null = null;
let impaired = false;
const series = { br: [] as number[], lost: [] as number[], jit: [] as number[], rtt: [] as number[] };
let lastBytes = 0;
let lastTs = 0;

async function makeStream(): Promise<MediaStream> {
  try {
    const media = navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    const timeout = new Promise<never>((_, reject) => {
      window.setTimeout(() => reject(new Error("permission timeout")), 2500);
    });
    return await Promise.race([media, timeout]);
  } catch {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d")!;
    let t = 0;
    const draw = () => {
      t += 1;
      ctx.fillStyle = "#0b6e4f";
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = "#f4f1ea";
      ctx.font = "32px sans-serif";
      ctx.fillText(`synthetic ${t}`, 40, 180);
      if (stream) requestAnimationFrame(draw);
    };
    const videoStream = canvas.captureStream(15);
    audioCtx = new AudioContext();
    const osc = audioCtx.createOscillator();
    const dest = audioCtx.createMediaStreamDestination();
    osc.frequency.value = 440;
    osc.connect(dest);
    osc.start();
    const mixed = new MediaStream([...videoStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    stream = mixed;
    draw();
    return mixed;
  }
}

async function start(): Promise<void> {
  stop();
  const status = document.getElementById("status")!;
  status.textContent = "Starting…";
  stream = await makeStream();
  (document.getElementById("local") as HTMLVideoElement).srcObject = stream;
  pc1 = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc2 = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc1.onicecandidate = (e) => e.candidate && pc2?.addIceCandidate(e.candidate);
  pc2.onicecandidate = (e) => e.candidate && pc1?.addIceCandidate(e.candidate);
  pc2.ontrack = (e) => {
    (document.getElementById("remote") as HTMLVideoElement).srcObject = e.streams[0];
  };
  for (const track of stream.getTracks()) pc1.addTrack(track, stream);
  const offer = await pc1.createOffer();
  await pc1.setLocalDescription(offer);
  await pc2.setRemoteDescription(offer);
  const answer = await pc2.createAnswer();
  await pc2.setLocalDescription(answer);
  await pc1.setRemoteDescription(answer);
  status.textContent = "Connected. Stats update every second.";
  timer = window.setInterval(() => void poll(), 1000);
}

async function poll(): Promise<void> {
  if (!pc2) return;
  const stats = await pc2.getStats();
  let bytes = 0;
  let lost = 0;
  let jitter = 0;
  let rtt = 0;
  stats.forEach((r) => {
    if (r.type === "inbound-rtp" && !r.isRemote) {
      bytes += r.bytesReceived || 0;
      lost += r.packetsLost || 0;
      jitter = Math.max(jitter, (r.jitter || 0) * 1000);
    }
    if (r.type === "candidate-pair" && r.state === "succeeded" && r.currentRoundTripTime) {
      rtt = r.currentRoundTripTime * 1000;
    }
  });
  const now = performance.now();
  let kbps = 0;
  if (lastTs) kbps = Math.max(0, ((bytes - lastBytes) * 8) / (now - lastTs));
  lastBytes = bytes;
  lastTs = now;
  const push = (arr: number[], v: number) => {
    arr.push(v);
    if (arr.length > 40) arr.shift();
  };
  push(series.br, kbps);
  push(series.lost, lost);
  push(series.jit, jitter);
  push(series.rtt, rtt);
  (document.getElementById("br") as HTMLElement).textContent = kbps.toFixed(0);
  (document.getElementById("lost") as HTMLElement).textContent = String(lost);
  (document.getElementById("jit") as HTMLElement).textContent = jitter.toFixed(1);
  (document.getElementById("rtt") as HTMLElement).textContent = rtt.toFixed(0);
  const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#0b6e4f";
  sparkline(document.getElementById("brc") as HTMLCanvasElement, series.br, color);
  sparkline(document.getElementById("lostc") as HTMLCanvasElement, series.lost, color);
  sparkline(document.getElementById("jitc") as HTMLCanvasElement, series.jit, color);
  sparkline(document.getElementById("rttc") as HTMLCanvasElement, series.rtt, color);
  (window as unknown as { __loopbackKbps?: number }).__loopbackKbps = kbps;
}

async function impair(): Promise<void> {
  if (!pc1) return;
  impaired = !impaired;
  for (const sender of pc1.getSenders()) {
    const params = sender.getParameters();
    if (!params.encodings?.length) params.encodings = [{}];
    params.encodings[0].maxBitrate = impaired ? 80_000 : undefined;
    await sender.setParameters(params);
  }
  (document.getElementById("impair") as HTMLButtonElement).textContent = impaired
    ? "Impair: capped at 80 kbps"
    : "Impair: cap bitrate";
}

function stop(): void {
  if (timer) window.clearInterval(timer);
  timer = null;
  pc1?.close();
  pc2?.close();
  pc1 = pc2 = null;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  void audioCtx?.close();
  audioCtx = null;
  lastBytes = 0;
  lastTs = 0;
}

document.getElementById("start")!.addEventListener("click", () => void start());
document.getElementById("impair")!.addEventListener("click", () => void impair());
document.getElementById("stop")!.addEventListener("click", stop);
