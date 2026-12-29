import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const exportDir = resolve(root, "docs/canvas-export");
const videos = JSON.parse(readFileSync(resolve(exportDir, "videos.json"), "utf8"));

const files = [
  ["01-packets-ip", "m01-packets-and-the-ip-layer.canvas.tsx", 1],
  ["02-tcp-udp", "m02-tcp-vs-udp.canvas.tsx", 2],
  ["03-dns-sockets", "m03-dns-ports-and-sockets.canvas.tsx", 3],
  ["04-nat-firewalls", "m04-nat-and-firewalls.canvas.tsx", 4],
  ["05-tls-dtls", "m05-tls-and-dtls.canvas.tsx", 5],
  ["06-http-signaling", "m06-http-websocket-and-signaling.canvas.tsx", 6],
  ["07-ice-stun-turn", "m07-ice-stun-and-turn.canvas.tsx", 7],
  ["08-rtp-srtp", "m08-rtp-rtcp-srtp-and-codecs.canvas.tsx", 8],
  ["09-jitter-congestion", "m09-jitter-loss-and-congestion-control.canvas.tsx", 9],
  ["10-sfu-simulcast", "m10-p2p-sfu-and-mcu-topologies.canvas.tsx", 10],
  ["11-pstn-sip", "m11-the-telephone-network.canvas.tsx", 11],
  ["12-production", "m12-running-webrtc-in-production.canvas.tsx", 12],
  ["13-capstone", "m13-owning-webrtc-at-scale.canvas.tsx", 13],
];

const playgrounds = {
  6: { href: "/play/chat/", label: "Open the WebSocket chat playground" },
  7: { href: "/play/ice/", label: "Gather live ICE candidates" },
  8: { href: "/play/loopback/", label: "Open the loopback call playground" },
  9: { href: "/play/loopback/", label: "Watch live loopback stats" },
  10: { href: "/play/datachannel/", label: "Open the data channel playground" },
};

function extractJson(src, marker) {
  const i = src.indexOf(marker);
  if (i < 0) return null;
  const start = src.indexOf("= [", i) + 2;
  let depth = 0;
  for (let j = start; j < src.length; j++) {
    if (src[j] === "[") depth++;
    if (src[j] === "]") {
      depth--;
      if (depth === 0) return JSON.parse(src.slice(start, j + 1));
    }
  }
  throw new Error("unclosed " + marker);
}

function pageMeta(src) {
  const title = src.match(/title="([^"]+)"/)?.[1] || src.match(/title: "([^"]+)"/)?.[1];
  const summary =
    src.match(/summary="([^"]+)"/)?.[1] || src.match(/summary: "([^"]+)"/)?.[1] || "";
  return { title: title.replace(/^\d+\.\s*/, ""), summary };
}

function takeaways(src) {
  const m = src.match(/heading="Key takeaways"[\s\S]*?BulletList items=\{(\[[\s\S]*?\])\}/);
  if (!m) throw new Error("no takeaways");
  return JSON.parse(m[1]);
}

function sources(src) {
  const i = src.indexOf('heading="Sources"');
  if (i < 0) throw new Error("no sources");
  const slice = src.slice(i);
  const start = slice.indexOf("[");
  let depth = 0;
  for (let j = start; j < slice.length; j++) {
    if (slice[j] === "[") depth++;
    if (slice[j] === "]") {
      depth--;
      if (depth === 0) {
        const raw = slice.slice(start, j + 1);
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch {
          const cleaned = raw.replace(/,(\s*[\]}])/g, "$1");
          parsed = JSON.parse(cleaned.replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":'));
        }
        return parsed.map((s) => ({ label: s.title, href: s.href }));
      }
    }
  }
  throw new Error("unclosed sources");
}

