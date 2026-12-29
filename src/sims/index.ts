type Mount = (root: HTMLElement) => void;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function btn(label: string, onClick: () => void, primary = false): HTMLButtonElement {
  const b = el("button", { class: primary ? "btn primary" : "btn", type: "button" }, label);
  b.addEventListener("click", onClick);
  return b;
}

function note(text: string, strong = false): HTMLParagraphElement {
  return el("p", { class: strong ? "" : "muted" }, text);
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function stepper(count: number, get: () => number, set: (n: number) => void, auto = false): HTMLElement {
  const wrap = el("div", { class: "btn-row" });
  let timer: number | null = null;
  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };
  const redraw = () => {
    wrap.replaceChildren();
    wrap.append(
      btn("Previous", () => {
        stop();
        set(Math.max(0, get() - 1));
      }),
      btn("Next", () => {
        stop();
        set(Math.min(count - 1, get() + 1));
      }, true),
    );
    for (let i = 0; i < count; i++) {
      wrap.append(
        btn(String(i + 1), () => {
          stop();
          set(i);
        }, get() === i),
      );
    }
    if (auto && !reducedMotion()) {
      wrap.append(
        btn("Auto-play", () => {
          stop();
          timer = window.setInterval(() => {
            const n = get();
            if (n >= count - 1) stop();
            else set(n + 1);
          }, 4500);
        }),
      );
    }
  };
  (wrap as HTMLElement & { redraw?: () => void }).redraw = redraw;
  redraw();
  return wrap;
}

const m01: Mount = (root) => {
  const steps = [
    { title: "Application creates audio", node: "Phone", layers: ["Audio data"], ttl: "—", caption: "The phone's app has a piece of audio to send to a server." },
    { title: "Wrap it for transport", node: "Phone", layers: ["UDP header: ports", "Audio data"], ttl: "—", caption: "UDP adds source and destination ports so the receiving computer knows which program gets the data." },
    { title: "Add IP and link headers", node: "Phone", layers: ["Link frame: phone → home router", "IP: phone → server", "UDP header: ports", "Audio data"], ttl: "64", caption: "IP names the final source and destination. The link-layer frame only carries the packet to the next device." },
    { title: "Home router", node: "Home router", layers: ["Link frame: home router → ISP router", "IP: phone → server", "UDP header: ports", "Audio data"], ttl: "63", caption: "The router removes the incoming frame, reads the destination IP, and builds a new frame for the next hop." },
    { title: "ISP router", node: "ISP router", layers: ["Link frame: ISP router → data center", "IP: phone → server", "UDP header: ports", "Audio data"], ttl: "62", caption: "Each router repeats the same decision. IP addresses stay the same on this simplified path, while link addresses change on every hop." },
    { title: "Data center router", node: "Data center", layers: ["Link frame: data center → server", "IP: phone → server", "UDP header: ports", "Audio data"], ttl: "61", caption: "The last router delivers the packet on the server's local network." },
    { title: "Server unwraps it", node: "Server", layers: ["UDP header: ports", "Audio data"], ttl: "60", caption: "The server decapsulates the packet: IP passes the data to UDP, and UDP passes the audio to the listening program." },
  ];
  const hops = ["Phone", "Home router", "ISP router", "Data center", "Server"];
  let step = 0;
  const path = el("div", { class: "hop-row" });
  const title = el("p");
  const caption = note("");
  const layers = el("div", { class: "sim-stage" });
  const ttl = note("");
  const nav = stepper(steps.length, () => step, (n) => {
    step = n;
    draw();
  });
  const draw = () => {
    const s = steps[step];
    path.replaceChildren();
    hops.forEach((h) => path.append(el("span", { class: "pill" + (h === s.node ? " ok" : "") }, h)));
    title.textContent = s.title;
    caption.textContent = s.caption;
    layers.replaceChildren();
    s.layers.forEach((l) => layers.append(el("div", { class: "pill" }, l)));
    ttl.textContent = `IPv4 time to live (TTL): ${s.ttl}. Illustrative starting value; every router reduces it by one.`;
    (nav as HTMLElement & { redraw?: () => void }).redraw?.();
  };
  root.append(path, title, caption, layers, ttl, nav);
  draw();
};

