import { useState, useRef } from 'react';
import './NetworkNode.css';

const ICONS = {
  firewall: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="6" width="40" height="36" rx="4" fill="#2a0a0a" stroke="#ef4444" strokeWidth="2"/>
      <rect x="8" y="11" width="32" height="5" rx="1" fill="#1a0505" stroke="#ef4444" strokeWidth="0.8"/>
      <rect x="8" y="18" width="32" height="5" rx="1" fill="#1a0505" stroke="#ef4444" strokeWidth="0.8"/>
      <rect x="8" y="25" width="32" height="5" rx="1" fill="#1a0505" stroke="#ef4444" strokeWidth="0.8"/>
      <circle cx="36" cy="13.5" r="2" fill="#ef4444" opacity="0.9"/>
      <circle cx="36" cy="20.5" r="2" fill="#22c55e" opacity="0.9"/>
      <circle cx="36" cy="27.5" r="2" fill="#ef4444" opacity="0.7"/>
      <path d="M19 34 Q22 29 24 34 Q26 29 29 34" stroke="#ef4444" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <line x1="24" y1="38" x2="24" y2="42" stroke="#ef4444" strokeWidth="1.5" opacity="0.5"/>
    </svg>
  ),
  policy: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="4" width="28" height="36" rx="3" fill="#1a1200" stroke="#f59e0b" strokeWidth="2"/>
      <rect x="36" y="12" width="6" height="20" rx="1" fill="#1a1200" stroke="#f59e0b" strokeWidth="1.5"/>
      <line x1="13" y1="12" x2="30" y2="12" stroke="#f59e0b" strokeWidth="1.5" opacity="0.6"/>
      <line x1="13" y1="17" x2="30" y2="17" stroke="#f59e0b" strokeWidth="1.5" opacity="0.4"/>
      <line x1="13" y1="22" x2="24" y2="22" stroke="#f59e0b" strokeWidth="1.5" opacity="0.4"/>
      <path d="M13 29 L15 31 L20 26" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 29 L24 31 L29 26" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="39" cy="10" r="4" fill="#f59e0b" opacity="0.3" stroke="#f59e0b" strokeWidth="1"/>
      <line x1="37" y1="10" x2="41" y2="10" stroke="#f59e0b" strokeWidth="1.5"/>
      <line x1="39" y1="8" x2="39" y2="12" stroke="#f59e0b" strokeWidth="1.5"/>
    </svg>
  ),
  vmanage: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="10" width="40" height="28" rx="4" fill="#1e3a5f" stroke="#00d4ff" strokeWidth="2"/>
      <rect x="8" y="14" width="32" height="18" rx="2" fill="#0a1628"/>
      <rect x="10" y="16" width="10" height="6" rx="1" fill="#00d4ff" opacity="0.7"/>
      <rect x="22" y="16" width="16" height="2" rx="1" fill="#00d4ff" opacity="0.4"/>
      <rect x="22" y="20" width="10" height="2" rx="1" fill="#00d4ff" opacity="0.3"/>
      <rect x="10" y="24" width="28" height="2" rx="1" fill="#00d4ff" opacity="0.2"/>
      <rect x="10" y="28" width="20" height="2" rx="1" fill="#00d4ff" opacity="0.2"/>
      <line x1="24" y1="38" x2="24" y2="42" stroke="#00d4ff" strokeWidth="2"/>
      <line x1="16" y1="42" x2="32" y2="42" stroke="#00d4ff" strokeWidth="2"/>
      <circle cx="38" cy="12" r="4" fill="#00ff88" opacity="0.9"/>
    </svg>
  ),
  vsmart: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="18" fill="#1a1a3e" stroke="#a855f7" strokeWidth="2"/>
      <circle cx="24" cy="18" r="7" fill="#2d1b69" stroke="#a855f7" strokeWidth="1.5"/>
      <line x1="24" y1="25" x2="24" y2="32" stroke="#a855f7" strokeWidth="2"/>
      <line x1="20" y1="29" x2="24" y2="25" stroke="#a855f7" strokeWidth="1.5"/>
      <line x1="28" y1="29" x2="24" y2="25" stroke="#a855f7" strokeWidth="1.5"/>
      <circle cx="16" cy="32" r="3" fill="#a855f7" opacity="0.8"/>
      <circle cx="24" cy="34" r="3" fill="#a855f7" opacity="0.8"/>
      <circle cx="32" cy="32" r="3" fill="#a855f7" opacity="0.8"/>
      <circle cx="19" cy="16" r="2" fill="#e879f9"/>
      <circle cx="29" cy="16" r="2" fill="#e879f9"/>
      <path d="M19 20 Q24 23 29 20" stroke="#e879f9" strokeWidth="1.5" fill="none"/>
    </svg>
  ),
  vbond: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 4 L40 12 L40 28 Q40 38 24 44 Q8 38 8 28 L8 12 Z" fill="#1a2e1a" stroke="#00ff88" strokeWidth="2"/>
      <path d="M24 10 L35 16 L35 28 Q35 35 24 40 Q13 35 13 28 L13 16 Z" fill="#0d1f0d" stroke="#00ff88" strokeWidth="1" opacity="0.5"/>
      <circle cx="24" cy="23" r="6" fill="#00ff88" opacity="0.2" stroke="#00ff88" strokeWidth="1.5"/>
      <path d="M21 23 L23 25 L27 21" stroke="#00ff88" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="20" y="29" width="8" height="5" rx="1" fill="#00ff88" opacity="0.5"/>
      <rect x="22" y="27" width="4" height="3" rx="1" fill="#00ff88" opacity="0.7"/>
    </svg>
  ),
  wanedge: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="16" width="34" height="18" rx="3" fill="#1e2a3a" stroke="#f97316" strokeWidth="2"/>
      <rect x="37" y="22" width="8" height="8" rx="2" fill="#1e2a3a" stroke="#f97316" strokeWidth="2"/>
      <circle cx="10" cy="38" r="4" fill="#374151" stroke="#f97316" strokeWidth="1.5"/>
      <circle cx="28" cy="38" r="4" fill="#374151" stroke="#f97316" strokeWidth="1.5"/>
      <line x1="7" y1="16" x2="7" y2="10" stroke="#f97316" strokeWidth="1.5"/>
      <line x1="7" y1="10" x2="20" y2="10" stroke="#f97316" strokeWidth="1.5"/>
      <circle cx="7" cy="21" r="2" fill="#00d4ff" opacity="0.8"/>
      <circle cx="7" cy="27" r="2" fill="#00ff88" opacity="0.8"/>
      <rect x="12" y="20" width="18" height="3" rx="1" fill="#f97316" opacity="0.3"/>
      <rect x="12" y="25" width="12" height="3" rx="1" fill="#f97316" opacity="0.3"/>
    </svg>
  ),
  datacenter: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="8" width="36" height="32" rx="3" fill="#1e1e3a" stroke="#06b6d4" strokeWidth="2"/>
      <rect x="10" y="13" width="28" height="5" rx="1" fill="#0a0a2a" stroke="#06b6d4" strokeWidth="1"/>
      <rect x="10" y="21" width="28" height="5" rx="1" fill="#0a0a2a" stroke="#06b6d4" strokeWidth="1"/>
      <rect x="10" y="29" width="28" height="5" rx="1" fill="#0a0a2a" stroke="#06b6d4" strokeWidth="1"/>
      <circle cx="34" cy="15.5" r="1.5" fill="#00ff88"/>
      <circle cx="30" cy="15.5" r="1.5" fill="#f97316"/>
      <circle cx="34" cy="23.5" r="1.5" fill="#00ff88"/>
      <circle cx="30" cy="23.5" r="1.5" fill="#00ff88"/>
      <circle cx="34" cy="31.5" r="1.5" fill="#f97316"/>
      <circle cx="30" cy="31.5" r="1.5" fill="#00ff88"/>
      <rect x="12" y="14.5" width="14" height="2" rx="0.5" fill="#06b6d4" opacity="0.4"/>
      <rect x="12" y="22.5" width="14" height="2" rx="0.5" fill="#06b6d4" opacity="0.4"/>
      <rect x="12" y="30.5" width="14" height="2" rx="0.5" fill="#06b6d4" opacity="0.4"/>
    </svg>
  ),
};

