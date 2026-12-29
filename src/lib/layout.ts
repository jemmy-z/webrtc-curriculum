import { cycleTheme, themeLabel, readTheme, bootTheme } from "./theme";

bootTheme();

export function mountChrome(opts: {
  title: string;
  home?: boolean;
  prev?: { href: string; label: string };
  next?: { href: string; label: string };
}): HTMLElement {
  const app = document.getElementById("app");
  if (!app) throw new Error("missing #app");
  app.replaceChildren();

  const skip = document.createElement("a");
  skip.className = "skip";
  skip.href = "#main";
  skip.textContent = "Skip to content";

  const wrap = document.createElement("div");
  wrap.className = "wrap";

  const top = document.createElement("header");
  top.className = "topbar";
  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = "/";
  brand.textContent = "WebRTC curriculum";

  const nav = document.createElement("div");
  nav.className = "nav-row";
  const home = document.createElement("a");
  home.className = "btn";
  home.href = "/";
  home.textContent = "Home";
  const themeBtn = document.createElement("button");
  themeBtn.className = "btn";
  themeBtn.type = "button";
  themeBtn.textContent = themeLabel(readTheme());
  themeBtn.addEventListener("click", () => {
    themeBtn.textContent = themeLabel(cycleTheme());
  });
  nav.append(home, themeBtn);
  top.append(brand, nav);

  const main = document.createElement("main");
  main.id = "main";

  const foot = document.createElement("nav");
  foot.className = "footer-nav";
  foot.setAttribute("aria-label", "Module navigation");
  if (opts.prev) {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = opts.prev.href;
    a.textContent = opts.prev.label;
    foot.append(a);
  }
  const home2 = document.createElement("a");
  home2.className = "btn";
  home2.href = "/";
  home2.textContent = "Home";
  foot.append(home2);
  if (opts.next) {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = opts.next.href;
    a.textContent = opts.next.label;
    foot.append(a);
  }

  wrap.append(top, main, foot);
  app.append(skip, wrap);
  document.title = opts.title;
  return main;
}