const m02: Mount = (root) => {
  let proto: "TCP" | "UDP" = "TCP";
  let loss = 20;
  let tick = 0;
  const lossInput = el("input", { type: "range", min: "0", max: "60", step: "5", value: "20" }) as HTMLInputElement;
  const lossLabel = el("p");
  const link = el("div", { class: "packet-row" });
  const delivered = el("div", { class: "packet-row" });
  const held = note("");
  const caption = note("");
  const tcpBtn = btn("TCP", () => {
    proto = "TCP";
    tick = 0;
    draw();
  }, true);
  const udpBtn = btn("UDP", () => {
    proto = "UDP";
    tick = 0;
    draw();
  });

  const frames = () => {
    const lost = Array.from({ length: 6 }, (_, i) => (i * 37 + 23) % 100 < loss);
    const out: { caption: string; network: string[]; delivered: string[]; waiting: string[] }[] = [];
    const states = Array(6).fill("waiting");
    const got: string[] = [];
    let next = 0;
    const buffer: number[] = [];
    const snap = (c: string) => out.push({ caption: c, network: states.slice(), delivered: got.slice(), waiting: buffer.map((x) => String(x + 1)) });
    const flush = () => {
      while (buffer.includes(next)) {
        got.push(String(next + 1));
        buffer.splice(buffer.indexOf(next), 1);
        next++;
      }
    };
    snap("Press Next to send six packets across the link.");
    for (let i = 0; i < 6; i++) {
      states[i] = lost[i] ? "lost" : "arrived";
      if (proto === "UDP") {
        got.push(lost[i] ? "gap" : String(i + 1));
        snap(lost[i] ? `Packet ${i + 1} was lost. UDP leaves a gap and does not resend it.` : `Packet ${i + 1} arrived and went straight to the application.`);
      } else if (lost[i]) {
        snap(`Packet ${i + 1} was lost. TCP holds back any later packets until it is retransmitted.`);
      } else {
        buffer.push(i);
        flush();
        snap(buffer.length ? `Packet ${i + 1} arrived, but it waits behind the missing packet: head-of-line blocking.` : `Packet ${i + 1} was delivered to the application in order.`);
      }
    }
    if (proto === "TCP") {
      for (let i = 0; i < 6; i++) {
        if (!lost[i]) continue;
        states[i] = "resent";
        buffer.push(i);
        flush();
        snap(`TCP retransmitted packet ${i + 1}. The receiver releases all consecutive packets that are now available.`);
      }
    }
    return out;
  };

  const draw = () => {
    tcpBtn.className = proto === "TCP" ? "btn primary" : "btn";
    udpBtn.className = proto === "UDP" ? "btn primary" : "btn";
    lossLabel.textContent = `Simulated loss rate: ${loss}%`;
    const all = frames();
    const f = all[Math.min(tick, all.length - 1)];
    link.replaceChildren();
    f.network.forEach((s, i) => link.append(el("span", { class: "pill" + (s === "lost" ? " lost" : s === "waiting" ? "" : " ok") }, `${i + 1} · ${s === "resent" ? "recovered" : s}`)));
    delivered.replaceChildren();
    f.delivered.forEach((d) => delivered.append(el("span", { class: "pill" + (d === "gap" ? " lost" : " ok") }, d)));
    held.textContent = proto === "TCP" && f.waiting.length ? `Held in TCP receive buffer: ${f.waiting.join(", ")}` : "";
    caption.textContent = f.caption;
  };
  lossInput.addEventListener("input", () => {
    loss = Number(lossInput.value);
    tick = 0;
    draw();
  });
  root.append(
    tcpBtn,
    udpBtn,
    lossLabel,
    lossInput,
    note("Packets on the link", true),
    link,
    note("Delivered to the application", true),
    delivered,
    held,
    caption,
    btn("Previous", () => {
      tick = Math.max(0, tick - 1);
      draw();
    }),
    btn("Next", () => {
      tick = Math.min(frames().length - 1, tick + 1);
      draw();
    }, true),
    btn("Reset", () => {
      tick = 0;
      draw();
    }),
    note("Illustrative simulation with a repeatable loss pattern. Real behavior depends on timing and implementation."),
  );
  draw();
};

const m03: Mount = (root) => {
  const steps = [
    { title: "Check the local cache", active: ["Your device"], caption: "The browser wants to reach chat.example.com. If neither the browser nor the operating system has a cached answer, it asks a recursive DNS resolver." },
    { title: "Ask the recursive resolver", active: ["Your device", "Resolver"], caption: "The device sends a DNS query to its recursive resolver, often run by the ISP or a public DNS provider." },
    { title: "Ask a root server", active: ["Resolver", "Root"], caption: "If the resolver has no cached answer, it asks a root server. The root refers it to the servers for the .com top-level domain." },
    { title: "Ask .com", active: ["Resolver", ".com"], caption: "The .com server refers the resolver to the authoritative servers for example.com." },
    { title: "Ask the authoritative server", active: ["Resolver", "Authoritative"], caption: "The authoritative server returns the address record for chat.example.com." },
    { title: "Return and cache", active: ["Resolver", "Your device"], caption: "The resolver returns the IP address. The resolver and device cache it for the record's TTL, so later lookups can be faster." },
  ];
  const nodes = ["Your device", "Resolver", "Root", ".com", "Authoritative"];
  let step = 0;
  let tab = 2;
  const path = el("div", { class: "hop-row" });
  const title = el("p");
  const caption = note("");
  const table = el("div", { class: "table-wrap" });
  const nav = stepper(steps.length, () => step, (n) => {
    step = n;
    draw();
  });
  const draw = () => {
    const s = steps[step];
    path.replaceChildren();
    nodes.forEach((n) => path.append(el("span", { class: "pill" + (s.active.includes(n) ? " ok" : "") }, n)));
    title.textContent = s.title;
    caption.textContent = s.caption;
    const ports = [51000, 51001, 51002, 51003].slice(0, tab);
    table.innerHTML = `<table><thead><tr><th>Protocol</th><th>Device socket</th><th>Server socket</th></tr></thead><tbody>${ports
      .map((p) => `<tr><td>TCP</td><td>192.0.2.10:${p}</td><td>198.51.100.20:443</td></tr>`)
      .join("")}</tbody></table>`;
    (nav as HTMLElement & { redraw?: () => void }).redraw?.();
  };
  root.append(
    path,
    title,
    caption,
    nav,
    note("Socket table", true),
    table,
    btn("Open another connection", () => {
      tab = Math.min(4, tab + 1);
      draw();
    }),
    btn("Close one", () => {
      tab = Math.max(1, tab - 1);
      draw();
    }),
    note("Illustrative addresses. Each connection can reach the same server IP and port because the device uses a different local port."),
  );
  draw();
};

