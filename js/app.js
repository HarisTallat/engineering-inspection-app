/* ============================================================
   InspectPro — App Shell, Router & Screens
   ============================================================ */

const state = { role: "engineer", tab: "home", stack: [], filter: "all", theme: "light", builderObs: null, lang: "en" };
const app = document.getElementById("app");
const INIT = {}; // post-render hooks keyed by screen name

/* ---------- Navigation core ---------- */
function nav(name, params = {}, opts = {}) {
  if (!opts.replace && !opts.back) state.stack.push({ name, params });
  render(name, params, opts.back ? "pop" : "enter");
}
function goBack() {
  if (state.stack.length > 1) { state.stack.pop(); const p = state.stack[state.stack.length - 1]; render(p.name, p.params, "pop"); }
}
function setTab(name, screen) { state.tab = name; state.stack = [{ name: screen, params: {} }]; render(screen, {}, "enter"); }

function render(name, params, anim) {
  const fn = SCREENS[name];
  if (!fn) return;
  const html = fn(params);
  app.innerHTML = html;
  if (state.lang === "ar") translateDOM(app);
  const scr = app.querySelector(".screen");
  if (scr) { scr.classList.add(anim === "pop" ? "pop" : "enter"); }
  app.scrollTop = 0;
  if (INIT[name]) requestAnimationFrame(() => INIT[name](params));
}

/* ---------- UI primitives ---------- */
function screen({ title, sub, body, nav: navBar = true, fab = "", back = false, solid = false, actions = "" }) {
  const header = title !== undefined ? `
    <div class="app-header ${solid ? "solid" : ""}">
      ${back ? `<div class="hicon" onclick="goBack()">${icon("back", 20)}</div>` : ""}
      <div style="flex:1">
        <h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ""}
      </div>
      ${actions}
    </div>` : "";
  return `<div class="screen">
    ${header}
    <div class="screen-body ${navBar ? "" : "no-nav"} stagger">${body}</div>
    ${fab}
    ${navBar ? bottomNav() : ""}
  </div>`;
}

function bottomNav() {
  // Single-role (Engineer) navigation — matches the SOW main navigation
  const items = [
    ["home", "Home", "engDashboard"], ["doc", "Reports", "engReports"],
    ["users", "Clients", "engClients"], ["user", "Profile", "profile"],
  ];
  return `<div class="bottom-nav">${items.map(([ic, label, scr]) =>
    `<div class="nav-item ${state.tab === scr ? "active" : ""}" onclick="setTab('${scr}','${scr}')">
      ${icon(ic, 23)}<span>${label}</span></div>`).join("")}</div>`;
}

function topActions() {
  return `<div class="hicon badge" onclick="nav('notifications')">${icon("bell", 20)}</div>
    <div class="avatar av-3" style="width:40px;height:40px;font-size:13px" onclick="nav('profile')">KA</div>`;
}

/* ---------- Overlays ---------- */
function openSheet(html) {
  const s = document.createElement("div");
  s.className = "scrim"; s.onclick = e => { if (e.target === s) closeOverlay(s); };
  s.innerHTML = `<div class="sheet"><div class="grip"></div>${html}</div>`;
  document.querySelector(".phone").appendChild(s);
  if (state.lang === "ar") translateDOM(s);
}
function openModal(html) {
  const s = document.createElement("div");
  s.className = "scrim center"; s.onclick = e => { if (e.target === s) closeOverlay(s); };
  s.innerHTML = `<div class="modal">${html}</div>`;
  document.querySelector(".phone").appendChild(s);
  if (state.lang === "ar") translateDOM(s);
}
function closeOverlay(el) { const s = el || document.querySelector(".scrim"); if (s) { s.style.animation = "fade .2s reverse"; setTimeout(() => s.remove(), 180); } }
function closeAll() { document.querySelectorAll(".scrim").forEach(s => s.remove()); }

function toast(msg, ic = "check") {
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const m = state.lang === "ar" ? trText(msg) : msg;
  const t = document.createElement("div");
  t.className = "toast"; t.innerHTML = `${icon(ic, 18)}<span>${m}</span>`;
  document.querySelector(".phone").appendChild(t);
  setTimeout(() => { t.style.animation = "toastIn .25s reverse"; setTimeout(() => t.remove(), 240); }, 2200);
}

/* ---------- App start & theme ---------- */
function startApp() {
  state.role = "engineer";
  state.tab = "engDashboard";
  state.stack = [{ name: "engDashboard", params: {} }]; // seed root so back always returns home
  render("engDashboard", {}, "enter");
}
function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  document.querySelector(".phone").classList.toggle("dark", state.theme === "dark");
  toast(state.theme === "dark" ? "Dark mode enabled" : "Light mode enabled", "moon");
}

/* ---------- Reusable pieces ---------- */
function statCard(ic, tint, val, cap, trend) {
  return `<div class="stat">
    <div class="ico ${tint}">${icon(ic, 20)}</div>
    <div class="val">${val}</div><div class="cap">${cap}</div>
    ${trend ? `<div class="trend ${trend.d}">${icon(trend.d === "up" ? "chart" : "chart", 12)} ${trend.t}</div>` : ""}
  </div>`;
}
function sevChip(s) { const m = { high: "High", medium: "Medium", low: "Low" }; return `<span class="chip ${s}"><span class="dot"></span>${m[s]}</span>`; }
function statusChip(s) {
  const m = { pending: ["pending", "Pending"], approved: ["approved", "Approved"], review: ["review", "In Review"], draft: ["draft", "Draft"], rejected: ["rejected", "Rejected"] };
  const [c, l] = m[s] || ["draft", s]; return `<span class="chip ${c}">${l}</span>`;
}
function reportItem(r) {
  return `<div class="list-item" onclick="openReport('${r.id}')">
    <div class="thumb" style="background:${r.cover}">${icon("building", 22)}</div>
    <div class="li-main">
      <div class="t">${r.type} · ${r.district}</div>
      <div class="s">${r.client} · ${r.id}</div>
    </div>
    <div class="li-end">${statusChip(r.status)}<span class="small muted">${r.observations} obs</span></div>
  </div>`;
}
function legend(data) {
  return `<div style="display:flex;flex-direction:column;gap:9px">${data.map(d =>
    `<div class="row-between"><div style="display:flex;align-items:center;gap:8px">
      <span style="width:10px;height:10px;border-radius:3px;background:${d.c}"></span>
      <span class="small" style="font-weight:600">${d.label}</span></div>
      <span class="small muted" style="font-weight:700">${d.v}%</span></div>`).join("")}</div>`;
}

/* ============================================================
   SCREENS
   ============================================================ */
const SCREENS = {};

/* ---------- Splash ---------- */
SCREENS.splash = () => `<div class="screen" style="background:var(--brand-grad);justify-content:center;align-items:center;color:#fff">
  <div style="text-align:center;animation:popIn .6s">
    <div style="width:96px;height:96px;border-radius:28px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25);display:grid;place-items:center;margin:0 auto 22px;backdrop-filter:blur(8px)">
      ${icon("shield", 46)}</div>
    <div style="font-size:30px;font-weight:850;letter-spacing:-1px">InspectPro</div>
    <div style="opacity:.85;font-weight:500;margin-top:6px">Building Inspection Suite</div>
    <div style="margin-top:34px"><div class="skeleton" style="width:120px;height:4px;margin:0 auto;background:rgba(255,255,255,.4)"></div></div>
  </div></div>`;

/* ---------- Login ---------- */
SCREENS.login = () => `<div class="screen" style="justify-content:center;padding:26px">
  <div id="loginCard" style="animation:fadeUp .5s">
    <div style="width:60px;height:60px;border-radius:18px;background:var(--brand-grad);display:grid;place-items:center;color:#fff;margin-bottom:20px;box-shadow:var(--shadow-brand)">${icon("shield", 30)}</div>
    <h1 style="font-size:27px;font-weight:850;letter-spacing:-.8px">Welcome back</h1>
    <p class="muted mt8" style="font-size:14px">Sign in to continue to InspectPro.</p>
    <div style="margin-top:24px">
      <div class="field"><label>Username</label>
        <div style="position:relative">
          <span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--text-3)">${icon("user", 18)}</span>
          <input id="loginUser" value="demo" autocapitalize="off" autocorrect="off" style="padding-left:42px" onkeydown="if(event.key==='Enter')doLogin()">
        </div>
      </div>
      <div class="field"><label>Password</label>
        <div style="position:relative">
          <span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--text-3)">${icon("shield", 18)}</span>
          <input id="loginPass" type="password" value="demo" style="padding-left:42px;padding-right:44px" onkeydown="if(event.key==='Enter')doLogin()">
          <span id="pwToggle" onclick="togglePass()" style="position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--text-3);cursor:pointer">${icon("eye", 18)}</span>
        </div>
      </div>
      <div class="row-between" style="margin:-4px 2px 16px">
        <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--text-2);cursor:pointer"><input type="checkbox" checked style="width:auto;accent-color:var(--brand-1)"> Remember me</label>
        <span class="link" style="font-size:12.5px;color:var(--brand-1);font-weight:650;cursor:pointer" onclick="toast('Password reset link sent','mail')">Forgot password?</span>
      </div>
      <button class="btn btn-primary" onclick="doLogin()">Sign In</button>
    </div>
    <div class="card" style="background:var(--brand-soft);border:none;margin-top:16px;display:flex;align-items:center;gap:10px;padding:12px 14px">
      ${icon("shield", 17)}<span class="small" style="font-weight:600">Demo access — username <b>demo</b> · password <b>demo</b></span>
    </div>
    <p class="small muted" style="text-align:center;margin-top:26px">Secured with Firebase Authentication</p>
  </div></div>`;

function togglePass() {
  const i = document.getElementById("loginPass"), t = document.getElementById("pwToggle");
  if (!i) return;
  i.type = i.type === "password" ? "text" : "password";
  t.style.color = i.type === "text" ? "var(--brand-1)" : "var(--text-3)";
}
function doLogin() {
  const u = (document.getElementById("loginUser").value || "").trim();
  const p = document.getElementById("loginPass").value || "";
  if (u === "demo" && p === "demo") { toast("Welcome back, Khalid", "check"); startApp(); }
  else {
    toast("Invalid username or password", "alert");
    const c = document.getElementById("loginCard");
    if (c) { c.style.animation = "none"; requestAnimationFrame(() => { c.style.animation = "shake .4s"; }); }
  }
}
function signOut() { state.stack = []; render("login", {}, "enter"); }

/* ============================================================
   ENGINEER
   ============================================================ */
