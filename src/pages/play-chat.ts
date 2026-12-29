import "../styles.css";
import { mountChrome } from "../lib/layout";
import { joinRoom, type RoomHandle } from "../lib/room";
import { randomRoom } from "../lib/signal";

const main = mountChrome({
  title: "Group chat playground",
  prev: { href: "/m/06-http-signaling/", label: "Prev: signaling module" },
  next: { href: "/", label: "Home" },
});

main.innerHTML = `
  <h1>Group chat</h1>
  <p class="lede">Works like Azure Web PubSub: fetch a short-lived token, open a WebSocket, then the hub fans messages out to the room. This is a public teaching stand-in, not Azure itself.</p>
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

function setStatus(text: string, busy = false): void {
  statusEl.textContent = text;
  statusEl.className = busy ? "status-busy" : "muted";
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
      (msg) => {
        if (msg.type === "chat") logEl.textContent += `${msg.from}: ${msg.text}\n`;
        if (msg.type === "system") logEl.textContent += `* ${msg.text}\n`;
        if (msg.type === "error") setStatus(String(msg.error || "Error"), true);
      },
      setStatus,
    );
    history.replaceState(null, "", `?room=${code}`);
  } catch (err) {
    setStatus(err instanceof Error ? err.message : "Join failed", true);
  }
});

document.getElementById("send")!.addEventListener("click", () => {
  const input = document.getElementById("msg") as HTMLInputElement;
  const text = input.value.trim();
  if (!text || !room) return;
  room.send({ type: "chat", text });
  input.value = "";
});