const m04: Mount = (root) => {
  type Row = { inside: string; outside: string; destination: string };
  let mode: "cone" | "symmetric" = "cone";
  let rows: Row[] = [];
  let message = "Send an outbound packet to create a NAT mapping.";
  const internals = ["192.168.1.10:5000", "192.168.1.20:5000"];
  const dests = ["STUN server", "Peer B"];
  const table = el("div", { class: "table-wrap" });
  const msg = note(message);
  const modeBtn = btn("NAT: full-cone", () => {
    mode = mode === "cone" ? "symmetric" : "cone";
    rows = [];
    message = "NAT type changed. Send an outbound packet.";
    draw();
  }, true);
  const sendOut = (dev: number, d: number) => {
    const inside = internals[dev];
    const destination = dests[d];
    let row = rows.find((r) => r.inside === inside && (mode === "cone" || r.destination === destination));
    if (!row) {
      row = {
        inside,
        outside: `203.0.113.5:${40000 + rows.length}`,
        destination: mode === "cone" ? "any destination" : destination,
      };
      rows = [...rows, row];
    }
    message = `Outbound: ${inside} → ${destination} leaves as ${row.outside}.`;
    draw();
  };
  const inbound = (d: number) => {
    const sender = dests[d];
    const learned = rows.find((r) => r.inside === internals[0] && (mode === "cone" || r.destination === "STUN server"));
    if (!learned) {
      message = `Blocked: ${sender} sent an unsolicited packet before any mapping existed.`;
      draw();
      return;
    }
    const row = rows.find((r) => r.inside === internals[0] && (mode === "cone" || r.destination === sender));
    const ok = mode === "cone" || learned.destination === sender;
    message =
      ok && row
        ? `Delivered: ${sender} → ${learned.outside} was translated back to ${learned.inside}.`
        : `Blocked: ${sender} sent to ${learned.outside}, the address learned from STUN. That mapping exists only for the STUN server, so the packet does not reach device A.`;
    draw();
  };
  const draw = () => {
    modeBtn.textContent = mode === "cone" ? "NAT: full-cone" : "NAT: symmetric";
    msg.textContent = message;
    table.innerHTML = rows.length
      ? `<table><thead><tr><th>Private endpoint</th><th>Public endpoint</th><th>Destination</th></tr></thead><tbody>${rows
          .map((r) => `<tr><td>${r.inside}</td><td>${r.outside}</td><td>${r.destination}</td></tr>`)
          .join("")}</tbody></table>`
      : "";
  };
  root.append(
    modeBtn,
    note("Send outbound packets", true),
    btn("A → STUN", () => sendOut(0, 0)),
    btn("A → Peer B", () => sendOut(0, 1)),
    btn("C → STUN", () => sendOut(1, 0)),
    note("Test inbound packets to the address STUN reported for A", true),
    btn("Reply from STUN", () => inbound(0)),
    btn("Packet from Peer B", () => inbound(1)),
    btn("Clear mappings", () => {
      rows = [];
      message = "Mappings expired or were cleared.";
      draw();
    }),
    table,
    msg,
    note("Illustrative addresses and a simplified model. Full-cone NAT reuses one public mapping and accepts incoming packets from anyone who knows it. Symmetric NAT creates a different mapping for each destination."),
  );
  draw();
};

const m05: Mount = (root) => {
  const steps = ["Hello", "Certificate and key share", "Verify identity", "Derive keys", "Protected data"];
  let mode: "TLS" | "DTLS" = "TLS";
  let step = 0;
  let tamper = false;
  const title = el("p");
  const caption = note("");
  const tlsBtn = btn("TLS over TCP", () => {
    mode = "TLS";
    step = 0;
    draw();
  }, true);
  const dtlsBtn = btn("DTLS over UDP", () => {
    mode = "DTLS";
    step = 0;
    draw();
  });
  const tamperBtn = btn("Simulate invalid identity", () => {
    tamper = !tamper;
    draw();
  });
  const captions = () => [
    mode === "TLS"
      ? "The client opens a TCP connection and sends ClientHello, listing supported TLS versions and cryptographic options."
      : "The client sends ClientHello over UDP. DTLS adds handshake message numbers and timers so it can retransmit a lost handshake message.",
    mode === "TLS"
      ? "The server selects the options, sends its key share and its certificate. In TLS 1.3 both sides contribute key shares from the start."
      : "In WebRTC, each side commonly uses a self-signed certificate. The peer sends that certificate together with its key-exchange information.",
    tamper
      ? mode === "TLS"
        ? "Mismatch: the certificate does not match a trusted certificate for this website. The client stops the handshake."
        : "Mismatch: the certificate fingerprint differs from the fingerprint received in SDP. WebRTC rejects the connection."
      : mode === "TLS"
        ? "The browser checks that the certificate is valid for the site and chains to a trusted certificate authority."
        : "The receiver checks the DTLS certificate against the fingerprint exchanged earlier in SDP through signaling.",
    tamper ? "No protected application data is exchanged because the handshake failed." : "Both sides combine their key-exchange secrets to derive the same symmetric session keys. The private keys themselves are not sent.",
    tamper
      ? "Nothing useful is sent. The user sees an error instead of an untrusted connection."
      : mode === "TLS"
        ? "Encrypted TLS records carry HTTP or WebSocket data in order over TCP."
        : "DTLS-SRTP uses exported keys to protect SRTP media. Separate DTLS records protect SCTP data channels.",
  ];
  const nav = stepper(steps.length, () => step, (n) => {
    step = n;
    draw();
  });
  const draw = () => {
    tlsBtn.className = mode === "TLS" ? "btn primary" : "btn";
    dtlsBtn.className = mode === "DTLS" ? "btn primary" : "btn";
    tamperBtn.textContent = tamper ? "Use a valid identity" : "Simulate invalid identity";
    title.textContent = steps[step];
    caption.textContent = captions()[step];
    (nav as HTMLElement & { redraw?: () => void }).redraw?.();
  };
  root.append(tlsBtn, dtlsBtn, tamperBtn, title, caption, nav, note("Simplified handshake for learning. Actual messages vary by protocol version."));
  draw();
};

