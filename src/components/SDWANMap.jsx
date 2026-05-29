import { useRef, useState, useEffect } from 'react';
import NetworkNode from './NetworkNode';
import AnimatedTunnel from './AnimatedTunnel';
import './SDWANMap.css';

// ── Four planes (top → bottom) ───────────────────────────────────────────────
const PLANES = [
  { id: 'mgmt', label: 'Management Plane',   topPct: 0.00, heightPct: 0.18, color: '#00d4ff', rgb: '0,212,255'   },
  { id: 'ctrl', label: 'Control Plane',       topPct: 0.18, heightPct: 0.19, color: '#a855f7', rgb: '168,85,247'  },
  { id: 'orch', label: 'Orchestration Plane', topPct: 0.37, heightPct: 0.19, color: '#00ff88', rgb: '0,255,136'   },
  { id: 'data', label: 'Data Plane',          topPct: 0.56, heightPct: 0.44, color: '#f97316', rgb: '249,115,22'  },
];

// ── VPN sub-layers (inside the Data Plane band) ──────────────────────────────
// Transport side = top of data plane (toward WAN / uplink)
// Service side   = bottom of data plane (toward LAN / users)
const VPN_ZONES = [
  {
    id:        'vpn0',
    vpnLabel:  'VPN 0',
    typeLabel: 'Transport',
    desc:      'WAN Underlay  ·  IPsec Tunnels  ·  DTLS / TLS Control',
    topPct:    0.565,
    heightPct: 0.055,
    color:     '#f97316',
    rgb:       '249,115,22',
  },
  {
    id:        'service',
    vpnLabel:  'VPN 1 – 511',
    typeLabel: 'Service',
    desc:      'User Traffic  ·  LAN VRFs  ·  Application Data',
    topPct:    0.905,
    heightPct: 0.055,
    color:     '#22c55e',
    rgb:       '34,197,94',
  },
];

// VPN 512 is rendered as a floating badge (not a full strip — it's OOB mgmt)
const VPN512 = { topPct: 0.648, color: '#06b6d4', rgb: '6,182,212' };

// ── Node positions ────────────────────────────────────────────────────────────
const NODE_DEFS = [
  // Management Plane — center of 0–18%
  { id: 'vmanage',    label: 'vManage',         type: 'vmanage',   xPct: 0.50, yPct: 0.090 },

  // Control Plane — center of 18–37%
  { id: 'vsmart',     label: 'vSmart',           type: 'vsmart',    xPct: 0.34, yPct: 0.275 },
  { id: 'policy',     label: 'Policy Engine',    type: 'policy',    xPct: 0.73, yPct: 0.275 },

  // Orchestration Plane — center of 37–56%
  { id: 'vbond',      label: 'vBond',            type: 'vbond',     xPct: 0.50, yPct: 0.465 },

  // Data Plane — all 4 nodes at the same row (78%)
  { id: 'branch1',    label: 'Branch 1',         type: 'wanedge',   xPct: 0.12, yPct: 0.780 },
  { id: 'branch2',    label: 'Branch 2',         type: 'wanedge',   xPct: 0.38, yPct: 0.780 },
  { id: 'firewall',   label: 'Firewall (ZBFW)',  type: 'firewall',  xPct: 0.62, yPct: 0.780 },
  { id: 'datacenter', label: 'Data Center',      type: 'wanedge',   xPct: 0.86, yPct: 0.780 },
];

// ── Tunnel edges ──────────────────────────────────────────────────────────────
const CONTROL_EDGES = [
  { id: 'c1', from: 'branch1',    to: 'vmanage' },
  { id: 'c2', from: 'branch1',    to: 'vsmart'  },
  { id: 'c3', from: 'branch1',    to: 'vbond'   },
  { id: 'c4', from: 'branch2',    to: 'vmanage' },
  { id: 'c5', from: 'branch2',    to: 'vsmart'  },
  { id: 'c6', from: 'branch2',    to: 'vbond'   },
  { id: 'c7', from: 'datacenter', to: 'vmanage' },
  { id: 'c8', from: 'datacenter', to: 'vsmart'  },
  { id: 'c9', from: 'datacenter', to: 'vbond'   },
];

