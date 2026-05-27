# SDWAN-Village — Cisco Catalyst SD-WAN Interactive Map

## Project Overview
An interactive, game-like 2D network topology visualizer built in React + Vite.
Renders a live-style Cisco Catalyst SD-WAN architecture with animated tunnels,
hover tooltips, a collapsible theory sidebar, and a full-screen theory reader.

## Tech Stack
- **Framework:** React 19 (functional components + hooks)
- **Build tool:** Vite 6
- **Styling:** Plain CSS (no Tailwind), CSS keyframe animations
- **Language:** JSX (no TypeScript)

## Running
```bash
npm install
npm run dev     # Vite dev server → http://localhost:5173
npm run build   # Production build → dist/
```

---

## Architecture

### Component Tree
```
App                         ← state: activeTopicId (which theory topic is open)
├── SidebarMenu             ← left collapsible panel — lists all theory topics
├── SDWANMap                ← main map: nodes, SVG tunnels, plane labels, legend
│   ├── NetworkNode (×8)    ← each device icon + hover tooltip
│   └── AnimatedTunnel (×N) ← SVG animated tunnel with hover label
└── TheoryPage              ← full-screen slide-over theory reader (conditional)
```

### Key File Index
| File | Purpose |
|------|---------|
| `src/App.jsx` | Root: mounts sidebar + map + theory page; hosts `activeTopicId` state |
| `src/App.css` | `.app-shell` layout |
| `src/index.css` | Global reset + all `@keyframe` tunnel animations |
| `src/components/SDWANMap.jsx` | Node/edge definitions, SVG layer, plane labels, legend |
| `src/components/SDWANMap.css` | Dark background, grid, labels, legend, dividers |
| `src/components/NetworkNode.jsx` | Inline SVG icons, tooltip content, hover state |
| `src/components/NetworkNode.css` | Node glows, tooltip positioning |
| `src/components/AnimatedTunnel.jsx` | SVG `<line>` + hit area + foreignObject tooltip |
| `src/components/SidebarMenu.jsx` | Collapsible left panel with topic categories |
| `src/components/SidebarMenu.css` | Sidebar styles |
| `src/components/TheoryPage.jsx` | Full-screen theory reader: nav + content blocks |
| `src/components/TheoryPage.css` | Theory page styles |
| `src/components/theoryContent.js` | All SD-WAN theory data (topics → sections → blocks) |

---

## Layout — Four Horizontal Planes (top → bottom)

The map is divided into 4 clearly separated horizontal bands defined by the `PLANES` array in `SDWANMap.jsx`. Each band has a coloured left strip, subtle background tint, and a plane label.

| Plane | Y range | Color | Nodes |
|-------|---------|-------|-------|
| Management Plane | 0 – 23% | cyan `#00d4ff` | vManage (50% x) |
| Control Plane | 23 – 44% | purple `#a855f7` | vSmart (36% x), Policy (74% x) |
| Orchestration Plane | 44 – 64% | green `#00ff88` | vBond (50% x) |
| Data Plane | 64 – 100% | orange `#f97316` | Firewall (78% x), Branch 1 (16% x), Branch 2 (50% x), DC (84% x) |

## Map Nodes

| ID | Label | Plane | xPct | yPct | Color |
|----|-------|-------|------|------|-------|
| `vmanage` | vManage | Management | 0.50 | 0.115 | cyan `#00d4ff` |
| `vsmart` | vSmart | Control | 0.36 | 0.335 | purple `#a855f7` |
| `policy` | Policy Engine | Control | 0.74 | 0.335 | amber `#f59e0b` |
| `vbond` | vBond | Orchestration | 0.50 | 0.540 | green `#00ff88` |
| `firewall` | Firewall (ZBFW) | Data | 0.78 | 0.740 | red `#ef4444` |
| `branch1` | Branch 1 | Data | 0.16 | 0.855 | orange `#f97316` |
| `branch2` | Branch 2 | Data | 0.50 | 0.855 | orange `#f97316` |
| `datacenter` | Data Center | Data | 0.84 | 0.855 | cyan `#06b6d4` |

Positions are `xPct / yPct` (0–1 fractions), converted to px by `ResizeObserver`.