function mountCompare(root: HTMLElement): void {
  let severity = 0;
  let round = 0;
  const slider = el("input", { type: "range", min: "0", max: "4", value: "0" }) as HTMLInputElement;
  const meta = note("");
  const split = el("div", { class: "split two" });
  const draw = () => {
    const loss = [0, 5, 10, 20, 30][severity];
    const latency = [30, 60, 100, 180, 300][severity];
    const jitter = [0, 10, 20, 40, 70][severity];
    meta.textContent = `Illustrative conditions: ${loss}% loss setting · ${latency} ms base latency · up to ${jitter * 2} ms additional jitter.`;
    const packets = Array.from({ length: 6 }, (_, i) => {
      const threshold = (i * 29 + 17 + round * 13) % 100;
      return { i, lost: threshold < loss, delay: latency + (i % 2 === 1 ? jitter : 0) + (i === 3 ? jitter : 0) };
    });
    let tcpClock = 0;
    const chat = packets.map((p) => {
      const retry = p.lost ? latency * 2 + 40 : 0;
      const available = p.delay + retry;
      const completion = Math.max(tcpClock, available);
      const blocked = completion > available || p.lost;
      tcpClock = completion;
      return { ...p, completion, blocked };
    });
    const media = packets.map((p) => ({ ...p, play: !p.lost && p.delay <= latency + 50 }));
    const lostCount = packets.filter((p) => p.lost).length;
    const dropped = media.filter((p) => !p.play).length;
    split.replaceChildren();
    const chatBox = el("div", { class: "card" });
    chatBox.append(note("Chat · Azure Web PubSub", true));
    chat.forEach((p) =>
      chatBox.append(el("div", { class: "pill" + (p.blocked ? " warn" : " ok") }, `Message ${p.i + 1} · ${p.lost ? "retransmitted" : p.blocked ? "waited in order" : "delivered"} · ${p.completion} ms`)),
    );
    chatBox.append(note(`6 of 6 chat messages delivered in order to each group member. ${lostCount ? "TCP retransmitted the lost data, and later messages waited behind it." : "Small messages arrived without retransmission."}`));
    const mediaBox = el("div", { class: "card" });
    mediaBox.append(note("Media · WebRTC SFU", true));
    media.forEach((p) =>
      mediaBox.append(el("div", { class: "pill" + (p.play ? " ok" : " lost") }, `Audio packet ${p.i + 1} · ${p.lost ? "lost · gap" : p.play ? `played · ${p.delay} ms` : "late · dropped"}`)),
    );
    mediaBox.append(note(`${6 - dropped} of 6 audio packets played after an illustrative 50 ms jitter buffer. Lost or late audio leaves a short gap instead of stopping playback.`));
    split.append(chatBox, mediaBox);
  };
  slider.addEventListener("input", () => {
    severity = Number(slider.value);
    draw();
  });
  root.append(
    note("General example: a chat app using Azure Web PubSub alongside a WebRTC call. All timing, loss and packet-rate values here are illustrative."),
    note("Network impairment"),
    slider,
    meta,
    split,
    note("Illustrative audio stream: about 50 packets per second when each packet carries 20 ms of audio. This view shows six packets as a snapshot."),
    btn("New traffic sample", () => {
      round += 1;
      draw();
    }),
  );
  draw();
}

const m06: Mount = (root) => {
  mountCompare(root);
  const steps = [
    { title: "Negotiate over HTTPS", text: "The chat client sends an HTTPS request to the app server's negotiate endpoint. The app server returns a short-lived access token and the Web PubSub client URL." },
    { title: "Open a WebSocket", text: "The client uses that URL to open a secure WebSocket to a hub. The connection runs over TCP and TLS." },
    { title: "Join a group", text: "If permitted, the client joins a group within the hub, such as a chat room." },
    { title: "Fan out a message", text: "When the client sends a message to the group, the hub delivers it to the other clients over their WebSocket connections." },
  ];
  let step = 0;
  const cap = note(steps[0].text);
  const row = el("div", { class: "btn-row" });
  const draw = () => {
    row.replaceChildren();
    steps.forEach((s, i) =>
      row.append(
        btn(`${i + 1}. ${s.title}`, () => {
          step = i;
          draw();
        }, step === i),
      ),
    );
    cap.textContent = steps[step].text;
  };
  root.append(note("Chat over a Web PubSub-style hub", true), row, cap, note("The same hub can carry WebRTC signaling. Audio and video then travel separately over UDP, peer-to-peer or through an SFU."));
  draw();

  const sdp = [
    { name: "m=audio 9 UDP/TLS/RTP/SAVPF 111", meaning: "An audio media section using SRTP over UDP and DTLS. The number 111 refers to a payload type." },
    { name: "a=rtpmap:111 opus/48000/2", meaning: "Payload type 111 is Opus audio, with a 48 kHz RTP clock and two channels as defined for this codec." },
    { name: "a=ice-ufrag:abcd", meaning: "An ICE username fragment. Together with the ICE password, it authenticates connectivity checks." },
    { name: "a=fingerprint:sha-256 AB:CD:...", meaning: "The fingerprint of the sender's DTLS certificate, checked during the DTLS handshake." },
    { name: "a=candidate:1 1 udp 2122260223 ...", meaning: "An ICE candidate describing one possible address where this peer can receive packets." },
  ];
  let pick = 0;
  const meaning = note(sdp[0].meaning);
  const sdpRow = el("div", { class: "sim-stage" });
  const drawSdp = () => {
    sdpRow.replaceChildren();
    sdp.forEach((p, i) =>
      sdpRow.append(
        btn(p.name, () => {
          pick = i;
          drawSdp();
        }, pick === i),
      ),
    );
    meaning.textContent = sdp[pick].meaning;
  };
  root.append(note("Tap a line in this shortened, illustrative SDP.", true), sdpRow, meaning);
  drawSdp();
};