SCREENS.engDashboard = () => {
  const me = DB.engineers[0];
  const k = DB.kpi;
  return screen({
    title: `Hi, ${me.name.split(" ")[0]} 👋`, sub: "Inspection overview",
    actions: topActions(),
    fab: `<button class="fab" onclick="nav('newReport')">${icon("plus", 26)}</button>`,
    body: `
      <div class="hero">
        <div class="label">Reports this month</div>
        <div class="big">${DB.monthlyReports[DB.monthlyReports.length - 1].v}</div>
        <div class="row"><div class="pill">▲ 18% vs last month</div><div class="pill">${k.totalReports} total</div></div>
      </div>
      <div class="stat-grid mt16">
        ${statCard("doc", "tint-indigo", k.totalReports, "Total Reports", { d: "up", t: "12%" })}
        ${statCard("users", "tint-green", k.totalClients, "Total Clients", { d: "up", t: "6%" })}
        ${statCard("chart", "tint-orange", "SAR " + k.monthlyRevenue + "K", "Monthly Revenue", { d: "up", t: "18%" })}
        ${statCard("clock", "tint-blue", k.avgPrepTime + "h", "Avg Prep Time", { d: "down", t: "0.4h" })}
      </div>
      <div class="section-title"><h3>Quick Actions</h3></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        ${quickAction("plus", "tint-indigo", "New Report", "nav('newReport')")}
        ${quickAction("camera", "tint-green", "Capture Photo", "openCamera()")}
        ${quickAction("grid", "tint-orange", "Templates", "openTemplates()")}
        ${quickAction("users", "tint-blue", "Clients", "setTab('engClients','engClients')")}
      </div>
      <div class="section-title"><h3>Reports Trend</h3></div>
      <div class="card">${barChart(DB.monthlyReports)}</div>
      <div class="section-title"><h3>Recent Reports</h3><span class="link" onclick="setTab('engReports','engReports')">See all</span></div>
      <div class="list">${DB.reports.slice(0, 3).map(reportItem).join("")}</div>
    `,
  });
};
function quickAction(ic, tint, label, action) {
  return `<div class="card tap" style="padding:16px" onclick="${action}">
    <div class="ico ${tint}" style="width:42px;height:42px;border-radius:13px;display:grid;place-items:center;margin-bottom:10px">${icon(ic, 21)}</div>
    <div style="font-weight:700;font-size:14px">${label}</div></div>`;
}

SCREENS.engReports = () => {
  const list = state.filter === "all" ? DB.reports : DB.reports.filter(r => r.status === state.filter);
  const chips = [["all", "All"], ["draft", "Draft"], ["pending", "Pending"], ["review", "In Review"], ["approved", "Approved"]];
  return screen({
    title: "Previous Reports", sub: `${DB.reports.length} inspections`,
    actions: `<div class="hicon" onclick="openFilter()">${icon("filter", 20)}</div>`,
    fab: `<button class="fab" onclick="nav('newReport')">${icon("plus", 26)}</button>`,
    body: `
      <div class="search" onclick="openSearch()"><span class="muted">${icon("search", 18)}</span><input placeholder="Search by client, report no, address" readonly></div>
      <div style="display:flex;gap:8px;overflow-x:auto;margin:14px 0 6px;scrollbar-width:none">
        ${chips.map(([v, l]) => `<button class="chip ${state.filter === v ? "review" : "draft"}" style="white-space:nowrap;cursor:pointer;padding:8px 14px" onclick="setFilter('${v}')">${l}</button>`).join("")}
      </div>
      <div class="list mt8">${list.length ? list.map(reportItem).join("") : emptyState("No reports", "Try a different filter.")}</div>
    `,
  });
};
function setFilter(v) { state.filter = v; render("engReports", {}, "enter"); }

SCREENS.engClients = () => screen({
  title: "Clients", sub: `${DB.clients.length} active clients`,
  actions: `<div class="hicon" onclick="addClient()">${icon("plus", 20)}</div>`,
  fab: `<button class="fab" onclick="addClient()">${icon("plus", 26)}</button>`,
  body: `
    <div class="search"><span class="muted">${icon("search", 18)}</span><input placeholder="Search clients"></div>
    <p class="small muted" style="margin:12px 4px 0">Tap a client to view, edit or delete.</p>
    <div class="list mt8">${DB.clients.length ? DB.clients.map((c, i) => `
      <div class="list-item" onclick="openClientSheet(${i})">
        <div class="avatar av-${(i % 5) + 1}">${clientInitials(c.name)}</div>
        <div class="li-main"><div class="t">${c.name}</div><div class="s">${icon("phone", 11)} ${c.phone}</div></div>
        <div class="li-end"><span class="chip draft">${c.properties} properties</span><span class="small muted">${c.city}</span></div>
      </div>`).join("") : emptyState("No clients yet", "Tap + to add your first client.")}</div>
  `,
});
function clientInitials(name) { return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase(); }
function reClients() { render("engClients", {}, "enter"); }

// View / actions sheet for a single client
function openClientSheet(i) {
  const c = DB.clients[i];
  const reports = DB.reports.filter(r => r.client === c.name).length;
  openSheet(`
    <div style="display:flex;align-items:center;gap:13px;margin-bottom:4px">
      <div class="avatar av-${(i % 5) + 1}" style="width:54px;height:54px;font-size:18px">${clientInitials(c.name)}</div>
      <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:17px">${c.name}</div>
        <div class="small muted">${icon("phone", 11)} ${c.phone} · ${c.city}</div></div>
    </div>
    <div class="card" style="display:flex;justify-content:space-around;text-align:center;margin:14px 0">
      <div><div style="font-weight:800;font-size:18px">${c.properties}</div><div class="small muted">Properties</div></div>
      <div><div style="font-weight:800;font-size:18px">${reports}</div><div class="small muted">Reports</div></div>
      <div><div style="font-weight:800;font-size:18px">${c.city}</div><div class="small muted">City</div></div>
    </div>
    <div class="card" style="padding:6px 0">
      ${menuRow("plus", "New Inspection for Client", "closeAll();nav('newReport')")}
      ${menuRow("phone", "Call Client", `closeAll();toast('Calling ${c.name.split(" ")[0]}','phone')`)}
      ${menuRow("edit", "Edit Client", `editClient(${i})`)}
      ${menuRow("trash", "Delete Client", `deleteClient(${i})`, true)}
    </div>`);
}

function addClient() {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Add Client</h3>
    <div class="field"><label>Client Name</label><input id="clName" placeholder="e.g. Abdullah Al-Rashid"></div>
    <div class="field"><label>Phone Number</label><input id="clPhone" placeholder="+966 5X XXX XXXX"></div>
    <div class="field"><label>City</label><input id="clCity" placeholder="Riyadh"></div>
    <button class="btn btn-primary" onclick="commitAddClient()">Save Client</button>`);
}
function commitAddClient() {
  const name = (document.getElementById("clName").value || "New Client").trim();
  const phone = (document.getElementById("clPhone").value || "+966 5X XXX XXXX").trim();
  const city = (document.getElementById("clCity").value || "Riyadh").trim();
  DB.clients.push({ id: "c" + (DB.clients.length + 1), name, phone, city, properties: 1 });
  closeAll(); reClients(); toast(`"${name}" added`, "check");
}

function editClient(i) {
  const c = DB.clients[i];
  closeAll();
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Edit Client</h3>
    <div class="field"><label>Client Name</label><input id="clName" value="${c.name}"></div>
    <div class="field"><label>Phone Number</label><input id="clPhone" value="${c.phone}"></div>
    <div class="field"><label>City</label><input id="clCity" value="${c.city}"></div>
    <button class="btn btn-primary" onclick="commitEditClient(${i})">Save Changes</button>`);
}
function commitEditClient(i) {
  const c = DB.clients[i];
  c.name = (document.getElementById("clName").value || c.name).trim();
  c.phone = (document.getElementById("clPhone").value || c.phone).trim();
  c.city = (document.getElementById("clCity").value || c.city).trim();
  closeAll(); reClients(); toast("Client updated", "check");
}

function deleteClient(i) {
  const c = DB.clients[i];
  closeAll();
  openModal(`
    <div style="width:66px;height:66px;border-radius:20px;background:var(--red-soft);color:var(--red);margin:0 auto 16px;display:grid;place-items:center">${icon("trash", 28)}</div>
    <h3 style="font-size:18px;font-weight:800">Delete Client?</h3>
    <p class="muted small mt8">"${c.name}" and their details will be removed. This cannot be undone.</p>
    <div style="display:flex;gap:10px;margin-top:18px">
      <button class="btn btn-ghost" onclick="closeAll()">Cancel</button>
      <button class="btn btn-danger" onclick="confirmDeleteClient(${i})">Delete</button>
    </div>`);
}
function confirmDeleteClient(i) {
  const n = DB.clients[i].name;
  DB.clients.splice(i, 1);
  closeAll(); reClients(); toast(`"${n}" deleted`, "trash");
}