const DATA_EDGES = [
  { id: 'd1', from: 'branch1',    to: 'branch2'    },
  { id: 'd2', from: 'branch1',    to: 'datacenter' },
  { id: 'd3', from: 'branch2',    to: 'datacenter' },
];

const SERVICE_EDGES = [
  { id: 's1', from: 'branch1',    to: 'firewall' },
  { id: 's2', from: 'branch2',    to: 'firewall' },
  { id: 's3', from: 'datacenter', to: 'firewall' },
];

const POLICY_EDGES = [
  { id: 'p1', from: 'vsmart', to: 'policy' },
];

// ── ResizeObserver hook ───────────────────────────────────────────────────────
function useContainerSize(ref) {
  const [size, setSize] = useState({ w: 900, h: 640 });
  useEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height })
    );
    obs.observe(ref.current);
    setSize({ w: ref.current.clientWidth, h: ref.current.clientHeight });
    return () => obs.disconnect();
  }, []);
  return size;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function SDWANMap({ onNodeClick }) {
  const containerRef = useRef(null);
  const { w, h } = useContainerSize(containerRef);

  const nodePositions = {};
  NODE_DEFS.forEach((n) => {
    nodePositions[n.id] = { x: n.xPct * w, y: n.yPct * h };
  });
  const getPos = (id) => nodePositions[id] || { x: 0, y: 0 };

  return (
    <div className="sdwan-map" ref={containerRef}>
      <div className="map-grid" />

      {/* ── Plane bands ── */}
      {PLANES.map((p) => (
        <div
          key={p.id}
          className="plane-band"
          style={{
            top:        `${p.topPct    * h}px`,
            height:     `${p.heightPct * h}px`,
            borderColor:`rgba(${p.rgb}, 0.28)`,
            background: `linear-gradient(90deg, rgba(${p.rgb},0.07) 0%, rgba(${p.rgb},0.02) 35%, transparent 70%)`,
          }}
        >
          <div className="plane-band__strip" style={{ background: `rgba(${p.rgb}, 0.30)` }} />
          <div className="plane-band__label" style={{ color: `rgba(${p.rgb}, 0.70)` }}>
            {p.label}
          </div>
        </div>
      ))}

      {/* ── VPN zone strips ── */}
      {VPN_ZONES.map((z) => (
        <div
          key={z.id}
          className="vpn-zone"
          style={{
            top:    `${z.topPct    * h}px`,
            height: `${z.heightPct * h}px`,
            borderColor:  `rgba(${z.rgb}, 0.35)`,
            background:   `repeating-linear-gradient(
              90deg,
              rgba(${z.rgb}, 0.06) 0px,
              rgba(${z.rgb}, 0.06) 3px,
              transparent 3px,
              transparent 18px
            )`,
          }}
        >
          <span className="vpn-zone__number" style={{ color: z.color, borderColor: `rgba(${z.rgb},0.5)`, background: `rgba(${z.rgb},0.10)` }}>
            {z.vpnLabel}
          </span>
          <span className="vpn-zone__type" style={{ color: `rgba(${z.rgb}, 0.85)` }}>
            {z.typeLabel}
          </span>
          <span className="vpn-zone__desc">{z.desc}</span>
        </div>
      ))}

      {/* ── VPN 512 Management badge (floating pill, right-aligned) ── */}
      <div
        className="vpn512-badge"
        style={{
          top:   `${VPN512.topPct * h}px`,
          color:  VPN512.color,
          borderColor: `rgba(${VPN512.rgb}, 0.45)`,
          background:  `rgba(${VPN512.rgb}, 0.08)`,
        }}
      >
        <span className="vpn512-badge__label">VPN 512</span>
        <span className="vpn512-badge__desc">Management OOB  ·  SSH · SNMP · NTP · NETCONF</span>
      </div>

      {/* ── Title badge ── */}
      <div className="map-title">
        <div className="map-title__dot" />
        Cisco Catalyst SD-WAN — Live Topology
      </div>

      {/* ── Legend ── */}
      <div className="map-legend">
        <div className="legend-title">Tunnel Types</div>
        <div className="legend-item">
          <svg width="28" height="10"><line x1="0" y1="5" x2="28" y2="5" stroke="rgba(148,163,184,0.6)" strokeWidth="2" strokeDasharray="6 4"/></svg>
          <span>Control (DTLS/TLS)</span>
        </div>
        <div className="legend-item">
          <svg width="28" height="10"><line x1="0" y1="5" x2="28" y2="5" stroke="#f97316" strokeWidth="3.5"/></svg>
          <span>Data (IPsec AES-256)</span>
        </div>
        <div className="legend-item">
          <svg width="28" height="10"><line x1="0" y1="5" x2="28" y2="5" stroke="#22c55e" strokeWidth="2" strokeDasharray="5 3"/></svg>
          <span>Service (ZBFW Chain)</span>
        </div>
        <div className="legend-item">
          <svg width="28" height="10"><line x1="0" y1="5" x2="28" y2="5" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 4"/></svg>
          <span>Policy (OMP Dist.)</span>
        </div>
      </div>

      {/* ── SVG tunnels ── */}
      <svg
        className="tunnel-svg"
        width={w} height={h}
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        <defs>
          <filter id="data-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
          <filter id="svc-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        <g style={{ pointerEvents: 'all' }}>
          {POLICY_EDGES.map(({ id, from, to }) => (
            <AnimatedTunnel key={id} id={id}
              x1={getPos(from).x} y1={getPos(from).y}
              x2={getPos(to).x}   y2={getPos(to).y}
              tunnelType="policy-link" />
          ))}
        </g>
        <g style={{ pointerEvents: 'all' }}>
          {CONTROL_EDGES.map(({ id, from, to }) => (
            <AnimatedTunnel key={id} id={id}
              x1={getPos(from).x} y1={getPos(from).y}
              x2={getPos(to).x}   y2={getPos(to).y}
              tunnelType="control" />
          ))}
        </g>
        <g style={{ pointerEvents: 'all' }} filter="url(#svc-glow)">
          {SERVICE_EDGES.map(({ id, from, to }) => (
            <AnimatedTunnel key={id} id={id}
              x1={getPos(from).x} y1={getPos(from).y}
              x2={getPos(to).x}   y2={getPos(to).y}
              tunnelType="service" />
          ))}
        </g>
        <g style={{ pointerEvents: 'all' }} filter="url(#data-glow)">
          {DATA_EDGES.map(({ id, from, to }) => (
            <AnimatedTunnel key={id} id={id}
              x1={getPos(from).x} y1={getPos(from).y}
              x2={getPos(to).x}   y2={getPos(to).y}
              tunnelType="data" />
          ))}
        </g>
      </svg>

      {/* ── Nodes ── */}
      {NODE_DEFS.map((node) => {
        const pos = getPos(node.id);
        return (
          <NetworkNode
            key={node.id}
            id={node.id}
            label={node.label}
            type={node.type}
            x={pos.x}
            y={pos.y}
            svgWidth={w}
            svgHeight={h}
            onNodeClick={onNodeClick}
          />
        );
      })}

      {/* ── Credits ── */}
      <CreditsBar />
    </div>
  );
}