const m07: Mount = (root) => {
  type Net = "open" | "restricted" | "symmetric" | "tcp" | "tls";
  type Cand = "host" | "srflx" | "relay";
  const nets: { value: Net; label: string }[] = [
    { value: "open", label: "Public or full-cone" },
    { value: "restricted", label: "Restricted home NAT" },
    { value: "symmetric", label: "Symmetric NAT" },
    { value: "tcp", label: "Firewall blocking UDP" },
    { value: "tls", label: "Only TCP 443 allowed" },
  ];
  const cands: Cand[] = ["host", "srflx", "relay"];
  let a: Net = "restricted";
  let b: Net = "restricted";
  let lan = false;
  let checked = true;
  const sel = (label: string, value: Net, onChange: (v: Net) => void) => {
    const wrap = el("label", { class: "field" }, label);
    const s = el("select") as HTMLSelectElement;
    nets.forEach((n) => {
      const o = document.createElement("option");
      o.value = n.value;
      o.textContent = n.label;
      s.append(o);
    });
    s.value = value;
    s.addEventListener("change", () => onChange(s.value as Net));
    wrap.append(s);
    return wrap;
  };
  const table = el("div", { class: "table-wrap" });
  const result = el("p");
  const explain = note("");
  const lanBtn = btn("Same local network: no", () => {
    lan = !lan;
    draw();
  });
  const checkBtn = btn("Show unchecked pairs", () => {
    checked = !checked;
    draw();
  });
  const success = (x: Cand, y: Cand) => {
    const firewalls = a === "tcp" || a === "tls" || b === "tcp" || b === "tls";
    const symmetricProblem = (a === "symmetric" && b !== "open") || (b === "symmetric" && a !== "open");
    const host = lan;
    const srflx = !firewalls && !symmetricProblem;
    if (x === "host" || y === "host") {
      if (x === "host" && y === "host") return host;
      if (x === "relay" || y === "relay") return false;
      return host;
    }
    if (x === "relay" || y === "relay") return true;
    return srflx;
  };
  const draw = () => {
    lanBtn.textContent = lan ? "Same local network: yes" : "Same local network: no";
    checkBtn.textContent = checked ? "Show unchecked pairs" : "Run connectivity checks";
    const ordered: { x: Cand; y: Cand }[] = [];
    for (const x of cands) for (const y of cands) ordered.push({ x, y });
    ordered.sort((p, q) => {
      const pa = cands.indexOf(p.x);
      const pb = cands.indexOf(p.y);
      const qa = cands.indexOf(q.x);
      const qb = cands.indexOf(q.y);
      return Math.max(pa, pb) - Math.max(qa, qb) || pa + pb - (qa + qb) || pa - qa;
    });
    const winner = ordered.find((p) => success(p.x, p.y)) || null;
    const kind: Cand = winner ? (winner.x === "relay" || winner.y === "relay" ? "relay" : winner.x === "srflx" || winner.y === "srflx" ? "srflx" : "host") : "relay";
    const transport = a === "tls" || b === "tls" ? "TURN/TLS on 443" : a === "tcp" || b === "tcp" ? "TURN/TCP" : "TURN/UDP";
    let text = "";
    if (kind === "host") text = "Both peers are on the same local network, so a host-to-host path works and wins.";
    else if (kind === "srflx") text = "NAT traversal checks succeed. The controlling agent nominates a direct path using server-reflexive addresses; TURN is not needed.";
    else if (transport === "TURN/TLS on 443") text = "At least one firewall blocks UDP and ordinary TCP, leaving TCP 443 available. Media goes through TURN over TLS on port 443.";
    else if (transport === "TURN/TCP") text = "At least one firewall blocks UDP. The client reaches TURN over TCP, and TURN forwards the media onward.";
    else text = "A symmetric NAT creates a different mapping for each destination. The server-reflexive address learned from STUN does not work for the other peer, so TURN relays the media.";
    result.textContent = checked ? `Selected: ${kind === "relay" ? transport : kind === "host" ? "host · local direct path" : "srflx · direct path through NAT"}` : "Checks not run yet";
    explain.textContent = checked ? text : "Run the checks to see which candidate pairs succeed.";
    table.innerHTML = `<table><thead><tr><th>A ↓ / B →</th>${cands.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${cands
      .map(
        (x) =>
          `<tr><th>${x}</th>${cands
            .map((y) => {
              const ok = success(x, y);
              const win = checked && winner?.x === x && winner?.y === y;
              return `<td>${!checked ? "—" : win ? "✓ chosen" : ok ? "✓ works" : "✗ fails"}</td>`;
            })
            .join("")}</tr>`,
      )
      .join("")}</tbody></table>`;
  };
  root.append(
    sel("Peer A network", a, (v) => {
      a = v;
      draw();
    }),
    sel("Peer B network", b, (v) => {
      b = v;
      draw();
    }),
    lanBtn,
    checkBtn,
    table,
    result,
    explain,
    note("Preference: host > srflx > relay. A working direct path is preferred, and TURN is the last resort. This is a simplified model."),
  );
  draw();
};

