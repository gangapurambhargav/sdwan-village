import { useState } from 'react';

// ── Tunnel visual styles ──────────────────────────────────────────────────────
const TUNNEL_STYLES = {
  control: {
    stroke: 'rgba(148, 163, 184, 0.35)', strokeWidth: 2, dashArray: '8 6',
    glowColor: 'rgba(148, 163, 184, 0.15)', animClass: 'tunnel-control',
    label: 'Secure DTLS/TLS Control Tunnel', planeLabel: 'CONTROL PLANE', labelColor: '#94a3b8',
  },
  data: {
    stroke: 'rgba(249, 115, 22, 0.7)', strokeWidth: 4, dashArray: '12 4',
    glowColor: 'rgba(249, 115, 22, 0.3)', animClass: 'tunnel-data',
    label: 'Secure IPsec Data Plane Tunnel (AES-256 Encrypted)', planeLabel: 'DATA PLANE', labelColor: '#f97316',
  },
  service: {
    stroke: 'rgba(34, 197, 94, 0.6)', strokeWidth: 2, dashArray: '6 4',
    glowColor: 'rgba(34, 197, 94, 0.12)', animClass: 'tunnel-service',
    label: 'Service Route — ZBFW Service Chaining (VPN 1)', planeLabel: 'SERVICE CHAIN', labelColor: '#22c55e',
  },
  'policy-link': {
    stroke: 'rgba(245, 158, 11, 0.5)', strokeWidth: 2, dashArray: '10 5',
    glowColor: 'rgba(245, 158, 11, 0.12)', animClass: 'tunnel-policy',
    label: 'Policy Distribution — OMP Control Policy (vSmart)', planeLabel: 'POLICY', labelColor: '#f59e0b',
  },
};