/* ---------- New Report (multi-step form) ---------- */
SCREENS.newReport = () => { state.builderObs = defaultBuilderObs(); return screen({
  title: "New Inspection", sub: "Step 1 of 3 · Property details", back: true, nav: false,
  body: `
    <div class="bar-track" style="margin-bottom:20px"><div class="bar-fill" style="width:33%"></div></div>
    <div class="field"><label>Client</label>
      <select>${DB.clients.map(c => `<option>${c.name}</option>`).join("")}</select></div>
    <div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>City</label><input value="Riyadh"></div>
      <div class="field" style="flex:1"><label>District</label><input value="Al-Olaya"></div></div>
    <div class="field"><label>Property Address</label><input placeholder="Street, building, unit"></div>
    <div class="field"><label>Property Type</label>
      <select><option>Villa</option><option>Apartment</option><option>Duplex</option><option>Residential Building</option><option>Commercial Building</option></select></div>
    <div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>Area (sqm)</label><input type="number" value="620"></div>
      <div class="field" style="flex:1"><label>Floors</label><input type="number" value="2"></div></div>
    <div class="field"><label>Inspection Date</label><input type="date" value="2026-07-04"></div>
    <div class="card" style="background:var(--brand-soft);border:none;display:flex;align-items:center;gap:10px;margin-bottom:16px">
      ${icon("doc", 18)}<span class="small" style="font-weight:600">Report No. will be <b>RPT-2026-000126</b></span></div>
    <button class="btn btn-primary" onclick="nav('reportBuilder')">Continue to Observations</button>
  `,
}); };
SCREENS.reportBuilder = () => {
  const obs = state.builderObs || (state.builderObs = defaultBuilderObs());
  return screen({
    title: "Observations", sub: "Step 2 of 3 · Add findings", back: true, nav: false,
    fab: `<button class="fab" style="bottom:100px" onclick="addObservation()">${icon("plus", 26)}</button>`,
    body: `
      <div class="bar-track" style="margin-bottom:20px"><div class="bar-fill" style="width:66%"></div></div>
      <div class="row-between"><h3 style="font-size:15px;font-weight:750">Findings (${obs.length})</h3><span class="link" onclick="openTemplates()">Use template</span></div>
      <p class="small muted" style="margin:6px 4px 0">Reorder, duplicate or remove findings before generating.</p>
      <div class="list mt12">${obs.length ? obs.map(builderObsCard).join("") : emptyState("No observations yet", "Tap Add to record your first finding.")}</div>
      <button class="btn btn-ghost mt16" onclick="addObservation()">${icon("plus", 18)} Add Observation</button>
      <button class="btn btn-primary mt12" onclick="publishReport()">Review & Generate PDF</button>
    `,
  });
};
function defaultBuilderObs() {
  return [
    { title: "Structural crack in column C-14", cat: "Structural Elements", sev: "high", cls: "Critical", cost: 18500 },
    { title: "Minor plumbing leak — bathroom", cat: "Plumbing", sev: "medium", cls: "Minor", cost: 850 },
  ];
}
function builderObsCard(o, i) {
  return `<div class="card" style="padding:14px">
    <div class="row-between"><div style="font-weight:700;font-size:14px;flex:1;padding-right:8px">${o.title}</div>${sevChip(o.sev)}</div>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
      <span class="chip draft">${o.cat}</span><span class="chip review">${o.cls}</span>
      ${o.cost ? `<span class="chip approved">SAR ${o.cost.toLocaleString()}</span>` : ""}</div>
    <div class="reorder-btns">
      <div class="mini-btn" style="transform:rotate(-90deg)" onclick="moveObs(${i},-1)">${icon("chevron", 15)}</div>
      <div class="mini-btn" style="transform:rotate(90deg)" onclick="moveObs(${i},1)">${icon("chevron", 15)}</div>
      <div class="mini-btn" onclick="dupObs(${i})">${icon("copy", 15)}</div>
      <div class="mini-btn danger" onclick="delObs(${i})">${icon("trash", 15)}</div>
    </div>
  </div>`;
}
function reBuild() { render("reportBuilder", {}, "enter"); }
function moveObs(i, d) { const a = state.builderObs, j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; reBuild(); }
function dupObs(i) { const o = state.builderObs[i]; state.builderObs.splice(i + 1, 0, { ...o, title: o.title + " (copy)" }); reBuild(); toast("Observation duplicated", "copy"); }
function delObs(i) { state.builderObs.splice(i, 1); reBuild(); toast("Observation removed", "trash"); }
function commitObs() { closeAll(); (state.builderObs || (state.builderObs = defaultBuilderObs())).push({ title: "Roof waterproofing failure", cat: "Waterproofing", sev: "high", cls: "Major", cost: 27000 }); reBuild(); toast("Observation added", "check"); }
function addObservation() {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">New Observation</h3>
    <div class="field"><label>Observation Title</label><input placeholder="e.g. Roof waterproofing failure"></div>
    <div class="field"><label>Category</label><select>${DB.catList.map(c => `<option>${c}</option>`).join("")}</select></div>
    <div class="field"><label>Severity</label>
      <div style="display:flex;gap:8px">
        <button class="chip high" style="flex:1;justify-content:center;padding:11px;cursor:pointer">High</button>
        <button class="chip medium" style="flex:1;justify-content:center;padding:11px;cursor:pointer">Medium</button>
        <button class="chip low" style="flex:1;justify-content:center;padding:11px;cursor:pointer">Low</button>
      </div></div>
    <div class="field"><label>Classification</label><select><option>Critical</option><option>Major</option><option>Minor</option><option>Cosmetic</option><option>Preventive Maintenance</option></select></div>
    <div class="field"><label>Professional Recommendation</label><textarea placeholder="Recommended corrective action..."></textarea></div>
    <div style="display:flex;gap:10px"><div class="field" style="flex:1"><label>Est. Repair Cost</label><input placeholder="SAR"></div>
      <div class="field" style="flex:1"><label>Crack Width (mm)</label><input placeholder="0.0"></div></div>
    <div class="row8" style="display:flex;gap:8px;margin-bottom:14px">
      <button class="btn btn-ghost btn-sm" style="flex:1" onclick="openCamera()">${icon("camera", 16)} Camera</button>
      <button class="btn btn-ghost btn-sm" style="flex:1" onclick="toast('Gallery opened','image')">${icon("image", 16)} Gallery</button>
    </div>
    <button class="btn btn-primary" onclick="commitObs()">Add Observation</button>`);
}
function publishReport() {
  openModal(`<div style="width:70px;height:70px;border-radius:22px;background:var(--brand-grad);margin:0 auto 16px;display:grid;place-items:center;color:#fff">${icon("doc", 32)}</div>
    <h3 style="font-size:18px;font-weight:800">Generate Report</h3>
    <p class="muted small mt8">A bilingual (Arabic / English) PDF will be prepared with cover page, table of contents and executive summary.</p>
    <button class="btn btn-primary mt16" onclick="closeAll();openReport('RPT-2026-000125')">Generate PDF Report</button>
    <button class="btn btn-ghost mt8" onclick="closeAll();toast('Saved as draft','doc')">Save as Draft</button>`);
}

/* ============================================================
   SHARED — Report detail, notifications, profile, settings
   ============================================================ */
function openReport(id) { closeAll(); nav("reportDetail", { id }); }
SCREENS.reportDetail = ({ id }) => {
  const r = DB.reports.find(x => x.id === id) || DB.reports[0];
  return screen({
    nav: false, back: false,
    body: `
      <div style="position:relative;margin:-96px -18px 0;height:210px;background:linear-gradient(135deg,${r.cover},#a855f7);border-radius:0 0 28px 28px;padding:58px 20px 0;color:#fff">
        <div style="display:flex;justify-content:space-between">
          <div class="hicon" style="background:rgba(255,255,255,.2);border:none;color:#fff" onclick="goBack()">${icon("back", 20)}</div>
          <div class="hicon" style="background:rgba(255,255,255,.2);border:none;color:#fff" onclick="openReportMenu('${r.id}')">${icon("more", 20)}</div>
        </div>
        <div style="margin-top:14px">
          <div style="display:flex;gap:8px;align-items:center"><span class="chip" style="background:rgba(255,255,255,.22);color:#fff">${r.type}</span>${statusChip(r.status)}</div>
          <div style="font-size:21px;font-weight:800;margin-top:8px">${r.district}, ${r.city}</div>
          <div style="opacity:.9;font-size:13px">${r.id} · ${r.date}</div>
        </div>
      </div>

      <div class="card mt16" style="display:flex;justify-content:space-around;text-align:center">
        <div><div style="font-weight:820;font-size:19px">${r.observations}</div><div class="small muted">Observations</div></div>
        <div><div style="font-weight:820;font-size:19px;color:var(--red)">${r.critical}</div><div class="small muted">Critical</div></div>
        <div><div style="font-weight:820;font-size:19px">${r.photos}</div><div class="small muted">Photos</div></div>
        <div><div style="font-weight:820;font-size:19px;color:var(--green)">${r.rating.split(" ")[0]}</div><div class="small muted">Rating</div></div>
      </div>

      <div class="card mt12" style="display:flex;flex-direction:column;gap:2px">
        ${infoRow("user", "Client", r.client)}
        ${infoRow("shield", "Engineer", r.engineer)}
        ${infoRow("location", "Address", r.address)}
        ${infoRow("building", "Area / Floors", r.area + " sqm · " + r.floors + " floors")}
      </div>

      <div class="section-title"><h3>Observations</h3><span class="chip high">${r.critical} critical</span></div>
      <div class="list">${r.obs.map((o, i) => `
        <div class="card tap" style="padding:14px" onclick="openObs('${r.id}',${i})">
          <div class="row-between"><div style="font-weight:700;font-size:14px;flex:1;padding-right:8px">${o.title}</div>${sevChip(o.sev)}</div>
          <div style="display:flex;gap:6px;margin-top:9px;flex-wrap:wrap">
            <span class="chip draft">${o.cat}</span><span class="chip review">${o.cls}</span>
            ${o.cost ? `<span class="chip approved">SAR ${o.cost.toLocaleString()}</span>` : ""}</div>
        </div>`).join("")}</div>

      <div class="section-title"><h3>Executive Summary</h3></div>
      <div class="card">
        <div class="row-between small"><span class="muted">Property Rating</span><b>${r.rating}</b></div>
        <div class="bar-track mt12"><div class="bar-fill" style="width:${ratingPct(r.rating)}%"></div></div>
        <p class="small muted mt12">${execSummary(r)}</p>
      </div>

      <div style="display:flex;gap:10px;margin-top:20px">
        <button class="btn btn-ghost" onclick="sharePdf('${r.id}')">${icon("share", 18)} Share</button>
        <button class="btn btn-primary" onclick="viewPdf('${r.id}')">${icon("eye", 18)} View PDF</button>
      </div>
      <button class="btn btn-soft mt12" onclick="toast('Opening editor for ${r.id}','edit')">${icon("edit", 18)} Edit Report</button>
    `,
  });
};
function ratingPct(r) { return { "Excellent": 100, "Very Good": 82, "Good": 64, "Fair": 44, "Poor": 22 }[r] || 60; }
function execSummary(r) {
  if (state.lang === "ar") {
    const t = AR[r.type] || r.type;
    return `يعرض هذا الـ${t} ${r.critical} ملاحظة حرجة تتطلب اهتمامًا فوريًا. رُتِّبت أولويات الإصلاح حسب الخطورة، مع تفصيل الإجراءات التصحيحية لكل ملاحظة.`;
  }
  return `This ${r.type.toLowerCase()} presents ${r.critical} critical finding(s) requiring immediate attention. Estimated remediation prioritised by severity. Full corrective actions detailed per observation.`;
}

function openObs(id, i) {
  const r = DB.reports.find(x => x.id === id); const o = r.obs[i];
  const measures = [];
  if (o.crack) measures.push(["ruler", "Crack Width", o.crack + " mm"]);
  if (o.moist) measures.push(["drop", "Moisture", o.moist + " %"]);
  if (o.temp) measures.push(["temp", "Temperature", o.temp + " °C"]);
  if (o.volt) measures.push(["bolt", "Voltage", o.volt + " V"]);
  if (o.current) measures.push(["bolt", "Current", o.current + " A"]);
  if (o.thermal) measures.push(["temp", "Thermal", o.thermal + " °C"]);
  openSheet(`
    <div class="row-between"><h3 style="font-weight:800;font-size:17px;flex:1;padding-right:8px">${o.title}</h3>${sevChip(o.sev)}</div>
    <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><span class="chip draft">${o.cat}</span><span class="chip review">${o.cls}</span></div>
    <div class="photo-grid mt16">
      ${[0, 1, 2].map(n => `<div class="photo" style="background:linear-gradient(135deg,${["#64748b", "#475569", "#334155"][n]},#1e293b)" onclick="closeAll();nav('annotate')">
        <div style="position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,.5)">${icon("image", 22)}</div>
        <div style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,.5);color:#fff;border-radius:8px;padding:3px 6px;font-size:9px;font-weight:600;display:flex;align-items:center;gap:3px">${icon("edit", 11)} Annotate</div>
        ${n === 0 ? `<div style="position:absolute;top:8px;right:8px;width:22px;height:22px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700">1</div>` : ""}
      </div>`).join("")}
    </div>
    ${measures.length ? `<div class="section-title" style="margin:16px 4px 10px"><h3 style="font-size:14px">Measurements</h3></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${measures.map(m => `<div class="card" style="text-align:center;padding:12px">
        <div class="ico tint-indigo" style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;margin:0 auto 6px">${icon(m[0], 17)}</div>
        <div style="font-weight:800;font-size:15px">${m[2]}</div><div class="small muted">${m[1]}</div></div>`).join("")}</div>` : ""}
    <div class="section-title" style="margin:16px 4px 8px"><h3 style="font-size:14px">Recommendation</h3></div>
    <p class="small muted">${o.rec}</p>
    ${o.cost ? `<div class="card mt12 row-between" style="padding:14px"><span class="small muted">Estimated Repair Cost</span><b style="font-size:16px">SAR ${o.cost.toLocaleString()}</b></div>` : ""}
    <button class="btn btn-primary mt16" onclick="closeAll()">Close</button>`);
}
function openReportMenu(id) {
  openSheet(`<h3 style="font-weight:800;font-size:16px;margin-bottom:12px">Report Actions</h3>
    ${menuRow("eye", "View PDF", `closeAll();viewPdf('${id}')`)}
    ${menuRow("share", "Share Report", `closeAll();sharePdf('${id}')`)}
    ${menuRow("edit", "Edit Report", `closeAll();toast('Editing ${id}','edit')`)}
    ${menuRow("download", "Download PDF", `closeAll();toast('PDF downloaded','download')`)}
    ${menuRow("trash", "Delete Report", `closeAll();toast('Report deleted','trash')`, true)}`);
}
function viewPdf(id) {
  const r = DB.reports.find(x => x.id === id) || DB.reports[0];
  if (state.lang === "ar") return viewPdfAr(r, id);
  openModal(`
    <div style="text-align:left">
      <div class="row-between" style="margin-bottom:14px"><b style="font-size:15px">PDF Preview</b><span class="hicon" style="width:32px;height:32px" onclick="closeAll()">${icon("plus", 16)}</span></div>
      <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:16px;box-shadow:var(--shadow);color:#12141d">
        <div style="height:6px;width:60px;background:${r.cover};border-radius:6px;margin-bottom:12px"></div>
        <div style="font-size:15px;font-weight:800">Engineering Inspection Report</div>
        <div style="font-size:11px;color:#5b6072;margin-top:2px">${r.id} · ${r.date}</div>
        <div style="display:flex;gap:12px;margin-top:14px;font-size:10px" dir="rtl">
          <div style="flex:1;text-align:right;border-right:2px solid ${r.cover};padding-right:8px">تقرير فحص هندسي<br><span style="color:#9aa0b4">${r.type}</span></div>
        </div>
        <div style="margin-top:14px;font-size:11px;color:#5b6072;line-height:1.7">
          <div style="display:flex;justify-content:space-between"><span>Client</span><b style="color:#12141d">${r.client}</b></div>
          <div style="display:flex;justify-content:space-between"><span>Observations</span><b style="color:#12141d">${r.observations}</b></div>
          <div style="display:flex;justify-content:space-between"><span>Property Rating</span><b style="color:#12141d">${r.rating}</b></div>
        </div>
        <div style="margin-top:12px;font-size:9.5px;color:#9aa0b4;font-weight:700;letter-spacing:.4px">CONTENTS</div>
        <div style="margin-top:5px;font-size:10px;color:#5b6072;line-height:1.7">
          <div style="display:flex;justify-content:space-between"><span>1 · Cover & Property Details</span><span>01</span></div>
          <div style="display:flex;justify-content:space-between"><span>2 · Observations (${r.observations})</span><span>02</span></div>
          <div style="display:flex;justify-content:space-between"><span>3 · Executive Summary</span><span>${String(r.observations + 2).padStart(2, "0")}</span></div>
          <div style="display:flex;justify-content:space-between"><span>4 · Disclaimer & Signature</span><span>${String(r.observations + 3).padStart(2, "0")}</span></div>
        </div>
        <div style="margin-top:10px;padding:8px 10px;background:#f8f9fd;border-radius:8px;font-size:8.5px;color:#9aa0b4;line-height:1.5">
          <b style="color:#5b6072">Disclaimer:</b> This report reflects conditions visible at the time of inspection and does not guarantee latent defects. Findings are advisory and prepared per SCE professional standards.
        </div>
        <div style="margin-top:12px;height:1px;background:#eceef4"></div>
        <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:9px;color:#9aa0b4">Eng. ${r.engineer}<br>SCE Certified · Stamped</div>
          <div style="width:40px;height:40px;border-radius:50%;border:2px dashed ${r.cover};display:grid;place-items:center;color:${r.cover};font-size:8px;font-weight:700">STAMP</div>
        </div>
      </div>
      <button class="btn btn-primary mt16" onclick="closeAll();sharePdf('${id}')">Share Report</button>
    </div>`);
}
// Fully Arabic RTL PDF preview
function viewPdfAr(r, id) {
  const type = AR[r.type] || r.type, client = AR[r.client] || r.client, eng = AR[r.engineer] || r.engineer, rating = AR[r.rating] || r.rating;
  openModal(`
    <div style="text-align:right" dir="rtl" data-no-tr>
      <div class="row-between" style="margin-bottom:14px"><b style="font-size:15px;font-family:'Cairo'">معاينة PDF</b><span class="hicon" style="width:32px;height:32px" onclick="closeAll()">${icon("plus", 16)}</span></div>
      <div dir="rtl" style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:16px;box-shadow:var(--shadow);color:#12141d;font-family:'Cairo',sans-serif;text-align:right">
        <div style="height:6px;width:60px;background:${r.cover};border-radius:6px;margin-bottom:12px;margin-right:auto;margin-left:0"></div>
        <div style="font-size:15px;font-weight:800">تقرير فحص هندسي</div>
        <div style="font-size:11px;color:#5b6072;margin-top:2px">${r.id} · ${r.date}</div>
        <div style="display:flex;gap:12px;margin-top:14px;font-size:10px">
          <div style="flex:1;text-align:right;border-right:2px solid ${r.cover};padding-right:8px">Engineering Inspection Report<br><span style="color:#9aa0b4">${type}</span></div>
        </div>
        <div style="margin-top:14px;font-size:11px;color:#5b6072;line-height:1.7">
          <div style="display:flex;justify-content:space-between"><span>العميل</span><b style="color:#12141d">${client}</b></div>
          <div style="display:flex;justify-content:space-between"><span>عدد الملاحظات</span><b style="color:#12141d">${r.observations}</b></div>
          <div style="display:flex;justify-content:space-between"><span>تقييم العقار</span><b style="color:#12141d">${rating}</b></div>
        </div>
        <div style="margin-top:12px;font-size:9.5px;color:#9aa0b4;font-weight:700">المحتويات</div>
        <div style="margin-top:5px;font-size:10px;color:#5b6072;line-height:1.7">
          <div style="display:flex;justify-content:space-between"><span>1 · الغلاف وتفاصيل العقار</span><span>01</span></div>
          <div style="display:flex;justify-content:space-between"><span>2 · الملاحظات (${r.observations})</span><span>02</span></div>
          <div style="display:flex;justify-content:space-between"><span>3 · الملخص التنفيذي</span><span>${String(r.observations + 2).padStart(2, "0")}</span></div>
          <div style="display:flex;justify-content:space-between"><span>4 · إخلاء المسؤولية والتوقيع</span><span>${String(r.observations + 3).padStart(2, "0")}</span></div>
        </div>
        <div style="margin-top:10px;padding:8px 10px;background:#f8f9fd;border-radius:8px;font-size:8.5px;color:#9aa0b4;line-height:1.6">
          <b style="color:#5b6072">إخلاء مسؤولية:</b> يعكس هذا التقرير الظروف الظاهرة وقت الفحص ولا يضمن العيوب الخفية. الملاحظات استرشادية ومُعدّة وفق المعايير المهنية لهيئة المهندسين السعودية.
        </div>
        <div style="margin-top:12px;height:1px;background:#eceef4"></div>
        <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:9px;color:#9aa0b4">م. ${eng}<br>معتمد ومختوم من هيئة المهندسين</div>
          <div style="width:40px;height:40px;border-radius:50%;border:2px dashed ${r.cover};display:grid;place-items:center;color:${r.cover};font-size:8px;font-weight:700;font-family:'Cairo'">ختم</div>
        </div>
      </div>
      <button class="btn btn-primary mt16" onclick="closeAll();sharePdf('${id}')">مشاركة التقرير</button>
    </div>`);
}
function sharePdf(id) {
  openSheet(`<h3 style="font-weight:800;font-size:16px;margin-bottom:14px">Share Report</h3>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;text-align:center">
      ${shareBtn("phone", "WhatsApp", "#25d366")}
      ${shareBtn("mail", "Email", "#3b82f6")}
      ${shareBtn("share", "AirDrop", "#6366f1")}
      ${shareBtn("download", "Save PDF", "#f59e0b")}
    </div>
    <button class="btn btn-ghost mt16" onclick="closeAll()">Cancel</button>`);
}
function shareBtn(ic, label, color) {
  return `<div style="cursor:pointer" onclick="closeAll();toast('Shared via ${label}','share')">
    <div style="width:56px;height:56px;border-radius:18px;background:${color}1a;color:${color};display:grid;place-items:center;margin:0 auto 6px">${icon(ic, 24)}</div>
    <div class="small" style="font-weight:600">${label}</div></div>`;
}

/* ---------- Notifications ---------- */
SCREENS.notifications = () => screen({
  title: "Notifications", sub: "Stay up to date", back: true,
  actions: `<div class="hicon" onclick="toast('All marked as read','check')">${icon("check", 20)}</div>`,
  body: `<div class="list">${DB.notifications.map(n => `
    <div class="list-item" style="cursor:default">
      <div class="thumb ${n.tint}" style="background:var(--${n.tint.split("-")[1] === "indigo" ? "brand-soft" : n.tint.split("-")[1] + "-soft"});color:inherit">
        <span class="${n.tint}" style="display:grid;place-items:center;width:100%;height:100%;border-radius:13px">${icon(n.icon, 20)}</span></div>
      <div class="li-main"><div class="t">${n.title}</div><div class="s">${n.body}</div></div>
      <span class="small muted" style="align-self:flex-start">${n.time}</span>
    </div>`).join("")}</div>`,
});

/* ---------- Profile ---------- */
SCREENS.profile = () => {
  const p = DB.engineers[0];
  return screen({
    title: "Engineer Profile",
    actions: `<div class="hicon" onclick="nav('settings')">${icon("settings", 20)}</div>`,
    body: `
      <div class="card pad-lg" style="text-align:center">
        <div class="avatar ${p.av}" style="width:82px;height:82px;font-size:28px;margin:0 auto 12px">${p.initials}</div>
        <div style="font-size:20px;font-weight:800">${p.name}</div>
        <div class="muted small">${p.role}</div>
        <span class="chip approved" style="margin-top:10px">SCE Certified Engineer</span>
      </div>
      <div class="card mt12" style="display:flex;flex-direction:column;gap:2px">
        ${infoRow("shield", "SCE Membership", p.sce)}
        ${infoRow("phone", "Phone", p.phone)}
        ${infoRow("mail", "Email", p.email)}
        ${infoRow("location", "Based in", p.city)}
      </div>
      <div class="card mt12" style="display:flex;justify-content:space-around;text-align:center">
        <div><div style="font-weight:800;font-size:18px">${p.reports}</div><div class="small muted">Reports</div></div>
        <div><div style="font-weight:800;font-size:18px">${p.rating}★</div><div class="small muted">Rating</div></div>
        <div><div style="font-weight:800;font-size:18px">98%</div><div class="small muted">On-time</div></div>
      </div>
      <div class="section-title"><h3>Account</h3></div>
      <div class="card" style="display:flex;flex-direction:column;gap:2px;padding:6px 0">
        ${menuRow("edit", "Company Logo, Stamp & Signature", "openSignature()")}
        ${menuRow("bell", "Notifications", "nav('notifications')")}
        ${menuRow("settings", "Settings", "nav('settings')")}
        ${menuRow("help", "Help & Support", "nav('help')")}
      </div>
      <button class="btn btn-danger mt16" onclick="signOut()">${icon("logout", 18)} Sign Out</button>
    `,
  });
};

/* ---------- Settings ---------- */
SCREENS.settings = () => screen({
  title: "Settings", back: true,
  body: `
    <div class="section-title" style="margin-top:4px"><h3>Preferences</h3></div>
    <div class="card" style="padding:6px 0">
      ${toggleRow("moon", "Dark Mode", state.theme === "dark", "toggleTheme()")}
      ${menuRowVal("globe", "Language", state.lang === "ar" ? "العربية" : "English", "openLanguage()")}
      ${toggleRow("bell", "Push Notifications", true)}
      ${toggleRow("download", "Auto Cloud Backup", true)}
    </div>
    <div class="section-title"><h3>Report & Media</h3></div>
    <div class="card" style="padding:6px 0">
      ${menuRow("grid", "Manage Categories", "nav('categories')")}
      ${menuRow("wifi_off", "Offline & Sync", "nav('offline')")}
      ${menuRow("edit", "Signature & Stamp", "openSignature()")}
      ${menuRowVal("doc", "PDF Quality", "High · Print-ready")}
      ${menuRowVal("image", "Image Quality", "High (compressed)")}
    </div>
    <div class="section-title"><h3>About</h3></div>
    <div class="card" style="padding:6px 0">
      ${menuRow("help", "Help & FAQ", "nav('help')")}
      ${menuRowVal("shield", "Version", "1.0.0")}
      ${menuRow("doc", "Terms & Privacy", "toast('Opening terms','doc')")}
    </div>
    <div style="height:8px"></div>
  `,
});
function toggleRow(ic, label, on, action = "") {
  const cb = action ? `${action};this.querySelector('.tg').classList.toggle('on')`
                    : `this.querySelector('.tg').classList.toggle('on');toast('${label} updated','check')`;
  return `<div class="row-between" style="padding:13px 16px;cursor:pointer" onclick="${cb}">
    <div style="display:flex;align-items:center;gap:12px"><span class="muted">${icon(ic, 19)}</span><span style="font-weight:600;font-size:14px">${label}</span></div>
    <div class="tg ${on ? "on" : ""}"></div>
  </div>`;
}

/* ---------- Help ---------- */
SCREENS.help = () => screen({
  title: "Help & Support", back: true,
  body: `
    <div class="search"><span class="muted">${icon("search", 18)}</span><input placeholder="Search help articles"></div>
    <div class="section-title"><h3>FAQ</h3></div>
    <div class="list">
      ${faq("How do I generate a bilingual PDF?", "Open any completed report and tap View PDF. Reports render in Arabic (RTL) and English automatically.")}
      ${faq("How does offline mode work?", "Inspections are saved locally and sync automatically once you're back online.")}
      ${faq("Can I reuse observation templates?", "Yes — tap 'Use template' while adding observations to load a predefined finding.")}
      ${faq("How are reports approved?", "Submitted reports enter the Admin approval queue for review before finalisation.")}
    </div>
    <div class="card mt16" style="text-align:center;padding:22px">
      <div class="ico tint-indigo" style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;margin:0 auto 12px">${icon("mail", 24)}</div>
      <div style="font-weight:750">Still need help?</div><p class="small muted mt8">Our support team replies within 2 hours.</p>
      <button class="btn btn-primary mt12" onclick="toast('Support chat opened','mail')">Contact Support</button>
    </div>
  `,
});
function faq(q, a) {
  return `<div class="card tap" style="padding:15px" onclick="this.querySelector('.a').style.display=this.querySelector('.a').style.display==='block'?'none':'block'">
    <div class="row-between"><b style="font-size:14px">${q}</b>${icon("chevron", 16)}</div>
    <p class="a small muted mt8" style="display:none">${a}</p></div>`;
}

/* ---------- Filters / search / templates / camera ---------- */
function openFilter() {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Filter Reports</h3>
    <div class="field"><label>Status</label><select><option>All</option><option>Pending</option><option>Approved</option><option>In Review</option><option>Draft</option></select></div>
    <div class="field"><label>Property Type</label><select><option>All types</option><option>Villa</option><option>Apartment</option><option>Commercial Building</option></select></div>
    <div class="field"><label>City</label><select><option>All cities</option><option>Riyadh</option><option>Jeddah</option><option>Dammam</option></select></div>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" onclick="closeAll()">Reset</button>
      <button class="btn btn-primary" onclick="closeAll();toast('Filters applied','filter')">Apply</button></div>`);
}
function openSearch() {
  openSheet(`<div class="search" style="margin-bottom:14px"><span class="muted">${icon("search", 18)}</span><input placeholder="Client, report no, address" autofocus></div>
    <div class="small muted" style="margin:4px 0 10px;font-weight:600">RECENT</div>
    <div class="list">${DB.reports.slice(0, 3).map(reportItem).join("")}</div>`);
}
function openTemplates() {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Observation Templates</h3>
    <div class="list">${DB.templates.map(t => `
      <div class="list-item" onclick="closeAll();toast('${t.name} template loaded','check')">
        <div class="thumb ${t.tint}" style="background:transparent"><span class="${t.tint}" style="width:100%;height:100%;border-radius:13px;display:grid;place-items:center">${icon(t.icon, 22)}</span></div>
        <div class="li-main"><div class="t">${t.name}</div><div class="s">${t.uses} uses</div></div>${icon("chevron", 16)}
      </div>`).join("")}</div>`);
}
function openCamera() {
  openSheet(`<h3 style="font-weight:800;font-size:16px;margin-bottom:12px">Capture Photo</h3>
    <div style="aspect-ratio:3/4;border-radius:18px;background:linear-gradient(135deg,#334155,#1e293b);position:relative;overflow:hidden;margin-bottom:16px">
      <div style="position:absolute;inset:16px;border:2px solid rgba(255,255,255,.4);border-radius:14px"></div>
      <div style="position:absolute;top:14px;left:14px;color:#fff;font-size:11px;font-weight:600;background:rgba(0,0,0,.4);padding:4px 8px;border-radius:8px">● REC · Structural</div>
      <div style="position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,.35)">${icon("camera", 40)}</div>
      <div style="position:absolute;bottom:14px;left:14px;color:#fff;font-size:10px;background:rgba(0,0,0,.4);padding:4px 8px;border-radius:8px">Al-Olaya, Riyadh · 2026-07-04</div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-around">
      <span class="hicon" onclick="toast('Gallery','image')">${icon("image", 20)}</span>
      <div onclick="closeAll();toast('Photo captured','camera')" style="width:64px;height:64px;border-radius:50%;background:#fff;border:5px solid var(--brand-1);cursor:pointer"></div>
      <span class="hicon" onclick="closeAll();nav('annotate')">${icon("edit", 20)}</span>
    </div>`);
}

/* ---------- Small builders ---------- */
function infoRow(ic, label, val) {
  return `<div class="row-between" style="padding:12px 4px"><div style="display:flex;align-items:center;gap:11px"><span class="muted">${icon(ic, 18)}</span><span class="small muted">${label}</span></div><b style="font-size:13.5px;text-align:right;max-width:60%">${val}</b></div>`;
}
function menuRow(ic, label, action, danger) {
  return `<div class="row-between" style="padding:13px 16px;cursor:pointer" onclick="${action}">
    <div style="display:flex;align-items:center;gap:12px"><span class="${danger ? "" : "muted"}" style="${danger ? "color:var(--red)" : ""}">${icon(ic, 19)}</span><span style="font-weight:600;font-size:14px;${danger ? "color:var(--red)" : ""}">${label}</span></div>
    ${danger ? "" : `<span class="muted">${icon("chevron", 16)}</span>`}</div>`;
}
function menuRowVal(ic, label, val, action) {
  return `<div class="row-between" style="padding:13px 16px;cursor:pointer" onclick="${action || `toast('${label} settings','settings')`}">
    <div style="display:flex;align-items:center;gap:12px"><span class="muted">${icon(ic, 19)}</span><span style="font-weight:600;font-size:14px">${label}</span></div>
    <span class="small muted">${val}</span></div>`;
}
function emptyState(title, sub) {
  return `<div class="empty"><div class="eico">${icon("doc", 34)}</div><h4>${title}</h4><p>${sub}</p></div>`;
}
function successModal(title, body) {
  return `<div style="width:72px;height:72px;border-radius:50%;background:var(--green-soft);color:var(--green);margin:0 auto 16px;display:grid;place-items:center;animation:fabPop .5s">${icon("check", 36, 2.6)}</div>
    <h3 style="font-size:18px;font-weight:800">${title}</h3><p class="muted small mt8">${body}</p>
    <button class="btn btn-primary mt16" onclick="closeAll()">Done</button>`;
}

/* ============================================================
   PHOTO ANNOTATION STUDIO  (Draw · Arrow · Circle · Rectangle ·
   Text · Numbering · Measurement · Crop · Zoom)
   ============================================================ */
const ANNO = { tool: "draw", color: "#ef4444", num: 0 };
const ANNO_TOOLS = [
  ["draw", "edit", "Draw"], ["arrow", "arrow", "Arrow"], ["circle", "circleO", "Circle"],
  ["rectangle", "square", "Rectangle"], ["text", "textT", "Text"], ["number", "hash", "Number"],
  ["measure", "ruler", "Measure"], ["crop", "crop", "Crop"], ["zoom", "zoomin", "Zoom"],
];
const ANNO_COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#ffffff", "#12141d"];

SCREENS.annotate = () => `<div class="screen anno-screen">
  <div class="anno-top">
    <div class="hicon" onclick="goBack()">${icon("back", 20)}</div>
    <div class="t">Annotate Photo</div>
    <div class="hicon" onclick="annoSave()">${icon("check", 20)}</div>
  </div>
  <div class="anno-stage" id="annoStage">
    <div class="anno-photo" id="annoPhoto"></div>
    <div class="anno-badge">Structural · Column C-14 · Al-Olaya</div>
    <svg class="anno-svg" id="annoSvg" xmlns="http://www.w3.org/2000/svg">
      <defs><marker id="ah" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto">
        <path d="M0 0 L7 3 L0 6 z" fill="context-stroke"/></marker></defs>
    </svg>
  </div>
  <div class="anno-tools">${ANNO_TOOLS.map(([t, ic, l]) =>
    `<div class="anno-tool ${ANNO.tool === t ? "active" : ""}" data-t="${t}" onclick="annoTool('${t}')">${icon(ic, 20)}<span>${l}</span></div>`).join("")}</div>
  <div class="anno-bottom">
    ${ANNO_COLORS.map(c => `<div class="swatch ${ANNO.color === c ? "active" : ""}" style="background:${c}" onclick="annoColor('${c}',this)"></div>`).join("")}
    <div style="flex:1"></div>
    <div class="hicon" style="background:rgba(255,255,255,.1);border:none;color:#fff" onclick="annoUndo()">${icon("undo", 19)}</div>
  </div>
</div>`;

function annoTool(t) {
  ANNO.tool = t;
  document.querySelectorAll(".anno-tool").forEach(b => b.classList.toggle("active", b.dataset.t === t));
  if (t === "zoom") { const p = document.getElementById("annoPhoto"); p.style.transform = p.style.transform ? "" : "scale(1.5)"; }
  if (t === "crop") toast("Crop frame applied", "crop");
}
function annoColor(c, el) { ANNO.color = c; document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active")); el.classList.add("active"); }
function annoUndo() { const svg = document.getElementById("annoSvg"); const k = [...svg.children].filter(n => n.tagName !== "defs"); if (k.length) k[k.length - 1].remove(); }
function annoSave() { toast("Annotated photo saved", "check"); goBack(); }

INIT.annotate = function () {
  const svg = document.getElementById("annoSvg"); if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  let cur = null, start = null, drawing = false;
  const pt = e => { const r = svg.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: t.clientX - r.left, y: t.clientY - r.top }; };
  const mk = (tag, a) => { const el = document.createElementNS(NS, tag); for (const k in a) el.setAttribute(k, a[k]); svg.appendChild(el); return el; };
  function down(e) {
    e.preventDefault(); const p = pt(e); start = p; const c = ANNO.color, w = 4;
    switch (ANNO.tool) {
      case "draw": cur = mk("path", { d: `M${p.x} ${p.y}`, fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }); drawing = true; break;
      case "arrow": cur = mk("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y, stroke: c, "stroke-width": w, "stroke-linecap": "round", "marker-end": "url(#ah)" }); drawing = true; break;
      case "measure": cur = mk("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y, stroke: c, "stroke-width": 3, "stroke-dasharray": "2 6", "stroke-linecap": "round" }); drawing = true; break;
      case "rectangle": cur = mk("rect", { x: p.x, y: p.y, width: 0, height: 0, rx: 4, fill: "none", stroke: c, "stroke-width": w }); drawing = true; break;
      case "circle": cur = mk("ellipse", { cx: p.x, cy: p.y, rx: 0, ry: 0, fill: "none", stroke: c, "stroke-width": w }); drawing = true; break;
      case "text": { const t = mk("text", { x: p.x, y: p.y, fill: c, "font-size": 18, "font-weight": 700, "font-family": "Inter" }); t.textContent = "Note"; break; }
      case "number": { ANNO.num++; mk("circle", { cx: p.x, cy: p.y, r: 14, fill: c }); const t = mk("text", { x: p.x, y: p.y + 5, fill: c === "#ffffff" ? "#000" : "#fff", "font-size": 14, "font-weight": 800, "text-anchor": "middle", "font-family": "Inter" }); t.textContent = ANNO.num; break; }
    }
  }
  function move(e) {
    if (!drawing || !cur) return; const p = pt(e);
    if (ANNO.tool === "draw") cur.setAttribute("d", cur.getAttribute("d") + ` L${p.x} ${p.y}`);
    else if (ANNO.tool === "arrow" || ANNO.tool === "measure") { cur.setAttribute("x2", p.x); cur.setAttribute("y2", p.y); }
    else if (ANNO.tool === "rectangle") { cur.setAttribute("x", Math.min(p.x, start.x)); cur.setAttribute("y", Math.min(p.y, start.y)); cur.setAttribute("width", Math.abs(p.x - start.x)); cur.setAttribute("height", Math.abs(p.y - start.y)); }
    else if (ANNO.tool === "circle") { cur.setAttribute("cx", (p.x + start.x) / 2); cur.setAttribute("cy", (p.y + start.y) / 2); cur.setAttribute("rx", Math.abs(p.x - start.x) / 2); cur.setAttribute("ry", Math.abs(p.y - start.y) / 2); }
  }
  function up() {
    if (ANNO.tool === "measure" && cur) {
      const x2 = +cur.getAttribute("x2"), y2 = +cur.getAttribute("y2"), mm = (Math.hypot(x2 - start.x, y2 - start.y) / 3).toFixed(1);
      const t = mk("text", { x: (start.x + x2) / 2, y: (start.y + y2) / 2 - 6, fill: ANNO.color, "font-size": 13, "font-weight": 700, "text-anchor": "middle", "font-family": "Inter" }); t.textContent = mm + " mm";
    }
    drawing = false; cur = null;
  }
  svg.addEventListener("mousedown", down); svg.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  svg.addEventListener("touchstart", down, { passive: false }); svg.addEventListener("touchmove", move, { passive: false }); window.addEventListener("touchend", up);
};

/* ============================================================
   CATEGORY MANAGER  (Add · Edit · Delete · Reorder)
   ============================================================ */
SCREENS.categories = () => screen({
  title: "Categories", sub: `${DB.catList.length} inspection categories`, back: true,
  actions: `<div class="hicon" onclick="addCat()">${icon("plus", 20)}</div>`,
  body: `
    <p class="small muted" style="margin:0 4px 12px">Reorder with the arrows — this controls how categories appear in every report.</p>
    <div class="list">${DB.catList.map((c, i) => `
      <div class="list-item" style="cursor:default">
        <span class="grip">${icon("more", 18)}</span>
        <div class="li-main"><div class="t">${c}</div><div class="s">Position ${i + 1}</div></div>
        <div style="display:flex;gap:6px">
          <div class="mini-btn" style="transform:rotate(-90deg)" onclick="moveCat(${i},-1)">${icon("chevron", 15)}</div>
          <div class="mini-btn" style="transform:rotate(90deg)" onclick="moveCat(${i},1)">${icon("chevron", 15)}</div>
          <div class="mini-btn" onclick="editCat(${i})">${icon("edit", 15)}</div>
          <div class="mini-btn danger" onclick="delCat(${i})">${icon("trash", 15)}</div>
        </div>
      </div>`).join("")}</div>
    <button class="btn btn-ghost mt16" onclick="addCat()">${icon("plus", 18)} Add Category</button>
  `,
});
// rotate the first chevron to point up
function reCat() { render("categories", {}, "enter"); }
function moveCat(i, d) { const j = i + d; if (j < 0 || j >= DB.catList.length) return; const a = DB.catList; [a[i], a[j]] = [a[j], a[i]]; reCat(); }
function delCat(i) { const n = DB.catList[i]; DB.catList.splice(i, 1); reCat(); toast(`"${n}" removed`, "trash"); }
function addCat() {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Add Category</h3>
    <div class="field"><label>Category Name</label><input id="catInput" placeholder="e.g. Fire Safety" value="Fire Safety"></div>
    <button class="btn btn-primary" onclick="commitCat()">Add Category</button>`);
}
function commitCat() { const v = (document.getElementById("catInput").value || "New Category").trim(); DB.catList.push(v); closeAll(); reCat(); toast(`"${v}" added`, "check"); }
function editCat(i) {
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Edit Category</h3>
    <div class="field"><label>Category Name</label><input id="catEdit" value="${DB.catList[i]}"></div>
    <button class="btn btn-primary" onclick="commitEditCat(${i})">Save Changes</button>`);
}
function commitEditCat(i) { const v = (document.getElementById("catEdit").value || DB.catList[i]).trim(); DB.catList[i] = v; closeAll(); reCat(); toast("Category updated", "check"); }

/* ============================================================
   SIGNATURE · STAMP · LOGO editor
   ============================================================ */
function openSignature() {
  openSheet(`
    <h3 style="font-weight:800;font-size:17px;margin-bottom:4px">Signature & Stamp</h3>
    <p class="small muted" style="margin-bottom:14px">Applied automatically to every generated report.</p>
    <label class="field" style="display:block"><span style="font-size:12.5px;font-weight:650;color:var(--text-2)">Company Logo</span></label>
    <div style="display:flex;gap:12px;margin-bottom:16px">
      <div style="width:64px;height:64px;border-radius:16px;background:var(--brand-grad);display:grid;place-items:center;color:#fff">${icon("shield", 28)}</div>
      <button class="btn btn-ghost" style="flex:1" onclick="toast('Logo upload','image')">${icon("image", 17)} Replace Logo</button>
    </div>
    <div class="field"><label>Digital Signature</label>
      <div class="sig-pad" id="sigPad">
        <svg id="sigSvg" xmlns="http://www.w3.org/2000/svg"></svg>
        <span class="small muted" style="position:absolute;left:14px;bottom:10px">Sign above</span>
      </div>
    </div>
    <div style="display:flex;gap:10px;align-items:center;margin:4px 0 16px">
      <div style="width:70px;height:70px;border-radius:50%;border:2.5px dashed var(--brand-1);color:var(--brand-1);display:grid;place-items:center;font-size:9px;font-weight:800;text-align:center;line-height:1.2">SCE<br>STAMP</div>
      <div class="small muted" style="flex:1">Engineer stamp verified against SCE-114203. Rendered on the report cover and each signed page.</div>
    </div>
    <div style="display:flex;gap:10px">
      <button class="btn btn-ghost" onclick="sigClear()">Clear</button>
      <button class="btn btn-primary" onclick="closeAll();toast('Signature saved','check')">Save</button>
    </div>`);
  requestAnimationFrame(initSigPad);
}
function sigClear() { const s = document.getElementById("sigSvg"); if (s) s.innerHTML = ""; }
function initSigPad() {
  const svg = document.getElementById("sigSvg"); if (!svg) return;
  const NS = "http://www.w3.org/2000/svg"; let cur = null, drawing = false;
  const pt = e => { const r = svg.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: t.clientX - r.left, y: t.clientY - r.top }; };
  function down(e) { e.preventDefault(); const p = pt(e); cur = document.createElementNS(NS, "path"); cur.setAttribute("d", `M${p.x} ${p.y}`); cur.setAttribute("fill", "none"); cur.setAttribute("stroke", "#12141d"); cur.setAttribute("stroke-width", "2.5"); cur.setAttribute("stroke-linecap", "round"); svg.appendChild(cur); drawing = true; }
  function move(e) { if (!drawing || !cur) return; const p = pt(e); cur.setAttribute("d", cur.getAttribute("d") + ` L${p.x} ${p.y}`); }
  function up() { drawing = false; cur = null; }
  svg.addEventListener("mousedown", down); svg.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  svg.addEventListener("touchstart", down, { passive: false }); svg.addEventListener("touchmove", move, { passive: false }); window.addEventListener("touchend", up);
}

/* ============================================================
   OFFLINE & SYNC
   ============================================================ */
SCREENS.offline = () => screen({
  title: "Offline & Sync", back: true,
  body: `
    <div class="hero" style="background:linear-gradient(135deg,#334155,#0f172a)">
      <div style="display:flex;align-items:center;gap:10px">${icon("wifi_off", 22)}<div class="label" style="opacity:1;font-size:14px">You're offline</div></div>
      <div class="big" style="font-size:24px;margin-top:8px">${DB.syncQueue.length} items queued</div>
      <div class="row"><div class="pill">Auto-sync when reconnected</div></div>
    </div>
    <div class="card mt16" style="display:flex;align-items:center;gap:12px">
      <div class="ico tint-green" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center">${icon("check", 20)}</div>
      <div style="flex:1"><div style="font-weight:700;font-size:14px">Working offline is fully supported</div><div class="small muted">Inspections, photos and drafts are saved on-device.</div></div>
    </div>
    <div class="section-title"><h3>Pending Upload</h3><span class="chip pending">${DB.syncQueue.reduce((s, q) => s + q.photos, 0)} photos</span></div>
    <div class="list">${DB.syncQueue.map(q => `
      <div class="list-item" style="cursor:default">
        <div class="thumb tint-orange" style="background:var(--orange-soft);color:var(--orange)">${icon("doc", 22)}</div>
        <div class="li-main"><div class="t">${q.type} · ${q.id}</div><div class="s">${q.client} · ${q.photos} photos · ${q.size}</div></div>
        ${icon("clock", 18)}
      </div>`).join("")}</div>
    <button class="btn btn-primary mt16" onclick="runSync()">${icon("sync", 18)} Sync Now</button>
  `,
});
function runSync() {
  closeAll();
  openModal(`<div style="width:66px;height:66px;border-radius:20px;background:var(--brand-soft);color:var(--brand-1);margin:0 auto 16px;display:grid;place-items:center;animation:fabPop .5s">${icon("sync", 30)}</div>
    <h3 style="font-size:17px;font-weight:800">Syncing…</h3>
    <div class="bar-track mt16"><div class="bar-fill" style="width:8%"></div></div>
    <p class="muted small mt12">Uploading ${DB.syncQueue.length} inspections to Firebase & iCloud.</p>`);
  const fill = document.querySelector(".modal .bar-fill");
  let p = 8; const iv = setInterval(() => { p += 12 + Math.round(p / 8); if (fill) fill.style.width = Math.min(p, 100) + "%"; if (p >= 100) { clearInterval(iv); closeAll(); toast("All inspections synced", "check"); } }, 220);
}

/* ============================================================
   BILINGUAL SUPPORT — English ⇄ العربية (RTL)
   Post-render DOM translation so screens stay untouched.
   ============================================================ */
const AR = {
  // Navigation
  "Home": "الرئيسية", "Reports": "التقارير", "Clients": "العملاء", "Profile": "الملف الشخصي",
  // Dashboard
  "Inspection overview": "نظرة عامة على الفحص", "Reports this month": "تقارير هذا الشهر",
  "Total Reports": "إجمالي التقارير", "Total Clients": "إجمالي العملاء",
  "Monthly Revenue": "الإيراد الشهري", "Avg Prep Time": "متوسط وقت الإعداد",
  "Quick Actions": "إجراءات سريعة", "New Report": "تقرير جديد", "Capture Photo": "التقاط صورة",
  "Templates": "القوالب", "Reports Trend": "اتجاه التقارير", "Recent Reports": "أحدث التقارير", "See all": "عرض الكل",
  // Reports list & statuses
  "Previous Reports": "التقارير السابقة", "All": "الكل", "Draft": "مسودة", "Pending": "قيد الانتظار",
  "In Review": "قيد المراجعة", "Approved": "معتمد", "Rejected": "مرفوض",
  // Clients
  "Add Client": "إضافة عميل", "Edit Client": "تعديل العميل", "Delete Client": "حذف العميل",
  "Delete Client?": "حذف العميل؟", "New Inspection for Client": "فحص جديد للعميل", "Call Client": "الاتصال بالعميل",
  "Client Name": "اسم العميل", "Phone Number": "رقم الهاتف", "City": "المدينة",
  "Save Client": "حفظ العميل", "Save Changes": "حفظ التغييرات", "Cancel": "إلغاء", "Delete": "حذف",
  "Properties": "العقارات", "Tap a client to view, edit or delete.": "اضغط على عميل للعرض أو التعديل أو الحذف.",
  // Report detail
  "Observations": "الملاحظات", "Critical": "حرجة", "Photos": "الصور", "Rating": "التقييم",
  "Client": "العميل", "Engineer": "المهندس", "Address": "العنوان", "Area / Floors": "المساحة / الطوابق",
  "Executive Summary": "الملخص التنفيذي", "Property Rating": "تقييم العقار",
  "Share": "مشاركة", "View PDF": "عرض PDF", "Edit Report": "تعديل التقرير",
  // Property types / ratings / severity / classification
  "Villa": "فيلا", "Apartment": "شقة", "Duplex": "دوبلكس", "Residential Building": "مبنى سكني", "Commercial Building": "مبنى تجاري",
  "Excellent": "ممتاز", "Very Good": "جيد جدًا", "Good": "جيد", "Fair": "مقبول", "Poor": "ضعيف",
  "High": "عالية", "Medium": "متوسطة", "Low": "منخفضة",
  "Major": "رئيسية", "Minor": "طفيفة", "Cosmetic": "تجميلية", "Preventive Maintenance": "صيانة وقائية",
  // Categories
  "Categories": "الفئات", "Add Category": "إضافة فئة", "Edit Category": "تعديل الفئة",
  "Structural Elements": "العناصر الإنشائية", "Roof": "السقف", "Waterproofing": "العزل المائي",
  "Plumbing": "السباكة", "Electrical System": "النظام الكهربائي", "Doors": "الأبواب", "Windows": "النوافذ",
  "Flooring": "الأرضيات", "Painting": "الدهان", "HVAC": "التكييف", "Water Tanks": "خزانات المياه",
  "Exterior Works": "الأعمال الخارجية", "General Notes": "ملاحظات عامة",
  "Reorder with the arrows — this controls how categories appear in every report.": "أعد الترتيب بالأسهم — يتحكم هذا في ظهور الفئات في كل تقرير.",
  // Observation sheet / builder
  "Recommendation": "التوصية", "Measurements": "القياسات", "Estimated Repair Cost": "تكلفة الإصلاح التقديرية",
  "Close": "إغلاق", "Crack Width": "عرض الشق", "Moisture": "الرطوبة", "Temperature": "الحرارة",
  "Voltage": "الجهد", "Current": "التيار", "Thermal": "حراري",
  "New Observation": "ملاحظة جديدة", "Observation Title": "عنوان الملاحظة", "Category": "الفئة",
  "Severity": "الخطورة", "Classification": "التصنيف", "Professional Recommendation": "توصية مهنية",
  "Est. Repair Cost": "تكلفة الإصلاح", "Camera": "الكاميرا", "Gallery": "المعرض", "Add Observation": "إضافة ملاحظة",
  "Use template": "استخدام قالب", "Review & Generate PDF": "مراجعة وإنشاء PDF",
  "Reorder, duplicate or remove findings before generating.": "أعد الترتيب أو انسخ أو احذف الملاحظات قبل الإنشاء.",
  // New report
  "New Inspection": "فحص جديد", "Step 1 of 3 · Property details": "الخطوة 1 من 3 · تفاصيل العقار",
  "Step 2 of 3 · Add findings": "الخطوة 2 من 3 · إضافة الملاحظات", "District": "الحي",
  "Property Address": "عنوان العقار", "Property Type": "نوع العقار", "Area (sqm)": "المساحة (م²)",
  "Floors": "عدد الطوابق", "Inspection Date": "تاريخ الفحص", "Continue to Observations": "المتابعة إلى الملاحظات",
  // Profile
  "Engineer Profile": "ملف المهندس", "SCE Certified Engineer": "مهندس معتمد من هيئة المهندسين",
  "SCE Membership": "عضوية هيئة المهندسين", "Phone": "الهاتف", "Email": "البريد الإلكتروني", "Based in": "المقر",
  "On-time": "في الوقت", "Account": "الحساب", "Company Logo, Stamp & Signature": "شعار الشركة والختم والتوقيع",
  "Notifications": "الإشعارات", "Settings": "الإعدادات", "Help & Support": "المساعدة والدعم", "Sign Out": "تسجيل الخروج",
  // Settings
  "Preferences": "التفضيلات", "Dark Mode": "الوضع الداكن", "Language": "اللغة",
  "Push Notifications": "إشعارات الدفع", "Auto Cloud Backup": "النسخ الاحتياطي السحابي",
  "Report & Media": "التقارير والوسائط", "Manage Categories": "إدارة الفئات", "Offline & Sync": "دون اتصال والمزامنة",
  "Signature & Stamp": "التوقيع والختم", "PDF Quality": "جودة PDF", "Image Quality": "جودة الصور",
  "About": "حول", "Help & FAQ": "المساعدة والأسئلة الشائعة", "Version": "الإصدار", "Terms & Privacy": "الشروط والخصوصية",
  "High · Print-ready": "عالية · جاهزة للطباعة", "High (compressed)": "عالية (مضغوطة)",
  // Offline
  "You're offline": "أنت غير متصل", "Auto-sync when reconnected": "مزامنة تلقائية عند إعادة الاتصال",
  "Working offline is fully supported": "العمل دون اتصال مدعوم بالكامل", "Pending Upload": "في انتظار الرفع", "Sync Now": "المزامنة الآن",
  // Help
  "FAQ": "الأسئلة الشائعة", "Still need help?": "هل ما زلت بحاجة إلى مساعدة؟", "Contact Support": "تواصل مع الدعم",
  // Annotate
  "Annotate Photo": "التعليق على الصورة", "Draw": "رسم", "Arrow": "سهم", "Circle": "دائرة",
  "Rectangle": "مستطيل", "Text": "نص", "Number": "رقم", "Measure": "قياس", "Crop": "قص", "Zoom": "تكبير",
  // Login
  "Welcome back": "مرحبًا بعودتك", "Sign in to continue to InspectPro.": "سجّل الدخول للمتابعة إلى InspectPro.",
  "Username": "اسم المستخدم", "Password": "كلمة المرور", "Remember me": "تذكرني",
  "Forgot password?": "نسيت كلمة المرور؟", "Sign In": "تسجيل الدخول", "Secured with Firebase Authentication": "محمي بمصادقة Firebase",
  // Templates
  "Observation Templates": "قوالب الملاحظات", "Water Leakage": "تسرب المياه", "Structural Crack": "شق إنشائي",
  "Roof Waterproofing Failure": "فشل عزل السقف", "Floor Tile Hollow Sound": "صوت أجوف ببلاط الأرضية",
  "Plumbing Defect": "عيب سباكة", "Electrical Hazard": "خطر كهربائي",
  // Sharing / filters
  "Share Report": "مشاركة التقرير", "Email": "البريد", "Save PDF": "حفظ PDF",
  "Filter Reports": "تصفية التقارير", "Status": "الحالة", "Reset": "إعادة تعيين", "Apply": "تطبيق",
  "RECENT": "الأخيرة", "Generate Report": "إنشاء التقرير", "Save as Draft": "حفظ كمسودة", "Generate PDF Report": "إنشاء تقرير PDF",
  // Placeholders
  "Search by client, report no, address": "البحث بالعميل أو رقم التقرير أو العنوان",
  "Search clients": "البحث عن العملاء", "Search help articles": "البحث في مقالات المساعدة",
  "Client, report no, address": "العميل، رقم التقرير، العنوان",
};
// dynamic patterns (regex → replacement using $1 etc.)
const AR_RULES = [
  [/^Hi, (.+?) 👋$/, "مرحبًا، $1 👋"],
  [/^(\d+) total$/, "$1 إجمالاً"],
  [/^(\d+) inspections$/, "$1 فحصًا"],
  [/^(\d+) active clients$/, "$1 عميل نشط"],
  [/^(\d+) properties$/, "$1 عقار"],
  [/^(\d+) obs$/, "$1 ملاحظة"],
  [/^(\d+) critical$/, "$1 حرجة"],
  [/^(\d+) inspection categories$/, "$1 فئة فحص"],
  [/^Position (\d+)$/, "الموضع $1"],
  [/^(\d+) uses$/, "$1 استخدام"],
  [/^(\d+) items queued$/, "$1 عنصر في الانتظار"],
  [/^(\d+) photos$/, "$1 صورة"],
  [/^Findings \((\d+)\)$/, "الملاحظات ($1)"],
];
// substrings that appear inside larger dynamic strings
const AR_SUB = [["vs last month", "مقارنة بالشهر الماضي"]];

// ---- Data / content strings (so the whole app is Arabic, not just the UI shell) ----
Object.assign(AR, {
  // Cities & districts
  "Riyadh": "الرياض", "Jeddah": "جدة", "Dammam": "الدمام", "Mecca": "مكة",
  "Al-Olaya": "العليا", "Al-Nakheel": "النخيل", "Al-Hamra": "الحمراء", "Al-Salamah": "السلامة", "Al-Faisaliyah": "الفيصلية",
  // Clients
  "Abdullah Al-Rashid": "عبدالله الراشد", "Al-Faisaliah Developments": "شركة الفيصلية للتطوير",
  "Mona Al-Subai": "منى السبيعي", "Rawabi Holding Co.": "شركة روابي القابضة", "Tariq Bin Nasser": "طارق بن ناصر",
  "Rawabi Holding": "شركة روابي",
  // Engineers & roles
  "Khalid Al-Otaibi": "خالد العتيبي", "Sara Al-Harbi": "سارة الحربي", "Faisal Al-Dosari": "فيصل الدوسري",
  "Noura Al-Qahtani": "نورة القحطاني", "Omar Al-Ghamdi": "عمر الغامدي",
  "Senior Structural Engineer": "مهندس إنشائي أول", "MEP Inspection Engineer": "مهندس فحص كهروميكانيكي",
  "Civil Inspection Engineer": "مهندس فحص مدني", "Architectural Engineer": "مهندس معماري", "HVAC Inspection Engineer": "مهندس فحص تكييف",
  // Months (chart)
  "Jan": "يناير", "Feb": "فبراير", "Mar": "مارس", "Apr": "أبريل", "May": "مايو", "Jun": "يونيو",
  // Addresses
  "King Fahd Rd, Tower B": "طريق الملك فهد، برج ب", "Villa 22, Street 14": "فيلا 22، شارع 14",
  "Block 4, Corniche Area": "بلوك 4، منطقة الكورنيش", "Apt 501, Rose Residence": "شقة 501، سكن الورد", "Duplex 7, Palm District": "دوبلكس 7، حي النخيل",
  // Observation titles
  "Structural crack in column C-14": "شق إنشائي في العمود C-14", "Roof waterproofing membrane failure": "فشل غشاء عزل السقف",
  "Main distribution board overheating": "ارتفاع حرارة لوحة التوزيع الرئيسية", "HVAC duct insulation degradation": "تدهور عزل مجاري التكييف",
  "Floor tile hollow sound — lobby": "صوت أجوف ببلاط أرضية البهو", "Minor plumbing leak — guest bathroom": "تسرب سباكة طفيف — حمام الضيوف",
  "Paint peeling on north facade": "تقشر الدهان بالواجهة الشمالية", "Water tank contamination risk": "خطر تلوث خزان المياه",
  "Exposed reinforcement — basement slab": "حديد تسليح مكشوف — بلاطة القبو", "Window seal gap — living room": "فجوة إحكام النافذة — غرفة المعيشة",
  "Roof drainage slope insufficient": "ميل تصريف السقف غير كافٍ", "Minor plumbing leak — bathroom": "تسرب سباكة طفيف — حمام", "Roof waterproofing failure": "فشل عزل السقف",
  // Recommendations
  "Immediate epoxy injection and load assessment by structural consultant.": "حقن إيبوكسي فوري وتقييم الأحمال بواسطة استشاري إنشائي.",
  "Full re-application of SBS membrane over 320 sqm roof area.": "إعادة تطبيق كاملة لغشاء SBS على مساحة سقف 320 م².",
  "Replace breakers and re-torque terminals; thermal recheck.": "استبدال القواطع وإعادة ربط الأطراف؛ إعادة فحص حراري.",
  "Replace insulation on level 8-10 supply ducts.": "استبدال العزل في مجاري التزويد بالطوابق 8-10.",
  "Re-lay 24 sqm of hollow porcelain tiles.": "إعادة تركيب 24 م² من بلاط البورسلين الأجوف.",
  "Replace mixer cartridge and reseal joint.": "استبدال خرطوشة الخلاط وإعادة إحكام الوصلة.",
  "Sand and re-coat with weather-resistant paint.": "صنفرة وإعادة طلاء بدهان مقاوم للطقس.",
  "Drain, sterilize and install new sealed access covers.": "تصريف وتعقيم وتركيب أغطية وصول محكمة جديدة.",
  "Chip, treat corrosion, and apply repair mortar.": "إزالة الطبقة، معالجة التآكل، وتطبيق مونة الإصلاح.",
  "Re-apply silicone sealant around aluminium frame.": "إعادة تطبيق مانع تسرب سيليكون حول الإطار الألمنيوم.",
  "Add screed to correct fall toward outlets.": "إضافة طبقة لتصحيح الميل نحو المخارج.",
  // Notifications
  "Stay up to date": "ابقَ على اطلاع", "Report generated": "تم إنشاء التقرير",
  "RPT-2026-000124 PDF is ready to share.": "ملف PDF للتقرير RPT-2026-000124 جاهز للمشاركة.",
  "3 critical observations": "3 ملاحظات حرجة", "RPT-2026-000125 flagged for urgent attention.": "تم وضع علامة على RPT-2026-000125 لاهتمام عاجل.",
  "Sync complete": "اكتملت المزامنة", "All inspections backed up to iCloud & Firebase.": "تم نسخ جميع عمليات الفحص إلى iCloud وFirebase.",
  "Draft saved": "تم حفظ المسودة", "RPT-2026-000121 saved to your drafts.": "تم حفظ RPT-2026-000121 في مسوداتك.",
  "Reminder": "تذكير", "Inspection for Rawabi Holding scheduled tomorrow.": "فحص شركة روابي مجدول غدًا.",
  "12m ago": "قبل 12 دقيقة", "1h ago": "قبل ساعة", "3h ago": "قبل 3 ساعات", "6h ago": "قبل 6 ساعات", "1d ago": "قبل يوم",
  // FAQ
  "How do I generate a bilingual PDF?": "كيف أنشئ ملف PDF ثنائي اللغة؟",
  "Open any completed report and tap View PDF. Reports render in Arabic (RTL) and English automatically.": "افتح أي تقرير مكتمل واضغط عرض PDF. تُعرض التقارير بالعربية (من اليمين لليسار) والإنجليزية تلقائيًا.",
  "How does offline mode work?": "كيف يعمل وضع عدم الاتصال؟",
  "Inspections are saved locally and sync automatically once you're back online.": "تُحفظ عمليات الفحص محليًا وتُزامَن تلقائيًا عند عودة الاتصال.",
  "Can I reuse observation templates?": "هل يمكنني إعادة استخدام قوالب الملاحظات؟",
  "Yes — tap 'Use template' while adding observations to load a predefined finding.": "نعم — اضغط 'استخدام قالب' أثناء إضافة الملاحظات لتحميل ملاحظة معدّة مسبقًا.",
  "How are reports approved?": "كيف تُعتمد التقارير؟",
  "Submitted reports enter the Admin approval queue for review before finalisation.": "تدخل التقارير المرسلة قائمة الاعتماد للمراجعة قبل الإنهاء.",
  "Our support team replies within 2 hours.": "يرد فريق الدعم خلال ساعتين.",
  // Offline
  "Inspections, photos and drafts are saved on-device.": "تُحفظ عمليات الفحص والصور والمسودات على الجهاز.",
  // Misc
  "Report No. will be": "رقم التقرير سيكون",
  "Hi, Khalid 👋": "مرحبًا، خالد 👋", "Khalid": "خالد",
  // Toast messages
  "Welcome back, Khalid": "مرحبًا بعودتك، خالد", "Invalid username or password": "اسم المستخدم أو كلمة المرور غير صحيحة",
  "Dark mode enabled": "تم تفعيل الوضع الداكن", "Light mode enabled": "تم تفعيل الوضع الفاتح",
  "All marked as read": "تم تعليم الكل كمقروء", "Client updated": "تم تحديث العميل",
  "Observation added": "تمت إضافة الملاحظة", "Observation duplicated": "تم نسخ الملاحظة", "Observation removed": "تمت إزالة الملاحظة",
  "Filters applied": "تم تطبيق التصفية", "PDF downloaded": "تم تنزيل ملف PDF", "Report deleted": "تم حذف التقرير",
  "Annotated photo saved": "تم حفظ الصورة المعلّقة", "Annotation saved": "تم حفظ التعليق", "Crop frame applied": "تم تطبيق إطار القص",
  "Photo captured": "تم التقاط الصورة", "Gallery opened": "تم فتح المعرض", "Saved as draft": "تم الحفظ كمسودة",
  "All inspections synced": "تمت مزامنة جميع عمليات الفحص", "Syncing…": "جارٍ المزامنة…", "Support chat opened": "تم فتح محادثة الدعم",
  "Signature saved": "تم حفظ التوقيع", "Report returned to engineer": "تمت إعادة التقرير إلى المهندس",
  "Password reset link sent": "تم إرسال رابط إعادة التعيين", "Logo upload": "رفع الشعار",
  "Report Approved": "تم اعتماد التقرير", "PDF Preview": "معاينة PDF", "Share Report": "مشاركة التقرير",
});
// Units / tokens replaced anywhere they appear
const AR_UNITS = { "SAR": "ر.س", "sqm": "م²", "floors": "طابق", "photos": "صور", "MB": "ميجابايت", "properties": "عقار" };
// keys long enough to safely replace as substrings inside combined strings (e.g. "Type · District")
const AR_SUBKEYS = Object.keys(AR).filter(k => k.length >= 5).sort((a, b) => b.length - a.length);
// toast-only fragment replacements (kept out of DOM translation to avoid over-matching)
const AR_TOAST_SUB = [
  [" template loaded", " — تم تحميل القالب"], ["Shared via ", "تمت المشاركة عبر "],
  ["Calling ", "جارٍ الاتصال بـ "], ["Message sent to ", "تم إرسال رسالة إلى "],
  ["Opening editor for ", "جارٍ فتح محرر "], ["Editing ", "جارٍ تعديل "], ["Opening ", "جارٍ فتح "],
  [" added", " أُضيف"], [" deleted", " حُذف"], [" removed", " أُزيل"], [" updated", " حُدّث"], [" settings", " — الإعدادات"],
];
// translate a plain string (used for toasts, which aren't in the DOM at render time)
function trText(s) {
  if (state.lang !== "ar" || !s) return s;
  if (AR[s] !== undefined) return AR[s];
  let v = s;
  for (const k of AR_SUBKEYS) { if (v.includes(k)) v = v.split(k).join(AR[k]); }
  for (const u in AR_UNITS) { if (v.includes(u)) v = v.split(u).join(AR_UNITS[u]); }
  for (const [a, b] of AR_TOAST_SUB) { if (v.includes(a)) v = v.split(a).join(b); }
  return v;
}

function translateDOM(root) {
  if (state.lang !== "ar") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(node => {
    if (node.parentElement && node.parentElement.closest("[data-no-tr]")) return; // author-controlled region
    const raw = node.nodeValue; if (!raw || !raw.trim()) return;
    const key = raw.trim();
    if (AR[key] !== undefined) { node.nodeValue = raw.replace(key, AR[key]); return; }
    for (const [re, rep] of AR_RULES) { if (re.test(key)) { node.nodeValue = raw.replace(key, key.replace(re, rep)); return; } }
    if (!/[A-Za-z]/.test(raw)) return;
    let v = raw;
    for (const k of AR_SUBKEYS) { if (v.includes(k)) v = v.split(k).join(AR[k]); }
    for (const u in AR_UNITS) { if (v.includes(u)) v = v.split(u).join(AR_UNITS[u]); }
    for (const [s, r] of AR_SUB) { if (v.includes(s)) v = v.split(s).join(r); }
    if (v !== raw) node.nodeValue = v;
  });
  root.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el => {
    const p = el.getAttribute("placeholder"); if (p && AR[p.trim()]) el.setAttribute("placeholder", AR[p.trim()]);
  });
}

function setLang(l) {
  state.lang = l;
  const phone = document.querySelector(".phone");
  phone.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
  phone.classList.toggle("rtl", l === "ar");
  const cur = state.stack[state.stack.length - 1] || { name: "engDashboard", params: {} };
  render(cur.name, cur.params, "enter");
  toast(l === "ar" ? "تم التغيير إلى العربية" : "Switched to English", "globe");
}

function openLanguage() {
  const cur = state.lang;
  openSheet(`<h3 style="font-weight:800;font-size:17px;margin-bottom:14px">Language</h3>
    <div class="list">
      <div class="list-item" onclick="closeAll();setLang('en')">
        <div class="thumb" style="background:var(--brand-grad)">EN</div>
        <div class="li-main"><div class="t">English</div><div class="s">Left-to-right</div></div>
        ${cur === "en" ? `<span style="color:var(--brand-1)">${icon("check", 22)}</span>` : ""}
      </div>
      <div class="list-item" onclick="closeAll();setLang('ar')">
        <div class="thumb" style="background:linear-gradient(135deg,#10b981,#3b82f6);font-size:22px">ع</div>
        <div class="li-main"><div class="t">العربية</div><div class="s" dir="rtl">من اليمين إلى اليسار</div></div>
        ${cur === "ar" ? `<span style="color:var(--brand-1)">${icon("check", 22)}</span>` : ""}
      </div>
    </div>`);
}

/* ---------- Boot ---------- */
function boot() {
  render("splash", {}, "enter");
  setTimeout(() => render("login", {}, "enter"), 2000);
}
boot();