const m08: Mount = (root) => {
  let tamper: "none" | "header" | "payload" | "replay" = "none";
  let codec = "Opus";
  const codecs: [string, string, string][] = [
    ["Opus", "Audio", "Flexible audio codec designed for speech and music over the internet."],
    ["G.711", "Audio", "Low-delay telephony audio codec commonly used by the telephone network."],
    ["VP8", "Video", "Video codec widely supported by WebRTC browsers."],
    ["H.264", "Video", "Widely deployed video codec with broad hardware support, including mobile devices."],
    ["VP9", "Video", "Video codec that can compress more efficiently and supports scalable coding."],
    ["AV1", "Video", "Newer video codec offering efficient compression, with growing device support."],
  ];
  const outcomes = {
    none: "Accepted. The receiver verifies the authentication tag, checks that the packet is not a replay, and decrypts the payload.",
    header: "Rejected. Changing the readable RTP header invalidates the authentication tag.",
    payload: "Rejected. Changing the encrypted payload invalidates the authentication tag.",
    replay: "Rejected. The receiver remembers recently accepted packet numbers and discards a replayed packet.",
  };
  const out = note(outcomes.none);
  const codecNote = note("");
  const tamperRow = el("div", { class: "btn-row" });
  const codecRow = el("div", { class: "btn-row" });
  const anatomy = el("div", { class: "sim-stage" });
  [
    ["IP header", "source and destination addresses"],
    ["UDP header · 8 bytes", "src port · dst port · length · checksum"],
    ["RTP header · 12 bytes", "readable on the wire · authenticated"],
    ["Payload · varies", "encrypted + authenticated"],
    ["SRTP auth tag · 10 bytes", "typical tag with HMAC-SHA1-80"],
  ].forEach(([n, d]) => anatomy.append(el("div", { class: "pill" }, `${n} — ${d}`)));
  const draw = () => {
    tamperRow.replaceChildren();
    (
      [
        ["none", "Unchanged"],
        ["header", "Alter RTP header"],
        ["payload", "Alter payload"],
        ["replay", "Replay packet"],
      ] as const
    ).forEach(([v, label]) =>
      tamperRow.append(
        btn(label, () => {
          tamper = v;
          draw();
        }, tamper === v),
      ),
    );
    codecRow.replaceChildren();
    codecs.forEach((c) =>
      codecRow.append(
        btn(c[0], () => {
          codec = c[0];
          draw();
        }, codec === c[0]),
      ),
    );
    out.textContent = outcomes[tamper];
    const current = codecs.find((c) => c[0] === codec)!;
    codecNote.textContent = `${current[0]} · ${current[1]}. ${current[2]} The RTP payload type tells the receiver which negotiated codec to use.`;
  };
  root.append(note("Check a received SRTP packet", true), tamperRow, out, note("Anatomy of one media packet", true), anatomy, note("Choose a codec", true), codecRow, codecNote);
  draw();
};

const m09: Mount = (root) => {
  let buffer = 40;
  let recovery: "none" | "fec" | "nack" = "none";
  const slider = el("input", { type: "range", min: "0", max: "200", step: "20", value: "40" }) as HTMLInputElement;
  const label = el("p");
  const table = el("div", { class: "table-wrap" });
  const timeline = el("div", { class: "sim-stage" });
  const explain = note("");
  const recRow = el("div", { class: "btn-row" });
  const draw = () => {
    label.textContent = `Jitter buffer: ${buffer} ms`;
    recRow.replaceChildren();
    (
      [
        ["none", "No recovery"],
        ["fec", "FEC"],
        ["nack", "NACK"],
      ] as const
    ).forEach(([v, text]) =>
      recRow.append(
        btn(text, () => {
          recovery = v;
          draw();
        }, recovery === v),
      ),
    );
    const extra = [0, 15, 55, 5, 90, 20, 100, 10];
    const packets = extra.map((jitter, i) => {
      const sent = i * 20;
      const lost = i === 2;
      let arrival = sent + 30 + jitter;
      let method = "normal";
      if (lost) {
        if (recovery === "fec") {
          arrival = sent + 30 + 100;
          method = "fec";
        } else if (recovery === "nack") {
          arrival = sent + 30 + 140;
          method = "nack";
        } else method = "lost";
      }
      const deadline = sent + 30 + buffer;
      const played = method !== "lost" && arrival <= deadline;
      return { i, arrival, deadline, played, method };
    });
    const played = packets.filter((p) => p.played).length;
    timeline.replaceChildren();
    packets.forEach((p) =>
      timeline.append(
        el(
          "div",
          { class: "pill" + (p.played ? " ok" : " lost") },
          `Packet ${p.i + 1}: ${p.method === "lost" ? "lost" : p.played ? `arrived ${p.arrival} ms, played` : `arrived ${p.arrival} ms, late`} · deadline ${p.deadline} ms`,
        ),
      ),
    );
    table.innerHTML = `<table><thead><tr><th>Played</th><th>Dropped</th><th>Buffer delay</th></tr></thead><tbody><tr><td>${played}</td><td>${packets.length - played}</td><td>${buffer} ms</td></tr></tbody></table>`;
    explain.textContent =
      recovery === "none"
        ? "Packet 3 is lost, leaving a gap. The receiver may conceal the gap, but it does not recover the original data."
        : recovery === "fec"
          ? "FEC sends extra redundant data. The receiver reconstructs packet 3 after enough other packets arrive, without asking for a retransmission."
          : "NACK asks the sender to retransmit packet 3. Recovery takes another round trip, so it only helps if the retransmission arrives before playback.";
  };
  slider.addEventListener("input", () => {
    buffer = Number(slider.value);
    draw();
  });
  root.append(label, slider, recRow, timeline, table, explain, note("Illustrative timeline: one packet every 20 ms, base transit time 30 ms, with varying extra delay."));
  draw();
};

