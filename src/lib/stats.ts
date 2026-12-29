export function sparkline(canvas: HTMLCanvasElement, values: number[], color: string): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
  const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
  ctx.clearRect(0, 0, w, h);
  if (values.length < 2) return;
  const max = Math.max(...values, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2 * devicePixelRatio;
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - (v / max) * (h - 4) - 2;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

export function maskIp(ip: string, reveal: boolean): string {
  if (reveal) return ip;
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return parts.slice(0, 2).join(":") + ":…";
  }
  const p = ip.split(".");
  if (p.length !== 4) return "•••";
  return `${p[0]}.${p[1]}.•.•`;
}

export function parseCandidate(c: string): { type: string; ip: string; proto: string } {
  const bits = c.trim().split(/\s+/);
  const ip = bits[4] || "";
  const proto = bits[2] || "";
  const typIdx = bits.indexOf("typ");
  const type = typIdx >= 0 ? bits[typIdx + 1] : "unknown";
  return { type, ip, proto };
}