---

## Tunnel Types

| Type | CSS Class | Color | Dash | Speed | Meaning |
|------|-----------|-------|------|-------|---------|
| `control` | `.tunnel-control` | grey | `8 6` | 2.4s | DTLS/TLS control connections |
| `data` | `.tunnel-data` | orange | `12 4` | 1.1s | IPsec AES-256 data plane |
| `service` | `.tunnel-service` | green | `6 4` | 2.0s | ZBFW service chaining |
| `policy-link` | `.tunnel-policy` | amber | `10 5` | 3.2s | OMP policy distribution |

Hover speeds each tunnel animation up and displays a tooltip via SVG `<foreignObject>`.

---

## Theory Sidebar

### SidebarMenu
- Collapsed: 44px strip with 📚 icon + individual topic emoji buttons
- Expanded: 300px panel with categorised topic list
- Clicking a topic: closes sidebar → sets `activeTopicId` in App → opens TheoryPage

### Categories & Topics
| Category | Topics |
|----------|--------|
| Core Architecture | SD-WAN Components, WAN Edge Onboarding |
| Protocols | DTLS & TLS, OMP Protocol, Time Server (NTP) |
| Security & Policy | Firewall & Security, Centralized Policy |
| Routing | Service Routes & VPNs |

### TheoryPage
- Slides in from the right (full height, 860px max-width)
- Left nav: section list (with icon buttons) + cross-topic navigation
- Right: scrollable content with rich blocks
- Footer: prev/next section navigation
- Close: ✕ button or Escape key or backdrop click
- Cross-topic navigation fires `window.CustomEvent('theory-navigate', { detail: topicId })` — handled in App.jsx

### theoryContent.js — Block Types
```
paragraph, heading, subheading, list, numbered, code, table,
badge-row, callout (info/warn/tip), steps, compare, keyval, divider
```

---

## Theory Topics Coverage
| Topic | Sections |
|-------|----------|
| SD-WAN Components | vManage, vSmart, vBond, WAN Edge (TLOC deep dive) |
| WAN Edge Onboarding | vEdge ZTP, IOS-XE ZTP, PnP, Bootstrap/USB, Manual CLI |
| DTLS & TLS | DTLS deep dive, TLS fallback, Certificate management |
| OMP Protocol | Overview, Route types (OMP/TLOC/Service), TLOC deep dive, Best path, Policies |
| Time Server (NTP) | Why NTP is critical, Stratum hierarchy, SD-WAN NTP config |
| Firewall & Security | Zone-Based Firewall, Service chaining, AppQoE/DPI |
| Centralized Policy | Control policy, Data policy, App-aware routing (AAR), cflowd |
| Service Routes & VPNs | VPN segmentation, Service routes, VPN route leaking |

---

## Extending

### Add a new map node
1. Push to `NODE_DEFS` in `SDWANMap.jsx` (id, label, type, xPct, yPct)
2. Add SVG icon to `ICONS` in `NetworkNode.jsx`
3. Add tooltip content to `TOOLTIP_CONTENT` in `NetworkNode.jsx`
4. Add CSS colour rules to `NetworkNode.css` (`.node--<type>`)
5. Wire tunnels in `CONTROL_EDGES`, `DATA_EDGES`, etc. in `SDWANMap.jsx`

### Add a new tunnel type
1. Add entry to `TUNNEL_STYLES` in `AnimatedTunnel.jsx`
2. Add `@keyframe` + `.tunnel-<type> .tunnel-dash` rule in `index.css`
3. Add edge array in `SDWANMap.jsx` and render group in the SVG section
4. Add legend row in `SDWANMap.jsx`

### Add a new theory topic
1. Push to `THEORY_TOPICS` in `theoryContent.js` (follow existing structure)
2. Add the `id` to the correct category in `SidebarMenu.jsx` `CATEGORIES` array

---

## Design System
- Background: dark navy `radial-gradient` (`#020609` → `#0d1f3c`)
- Font: Inter / system-ui
- Monospace: JetBrains Mono / Fira Code / Consolas
- No external UI libraries — all icons are inline SVG
- Animations: CSS `stroke-dashoffset` keyframes, hover state overrides `animation-duration`