const diagrams = {
  1: `<svg viewBox="0 0 340 240" role="img" aria-label="Encapsulation layers"><rect x="20" y="6" width="300" height="42" rx="8" fill="none" stroke="currentColor"/><text x="170" y="32" text-anchor="middle" fill="currentColor">Application · audio, video, or a web request</text><rect x="20" y="68" width="300" height="42" rx="8" fill="none" stroke="currentColor"/><text x="170" y="94" text-anchor="middle" fill="currentColor">Transport · TCP or UDP · ports</text><rect x="20" y="130" width="300" height="42" rx="8" fill="none" stroke="currentColor"/><text x="170" y="156" text-anchor="middle" fill="currentColor">Internet · IP source and destination</text><rect x="20" y="192" width="300" height="42" rx="8" fill="none" stroke="currentColor"/><text x="170" y="218" text-anchor="middle" fill="currentColor">Link · Wi-Fi or Ethernet · one hop</text></svg>`,
  2: `<svg viewBox="0 0 340 290" role="img" aria-label="TCP handshake"><text x="64" y="27" text-anchor="middle" fill="currentColor">Client</text><text x="276" y="27" text-anchor="middle" fill="currentColor">Server</text><line x1="64" y1="40" x2="64" y2="232" stroke="currentColor" stroke-dasharray="4 4"/><line x1="276" y1="40" x2="276" y2="232" stroke="currentColor" stroke-dasharray="4 4"/><text x="170" y="55" text-anchor="middle" fill="currentColor">SYN →</text><text x="170" y="93" text-anchor="middle" fill="currentColor">← SYN-ACK</text><text x="170" y="131" text-anchor="middle" fill="currentColor">ACK →</text><text x="170" y="169" text-anchor="middle" fill="currentColor">Data →</text><text x="170" y="207" text-anchor="middle" fill="currentColor">← ACK</text><text x="170" y="254" text-anchor="middle" fill="currentColor">TCP: handshake, then ordered byte stream</text><text x="170" y="276" text-anchor="middle" fill="currentColor">UDP: send separate datagrams right away</text></svg>`,
  3: `<svg viewBox="0 0 340 180" role="img" aria-label="Ports deliver packets"><rect x="90" y="8" width="160" height="44" rx="8" fill="none" stroke="currentColor"/><text x="170" y="35" text-anchor="middle" fill="currentColor">Incoming packets</text><rect x="8" y="110" width="100" height="56" rx="8" fill="none" stroke="currentColor"/><text x="58" y="142" text-anchor="middle" fill="currentColor">DNS · 53</text><rect x="120" y="110" width="100" height="56" rx="8" fill="none" stroke="currentColor"/><text x="170" y="142" text-anchor="middle" fill="currentColor">HTTPS · 443</text><rect x="232" y="110" width="100" height="56" rx="8" fill="none" stroke="currentColor"/><text x="282" y="142" text-anchor="middle" fill="currentColor">Media · UDP</text></svg>`,
  4: `<svg viewBox="0 0 340 220" role="img" aria-label="NAT and firewall"><rect x="8" y="20" width="130" height="50" rx="8" fill="none" stroke="currentColor"/><text x="73" y="50" text-anchor="middle" fill="currentColor">Phone · private IP</text><rect x="8" y="140" width="130" height="50" rx="8" fill="none" stroke="currentColor"/><text x="73" y="170" text-anchor="middle" fill="currentColor">Laptop · private IP</text><rect x="190" y="80" width="140" height="58" rx="8" fill="none" stroke="currentColor"/><text x="260" y="114" text-anchor="middle" fill="currentColor">NAT + firewall</text></svg>`,
  5: `<svg viewBox="0 0 340 220" role="img" aria-label="TLS and DTLS stacks"><text x="82" y="18" text-anchor="middle" fill="currentColor">Web traffic</text><text x="258" y="18" text-anchor="middle" fill="currentColor">WebRTC</text><text x="82" y="60" text-anchor="middle" fill="currentColor">HTTP / WebSocket</text><text x="258" y="60" text-anchor="middle" fill="currentColor">SRTP / SCTP</text><text x="82" y="110" text-anchor="middle" fill="currentColor">TLS</text><text x="258" y="110" text-anchor="middle" fill="currentColor">DTLS</text><text x="82" y="160" text-anchor="middle" fill="currentColor">TCP</text><text x="258" y="160" text-anchor="middle" fill="currentColor">UDP</text><text x="82" y="200" text-anchor="middle" fill="currentColor">IP</text><text x="258" y="200" text-anchor="middle" fill="currentColor">IP</text></svg>`,
  6: `<svg viewBox="0 0 340 200" role="img" aria-label="Chat hub versus WebRTC media"><text x="170" y="24" text-anchor="middle" fill="currentColor">Chat: HTTPS token → WSS hub → group fan-out</text><text x="170" y="70" text-anchor="middle" fill="currentColor">Signaling may ride the same hub</text><text x="170" y="120" text-anchor="middle" fill="currentColor">Media: UDP + DTLS-SRTP, P2P or SFU</text><text x="170" y="170" text-anchor="middle" fill="currentColor">Azure Web PubSub is a general public example</text></svg>`,
  7: `<svg viewBox="0 0 340 180" role="img" aria-label="ICE paths"><text x="170" y="30" text-anchor="middle" fill="currentColor">Peer A · home NAT</text><text x="170" y="80" text-anchor="middle" fill="currentColor">STUN · direct path · TURN</text><text x="170" y="130" text-anchor="middle" fill="currentColor">Peer B · hospital or corporate firewall</text></svg>`,
  8: `<svg viewBox="0 0 340 200" role="img" aria-label="HTTPS versus WebRTC stacks"><text x="80" y="24" text-anchor="middle" fill="currentColor">HTTPS</text><text x="250" y="24" text-anchor="middle" fill="currentColor">WebRTC</text><text x="80" y="60" text-anchor="middle" fill="currentColor">HTTP / TLS / TCP / IP</text><text x="250" y="60" text-anchor="middle" fill="currentColor">SRTP / DTLS / UDP / IP</text><text x="170" y="120" text-anchor="middle" fill="currentColor">UDP 8B · RTP 12B · auth tag 10B</text><text x="170" y="160" text-anchor="middle" fill="currentColor">HMAC-SHA1-80 is the typical 10-byte tag</text></svg>`,
  9: `<svg viewBox="0 0 340 160" role="img" aria-label="Congestion control loop"><text x="80" y="40" text-anchor="middle" fill="currentColor">Sender</text><text x="260" y="40" text-anchor="middle" fill="currentColor">Receiver</text><text x="170" y="100" text-anchor="middle" fill="currentColor">Bandwidth estimator · RTCP</text></svg>`,
  10: `<svg viewBox="0 0 340 160" role="img" aria-label="Mesh SFU MCU"><text x="170" y="40" text-anchor="middle" fill="currentColor">Mesh: every pair</text><text x="170" y="80" text-anchor="middle" fill="currentColor">SFU: forward copies</text><text x="170" y="120" text-anchor="middle" fill="currentColor">MCU: mix on the server</text></svg>`,
  11: `<svg viewBox="0 0 340 160" role="img" aria-label="SIP then RTP"><text x="170" y="40" text-anchor="middle" fill="currentColor">SIP INVITE →</text><text x="170" y="80" text-anchor="middle" fill="currentColor">← SIP 200 OK</text><text x="170" y="120" text-anchor="middle" fill="currentColor">RTP audio, both ways</text></svg>`,
  12: `<svg viewBox="0 0 340 180" role="img" aria-label="Production media path"><text x="170" y="36" text-anchor="middle" fill="currentColor">Patient → app server token</text><text x="170" y="80" text-anchor="middle" fill="currentColor">Room directory → SFU node</text><text x="170" y="124" text-anchor="middle" fill="currentColor">Monitoring: quality + audit logs</text></svg>`,
  13: `<svg viewBox="0 0 340 160" role="img" aria-label="HTTPS versus WebRTC"><text x="170" y="40" text-anchor="middle" fill="currentColor">HTTPS: short stateless requests</text><text x="170" y="90" text-anchor="middle" fill="currentColor">WebRTC: long-lived stateful media</text><text x="170" y="130" text-anchor="middle" fill="currentColor">Build vs buy is an ownership question</text></svg>`,
};