// ── Packet data per tunnel type ───────────────────────────────────────────────
const TUNNEL_PACKETS = {
  control: [
    {
      id: 'bfd', icon: '💓', type: 'BFD Hello', color: '#06b6d4',
      meta: 'Every 1 s  ·  24 bytes  ·  UDP',
      fields: [
        { k: 'Protocol',      v: 'BFD v1  (RFC 5880)' },
        { k: 'State',         v: 'Up ✓' },
        { k: 'My Discrim.',   v: '0x00000001' },
        { k: 'Your Discrim.', v: '0x00000002' },
        { k: 'Desired Tx',   v: '1 000 000 µs  (1 s)' },
        { k: 'Min Rx',        v: '1 000 000 µs  (1 s)' },
        { k: 'Detect Mult',   v: '3  (3 s hold-down)' },
        { k: 'Latency',       v: '12 ms  ✓ < 150 ms' },
        { k: 'Jitter',        v: '2 ms   ✓ < 30 ms' },
        { k: 'Loss',          v: '0.00%  ✓ < 1%' },
      ],
    },
    {
      id: 'omp', icon: '🛣️', type: 'OMP Route Update', color: '#a855f7',
      meta: 'On change  ·  ~180 bytes  ·  DTLS',
      fields: [
        { k: 'OMP Msg Type',  v: 'UPDATE (Type 3)' },
        { k: 'Route Prefix',  v: '10.100.0.0/24' },
        { k: 'TLOC System-IP',v: '1.1.1.1' },
        { k: 'TLOC Color',    v: 'biz-internet' },
        { k: 'TLOC Encap',    v: 'ipsec' },
        { k: 'Preference',    v: '0  (default)' },
        { k: 'Tag',           v: '100' },
        { k: 'Origin',        v: 'Connected' },
        { k: 'Originator',    v: '1.1.1.1  (System-IP)' },
        { k: 'OMP-Tag',       v: '0' },
      ],
    },
    {
      id: 'tloc', icon: '📍', type: 'OMP TLOC Update', color: '#c084fc',
      meta: 'On change  ·  ~120 bytes  ·  DTLS',
      fields: [
        { k: 'OMP Msg Type',  v: 'TLOC-UPDATE (Type 5)' },
        { k: 'System-IP',     v: '1.1.1.1' },
        { k: 'Color',         v: 'biz-internet' },
        { k: 'Encapsulation', v: 'ipsec' },
        { k: 'Public IP',     v: '203.0.113.10' },
        { k: 'Public Port',   v: '12346  (UDP)' },
        { k: 'Private IP',    v: '192.168.1.1' },
        { k: 'Preference',    v: '0' },
        { k: 'Weight',        v: '1' },
        { k: 'Carrier',       v: 'default' },
      ],
    },
    {
      id: 'dtls', icon: '🔒', type: 'DTLS Record', color: '#f59e0b',
      meta: 'Continuous  ·  Variable size  ·  UDP 12346',
      fields: [
        { k: 'Record Type',   v: 'Application Data (23)' },
        { k: 'DTLS Version',  v: '1.2  (RFC 6347)' },
        { k: 'Epoch',         v: '1' },
        { k: 'Seq Number',    v: '0x00002A  (42)' },
        { k: 'Length',        v: '256 bytes' },
        { k: 'Cipher Suite',  v: 'TLS_ECDHE_RSA_AES_256_GCM_SHA384' },
        { k: 'Key Exchange',  v: 'ECDHE  (forward secrecy)' },
        { k: 'Auth',          v: 'RSA X.509 cert  (2048-bit)' },
        { k: 'Auth Tag',      v: '16 bytes (GCM tag)' },
      ],
    },
  ],
  data: [
    {
      id: 'ipsec', icon: '🔐', type: 'IPsec ESP Packet', color: '#f97316',
      meta: 'Per-flow  ·  MTU 1400 B  ·  UDP 4500',
      fields: [
        { k: 'Protocol',      v: 'ESP  (IP Proto 50 / NAT-T UDP 4500)' },
        { k: 'SPI',           v: '0xABCD1234' },
        { k: 'Seq Number',    v: '000128' },
        { k: 'Encryption',    v: 'AES-256-GCM' },
        { k: 'IV Length',     v: '8 bytes  (random)' },
        { k: 'Auth Tag',      v: '16 bytes  (GCM implicit)' },
        { k: 'Padding',       v: 'Up to 255 bytes' },
        { k: 'Key Exchange',  v: 'IKEv2  (RFC 7296)' },
        { k: 'Rekey Timer',   v: '24 h  (or 4 GB traffic)' },
        { k: 'PFS',           v: 'Enabled  (DH Group 14)' },
      ],
    },
    {
      id: 'bfd-e', icon: '💓', type: 'BFD Echo (Data)', color: '#06b6d4',
      meta: 'Every 1 s  ·  28 bytes  ·  in-band IPsec',
      fields: [
        { k: 'Mode',          v: 'Echo  (looped by remote)' },
        { k: 'Encap',         v: 'Inside IPsec ESP tunnel' },
        { k: 'Interval',      v: '1 000 ms' },
        { k: 'Detect Mult',   v: '3' },
        { k: 'Latency (RTT)', v: '24 ms  ✓ < 150 ms' },
        { k: 'Loss',          v: '0.00%  ✓ < 1%' },
        { k: 'Jitter',        v: '3 ms   ✓ < 30 ms' },
        { k: 'SLA Class',     v: 'VOICE-SLA  — COMPLIANT' },
        { k: 'Path Color',    v: 'biz-internet  (primary)' },
      ],
    },
  ],
  service: [
    {
      id: 'svc', icon: '🔗', type: 'Service-Chained Packet', color: '#22c55e',
      meta: 'Per-flow  ·  redirected inside VPN 1',
      fields: [
        { k: 'Service Type',  v: 'FW  (Zone-Based Firewall)' },
        { k: 'Service Label', v: '1001' },
        { k: 'Source VPN',    v: 'VPN 1  (user traffic)' },
        { k: 'FW Appliance',  v: '192.168.10.1' },
        { k: 'Zone-Pair',     v: 'VPN1-Zone → Transport-Zone' },
        { k: 'Inspect Action',v: 'stateful inspect (TCP/UDP)' },
        { k: 'Return Traffic',v: 'auto-permitted  (stateful)' },
        { k: 'Flow Path',     v: 'Branch → IPsec → FW → Dest' },
        { k: 'OMP Svc Route', v: 'FW label=1001 via DC TLOC' },
      ],
    },
  ],
  'policy-link': [
    {
      id: 'pol', icon: '📋', type: 'OMP Policy Push', color: '#f59e0b',
      meta: 'On change  ·  ~500 bytes  ·  DTLS',
      fields: [
        { k: 'OMP Msg Type',  v: 'UPDATE — Policy (Type 7)' },
        { k: 'Policy Name',   v: 'ENTERPRISE-AAR' },
        { k: 'Policy Type',   v: 'App-Aware Routing (AAR)' },
        { k: 'Scope Sites',   v: '100, 200  (branches)' },
        { k: 'Scope VPN',     v: 'VPN 1' },
        { k: 'SLA Class 1',   v: 'VOICE: lat<150ms loss<1% jitter<30ms' },
        { k: 'SLA Class 2',   v: 'CRITICAL: lat<300ms loss<2%' },
        { k: 'SLA Class 3',   v: 'BULK: lat<500ms loss<5%' },
        { k: 'Push Dir.',     v: 'vSmart → all WAN Edges' },
      ],
    },
    {
      id: 'cpolr', icon: '🚦', type: 'Control Policy Result', color: '#c084fc',
      meta: 'Reflected routes after policy',
      fields: [
        { k: 'Policy Type',   v: 'Control (route filtering)' },
        { k: 'Match',         v: 'site-list BRANCHES' },
        { k: 'Action',        v: 'reject  (hub-spoke enforce)' },
        { k: 'Effect',        v: 'Branch TLOCs NOT sent to peers' },
        { k: 'Result',        v: 'All branch traffic → DC hub' },
        { k: 'Apply Dir.',    v: 'outbound from vSmart' },
        { k: 'Sequences',     v: '10: reject branches, default: accept' },
      ],
    },
  ],
};

