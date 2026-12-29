import { defineConfig } from "vite";
import { resolve } from "node:path";

const modules = [
  "01-packets-ip",
  "02-tcp-udp",
  "03-dns-sockets",
  "04-nat-firewalls",
  "05-tls-dtls",
  "06-http-signaling",
  "07-ice-stun-turn",
  "08-rtp-srtp",
  "09-jitter-congestion",
  "10-sfu-simulcast",
  "11-pstn-sip",
  "12-production",
  "13-capstone",
];

const plays = ["ice", "loopback", "datachannel", "chat"];

const input: Record<string, string> = {
  main: resolve(__dirname, "index.html"),
};

for (const id of modules) {
  input[`m-${id}`] = resolve(__dirname, `m/${id}/index.html`);
}
for (const id of plays) {
  input[`play-${id}`] = resolve(__dirname, `play/${id}/index.html`);
}

export default defineConfig({
  appType: "mpa",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: { input },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});