const m10: Mount = (root) => {
  let n = 4;
  let tracks = 2;
  let bitrate = 500;
  let simulcast = false;
  const nIn = el("input", { type: "range", min: "2", max: "10", value: "4" }) as HTMLInputElement;
  const tIn = el("input", { type: "range", min: "1", max: "3", value: "2" }) as HTMLInputElement;
  const bIn = el("input", { type: "range", min: "100", max: "2000", step: "100", value: "500" }) as HTMLInputElement;
  const labels = el("p");
  const table = el("div", { class: "table-wrap" });
  const explain = note("");
  const simBtn = btn("Simulcast off", () => {
    simulcast = !simulcast;
    draw();
  });
  const fmt = (kbps: number) => (kbps >= 1000 ? `${(kbps / 1000).toFixed(2)} Mbps` : `${Math.round(kbps)} kbps`);
  const draw = () => {
    n = Number(nIn.value);
    tracks = Number(tIn.value);
    bitrate = Number(bIn.value);
    labels.textContent = `Participants ${n} · tracks ${tracks} · ${bitrate} kbps per track`;
    simBtn.textContent = simulcast ? "Simulcast on" : "Simulcast off";
    simBtn.className = simulcast ? "btn primary" : "btn";
    const base = tracks * bitrate;
    const simUpload = simulcast ? base * (1 + 0.5 + 0.25) : base;
    const sfDown = simulcast ? base * (1 + (n - 2) * 0.25) : base * (n - 1);
    const mesh = base * (n - 1);
    const rows = [
      ["P2P mesh", mesh, mesh, "—"],
      ["SFU", simUpload, sfDown, fmt(n * sfDown)],
      ["MCU", base, base, fmt(n * base)],
    ];
    table.innerHTML = `<table><thead><tr><th>Topology</th><th>Upload / person</th><th>Download / person</th><th>SFU or MCU out</th></tr></thead><tbody>${rows
      .map((r) => `<tr><td>${r[0]}</td><td>${typeof r[1] === "number" ? fmt(r[1]) : r[1]}</td><td>${typeof r[2] === "number" ? fmt(r[2]) : r[2]}</td><td>${r[3]}</td></tr>`)
      .join("")}</tbody></table>`;
    explain.textContent = simulcast
      ? "Simulcast example: each sender uploads full, half and quarter bitrate layers. The SFU sends each receiver one full layer and quarter-quality layers for the other participants."
      : "Without simulcast, each sender uploads one copy of each track, and the SFU forwards that same bitrate to every other participant.";
  };
  [nIn, tIn, bIn].forEach((i) => i.addEventListener("input", draw));
  root.append(note("Illustrative calculator", true), labels, nIn, tIn, bIn, simBtn, table, explain, note("All values are illustrative and exclude network overhead, packet loss and audio-only differences."));
  draw();
};

const m11: Mount = (root) => {
  const steps = [
    { title: "Phone dials", text: "A caller dials the clinic's phone number. The call enters the public switched telephone network (PSTN)." },
    { title: "Carrier routes the call", text: "The telephone carrier or voice provider looks up the number and routes the call. Providers such as Twilio and Vonage supply phone numbers and connect to the PSTN." },
    { title: "SIP trunk", text: "The carrier sends a SIP INVITE over a SIP trunk to the receiving service. SIP sets up, changes and ends the call; it does not itself carry the audio." },
    { title: "Session border controller", text: "The session border controller (SBC) or SIP gateway checks and relays the call between networks." },
    { title: "Media bridge", text: "A SIP gateway converts or bridges the telephone audio into the application's media room, for example WebRTC or another audio pipeline." },
    { title: "Voice AI answers", text: "The application answers with SIP 200 OK. Audio flows both ways, usually as RTP, and the Voice AI agent speaks with the caller." },
  ];
  const names = ["Phone", "Carrier", "SIP trunk", "SBC / gateway", "Media bridge", "App / Voice AI"];
  let step = 0;
  const path = el("div", { class: "hop-row" });
  const title = el("p");
  const caption = note("");
  const state = note("");
  const hang = btn("Hang up and reset", () => {
    step = 0;
    draw();
  });
  const nav = stepper(steps.length, () => step, (n) => {
    step = n;
    draw();
  });
  const draw = () => {
    path.replaceChildren();
    names.forEach((n, i) => path.append(el("span", { class: "pill" + (i === step ? " ok" : "") }, n)));
    title.textContent = steps[step].title;
    caption.textContent = steps[step].text;
    state.textContent = step === 5 ? "Call state: connected" : "Call state: connecting";
    hang.hidden = step !== 5;
    (nav as HTMLElement & { redraw?: () => void }).redraw?.();
  };
  root.append(path, title, caption, nav, state, hang);
  draw();
};

const m12: Mount = (root) => {
  type State = { rooms: string[][]; drain: boolean[]; next: number; message: string };
  let state: State = {
    rooms: [["A"], ["B"], []],
    drain: [false, false, false],
    next: 2,
    message: "Illustrative cluster: each node holds up to two rooms, and each room holds one live call.",
  };
  const board = el("div", { class: "split" });
  const msg = note(state.message);
  const draw = () => {
    board.replaceChildren();
    state.rooms.forEach((rooms, i) => {
      const card = el("div", { class: "card" });
      card.append(note(`SFU node ${i + 1}`, true));
      card.append(note(state.drain[i] ? (rooms.length ? "Draining" : "Empty · safe to stop") : "Accepting rooms"));
      const row = el("div", { class: "packet-row" });
      if (!rooms.length) row.append(note("No rooms"));
      rooms.forEach((r) => row.append(el("span", { class: "pill ok" }, `Room ${r}`)));
      card.append(row);
      const end = btn("End a room", () => {
        const removed = state.rooms[i].shift();
        if (removed) state.message = `Room ${removed} ended on node ${i + 1}.`;
        draw();
      });
      end.disabled = !rooms.length;
      card.append(
        end,
        btn(state.drain[i] ? "Return to service" : "Drain node", () => {
          state.drain[i] = !state.drain[i];
          state.message = state.drain[i]
            ? `Node ${i + 1} is draining. Existing rooms continue, but no new rooms are placed there.`
            : `Node ${i + 1} is accepting new rooms again.`;
          draw();
        }, state.drain[i]),
      );
      board.append(card);
    });
    msg.textContent = state.message;
  };
  root.append(
    btn("Create a room", () => {
      let best = -1;
      state.rooms.forEach((r, i) => {
        if (!state.drain[i] && r.length < 2 && (best < 0 || r.length < state.rooms[best].length)) best = i;
      });
      if (best < 0) {
        state.message = "No available room capacity. Finish a call or return a drained node to service.";
      } else {
        const name = String.fromCharCode(65 + (state.next % 26));
        state.next += 1;
        state.rooms[best].push(name);
        state.message = `Room ${name} was placed on node ${best + 1}, the available node with the fewest rooms.`;
      }
      draw();
    }, true),
    btn("Reset", () => {
      state = { rooms: [["A"], ["B"], []], drain: [false, false, false], next: 2, message: "Cluster reset." };
      draw();
    }),
    board,
    msg,
  );
  draw();

  let cond = "healthy";
  const data: Record<string, { rtt: string; loss: string; jitter: string; explain: string }> = {
    healthy: { rtt: "Low", loss: "None", jitter: "Low", explain: "Packets arrive promptly and evenly. Playback is smooth." },
    loss: { rtt: "Low", loss: "High", jitter: "Low", explain: "Many packets are missing. Check wireless interference, congestion and the selected media path." },
    queue: { rtt: "High", loss: "Some", jitter: "High", explain: "Both delay and jitter are high. A congested network may be queuing packets; check whether bitrate adaptation reduced the stream." },
  };
  const metrics = el("div", { class: "table-wrap" });
  const metricNote = note("");
  const condRow = el("div", { class: "btn-row" });
  const drawMetrics = () => {
    condRow.replaceChildren();
    (
      [
        ["healthy", "Healthy"],
        ["loss", "Packet loss"],
        ["queue", "Congestion"],
      ] as const
    ).forEach(([v, label]) =>
      condRow.append(
        btn(label, () => {
          cond = v;
          drawMetrics();
        }, cond === v),
      ),
    );
    const d = data[cond];
    metrics.innerHTML = `<table><thead><tr><th>Round-trip time</th><th>Packet loss</th><th>Jitter</th></tr></thead><tbody><tr><td>${d.rtt}</td><td>${d.loss}</td><td>${d.jitter}</td></tr></tbody></table>`;
    metricNote.textContent = `${d.explain} Illustrative qualitative readings.`;
  };
  root.append(note("Read the symptoms of a call", true), condRow, metrics, metricNote, note("Security checkpoint: a standard SFU decrypts and re-encrypts media on each connection. If that media contains patient information, the SFU, its recordings and related logs need appropriate HIPAA safeguards."));
  drawMetrics();
};