const bodies = {
  1: [
    "Networks split application data into packets. Each packet is wrapped with headers that tell devices where it should go.",
    "Routers forward packets hop by hop. The link-layer frame changes on every hop; the IP addresses identify the endpoints unless NAT translates them.",
  ],
  2: [
    "TCP opens a connection with a three-way handshake and then delivers an ordered, reliable byte stream.",
    "UDP sends independent datagrams. Live audio and video usually prefer timely delivery, so WebRTC media normally uses UDP.",
  ],
  3: [
    "DNS translates names such as chat.example.com into IP addresses. A recursive resolver may answer from cache or follow referrals from root to TLD to the authoritative server.",
    "A port identifies a program. A flow is commonly identified by the 5-tuple: protocol, source IP, source port, destination IP, and destination port.",
  ],
  4: [
    "NAT lets several private devices share one public IP. A mapping table translates returning packets back to the original device.",
    "A stateful firewall tracks outgoing traffic and can block unsolicited incoming traffic. Symmetric NATs make direct peer-to-peer connections harder.",
  ],
  5: [
    "A handshake authenticates the other side and establishes shared keys. HTTPS relies on certificates signed through a trusted certificate authority.",
    "WebRTC compares the DTLS certificate with a fingerprint previously received in SDP. Encryption does not hide IP addresses or ports.",
  ],
  6: [
    "HTTP sends requests and responses. A WebSocket keeps a connection open so either side can send messages at any time.",
    "A general public example is Azure Web PubSub: the client negotiates a token over HTTPS, opens a WebSocket to a hub, joins a group, and the service fans messages out over TCP+TLS.",
    "WebRTC signaling can ride that same kind of hub. Media travels separately, usually over UDP protected by DTLS-SRTP, peer-to-peer or through an SFU.",
  ],
  7: [
    "ICE gathers host, server-reflexive, and relayed candidates and tests pairs of them. Host is preferred, then srflx, then relay.",
    "STUN tells a device its public address. TURN forwards media when a direct path fails. Trickle ICE speeds setup; an ICE restart can recover after a network change.",
  ],
  8: [
    "SRTP runs on top of UDP. UDP and SRTP are different layers, not alternatives.",
    "A typical media packet is IP, then an 8-byte UDP header, then a 12-byte RTP header, then the payload, then a 10-byte SRTP authentication tag with HMAC-SHA1-80.",
  ],
  9: [
    "Jitter is variation in packet arrival time. A jitter buffer waits briefly so playback stays smooth.",
    "FEC adds redundant data ahead of time. NACK asks for retransmission. Congestion control lowers bitrate when delay or loss rises.",
  ],
  10: [
    "In a mesh, every participant uploads to every other participant. An SFU forwards packets. An MCU mixes them.",
    "Simulcast uploads several quality layers so the SFU can forward a suitable layer to each receiver. SVC puts several levels in one scalable stream.",
  ],
  11: [
    "The PSTN is the traditional telephone network. SIP starts, modifies, and ends IP calls. RTP usually carries the audio.",
    "Twilio and Vonage are public examples of carriers that provide numbers, SIP trunks, and PSTN connectivity. STIR/SHAKEN and E911 are regulatory duties.",
  ],
  12: [
    "A room is live state on a media server. Drain nodes gradually instead of stopping them during calls.",
    "Monitor per-call RTT, jitter, loss, and freezes. A standard SFU can access media, so patient calls bring HIPAA safeguards into scope. This is general public guidance, not legal advice.",
  ],
  13: [
    "HTTPS is short, stateless requests that any server can answer. WebRTC is long-lived, stateful media streams pinned to the server that holds the call.",
    "Running an SFU means operating public UDP networking, TURN relays, stateful scaling, and media quality controls.",
    "A hybrid design can own the media server while keeping a carrier for telephone connectivity, including STIR/SHAKEN and E911.",
  ],
};

