import { BUSY, fetchToken, ICE_SERVERS, wsUrl } from "./signal";

export interface RoomHandle {
  send: (msg: unknown) => void;
  close: () => void;
}

export async function joinRoom(
  room: string,
  onMessage: (msg: Record<string, unknown>) => void,
  onStatus: (text: string, busy?: boolean) => void,
): Promise<RoomHandle> {
  const { token } = await fetchToken(room);
  const url = wsUrl(`/api/ws?room=${encodeURIComponent(room)}&token=${encodeURIComponent(token)}`);
  const ws = new WebSocket(url);
  await new Promise<void>((resolve, reject) => {
    ws.addEventListener("open", () => resolve());
    ws.addEventListener("error", () => reject(new Error(BUSY)));
  });
  ws.addEventListener("message", (ev) => {
    try {
      onMessage(JSON.parse(String(ev.data)) as Record<string, unknown>);
    } catch {
      /* ignore */
    }
  });
  ws.addEventListener("close", (ev) => {
    onStatus(ev.reason || "Disconnected", ev.reason === BUSY);
  });
  onStatus("Connected");
  return {
    send: (msg) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
    },
    close: () => ws.close(),
  };
}

export { ICE_SERVERS };