const m13: Mount = (root) => {
  mountCompare(root);
  const areas: Record<string, string[]> = {
    udp: [
      "Each SFU node needs a reachable public IP and a wide UDP port range.",
      "A room lives on one node, so every participant's media must reach that node.",
      "L7 HTTP balancers do not carry UDP media.",
    ],
    turn: [
      "Hospital and corporate firewalls often block UDP; TURN over TCP and TLS exists for that case.",
      "TURN over TLS on 443 resembles HTTPS.",
      "Every relayed call adds a hop, latency, and bandwidth that you pay for and operate.",
    ],
    scale: [
      "A room is live state: killing its node mid-call drops the call.",
      "Scale-down means draining: keep active rooms, refuse new rooms, and exit when calls end.",
      "Plan capacity by participants and tracks per node.",
    ],
    cost: [
      "Illustrative example: a 4-person room with 1 track each gives 12 forwarded streams.",
      "Cloud providers bill outbound data transfer; forwarded media is egress.",
      "Simulcast lets the SFU send lower layers to weaker receivers.",
    ],
    quality: [
      "Networks vary mid-call; congestion control and layered video keep audio intelligible.",
      "Loss recovery and jitter buffers decide whether a call sounds clear or choppy.",
      "Browsers and iOS Safari differ in codec support and behavior.",
    ],
    security: [
      "Public UDP endpoints need rate limits and protection.",
      "A standard SFU terminates DTLS-SRTP per hop, so it can access media.",
      "TURN credentials, recording, and retention become your controls.",
    ],
    ops: [
      "Call quality lives in per-participant stats over time.",
      "Debugging one bad call means correlating network, TURN path, SFU node, and device.",
      "On-call needs new skills: media stats, packet captures, and ICE/TURN failures.",
    ],
  };
  let area = "udp";
  const list = el("ul", { class: "takeaways" });
  const row = el("div", { class: "btn-row" });
  const draw = () => {
    row.replaceChildren();
    Object.keys(areas).forEach((k) =>
      row.append(
        btn(k, () => {
          area = k;
          draw();
        }, area === k),
      ),
    );
    list.replaceChildren();
    areas[area].forEach((t) => list.append(el("li", {}, t)));
  };
  root.append(note("Challenge areas", true), row, list);
  const table = el("div", { class: "table-wrap" });
  table.innerHTML = `<table><thead><tr><th>Capability</th><th>Managed vendors (example)</th><th>Hybrid</th></tr></thead><tbody>
    <tr><td>SFU media routing</td><td>Daily</td><td>In-house</td></tr>
    <tr><td>TURN relays</td><td>Daily</td><td>In-house</td></tr>
    <tr><td>SIP trunks / PSTN</td><td>Twilio / Vonage</td><td>Vendor</td></tr>
    <tr><td>STIR/SHAKEN</td><td>Twilio / Vonage</td><td>Vendor</td></tr>
    <tr><td>E911</td><td>Twilio / Vonage</td><td>Vendor</td></tr>
  </tbody></table>`;
  root.append(note("Vendor vs in-house", true), table, note("The FCC requires voice service providers to implement STIR/SHAKEN caller ID authentication, and interconnected VoIP providers to deliver 911 calls with a callback number and registered location."));
  draw();
};

const MAP: Record<string, Mount> = {
  "01-packets-ip": m01,
  "02-tcp-udp": m02,
  "03-dns-sockets": m03,
  "04-nat-firewalls": m04,
  "05-tls-dtls": m05,
  "06-http-signaling": m06,
  "07-ice-stun-turn": m07,
  "08-rtp-srtp": m08,
  "09-jitter-congestion": m09,
  "10-sfu-simulcast": m10,
  "11-pstn-sip": m11,
  "12-production": m12,
  "13-capstone": m13,
};

export function mountSim(id: string, root: HTMLElement): void {
  MAP[id]?.(root);
}
