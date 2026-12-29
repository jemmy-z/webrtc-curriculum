export interface VideoItem {
  id: string;
  title?: string;
  caption: string;
}

export function renderVideos(slot: HTMLElement, videos: VideoItem[]): void {
  slot.replaceChildren();
  if (!videos.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Video embeds will appear here once verified YouTube IDs are added.";
    slot.append(p);
    return;
  }
  for (const video of videos) {
    const fig = document.createElement("figure");
    fig.className = "card";
    const frame = document.createElement("div");
    frame.className = "video-frame";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(video.id)}`;
    iframe.title = video.title || video.caption;
    iframe.loading = "lazy";
    iframe.allow = "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    frame.append(iframe);
    const cap = document.createElement("figcaption");
    cap.textContent = video.caption;
    const a = document.createElement("a");
    a.className = "btn";
    a.href = `https://youtu.be/${encodeURIComponent(video.id)}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Open in YouTube";
    fig.append(frame, cap, a);
    slot.append(fig);
  }
}
