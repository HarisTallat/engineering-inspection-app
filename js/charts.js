/* ============================================================
   InspectPro — SVG Charts & Icons (zero dependencies)
   ============================================================ */

/* ---------- Icon set (inline SVG) ---------- */
const ICONS = {
  home:    '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>',
  chart:   '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  doc:     '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
  users:   '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 5.5a3 3 0 0 1 0 5.6M18 20c0-2.2-1-3.8-2.5-4.6"/>',
  user:    '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"/>',
  bell:    '<path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 14.5 18 8.5"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/>',
  check:   '<path d="M4 12.5 9.5 18 20 6.5"/>',
  alert:   '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17.5v.2"/>',
  clock:   '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  plus:    '<path d="M12 5v14M5 12h14"/>',
  search:  '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
  filter:  '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
  back:    '<path d="M15 5l-7 7 7 7"/>',
  more:    '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  camera:  '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.4"/>',
  image:   '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m5 18 5-5 4 3 3-3 2 2"/>',
  drop:    '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  roof:    '<path d="M3 12 12 4l9 8"/><path d="M6 11v8h12v-8"/>',
  grid:    '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  wrench:  '<path d="M15 6a4 4 0 0 0-5 5L4 17l3 3 6-6a4 4 0 0 0 5-5l-2.5 2.5L14 10l1.5-4z"/>',
  bolt:    '<path d="M13 3 4 14h6l-1 7 9-11h-6z"/>',
  logout:  '<path d="M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3"/><path d="M10 12H3M6 8l-4 4 4 4"/>',
  edit:    '<path d="M4 20h4L18.5 9.5a2 2 0 0 0-3-3L5 17z"/><path d="M13.5 6.5 17 10"/>',
  share:   '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="m8 11 8-4M8 13l8 4"/>',
  trash:   '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
  location:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>',
  phone:   '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mail:    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  star:    '<path d="M12 3l2.6 5.5 6 .8-4.3 4.2 1 6L12 16.8 6.7 19.5l1-6L3.4 9.3l6-.8z"/>',
  shield:  '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  moon:    '<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  globe:   '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>',
  download:'<path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/>',
  temp:    '<path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/>',
  ruler:   '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
  eye:     '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  help:    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7"/><path d="M12 17v.2"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  arrow:   '<path d="M4 12h15M13 6l6 6-6 6"/>',
  square:  '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  circleO: '<circle cx="12" cy="12" r="8"/>',
  textT:   '<path d="M5 6h14M12 6v13"/>',
  hash:    '<path d="M9 4 7 20M17 4l-2 16M5 9h15M4 15h15"/>',
  crop:    '<path d="M7 3v14a1 1 0 0 0 1 1h14M3 7h13a1 1 0 0 1 1 1v13"/>',
  undo:    '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2"/>',
  zoomin:  '<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6M20.5 20.5 17 17"/>',
  layers:  '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5M2 16.5 12 21.5l10-5"/>',
  copy:    '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  wifi_off:'<path d="M3 3l18 18M8.5 12.5a5 5 0 0 1 5-1M5 9a10 10 0 0 1 4-2.3M2 8.8A14 14 0 0 1 5.5 6"/><path d="M12 20v.2"/>',
  sync:    '<path d="M4 12a8 8 0 0 1 13-6l3 2M20 12a8 8 0 0 1-13 6l-3-2"/><path d="M20 4v4h-4M4 20v-4h4"/>',
};

function icon(name, size = 22, stroke = 2) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
}

/* ---------- Donut chart ---------- */
function donutChart(data, size = 150, thickness = 22) {
  const total = data.reduce((s, d) => s + d.v, 0);
  const r = (size - thickness) / 2;
  const cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = data.map(d => {
    const frac = d.v / total;
    const dash = frac * circ;
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.c}" stroke-width="${thickness}"
      stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" stroke-linecap="round"
      transform="rotate(-90 ${cx} ${cy})" style="transition:stroke-dasharray .9s cubic-bezier(.22,.61,.36,1)"/>`;
    offset += dash;
    return seg;
  }).join("");
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="${thickness}"/>
    ${rings}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="800" fill="var(--text)">${total}</text>
    <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-2)">TOTAL</text>
  </svg>`;
}

/* ---------- Bar chart ---------- */
function barChart(data, w = 320, h = 140) {
  const max = Math.max(...data.map(d => d.v)) * 1.15;
  const bw = w / data.length;
  const pad = bw * 0.32;
  const bars = data.map((d, i) => {
    const bh = (d.v / max) * (h - 28);
    const x = i * bw + pad / 2;
    const y = h - bh - 20;
    return `<rect x="${x}" y="${y}" width="${bw - pad}" height="${bh}" rx="6" fill="url(#barg)" style="transition:all .8s">
      </rect>
      <text x="${x + (bw - pad) / 2}" y="${h - 5}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-3)">${d.m}</text>
      <text x="${x + (bw - pad) / 2}" y="${y - 6}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-2)">${d.v}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}">
    <defs><linearGradient id="barg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#6366f1"/>
    </linearGradient></defs>${bars}</svg>`;
}

/* ---------- Area / line chart ---------- */
function areaChart(values, w = 320, h = 130) {
  const max = Math.max(...values) * 1.2, min = Math.min(...values) * 0.7;
  const range = max - min || 1;
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => [i * step, h - 18 - ((v - min) / range) * (h - 34)]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = line + ` L ${w} ${h} L 0 ${h} Z`;
  const dots = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#fff" stroke="#6366f1" stroke-width="2.5"/>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}">
    <defs><linearGradient id="areag" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(139,92,246,.35)"/><stop offset="100%" stop-color="rgba(99,102,241,0)"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#areag)"/>
    <path d="${line}" fill="none" stroke="url(#barg2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <defs><linearGradient id="barg2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/>
    </linearGradient></defs>
    ${dots}</svg>`;
}

/* ---------- Progress ring ---------- */
function ring(pct, size = 92, thickness = 9, color = "#6366f1", label = "") {
  const r = (size - thickness) / 2, cx = size / 2, circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="${thickness}"/>
    <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linecap="round"
      stroke-dasharray="${dash} ${circ}" transform="rotate(-90 ${cx} ${cx})" style="transition:stroke-dasharray 1s"/>
    <text x="${cx}" y="${cx - 1}" text-anchor="middle" font-size="19" font-weight="800" fill="var(--text)">${pct}%</text>
    <text x="${cx}" y="${cx + 14}" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--text-2)">${label}</text>
  </svg>`;
}
