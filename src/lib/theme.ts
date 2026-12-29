const KEY = "webrtc-curriculum-theme";

export type ThemePref = "light" | "dark" | "system";

export function readTheme(): ThemePref {
  const v = localStorage.getItem(KEY);
  if (v === "light" || v === "dark") return v;
  return "system";
}

export function applyTheme(pref: ThemePref): void {
  if (pref === "system") {
    document.documentElement.removeAttribute("data-theme");
    localStorage.removeItem(KEY);
  } else {
    document.documentElement.dataset.theme = pref;
    localStorage.setItem(KEY, pref);
  }
}

export function cycleTheme(): ThemePref {
  const current = readTheme();
  const next: ThemePref = current === "system" ? "light" : current === "light" ? "dark" : "system";
  applyTheme(next);
  return next;
}

export function themeLabel(pref: ThemePref): string {
  if (pref === "light") return "Theme: light";
  if (pref === "dark") return "Theme: dark";
  return "Theme: system";
}

export function bootTheme(): void {
  applyTheme(readTheme());
}