// ── Credits component ─────────────────────────────────────────────────────────
function CreditsBar() {
  const [open, setOpen] = useState(false);
  return (
    <div className={`credits-bar ${open ? 'credits-bar--open' : ''}`}>
      {/* Collapsed pill */}
      <button className="credits-pill" onClick={() => setOpen((v) => !v)}>
        <span className="credits-pill__dot" />
        <span>Built by Bhargav Gangapuram</span>
        <span className="credits-pill__arrow">{open ? '▾' : '▸'}</span>
      </button>

      {/* Expanded panel */}
      {open && (
        <div className="credits-panel">
          <div className="credits-section">
            <div className="credits-role">Design, Architecture & Build</div>
            <div className="credits-name">Bhargav Gangapuram</div>
            <div className="credits-detail">Took notes · Crafted prompts · Built frontend, backend & all integrations</div>
          </div>

          <div className="credits-divider" />

          <div className="credits-section">
            <div className="credits-role">Concepts & Knowledge Source</div>
            <div className="credits-name">Arash Deljoo</div>
            <div className="credits-detail">Learned all Cisco SD-WAN concepts from his teaching — OMP, DTLS, BFD, AAR, ZBFW, VPN segmentation, onboarding flows, and more</div>
          </div>

          <div className="credits-divider" />

          <div className="credits-footer">
            Cisco Catalyst SD-WAN Interactive Map &nbsp;·&nbsp; v1.0
          </div>
        </div>
      )}
    </div>
  );
}
