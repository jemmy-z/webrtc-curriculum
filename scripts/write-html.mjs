import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const modules = [
  ["01-packets-ip", "Packets and the IP layer"],
  ["02-tcp-udp", "TCP vs UDP"],
  ["03-dns-sockets", "DNS, ports, and sockets"],
  ["04-nat-firewalls", "NAT and firewalls"],
  ["05-tls-dtls", "TLS and DTLS"],
  ["06-http-signaling", "HTTP, WebSocket, and signaling"],
  ["07-ice-stun-turn", "ICE, STUN, and TURN"],
  ["08-rtp-srtp", "RTP, RTCP, SRTP, and codecs"],
  ["09-jitter-congestion", "Jitter, loss, and congestion"],
  ["10-sfu-simulcast", "P2P vs SFU vs MCU"],
  ["11-pstn-sip", "The telephone network"],
  ["12-production", "Production WebRTC"],
  ["13-capstone", "Owning WebRTC at scale: build vs buy"],
];

const plays = [
  ["ice", "ICE candidate playground"],
  ["loopback", "Loopback call playground"],
  ["datachannel", "Data channel playground"],
  ["chat", "Group chat playground"],
];

function page({ title, bodyAttrs, script }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="A public, visual curriculum for networking and WebRTC." />
    <title>${title} · WebRTC curriculum</title>
    <link rel="icon" href="/favicon.svg" />
    <script>
      try {
        var t = localStorage.getItem("webrtc-curriculum-theme");
        if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
      } catch (e) {}
    </script>
  </head>
  <body ${bodyAttrs}>
    <div id="app"></div>
    <!-- VIDEOS -->
    <script type="module" src="${script}"></script>
  </body>
</html>
`;
}

function write(path, html) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

write(
  "index.html",
  page({ title: "Home", bodyAttrs: 'data-page="home"', script: "/src/pages/home.ts" }),
);

for (const [id, title] of modules) {
  write(
    `m/${id}/index.html`,
    page({
      title,
      bodyAttrs: `data-page="module" data-module="${id}"`,
      script: "/src/pages/module.ts",
    }),
  );
}

for (const [id, title] of plays) {
  write(
    `play/${id}/index.html`,
    page({
      title,
      bodyAttrs: `data-page="play" data-play="${id}"`,
      script: `/src/pages/play-${id}.ts`,
    }),
  );
}