// ── Per-node device model + TLOC info ────────────────────────────────────────
const TLOC_COLORS = {
  'biz-internet':    '#3b82f6',
  'mpls':            '#8b5cf6',
  'lte':             '#10b981',
  'public-internet': '#6366f1',
  'private1':        '#64748b',
  'metro-ethernet':  '#0ea5e9',
};

const NODE_EXTRA = {
  vmanage:    { model: 'Cisco vManage  (VM — 16 vCPU / 32 GB)',     systemIp: '10.10.10.1', tlocs: [] },
  vsmart:     { model: 'Cisco vSmart   (VM — 8 vCPU / 16 GB)',      systemIp: '10.10.10.2', tlocs: [] },
  vbond:      { model: 'Cisco vBond    (VM — 4 vCPU / 8 GB)',       systemIp: '10.10.10.3', tlocs: [] },
  branch1:    {
    model: 'Cisco ISR 4331  (IOS-XE SD-WAN)',
    systemIp: '1.1.1.1',
    tlocs: [
      { num: 1, color: 'biz-internet', encap: 'ipsec', ip: '203.0.113.10', port: 12346 },
      { num: 2, color: 'mpls',         encap: 'ipsec', ip: '172.16.1.10',  port: 12346 },
    ],
  },
  branch2:    {
    model: 'Cisco ISR 4431  (IOS-XE SD-WAN)',
    systemIp: '2.2.2.2',
    tlocs: [
      { num: 1, color: 'biz-internet', encap: 'ipsec', ip: '198.51.100.20', port: 12346 },
      { num: 2, color: 'lte',          encap: 'ipsec', ip: '100.64.0.20',   port: 12346 },
    ],
  },
  datacenter: {
    model: 'Cisco ASR 1001-X  (IOS-XE SD-WAN)',
    systemIp: '10.0.0.1',
    tlocs: [
      { num: 1, color: 'mpls',         encap: 'ipsec', ip: '172.16.0.1',   port: 12346 },
      { num: 2, color: 'biz-internet', encap: 'ipsec', ip: '203.0.113.1',  port: 12346 },
    ],
  },
  firewall:   { model: 'Cisco FPR 2130  (ZBFW service)',  systemIp: null, tlocs: [] },
  policy:     { model: 'vSmart Policy Engine  (logical)',  systemIp: null, tlocs: [] },
};

