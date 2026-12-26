# Crystal Palace — Interactive 3D Floor Plan Studio

An interactive 3D architectural walkthrough and interior-design website rebuilt from a single
architectural floor-plan PDF (**“Typical Floor Plan — Crystal Palace”**). Walk the building at eye
level, orbit the full cutaway, compare every room empty vs furnished, drag furniture into place,
restyle finishes and save whole schemes — all in the browser.

### ▶ [Open the live app](https://pentaguinltd.github.io/crystal-palace-3d/)

[![Crystal Palace dollhouse view](docs/screenshots/dollhouse.jpg)](https://pentaguinltd.github.io/crystal-palace-3d/)

> Built with **React 18**, **Three.js / React Three Fiber**, **Zustand** and **Vite**. No backend —
> all of your furniture layouts, finish choices and moods are saved in your browser’s local storage.

---

## What you can do

| View | Highlights |
| --- | --- |
| **Building Overview** | Project summary, provenance of the source plan and shortcuts into every view. |
| **Dollhouse View** | Complete floor cutaway with 360° orbit, zoom and pan. Isolate Unit A, B or C, click any room, toggle walls / ceilings / roof / labels, switch between Whole floor, Top-down, Room cutaway, Unit view and Exterior orbit. Per-room Empty ↔ Furnished switch. |
| **3D Walkthrough** | First-person walk from the lift lobby at eye level. Mouse-look (click to capture the pointer, or drag), WASD / arrow keys, Shift to hurry, collision with walls and furniture, touch joystick on phones, teleport to any of the 38 rooms and a live plan map. |
| **Residential Units** | Each 1,060 sft residence opened as its own cutaway, with annotated saleable area vs measured carpet area explained. |
| **Room Explorer** | All 38 traced rooms one cutaway at a time, with dimensions, features, contents list and an Empty / Furnished switch. |
| **Empty vs Furnished** | The same geometry, camera and zoom rendered both ways — side by side or single pane, cameras locked together, per room or whole floor. |
| **Furniture Library** | Drag & drop or click to add real-size pieces, then select, drag, rotate, resize (rugs, curtains, pendants), recolour, change material, duplicate or delete. Save multiple furnished variations per room and restore the original layout at any time. |
| **Exterior View** | Facade, glazing, balconies, entrance and roof seen from the proposed 20-foot road, with every interpretive detail clearly listed as assumed. |
| **Customization Settings** | Daylight / golden hour / night, light intensity, lamps, wall & ceiling colours, accent colour, floor, door, window, kitchen and bath finishes, element visibility — persisted across reloads. |

### Screenshots

| | |
| --- | --- |
| ![Compare empty and furnished](docs/screenshots/compare.jpg) **Empty vs Furnished** | ![Room cutaway](docs/screenshots/rooms.jpg) **Room Explorer** |
| ![Furniture library](docs/screenshots/furniture.jpg) **Furniture Library** | ![Walkthrough](docs/screenshots/walkthrough.jpg) **3D Walkthrough** |
| ![Exterior](docs/screenshots/exterior.jpg) **Exterior View** | ![Customization](docs/screenshots/customize.jpg) **Customization Settings** |
| ![Top-down plan](docs/screenshots/dollhouse-top.jpg) **Top-down dollhouse** | ![Mobile](docs/screenshots/mobile.jpg) **Mobile (390 px)** |

---

## From the PDF to 3D

The uploaded PDF contains one vector drawing — a typical floor plan — with no text layer and no
elevations or sections. Everything that could be measured was traced from the drawing; everything
invented for 3D is labelled in the interface.

**Traced from the plan**

- Plan first rendered upright at 3,802 × 2,852 px and scaled at **33.6 px per foot**.
- Footprint **74.25 × 57.76 ft** (22.6 × 17.6 m): **38 rooms**, **123 wall segments**, **32 window
  openings**, **22 doors**, **15 balcony / verandah railings**, **11 roof blocks**.
- Units **A (West Residence)**, **B (Garden Residence)** and **C (East Residence)** — each annotated
  **1,060 sft saleable** — plus the shared lift lobby, stair and common toilet core (**292 sft**).
- The road along the south edge is annotated **“Proposed 20′-0″ wide road”**; the compass points
  north to the top of the sheet.

**Measured vs annotated areas**

The polygon areas traced from the drawing sum to less than the saleable figures printed on the
sheet (Units A / B / C ≈ 740 / 857 / 856 sft of carpet across the traced polygons, shared core
≈ 264 sft). The UI keeps the two numbers separate: **saleable as annotated** vs **measured carpet
across the traced polygons**. Sales areas are not silently overwritten.

**Assumed for 3D (labelled in the Exterior View)**

- Facade and massing: plinth, cornice band, recessed panels, entrance canopy and warm plaster
  finish are an interpretive facade design.
- Storey height: a single storey with a 10′-0″ clear ceiling; slabs and a parapet are assumed.
- Window sills, heads and frames: 2′-7″–7′-7″ for standard windows, 4′-4″–7′-6″ for high-level
  windows, near full-height for patio doors; mullion patterns are a design choice.
- Roof form, parapet and roof finish; balcony railings and entrance steps.
- All interior finishes, furniture, lighting and decor.

---

## Run it locally

Requires **Node.js 20+** (built and tested with Node 22).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build on http://localhost:4173
```

`vite.config.ts` uses `base: './'`, so the built `dist/` folder works from any sub-path (including a
GitHub Pages project site) as well as from a domain root.

### Controls

- **Walkthrough** — click the view to capture the mouse and look around (or drag), `W A S D` / arrow
  keys to walk, `Shift` to hurry, `Esc` to release the cursor. On touch screens use the on-screen
  joystick and drag anywhere to look. The **Rooms** and **Map** buttons open the teleport list and
  the live plan.
- **Dollhouse / Explorer / Compare / Furniture** — drag to orbit, scroll or pinch to zoom, right-drag
  to pan. Click a room on the 2D plan or in the 3D scene to select it.

---

## Project structure

```
crystal-palace-3d/
├─ index.html                  page shell, meta, inline SVG favicon
├─ public/
│  └─ reference/               original plan render + source PDF (served by the app)
├─ src/
│  ├─ main.tsx                 entry point
│  ├─ App.tsx                  shell: sidebar, top bar, view host, toasts
│  ├─ store.ts                 persisted app state (Zustand + localStorage)
│  ├─ liveStore.ts             transient walkthrough / live-sync state
│  ├─ types.ts                 shared TypeScript types
│  ├─ data/
│  │  ├─ plan.json             traced plan: walls, windows, doors, rooms, rails, roof
│  │  ├─ catalog.ts            furniture catalogue, dimensions & materials
│  │  └─ layouts.ts            seeded furniture layouts for every room
│  ├─ lib/                     geometry, camera rigs, finish presets
│  ├─ three/                   R3F scene: Building, Viewer, furniture models, WalkView
│  ├─ ui/                      shared UI: Plan2D, RoomPicker, RoomInfo, controls
│  ├─ views/                   the nine main views
│  └─ styles/                  design tokens + per-view styles
├─ docs/screenshots/           images used in this README
├─ scripts/                    Playwright smoke-test scripts (optional, dev only)
└─ .github/workflows/deploy.yml  builds and publishes to GitHub Pages on every push to main
```

### Editing the plan

`src/data/plan.json` is the single source of truth for the building. Coordinates are in feet with
the origin at the top-left of the upright plan (x east, z south):

- `rooms[]` — `id`, `unit`, `name`, `type`, `dims`, `area`, `poly` (plan polygon), `label` (label
  anchor), `outdoor`, `desc`, `features`
- `walls[]` — `{ rect: [x0, z0, x1, z1], kind, unit, h }`
- `windows[]` — `{ rect, plane, type, room, sill, head, … }` (each opening slices the wall it sits in,
  adds a sill wall below, a lintel above and a framed glazed unit)
- `doors[]` — hinge point, leaf length, closed and open angles, caption
- `rails[]`, `roof[]`, `perimeter[]`, `footprintRects[]`, `liftDoor` — balcony railings, roof blocks,
  outline, footprint blocks and the lift door
- `size`, `ceilingH`, `units`, `source` — plan extents, storey height and annotations

Because room polygons, walls, openings and labels all come from that file, the 2D plan, the 3D
cutaway, the walkthrough collision map and the room lists stay in sync. Furniture definitions live
in `src/data/catalog.ts` and the seeded room layouts in `src/data/layouts.ts`.

---

## Publishing on GitHub Pages

The repository ships with a ready workflow (`.github/workflows/deploy.yml`):

1. Push the project to a public repository on branch `main`.
2. On GitHub open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow installs with `npm ci`, runs `npm run build` and deploys `dist/` on every push.
4. Your public link appears at `https://<username>.github.io/<repository>/` (also shown in the
   workflow’s deploy step).

### Local smoke tests (optional)

`scripts/` contains the Playwright scripts used while building the project (`test-ui.mjs`,
`test-furn.mjs`, `test-mobile.mjs`, `test-walk.mjs`). They expect a dev server on
`http://localhost:5173` and a local Chrome install, so they are not needed to run or deploy the site
and can be deleted without affecting the app.

---

## Browser support

Current Chrome, Edge, Firefox and Safari with WebGL 2. Desktop and mobile layouts are supported;
touch devices get an on-screen joystick and drag-to-look in the walkthrough.