// ── Panel component (rendered inside SVG foreignObject) ───────────────────────
function CapturePanel({ tunnelType, style, onClose }) {
  const [activeTab, setActiveTab] = useState(0);
  const packets = TUNNEL_PACKETS[tunnelType] || [];
  const pkt = packets[activeTab];
  if (!pkt) return null;

  return (
    <div className="tpc-panel" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="tpc-header" style={{ borderBottomColor: `${style.labelColor}40` }}>
        <div>
          <div className="tpc-title">📡 Live Capture — {style.planeLabel}</div>
          <div className="tpc-meta" style={{ color: style.labelColor }}>{pkt.meta}</div>
        </div>
        <button className="tpc-close" onClick={onClose}>✕</button>
      </div>

      {/* Tabs */}
      <div className="tpc-tabs">
        {packets.map((p, i) => (
          <button
            key={p.id}
            className={`tpc-tab ${i === activeTab ? 'tpc-tab--active' : ''}`}
            style={i === activeTab ? { color: p.color, borderColor: `${p.color}80` } : {}}
            onClick={() => setActiveTab(i)}
          >
            <span>{p.icon}</span>{p.type}
          </button>
        ))}
      </div>

      {/* Fields */}
      <div className="tpc-fields">
        {pkt.fields.map((f, i) => (
          <div key={i} className="tpc-field">
            <span className="tpc-field__key">{f.k}</span>
            <span className="tpc-field__val" style={{ color: pkt.color }}>{f.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main tunnel component ─────────────────────────────────────────────────────
export default function AnimatedTunnel({ x1, y1, x2, y2, tunnelType, id }) {
  const [hovered,  setHovered]  = useState(false);
  const [expanded, setExpanded] = useState(false);

  const style   = TUNNEL_STYLES[tunnelType];
  const mx      = (x1 + x2) / 2;
  const my      = (y1 + y2) / 2;

  const PANEL_W = 320;
  const PANEL_H = 262;

  // Center panel on tunnel midpoint; nudge up so the connecting dot is visible
  const panelX  = mx - PANEL_W / 2;
  const panelY  = my - PANEL_H / 2 - 10;

  const isActive = hovered || expanded;

  return (
    <g
      className={`animated-tunnel ${style.animClass} ${isActive ? 'tunnel--hovered' : ''} ${expanded ? 'tunnel--expanded' : ''}`}
    >
      {/* Glow backing */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={style.glowColor}
        strokeWidth={tunnelType === 'data' ? 14 : 8}
        strokeLinecap="round"
      />

      {/* Animated dashed line */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeDasharray={style.dashArray}
        strokeLinecap="round"
        className="tunnel-dash"
      />

      {/* Invisible wide hit area — hover + click */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke="transparent"
        strokeWidth={22}
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setExpanded((v) => !v)}
      />

      {/* Midpoint connector dot (shown when expanded) */}
      {expanded && (
        <circle cx={mx} cy={my} r={5} fill={style.labelColor} opacity={0.9}
          style={{ pointerEvents: 'none' }} />
      )}

      {/* Hover tooltip (only when not expanded) */}
      {hovered && !expanded && (
        <foreignObject
          x={mx - 140} y={my - 44}
          width={280} height={54}
          style={{ pointerEvents: 'none', overflow: 'visible' }}
        >
          <div xmlns="http://www.w3.org/1999/xhtml" style={{
            background: 'rgba(8,14,28,0.97)',
            border: `1px solid ${style.labelColor}50`,
            borderRadius: '8px',
            padding: '6px 14px',
            color: style.labelColor,
            fontSize: '10px',
            fontWeight: '700',
            letterSpacing: '0.06em',
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            lineHeight: 1.5,
            boxShadow: `0 4px 20px rgba(0,0,0,0.5)`,
          }}>
            <div style={{ color: '#475569', fontSize: '8px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>
              {style.planeLabel}  ·  Click to inspect packets
            </div>
            {style.label}
          </div>
        </foreignObject>
      )}

      {/* ── Expanded capture panel ── */}
      {expanded && (
        <foreignObject
          x={panelX}
          y={panelY}
          width={PANEL_W}
          height={PANEL_H}
          style={{ pointerEvents: 'all', overflow: 'visible' }}
        >
          <CapturePanel
            tunnelType={tunnelType}
            style={style}
            onClose={() => setExpanded(false)}
          />
        </foreignObject>
      )}
    </g>
  );
}