const TOOLTIP_CONTENT = {
  vmanage: {
    title: 'vManage — Management Plane',
    subtitle: 'Configures rules and monitors the network',
    details: [
      { label: 'Role', value: 'Centralized Management Controller' },
      { label: 'Protocol', value: 'HTTPS / NETCONF' },
      { label: 'Active Devices', value: '3 WAN Edges online' },
      { label: 'Templates', value: '5 feature templates active' },
      { label: 'Status', value: '✓ Healthy', highlight: true },
    ],
  },
  vsmart: {
    title: 'vSmart — Control Plane',
    subtitle: 'Calculates routes and distributes OMP updates',
    details: [
      { label: 'Role', value: 'Route Reflector / Policy Engine' },
      { label: 'Protocol', value: 'OMP (Overlay Management Protocol)' },
      { label: 'OMP Peers', value: '3 WAN Edges peered' },
      { label: 'OMP Routes', value: '142 routes in RIB' },
      { label: 'Policies', value: '2 centralized policies pushed' },
      { label: 'Status', value: '✓ Active', highlight: true },
    ],
  },
  vbond: {
    title: 'vBond — Orchestration Plane',
    subtitle: 'Authenticates WAN Edges using certificates',
    details: [
      { label: 'Role', value: 'Initial Authenticator & NAT Broker' },
      { label: 'Protocol', value: 'DTLS (UDP 12346)' },
      { label: 'Auth Method', value: 'X.509 Certificate (WAN Edge List)' },
      { label: 'NAT Traversal', value: 'Enabled (STUN)' },
      { label: 'Authenticated', value: '3/3 WAN Edges' },
      { label: 'Status', value: '✓ Operational', highlight: true },
    ],
  },
  branch1: {
    title: 'WAN Edge — Branch 1',
    subtitle: 'Data Plane endpoint (Cisco ISR / IOS-XE)',
    details: [
      { label: 'System IP', value: '1.1.1.1' },
      { label: 'Site ID', value: '100' },
      { label: 'TLOC 1', value: '1.1.1.1 | biz-internet | IPsec', highlight: true },
      { label: 'TLOC 2', value: '1.1.1.1 | mpls | IPsec', highlight: true },
      { label: 'OMP Routes', value: '42 prefixes advertised' },
      { label: 'BFD Sessions', value: '2 up (to Branch 2, DC)' },
    ],
  },
  branch2: {
    title: 'WAN Edge — Branch 2',
    subtitle: 'Data Plane endpoint (Cisco ISR / IOS-XE)',
    details: [
      { label: 'System IP', value: '2.2.2.2' },
      { label: 'Site ID', value: '200' },
      { label: 'TLOC 1', value: '2.2.2.2 | biz-internet | IPsec', highlight: true },
      { label: 'TLOC 2', value: '2.2.2.2 | lte | IPsec', highlight: true },
      { label: 'OMP Routes', value: '18 prefixes advertised' },
      { label: 'BFD Sessions', value: '2 up (to Branch 1, DC)' },
    ],
  },
  datacenter: {
    title: 'WAN Edge — Data Center',
    subtitle: 'Hub Data Plane endpoint (Cisco ASR / Catalyst)',
    details: [
      { label: 'System IP', value: '10.0.0.1' },
      { label: 'Site ID', value: '1' },
      { label: 'TLOC 1', value: '10.0.0.1 | mpls | IPsec', highlight: true },
      { label: 'TLOC 2', value: '10.0.0.1 | biz-internet | IPsec', highlight: true },
      { label: 'OMP Routes', value: '96 prefixes advertised' },
      { label: 'BFD Sessions', value: '4 up (all branches)' },
    ],
  },
  firewall: {
    title: 'Zone-Based Firewall — Service VPN',
    subtitle: 'Stateful inspection via service chaining',
    details: [
      { label: 'Type', value: 'Zone-Based Firewall (ZBFW)', highlight: true },
      { label: 'Zones', value: 'VPN-1 ↔ VPN-0 (Transport)' },
      { label: 'Action', value: 'inspect (stateful TCP/UDP/ICMP)' },
      { label: 'Sessions', value: '2,840 active flows' },
      { label: 'Throughput', value: '920 Mbps (current)' },
      { label: 'Status', value: '✓ Inline — All VPN-1 traffic', highlight: true },
    ],
  },
  policy: {
    title: 'Centralized Policy Engine',
    subtitle: 'Control & Data policies distributed by vSmart',
    details: [
      { label: 'Policy Type', value: 'Control + Data + AAR', highlight: true },
      { label: 'Control Policies', value: '2 active (hub-spoke + restrict)' },
      { label: 'Data Policies', value: '3 active (per VPN)' },
      { label: 'AAR SLA Classes', value: 'VOICE · CRITICAL · BULK' },
      { label: 'App Families', value: '12 tracked (O365, Webex, SAP…)' },
      { label: 'cflowd Flows', value: '18,400 flows/sec exported' },
    ],
  },
};

