# InspectPro — Building Inspection Suite (Prototype)

A premium, mobile-first interactive prototype for a building-inspection reporting app,
built from the Engineering Inspection Report SOW. Pure **HTML / CSS / JavaScript** — no
frameworks, no backend, no build step. All data is realistic and hardcoded.

## Run it
Just open **`index.html`** in any browser (double-click it). That's it.

> Optional local server (nicer URL): `python3 -m http.server 4599` then visit
> `http://localhost:4599`.

## Two workspaces (roles)
The prototype ships two full role experiences sharing one design system:

- **Admin** — dashboard KPIs, analytics & charts, all reports, engineer/team management,
  approval queue (approve / reject), notifications, profile, settings.
- **Engineer** — personal dashboard, my reports, new-inspection flow (multi-step),
  observation & photo capture (mock camera), templates, clients, profile.

Switch between them anytime: **Profile → Switch Workspace**.

## What to try
- Splash → **Role selection** → pick Admin or Engineer.
- Open any **report** → observations, measurements, executive summary, **bilingual PDF preview**, share (WhatsApp / Email / AirDrop).
- Engineer: tap the **＋ FAB** → new inspection → add observation → generate PDF.
- Admin: **Approvals** tab → approve / reject with feedback.
- **Settings → Dark Mode** for the full dark theme.

## Structure
```
index.html        # phone frame + entry point
css/styles.css    # design system (tokens, components, dark theme, animations)
js/data.js        # hardcoded enterprise mock data
js/charts.js      # zero-dependency SVG charts + icon set
js/app.js         # router, screens, role logic, interactions
```