const callouts = {
  7: "Why TURN costs money: a TURN server relays every media byte, so it costs bandwidth and cloud egress plus always-on servers. STUN only sends a tiny request and returns the observed public address. This course's live playgrounds use public STUN only, so they may fail behind symmetric NATs or on locked-down networks.",
  13: "The core shift: HTTPS is short, stateless requests. WebRTC is long-lived, stateful media streams pinned to the server that holds the call.",
};

for (const [id, file, n] of files) {
  const src = readFileSync(resolve(exportDir, file), "utf8");
  const meta = pageMeta(src);
  const quiz = extractJson(src, "QUIZ_DATA").map((q) => ({
    q: q.q,
    choices: q.options,
    answer: q.answer,
    explain: q.why,
  }));
  const vids = (videos[String(n)] || []).map((v) => ({
    id: v.id,
    title: v.title,
    caption: `${v.why} · ${v.channel} · ${v.length}`,
  }));
  const content = {
    id,
    title: n === 13 ? "Owning WebRTC at scale: build vs buy" : meta.title,
    lede: meta.summary,
    diagramSvg: diagrams[n],
    body: bodies[n],
    takeaways: takeaways(src),
    quiz,
    sources: sources(src),
    videos: vids,
    playground: playgrounds[n],
    callout: callouts[n],
  };
  const out = `import type { ModuleContent } from "../types";\n\nexport const moduleContent: ModuleContent = ${JSON.stringify(content, null, 2)};\n`;
  writeFileSync(resolve(root, `src/content/modules/${id}.ts`), out);
  console.log("wrote", id, quiz.length, "quiz", vids.length, "videos");
}