export default function NetworkNode({ id, label, type, x, y, svgWidth, svgHeight, onNodeClick }) {
  const [hovered, setHovered] = useState(false);
  const nodeRef = useRef(null);

  const iconKey = type === 'wanedge' && id === 'datacenter' ? 'datacenter'
               : type === 'firewall' ? 'firewall'
               : type === 'policy'   ? 'policy'
               : type;
  const tooltipData = TOOLTIP_CONTENT[id];
  const extra       = NODE_EXTRA[id];
  const colorClass  = `node--${type}`;

  // Tooltip positioning: flip if near right edge
  const tooltipRight = x / svgWidth > 0.6;
  const tooltipBelow = y / svgHeight < 0.3;

  return (
    <div
      ref={nodeRef}
      className={`network-node ${colorClass} ${hovered ? 'network-node--hovered' : ''}`}
      style={{ left: `${x}px`, top: `${y}px` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onNodeClick && onNodeClick(id)}
    >
      <div className="node-icon">{ICONS[iconKey]}</div>
      <div className="node-label">{label}</div>

      {/* Device model badge */}
      {extra?.model && (
        <div className="node-model">{extra.model}</div>
      )}

      {/* TLOC pills */}
      {extra?.tlocs?.length > 0 && (
        <div className="node-tlocs">
          {extra.tlocs.map((t) => (
            <div
              key={t.num}
              className="node-tloc"
              style={{ borderColor: `${TLOC_COLORS[t.color] ?? '#475569'}60`, background: `${TLOC_COLORS[t.color] ?? '#475569'}18` }}
            >
              <span className="node-tloc__dot" style={{ background: TLOC_COLORS[t.color] ?? '#475569' }} />
              <span className="node-tloc__label" style={{ color: TLOC_COLORS[t.color] ?? '#94a3b8' }}>
                TLOC {t.num}
              </span>
              <span className="node-tloc__color">{t.color}</span>
            </div>
          ))}
        </div>
      )}

      {hovered && tooltipData && (
        <div
          className={`node-tooltip ${tooltipRight ? 'node-tooltip--left' : 'node-tooltip--right'} ${tooltipBelow ? 'node-tooltip--below' : ''}`}
        >
          <div className="tooltip-header">
            <div className="tooltip-title">{tooltipData.title}</div>
            <div className="tooltip-subtitle">{tooltipData.subtitle}</div>
          </div>
          <div className="tooltip-details">
            {tooltipData.details.map((d) => (
              <div key={d.label} className={`tooltip-row ${d.highlight ? 'tooltip-row--highlight' : ''}`}>
                <span className="tooltip-label">{d.label}</span>
                <span className="tooltip-value">{d.value}</span>
              </div>
            ))}
            {/* TLOC detail rows in tooltip */}
            {extra?.tlocs?.length > 0 && extra.tlocs.map((t) => (
              <div key={`tloc-${t.num}`} className="tooltip-row tooltip-row--highlight">
                <span className="tooltip-label">TLOC {t.num}</span>
                <span className="tooltip-value" style={{ color: TLOC_COLORS[t.color] ?? '#94a3b8' }}>
                  {extra.systemIp} · {t.color} · {t.encap}<br/>
                  <span style={{ color: '#64748b', fontSize: '9px' }}>{t.ip}:{t.port}</span>
                </span>
              </div>
            ))}
          </div>
          {extra?.model && (
            <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '9px', color: '#334155', letterSpacing: '0.04em' }}>
              {extra.model}
            </div>
          )}
          {onNodeClick && (
            <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '8.5px', color: '#475569', letterSpacing: '0.06em', textAlign: 'center' }}>
              Click to open theory →
            </div>
          )}
        </div>
      )}
    </div>
  );
}
