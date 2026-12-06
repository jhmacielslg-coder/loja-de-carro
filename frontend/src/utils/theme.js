export const DEFAULT_THEME = {
  accentColor: "#e50914",
  backgroundColor: "#0b0b0f",
};

export const ACCENT_PRESETS = [
  { label: "Vermelho", color: "#e50914" },
  { label: "Azul", color: "#2563eb" },
  { label: "Esmeralda", color: "#10b981" },
  { label: "Laranja", color: "#f97316" },
  { label: "Dourado", color: "#eab308" },
  { label: "Roxo", color: "#8b5cf6" },
  { label: "Ciano", color: "#06b6d4" },
  { label: "Grafite", color: "#52525b" },
];

export const BACKGROUND_PRESETS = [
  { label: "Preto Padrão", color: "#0b0b0f" },
  { label: "Grafite", color: "#18181b" },
  { label: "Azul Noturno", color: "#0a1628" },
  { label: "Verde Profundo", color: "#071a14" },
  { label: "Vinho Escuro", color: "#1a0b10" },
  { label: "Branco Gelo", color: "#f4f6f9" },
  { label: "Cinza Claro", color: "#e5e7eb" },
];

export function normalizeHex(value, fallback) {
  const clean = String(value || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : fallback;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex, "#000000").slice(1);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

function mixHex(hexA, hexB, weightB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function applyStoreTheme({ accentColor, backgroundColor } = {}) {
  const accent = normalizeHex(accentColor, DEFAULT_THEME.accentColor);
  const bg = normalizeHex(backgroundColor, DEFAULT_THEME.backgroundColor);

  const accentRgb = hexToRgb(accent);
  const bgRgb = hexToRgb(bg);
  const bgLum = getLuminance(bg);
  const accentLum = getLuminance(accent);
  const isLightBg = bgLum > 0.45;

  const root = document.documentElement.style;
  root.setProperty("--accent", accent);
  root.setProperty(
    "--accent-hover",
    accentLum > 0.6 ? mixHex(accent, "#000000", 0.14) : mixHex(accent, "#ffffff", 0.16)
  );
  root.setProperty("--accent-dark", mixHex(accent, "#000000", 0.35));
  root.setProperty("--accent-contrast", accentLum > 0.46 ? "#111827" : "#ffffff");
  root.setProperty("--accent-soft", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16)`);
  root.setProperty("--accent-border", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.45)`);
  root.setProperty("--accent-glow", `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.36)`);

  root.setProperty("--bg", bg);
  root.setProperty("--bg-header", `rgba(${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b}, 0.92)`);

  if (isLightBg) {
    root.setProperty("--bg-elevated", "#ffffff");
    root.setProperty("--bg-soft", mixHex(bg, "#cbd5e1", 0.35));
    root.setProperty("--bg-chip", "rgba(15, 23, 42, 0.05)");
    root.setProperty("--border", "rgba(15, 23, 42, 0.14)");
    root.setProperty("--border-strong", "rgba(15, 23, 42, 0.28)");
    root.setProperty("--text", "#111827");
    root.setProperty("--text-strong", "#09090b");
    root.setProperty("--text-muted", "#4b5563");
    root.setProperty("--media-bg", "#e5e7eb");
    root.setProperty("--overlay-pill-bg", "rgba(255, 255, 255, 0.9)");
    root.setProperty("--overlay-pill-text", "#111827");
    root.setProperty(
      "--hero-bg",
      `radial-gradient(circle at top right, rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16), transparent 58%), linear-gradient(125deg, #ffffff 0%, ${mixHex(bg, "#dbe4ee", 0.45)} 80%)`
    );
    root.setProperty("--hero-badge-text", mixHex(accent, "#000000", 0.25));
    root.setProperty("--danger-text", "#991b1b");
    root.setProperty("--success-text", "#166534");
  } else {
    root.setProperty("--bg-elevated", mixHex(bg, "#ffffff", 0.055));
    root.setProperty("--bg-soft", mixHex(bg, "#ffffff", 0.095));
    root.setProperty("--bg-chip", "rgba(0, 0, 0, 0.32)");
    root.setProperty("--border", "rgba(255, 255, 255, 0.11)");
    root.setProperty("--border-strong", "rgba(255, 255, 255, 0.28)");
    root.setProperty("--text", "#f5f5f7");
    root.setProperty("--text-strong", "#ffffff");
    root.setProperty("--text-muted", "#a1a1aa");
    root.setProperty("--media-bg", mixHex(bg, "#ffffff", 0.08));
    root.setProperty("--overlay-pill-bg", "rgba(11, 11, 15, 0.84)");
    root.setProperty("--overlay-pill-text", "#f5f5f7");
    root.setProperty(
      "--hero-bg",
      `radial-gradient(circle at top right, rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.32), transparent 55%), linear-gradient(125deg, ${mixHex(bg, "#ffffff", 0.06)} 0%, ${bg} 75%)`
    );
    root.setProperty("--hero-badge-text", mixHex(accent, "#ffffff", 0.55));
    root.setProperty("--danger-text", "#fecaca");
    root.setProperty("--success-text", "#bbf7d0");
  }
}
